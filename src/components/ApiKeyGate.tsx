import React, { useState } from 'react';
import { Provider } from '../types';
import { Key, Eye, EyeOff, Code, FileText, ArrowRight } from 'lucide-react';

interface ApiKeyGateProps {
  onSave: (key: string, provider: Provider) => void;
}

export default function ApiKeyGate({ onSave }: ApiKeyGateProps) {
  const [provider, setProvider] = useState<Provider>('anthropic');
  const [apiKey, setApiKey] = useState('');
  const [showKey, setShowKey] = useState(false);

  const isValidFormat = provider === 'anthropic' 
    ? apiKey.startsWith('sk-ant-') 
    : apiKey.startsWith('sk-');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (isValidFormat && apiKey.trim().length > 10) {
      onSave(apiKey.trim(), provider);
    }
  };

  return (
    <div className="fixed inset-0 flex items-center justify-center bg-[var(--bg-color)] p-4 font-mono">
      <div className="w-full max-w-[340px] bg-[var(--surface-color)] rounded-xl border border-[var(--border-color)] p-6 shadow-sm">
        
        <div className="flex items-center space-x-2 mb-8 justify-center">
          <div className="w-8 h-8 rounded-lg bg-[var(--text-color)] text-[var(--bg-color)] flex items-center justify-center">
            <FileText size={18} />
          </div>
          <h1 className="font-display font-medium text-2xl tracking-tight">DocuMind</h1>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="flex p-1 bg-[var(--highlight-color)] rounded-lg">
            <button
              type="button"
              onClick={() => setProvider('anthropic')}
              className={`flex-1 py-1.5 text-sm rounded-md transition-all ${provider === 'anthropic' ? 'bg-[var(--surface-color)] shadow-sm' : 'opacity-60 hover:opacity-100'}`}
            >
              Anthropic
            </button>
            <button
              type="button"
              onClick={() => setProvider('openai')}
              className={`flex-1 py-1.5 text-sm rounded-md transition-all ${provider === 'openai' ? 'bg-[var(--surface-color)] shadow-sm' : 'opacity-60 hover:opacity-100'}`}
            >
              OpenAI
            </button>
          </div>

          <div className="space-y-2">
            <label className="text-sm font-medium opacity-80 pl-1 block">API Key required</label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none opacity-40">
                <Key size={16} />
              </div>
              <input
                type={showKey ? 'text' : 'password'}
                value={apiKey}
                onChange={(e) => setApiKey(e.target.value)}
                className="w-full pl-9 pr-10 py-2.5 bg-[var(--highlight-color)] border border-[var(--border-color)] rounded-lg text-sm focus:outline-none focus:border-[var(--text-color)] focus:ring-1 focus:ring-[var(--text-color)] transition-all"
                placeholder={provider === 'anthropic' ? 'sk-ant-...' : 'sk-...'}
                autoComplete="off"
              />
              <button
                type="button"
                onClick={() => setShowKey(!showKey)}
                className="absolute inset-y-0 right-0 pr-3 flex items-center opacity-40 hover:opacity-100"
              >
                {showKey ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            </div>
            {apiKey && !isValidFormat && (
              <p className="text-xs text-red-500 pl-1">Invalid key format for {provider}</p>
            )}
          </div>

          <button
            type="submit"
            disabled={!isValidFormat || apiKey.length < 10}
            className="w-full flex items-center justify-center space-x-2 py-2.5 bg-[var(--text-color)] text-[var(--bg-color)] rounded-lg text-sm font-medium hover:opacity-90 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
          >
            <span>Start Session</span>
            <ArrowRight size={16} />
          </button>
        </form>

        <div className="mt-6 pt-6 border-t border-[var(--border-color)] space-y-4">
          <p className="text-xs opacity-60 leading-relaxed">
            <strong className="font-medium text-[var(--text-color)]">Privacy first.</strong> Your key stays in your browser memory only. It's never stored or logged, and is cleared when you refresh.
          </p>
          <div className="flex items-center space-x-3 text-xs">
            <a 
              href={provider === 'anthropic' ? 'https://console.anthropic.com/settings/keys' : 'https://platform.openai.com/api-keys'} 
              target="_blank" 
              rel="noreferrer"
              className="flex items-center space-x-1 opacity-60 hover:opacity-100 hover:underline"
            >
              <Code size={14} />
              <span>Get {provider === 'anthropic' ? 'Claude' : 'OpenAI'} Key</span>
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}
