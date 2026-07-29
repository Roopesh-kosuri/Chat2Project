import React, { useState, useEffect } from 'react';
import { ActiveTab, ProjectFile, ProjectStructure } from '../../types';
import { Search, FileCode, Sparkles, Download, LayoutDashboard, Settings, History, Command, X } from 'lucide-react';

interface CommandPaletteModalProps {
  isOpen: boolean;
  onClose: () => void;
  activeProject: ProjectStructure | null;
  onSelectFile: (file: ProjectFile) => void;
  onNavigateTab: (tab: ActiveTab) => void;
  onExport: () => void;
  onLoadSample: (sampleId: string) => void;
  id?: string;
}

export function CommandPaletteModal({
  isOpen,
  onClose,
  activeProject,
  onSelectFile,
  onNavigateTab,
  onExport,
  onLoadSample,
  id,
}: CommandPaletteModalProps) {
  const [query, setQuery] = useState('');

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && (e.key === 'k' || e.key === 'p')) {
        e.preventDefault();
        if (isOpen) onClose();
        else setQuery('');
      } else if (e.key === 'Escape' && isOpen) {
        onClose();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const files = activeProject ? activeProject.files : [];
  const filteredFiles = files.filter((f) => f.path.toLowerCase().includes(query.toLowerCase()));

  return (
    <div
      id={id}
      className="fixed inset-0 z-50 bg-zinc-950/80 backdrop-blur-md flex items-start justify-center pt-20 px-4"
      onClick={onClose}
    >
      <div
        className="w-full max-w-xl rounded-2xl bg-zinc-900 border border-zinc-800 shadow-2xl overflow-hidden flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Search Input Bar */}
        <div className="p-4 border-b border-zinc-800/80 flex items-center gap-3">
          <Search size={18} className="text-zinc-400" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search files or type a command (e.g. export, dashboard, sample)..."
            className="w-full bg-transparent text-sm text-zinc-100 placeholder-zinc-500 focus:outline-none"
            autoFocus
          />
          <button onClick={onClose} className="text-zinc-500 hover:text-zinc-300">
            <X size={16} />
          </button>
        </div>

        {/* Command List */}
        <div className="max-h-96 overflow-y-auto p-2 space-y-1 text-xs">
          {/* File search results if active project exists */}
          {filteredFiles.length > 0 && (
            <div className="mb-2">
              <div className="px-3 py-1 text-[10px] font-mono text-zinc-500 uppercase tracking-wider">
                Files ({filteredFiles.length})
              </div>
              {filteredFiles.map((f) => (
                <button
                  key={f.path}
                  onClick={() => {
                    onSelectFile(f);
                    onNavigateTab('editor');
                    onClose();
                  }}
                  className="w-full flex items-center justify-between px-3 py-2 rounded-xl text-left hover:bg-zinc-800 text-zinc-200 transition-colors"
                >
                  <div className="flex items-center gap-2">
                    <FileCode size={14} className="text-blue-400" />
                    <span className="font-mono">{f.path}</span>
                  </div>
                  <span className="text-[10px] text-zinc-500 font-mono">Open in Editor</span>
                </button>
              ))}
            </div>
          )}

          {/* System Commands */}
          <div>
            <div className="px-3 py-1 text-[10px] font-mono text-zinc-500 uppercase tracking-wider">
              System Actions
            </div>

            <button
              onClick={() => {
                onNavigateTab('import');
                onClose();
              }}
              className="w-full flex items-center justify-between px-3 py-2 rounded-xl hover:bg-zinc-800 text-zinc-200"
            >
              <div className="flex items-center gap-2">
                <Sparkles size={14} className="text-emerald-400" />
                <span>Import New AI Conversation</span>
              </div>
              <kbd className="px-1.5 py-0.5 rounded bg-zinc-800 text-[10px] font-mono text-zinc-400">Ctrl+I</kbd>
            </button>

            <button
              onClick={() => {
                onNavigateTab('dashboard');
                onClose();
              }}
              className="w-full flex items-center gap-2 px-3 py-2 rounded-xl hover:bg-zinc-800 text-zinc-200"
            >
              <LayoutDashboard size={14} className="text-blue-400" />
              <span>Go to Dashboard</span>
            </button>

            {activeProject && (
              <button
                onClick={() => {
                  onExport();
                  onClose();
                }}
                className="w-full flex items-center gap-2 px-3 py-2 rounded-xl hover:bg-zinc-800 text-zinc-200"
              >
                <Download size={14} className="text-purple-400" />
                <span>Export Project as ZIP</span>
              </button>
            )}

            <button
              onClick={() => {
                onLoadSample('deepseek-react-dashboard');
                onClose();
              }}
              className="w-full flex items-center justify-between px-3 py-2 rounded-xl hover:bg-zinc-800 text-zinc-200"
            >
              <div className="flex items-center gap-2">
                <Sparkles size={14} className="text-amber-400" />
                <span>Load Sample: DeepSeek React Dashboard</span>
              </div>
              <span className="text-[10px] text-amber-400 font-mono">Demo</span>
            </button>

            <button
              onClick={() => {
                onNavigateTab('history');
                onClose();
              }}
              className="w-full flex items-center gap-2 px-3 py-2 rounded-xl hover:bg-zinc-800 text-zinc-200"
            >
              <History size={14} className="text-zinc-400" />
              <span>View Import History</span>
            </button>

            <button
              onClick={() => {
                onNavigateTab('settings');
                onClose();
              }}
              className="w-full flex items-center gap-2 px-3 py-2 rounded-xl hover:bg-zinc-800 text-zinc-200"
            >
              <Settings size={14} className="text-zinc-400" />
              <span>Open Application Settings</span>
            </button>
          </div>
        </div>

        {/* Footer */}
        <div className="p-3 bg-zinc-950/60 border-t border-zinc-800/80 text-[11px] text-zinc-500 flex justify-between font-mono">
          <span>
            <kbd className="px-1 py-0.5 rounded bg-zinc-800 text-zinc-400">Esc</kbd> to close
          </span>
          <span>Chat2Project Quick Palette</span>
        </div>
      </div>
    </div>
  );
}
