export interface Doc {
  id: string;
  name: string;
  base64?: string;
  text?: string;
  status: 'loading' | 'summarizing' | 'ready';
  summary?: string;
  highlights?: string[];
  file: File;
}

export type Provider = 'anthropic' | 'openai';

export interface ChatMessage {
  role: 'user' | 'assistant';
  content: string;
}

export interface AppState {
  apiKey: string;
  provider: Provider;
  docs: Doc[];
  activeDocId: string | null;
  selectedDocIds: string[];
  chatHistory: Record<string, ChatMessage[]>; // keyed by single docId or 'multi'
  mode: 'single' | 'multi';
  isLoading: boolean;
}
