import { X, Download, FileText } from 'lucide-react';

interface ExportModalProps {
  onClose: () => void;
  onExport: (format: 'txt' | 'md' | 'json') => void;
}

export default function ExportModal({ onClose, onExport }: ExportModalProps) {
  return (
    <div className="fixed inset-0 flex items-center justify-center bg-black/40 p-4 font-mono z-50">
      <div className="w-full max-w-[340px] bg-[var(--surface-color)] rounded-xl border border-[var(--border-color)] shadow-xl overflow-hidden relative">
        <button onClick={onClose} className="absolute top-4 right-4 opacity-50 hover:opacity-100">
          <X size={18} />
        </button>
        
        <div className="p-6">
          <div className="flex items-center space-x-2 mb-6">
            <Download size={18} />
            <h2 className="font-display font-medium text-lg">Export Chat</h2>
          </div>
          
          <p className="text-xs opacity-60 mb-6">
            Download your conversation history for the current session.
          </p>

          <div className="space-y-2">
            <button
              onClick={() => onExport('txt')}
              className="w-full flex items-center justify-between p-3 rounded-lg border border-[var(--border-color)] hover:bg-[var(--highlight-color)] transition-colors text-sm"
            >
              <div className="flex items-center space-x-2">
                <FileText size={16} className="opacity-50" />
                <span>Plain Text (.txt)</span>
              </div>
              <span className="text-[10px] opacity-40">Clean Q&A</span>
            </button>
            
            <button
              onClick={() => onExport('md')}
              className="w-full flex items-center justify-between p-3 rounded-lg border border-[var(--border-color)] hover:bg-[var(--highlight-color)] transition-colors text-sm"
            >
              <div className="flex items-center space-x-2">
                <span className="font-bold opacity-50 text-xs w-4 text-center">M↓</span>
                <span>Markdown (.md)</span>
              </div>
              <span className="text-[10px] opacity-40">Formatted</span>
            </button>
            
            <button
              onClick={() => onExport('json')}
              className="w-full flex items-center justify-between p-3 rounded-lg border border-[var(--border-color)] hover:bg-[var(--highlight-color)] transition-colors text-sm"
            >
              <div className="flex items-center space-x-2">
                <span className="font-bold opacity-50 text-xs w-4 text-center">{"{}"}</span>
                <span>JSON (.json)</span>
              </div>
              <span className="text-[10px] opacity-40">Raw Object</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
