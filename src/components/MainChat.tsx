import React, { useState, useRef, useEffect } from 'react';
import { Doc, ChatMessage, Provider } from '../types';
import { ArrowUp, ArrowUpRight, Loader2, Sparkles } from 'lucide-react';
import ReactMarkdown from 'react-markdown';

interface MainChatProps {
  messages: ChatMessage[];
  activeDocs: Doc[];
  mode: 'single' | 'multi';
  isTyping: boolean;
  onSendMessage: (msg: string) => void;
  onExportClick: () => void;
  provider: Provider;
}

const CHIPS_SINGLE = [
  "summarize this document",
  "what are the key findings?",
  "list the main topics",
  "extract all dates and events"
];

const CHIPS_MULTI = [
  ...CHIPS_SINGLE.slice(0, 3),
  "compare the documents"
];

export default function MainChat({ messages, activeDocs, mode, isTyping, onSendMessage, onExportClick, provider }: MainChatProps) {
  const [input, setInput] = useState('');
  const endRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isTyping]);

  const handleSend = () => {
    if (!input.trim() || activeDocs.length === 0) return;
    onSendMessage(input);
    setInput('');
    if (textareaRef.current) textareaRef.current.style.height = 'auto';
  };

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const handleInput = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setInput(e.target.value);
    e.target.style.height = 'auto';
    e.target.style.height = `${Math.min(e.target.scrollHeight, 120)}px`;
  };

  const chips = mode === 'multi' ? CHIPS_MULTI : CHIPS_SINGLE;
  const noDocs = activeDocs.length === 0;

  return (
    <div className="flex-1 flex flex-col font-mono bg-[var(--bg-color)] h-full relative">
      <div className="h-14 border-b border-[var(--border-color)] flex items-center px-6 justify-between flex-shrink-0 bg-[var(--surface-color)]/50 backdrop-blur-sm z-10 relative">
        <div className="flex items-center space-x-3">
          <h3 className="font-display font-medium text-base">Chat</h3>
          {!noDocs && (
            <span className={`text-[10px] px-2 py-0.5 rounded-full border ${mode === 'single' ? 'text-docGreen border-docGreen/30 bg-docGreen/10' : 'text-docBlue border-docBlue/30 bg-docBlue/10'}`}>
              {mode === 'single' ? '1 doc selected' : `${activeDocs.length} docs selected`}
            </span>
          )}
        </div>
        <button 
          onClick={onExportClick}
          disabled={messages.length === 0}
          className="text-xs flex items-center space-x-1 opacity-60 hover:opacity-100 transition-opacity disabled:opacity-20"
        >
          <span>export</span>
          <ArrowUpRight size={12} />
        </button>
      </div>

      <div className="flex-1 overflow-y-auto p-6 space-y-6">
        {noDocs ? (
          <div className="h-full flex flex-col items-center justify-center opacity-40">
            <Sparkles size={24} className="mb-4" />
            <p className="text-sm">Select a document to begin.</p>
          </div>
        ) : messages.length === 0 ? (
          <div className="h-full flex flex-col items-center justify-center">
            <div className="space-y-2 max-w-lg w-full">
              {chips.map(chip => (
                <button
                  key={chip}
                  onClick={() => onSendMessage(chip)}
                  className="block w-full text-left px-4 py-3 text-sm border border-[var(--border-color)] bg-[var(--surface-color)] rounded-lg hover:border-[var(--text-color)]/30 hover:bg-[var(--highlight-color)] transition-all"
                >
                  {chip}
                </button>
              ))}
            </div>
          </div>
        ) : (
          <div className="max-w-3xl mx-auto w-full space-y-6">
            {messages.map((m, i) => (
              <div key={i} className={`flex flex-col ${m.role === 'user' ? 'items-end' : 'items-start'}`}>
                <span className="text-[10px] opacity-40 mb-1 ml-1 mr-1">{m.role === 'user' ? 'you' : 'ai'}</span>
                
                {m.role === 'assistant' && activeDocs[0]?.summary && i === 0 ? (
                  // Auto-summary card special layout for first message
                  <div className="bg-[var(--highlight-color)]/50 border border-[var(--border-color)] p-4 rounded-xl text-sm max-w-[85%]">
                    <div className="text-[10px] font-bold opacity-50 mb-2 uppercase tracking-wider">Auto-Summary</div>
                    <p className="mb-3 leading-relaxed">{activeDocs[0].summary}</p>
                    <div className="flex flex-wrap gap-2">
                      {activeDocs[0].highlights?.map((h, j) => (
                        <span key={j} className="text-[10px] px-2 py-1 bg-[var(--surface-color)] border border-[var(--border-color)] rounded-md">
                          {h}
                        </span>
                      ))}
                    </div>
                  </div>
                ) : (
                  <div className={`text-sm px-4 py-3 rounded-xl max-w-[78%] break-words shadow-sm leading-relaxed ${m.role === 'user' ? 'bg-[var(--text-color)] text-[var(--bg-color)]' : 'bg-[var(--surface-color)] border border-[var(--border-color)]'}`}>
                    {m.role === 'user' ? (
                        m.content
                    ) : (
                        <div className="prose prose-sm dark:prose-invert max-w-none text-current">
                          <ReactMarkdown>{m.content}</ReactMarkdown>
                        </div>
                    )}
                  </div>
                )}
              </div>
            ))}
            {isTyping && (
              <div className="flex flex-col items-start">
                 <span className="text-[10px] opacity-40 mb-1 ml-1">ai</span>
                 <div className="px-4 py-3 rounded-xl bg-[var(--surface-color)] border border-[var(--border-color)] shadow-sm flex space-x-1">
                   <div className="w-1.5 h-1.5 rounded-full bg-[var(--text-color)]/40 animate-bounce" style={{ animationDelay: '0ms' }} />
                   <div className="w-1.5 h-1.5 rounded-full bg-[var(--text-color)]/40 animate-bounce" style={{ animationDelay: '150ms' }} />
                   <div className="w-1.5 h-1.5 rounded-full bg-[var(--text-color)]/40 animate-bounce" style={{ animationDelay: '300ms' }} />
                 </div>
              </div>
            )}
            <div ref={endRef} />
          </div>
        )}
      </div>

      <div className="bg-[var(--bg-color)] p-4 border-t border-[var(--border-color)] flex flex-col pt-3">
         <div className="max-w-3xl mx-auto w-full relative">
           <textarea
             ref={textareaRef}
             value={input}
             onChange={handleInput}
             onKeyDown={onKeyDown}
             placeholder={noDocs ? "Select a document..." : "Message DocuMind..."}
             disabled={noDocs || isTyping}
             rows={1}
             className="w-full bg-[var(--surface-color)] border justify-end border-[var(--border-color)] focus:border-[var(--text-color)]/50 focus:ring-0 rounded-xl pl-4 pr-12 py-3.5 text-sm resize-none disabled:opacity-50 disabled:cursor-not-allowed transition-colors font-mono"
           />
           <button
             onClick={handleSend}
             disabled={!input.trim() || noDocs || isTyping}
             className="absolute right-2 bottom-2 p-2 bg-[var(--text-color)] text-[var(--bg-color)] rounded-lg disabled:opacity-30 disabled:hover:scale-100 hover:scale-[1.03] transition-all"
           >
             {isTyping ? <Loader2 size={16} className="animate-spin" /> : <ArrowUp size={16} />}
           </button>
         </div>
      </div>
      
      <div className="h-[20px] pb-1 flex items-center justify-center text-[9px] opacity-30 px-4 bg-[var(--bg-color)]">
        provider: {provider}
      </div>
    </div>
  );
}
