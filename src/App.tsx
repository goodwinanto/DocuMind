import { useState } from 'react';
import ApiKeyGate from './components/ApiKeyGate';
import Sidebar from './components/Sidebar';
import MainChat from './components/MainChat';
import ExportModal from './components/ExportModal';
import { Doc, Provider, ChatMessage } from './types';
import { extractTextFromPDF, fileToBase64 } from './utils/pdf';
import { generateSummary, callAI } from './utils/ai';

function App() {
  const [apiKey, setApiKey] = useState<string>('');
  const [provider, setProvider] = useState<Provider>('anthropic');
  const [docs, setDocs] = useState<Doc[]>([]);
  const [activeDocId, setActiveDocId] = useState<string | null>(null);
  const [selectedDocIds, setSelectedDocIds] = useState<string[]>([]);
  const [chatHistory, setChatHistory] = useState<Record<string, ChatMessage[]>>({});
  const [mode, setMode] = useState<'single' | 'multi'>('single');
  const [isTyping, setIsTyping] = useState(false);
  const [showExport, setShowExport] = useState(false);
  const [showChangeKey, setShowChangeKey] = useState(false);

  const handleSaveKey = (key: string, chosenProvider: Provider) => {
    setApiKey(key);
    setProvider(chosenProvider);
    setShowChangeKey(false);
    // clear docs on provider change? The spec says the dot shows current provider, click to change key. Replaces in memory.
    // If they change, we don't strictly need to clear docs, let's keep them.
  };

  const handleFileUpload = async (files: FileList) => {
    Array.from(files).forEach(async (file) => {
      if (file.type !== 'application/pdf') return; // silently ignore

      const id = Math.random().toString(36).substring(7);
      
      setDocs(prev => [...prev, {
        id,
        name: file.name,
        status: 'loading',
        file
      }]);

      try {
        const text = await extractTextFromPDF(file);
        const base64 = await fileToBase64(file);

        setDocs(prev => prev.map(d => d.id === id ? { ...d, text, base64, status: 'summarizing' } : d));

        // get summary
        const summaryData = await generateSummary({ id, name: file.name, text, base64 } as Doc, apiKey, provider);
        
        setDocs(prev => prev.map(d => d.id === id ? { 
          ...d, 
          status: 'ready', 
          summary: summaryData.summary, 
          highlights: summaryData.highlights 
        } : d));

        // insert auto-summary message if single doc mode
        setChatHistory(prev => ({
          ...prev,
          [id]: [{ role: 'assistant', content: summaryData.summary || "Summary generated." }]
        }));

        if (!activeDocId) setActiveDocId(id);

      } catch (err) {
        console.error("Upload error", err);
        setDocs(prev => prev.filter(d => d.id !== id));
      }
    });
  };

  const currentChatKey = mode === 'single' ? (activeDocId || '') : 'multi';
  const activeDocs = mode === 'single' 
    ? docs.filter(d => d.id === activeDocId)
    : docs.filter(d => selectedDocIds.includes(d.id));

  const currentMessages = chatHistory[currentChatKey] || [];

  const handleSendMessage = async (input: string) => {
    if (activeDocs.length === 0) return;

    const userMsg: ChatMessage = { role: 'user', content: input };
    const newHistory = [...currentMessages, userMsg];
    
    setChatHistory(prev => ({
      ...prev,
      [currentChatKey]: newHistory
    }));

    setIsTyping(true);

    try {
      const respText = await callAI(newHistory, activeDocs, apiKey, provider, mode);
      
      setChatHistory(prev => ({
        ...prev,
        [currentChatKey]: [...newHistory, { role: 'assistant', content: respText }]
      }));
    } catch (err: any) {
      // API error: show error message in chat bubble, pop last user message
      setChatHistory(prev => ({
        ...prev,
        [currentChatKey]: [
          ...newHistory.slice(0, -1), // pop last msg
          { role: 'assistant', content: `**Error:** ${err.message}` }
        ]
      }));
    } finally {
      setIsTyping(false);
    }
  };

  const handleExport = (format: 'txt' | 'md' | 'json') => {
    if (currentMessages.length === 0) return;
    
    let content = '';
    const mimeType = 'text/plain';
    const filename = `DocuMind_Export_${mode}_${new Date().toISOString().slice(0,10)}`;
    
    if (format === 'json') {
      content = JSON.stringify({ 
        exportedAt: new Date().toISOString(),
        documents: activeDocs.map(d => d.name),
        messages: currentMessages 
      }, null, 2);
    } else if (format === 'md') {
      content = `# DocuMind Chat Export\n**Date:** ${new Date().toLocaleDateString()}\n**Documents:** ${activeDocs.map(d=>d.name).join(', ')}\n\n---\n\n`;
      currentMessages.forEach(m => {
        content += `### ${m.role === 'user' ? 'You' : 'DocuMind'}\n\n${m.content}\n\n`;
      });
    } else {
      content = `DocuMind Chat Transcript\nDate: ${new Date().toLocaleDateString()}\nDocuments: ${activeDocs.map(d=>d.name).join(', ')}\n\n`;
      currentMessages.forEach(m => {
        content += `[${m.role.toUpperCase()}]\n${m.content}\n\n`;
      });
    }

    const blob = new Blob([content], { type: mimeType });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${filename}.${format}`;
    a.click();
    URL.revokeObjectURL(url);
    setShowExport(false);
  };

  if (!apiKey && !showChangeKey) {
    return <ApiKeyGate onSave={handleSaveKey} />;
  }

  return (
    <div className="flex h-screen bg-[var(--bg-color)] overflow-hidden text-[var(--text-color)] selection:bg-[var(--text-color)] selection:text-[var(--bg-color)]">
      {showChangeKey && (
        <div className="fixed inset-0 z-50">
          <ApiKeyGate onSave={(key, prov) => handleSaveKey(key, prov)} />
        </div>
      )}

      <Sidebar 
        docs={docs}
        setDocs={setDocs}
        activeDocId={activeDocId}
        setActiveDocId={setActiveDocId}
        selectedDocIds={selectedDocIds}
        setSelectedDocIds={setSelectedDocIds}
        mode={mode}
        setMode={setMode}
        onFileUpload={handleFileUpload}
        provider={provider}
        onChangeKeyClick={() => setShowChangeKey(true)}
      />
      
      <MainChat 
        messages={currentMessages}
        activeDocs={activeDocs}
        mode={mode}
        isTyping={isTyping}
        onSendMessage={handleSendMessage}
        onExportClick={() => setShowExport(true)}
        provider={provider}
      />

      {showExport && (
        <ExportModal 
          onClose={() => setShowExport(false)}
          onExport={handleExport}
        />
      )}
    </div>
  );
}

export default App;
