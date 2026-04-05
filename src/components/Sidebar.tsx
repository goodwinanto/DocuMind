import React, { useRef, useState } from 'react';
import { Doc, Provider } from '../types';
import { UploadCloud, File as FileIcon, X, CheckCircle, Loader2 } from 'lucide-react';

interface SidebarProps {
  docs: Doc[];
  setDocs: React.Dispatch<React.SetStateAction<Doc[]>>;
  activeDocId: string | null;
  setActiveDocId: (id: string | null) => void;
  selectedDocIds: string[];
  setSelectedDocIds: React.Dispatch<React.SetStateAction<string[]>>;
  mode: 'single' | 'multi';
  setMode: (mode: 'single' | 'multi') => void;
  onFileUpload: (files: FileList) => void;
  provider: Provider;
  onChangeKeyClick: () => void;
}

export default function Sidebar({
  docs, setDocs, activeDocId, setActiveDocId, selectedDocIds, setSelectedDocIds,
  mode, setMode, onFileUpload, provider, onChangeKeyClick
}: SidebarProps) {
  const [isDragging, setIsDragging] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setIsDragging(true);
    } else if (e.type === 'dragleave') {
      setIsDragging(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      onFileUpload(e.dataTransfer.files);
    }
  };

  const removeDoc = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setDocs(docs => docs.filter(d => d.id !== id));
    if (activeDocId === id) setActiveDocId(null);
    setSelectedDocIds(ids => ids.filter(sid => sid !== id));
  };

  const toggleDocSelection = (id: string) => {
    setSelectedDocIds(prev => 
      prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id]
    );
  };

  return (
    <div className="w-[248px] border-r border-[var(--border-color)] bg-[var(--surface-color)] flex flex-col h-full font-mono text-sm max-w-[248px] min-w-[248px]">
      <div className="p-4 border-b border-[var(--border-color)] flex justify-between items-center">
        <h2 className="font-display font-semibold text-lg tracking-tight">DocuMind</h2>
        <div 
          onClick={onChangeKeyClick}
          className="w-2.5 h-2.5 rounded-full bg-docGreen cursor-pointer hover:scale-125 transition-transform" 
          title={`Active Provider: ${provider}. Click to change.`}
        />
      </div>

      <div className="p-4 border-b border-[var(--border-color)]">
        <div
          className={`border-2 border-dashed rounded-lg p-4 text-center cursor-pointer transition-colors ${isDragging ? 'border-[var(--text-color)] bg-[var(--highlight-color)]' : 'border-[var(--border-color)] hover:border-[var(--text-color)]/30'}`}
          onDragEnter={handleDrag} onDragLeave={handleDrag} onDragOver={handleDrag} onDrop={handleDrop}
          onClick={() => fileInputRef.current?.click()}
        >
          <UploadCloud className="mx-auto mb-2 opacity-50" size={20} />
          <p className="text-xs opacity-60">Upload PDFs</p>
          <input
            type="file"
            ref={fileInputRef}
            className="hidden"
            accept="application/pdf"
            multiple
            onChange={(e) => {
              if (e.target.files) onFileUpload(e.target.files);
              e.target.value = '';
            }}
          />
        </div>
      </div>

      <div className="flex p-2 bg-[var(--highlight-color)] m-4 rounded-lg">
        <button
          className={`flex-1 py-1 text-xs rounded-md transition-all ${mode === 'single' ? 'bg-[var(--surface-color)] shadow-sm font-medium' : 'opacity-60'}`}
          onClick={() => setMode('single')}
        >
          Single
        </button>
        <button
          className={`flex-1 py-1 text-xs rounded-md transition-all ${mode === 'multi' ? 'bg-[var(--surface-color)] shadow-sm font-medium' : 'opacity-60'}`}
          onClick={() => setMode('multi')}
        >
          Multi-Doc
        </button>
      </div>

      <div className="flex-1 overflow-y-auto px-4 space-y-2">
        {docs.map(doc => {
          const isActive = mode === 'single' && activeDocId === doc.id;
          const isSelected = mode === 'multi' && selectedDocIds.includes(doc.id);

          return (
            <div
              key={doc.id}
              onClick={() => mode === 'single' ? setActiveDocId(doc.id) : toggleDocSelection(doc.id)}
              className={`group flex items-center p-2 rounded-lg cursor-pointer border hover:border-[var(--text-color)]/30 transition-all
                ${isActive || isSelected ? 'bg-[var(--highlight-color)] border-[var(--text-color)]/20' : 'border-transparent'}
              `}
            >
              {mode === 'multi' && (
                <div className={`w-4 h-4 mr-2 rounded-sm border flex items-center justify-center transition-colors ${isSelected ? 'bg-docGreen border-docGreen text-white' : 'border-[var(--border-color)]'}`}>
                  {isSelected && <CheckCircle size={12} />}
                </div>
              )}
              
              <div className="w-6 h-6 mr-2 rounded bg-docPdf/10 text-docPdf flex items-center justify-center flex-shrink-0">
                <FileIcon size={12} />
              </div>
              
              <div className="flex-1 min-w-0 pr-2">
                <p className="truncate text-xs font-medium">{doc.name}</p>
                <p className="text-[10px] opacity-50 flex items-center">
                  {doc.status === 'loading' && <><Loader2 size={10} className="animate-spin mr-1"/> loading</>}
                  {doc.status === 'summarizing' && <><Loader2 size={10} className="animate-spin mr-1"/> summarizing</>}
                  {doc.status === 'ready' && 'ready'}
                </p>
              </div>

              <button
                onClick={(e) => removeDoc(doc.id, e)}
                className="opacity-0 group-hover:opacity-60 hover:!opacity-100 p-1"
              >
                <X size={14} />
              </button>
            </div>
          );
        })}
        {docs.length === 0 && (
          <p className="text-xs text-center opacity-40 mt-8">No documents uploaded.</p>
        )}
      </div>

      <div className="p-4 border-t border-[var(--border-color)] text-[10px] opacity-40 text-center leading-relaxed">
        session only · key clears on refresh
      </div>
    </div>
  );
}
