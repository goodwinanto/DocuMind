import { Doc, ChatMessage, Provider } from '../types';

export const SYSTEM_SINGLE = "You are DocuMind, an expert document analyst. Answer questions accurately based on the document content. Reference specific parts when relevant (e.g., 'According to section 2...'). If the answer isn't in the document, say so clearly.";

export const SYSTEM_MULTI = "You are DocuMind, an expert at cross-referencing multiple documents. The user has uploaded N documents. Compare, contrast, and synthesize information across all of them. Explicitly state which document says what.";

export const SYSTEM_SUMMARY = "Return ONLY valid JSON, no markdown, no backticks: { \"summary\": \"2-3 sentence overview\", \"highlights\": [\"key point 1\", \"key point 2\", \"key point 3\", \"key point 4\"] }";

export async function generateSummary(doc: Doc, apiKey: string, provider: Provider) {
  const prompt = "Please generate a summary and highlights for this document strictly in the requested JSON format.";

  if (provider === 'anthropic') {
    return callAnthropic([ { role: 'user', content: prompt } ], [doc], apiKey, true);
  } else {
    return callOpenAI([ { role: 'user', content: prompt } ], [doc], apiKey, true);
  }
}

export async function callAI(history: ChatMessage[], docs: Doc[], apiKey: string, provider: Provider, mode: 'single' | 'multi') {
  if (provider === 'anthropic') {
    return callAnthropic(history, docs, apiKey, false, mode === 'multi');
  } else {
    return callOpenAI(history, docs, apiKey, false, mode === 'multi');
  }
}

async function callAnthropic(history: ChatMessage[], docs: Doc[], apiKey: string, isSummary: boolean, isMulti = false) {
  const systemPrompt = isSummary ? SYSTEM_SUMMARY : (isMulti ? SYSTEM_MULTI.replace('N', docs.length.toString()) : SYSTEM_SINGLE);

  const docBlocks = docs.filter(d => d.base64).map(doc => ({
    type: "document",
    source: {
      type: "base64",
      media_type: "application/pdf",
      data: doc.base64
    }
  }));

  // If there's documents to pass, Anthropic expects it as part of the messages
  // We'll wrap the documents in a single user message if it's the first turn, or inject them
  let formattedHistory = history.map(h => ({
    role: h.role,
    content: h.content
  }));

  if (docBlocks.length > 0) {
    if (formattedHistory.length > 0 && formattedHistory[0].role === 'user') {
      const originalText = formattedHistory[0].content;
      formattedHistory[0].content = [
        ...docBlocks,
        { type: "text", text: originalText }
      ] as any;
    } else {
      formattedHistory.unshift({
        role: 'user',
        content: [
          ...docBlocks,
          { type: "text", text: "Here are the referenced documents. Please acknowledge them." }
        ] as any
      });
      // to keep alternating roles, add an assistant response
      formattedHistory.splice(1, 0, {
        role: 'assistant',
        content: "I have received the documents and will use them to answer your questions."
      });
    }
  }

  const response = await fetch('https://api.anthropic.com/v1/messages', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-api-key': apiKey,
      'anthropic-version': '2023-06-01',
      'anthropic-dangerous-direct-browser-access': 'true'
    },
    body: JSON.stringify({
      model: 'claude-3-5-sonnet-20241022',
      max_tokens: 1500,
      system: systemPrompt,
      messages: formattedHistory
    })
  });

  if (!response.ok) {
    const err = await response.json();
    throw new Error(err.error?.message || "Anthropic API Error");
  }

  const data = await response.json();
  const text = data.content?.[0]?.text || '';
  
  if (isSummary) {
    try {
      // Find JSON block if it was wrapped in markdown despite instructions
      const jsonStr = text.replace(/```json/g, '').replace(/```/g, '').trim();
      return JSON.parse(jsonStr);
    } catch {
      return { summary: "Could not parse JSON.", highlights: [] };
    }
  }
  return text;
}

async function callOpenAI(history: ChatMessage[], docs: Doc[], apiKey: string, isSummary: boolean, isMulti = false) {
  const systemPrompt = isSummary ? SYSTEM_SUMMARY : (isMulti ? SYSTEM_MULTI.replace('N', docs.length.toString()) : SYSTEM_SINGLE);

  const messages: any[] = [
    { role: 'system', content: systemPrompt }
  ];

  if (docs.length > 0) {
    let docsText = "--- DOCUMENTS CONTEXT ---\n";
    docs.forEach((d, i) => {
      docsText += `\nDocument ${i + 1}: ${d.name}\n${d.text?.substring(0, 50000)}\n`; // truncate if too huge
    });
    docsText += "--- END DOCUMENTS ---\n";
    
    // Add to system prompt or first user message
    messages[0].content += `\n\n${docsText}`;
  }

  history.forEach(h => {
    messages.push({
      role: h.role,
      content: h.content
    });
  });

  const response = await fetch('https://api.openai.com/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${apiKey}`
    },
    body: JSON.stringify({
      model: 'gpt-4o',
      messages: messages,
      ...(isSummary ? { response_format: { type: "json_object" } } : {})
    })
  });

  if (!response.ok) {
    const err = await response.json();
    throw new Error(err.error?.message || "OpenAI API Error");
  }

  const data = await response.json();
  const text = data.choices[0].message.content;

  if (isSummary) {
    try {
      return JSON.parse(text);
    } catch {
      return { summary: "Could not parse JSON.", highlights: [] };
    }
  }
  return text;
}
