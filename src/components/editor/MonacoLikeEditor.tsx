import React, { useState } from 'react';
import { ProjectFile, ProjectStructure } from '../../types';
import { Sidebar } from '../layout/Sidebar';
import { Save, X, Search, Copy, Check, FileCode, Plus } from 'lucide-react';

interface MonacoLikeEditorProps {
  project: ProjectStructure;
  onUpdateProjectFiles: (files: ProjectFile[]) => void;
  id?: string;
}

export function MonacoLikeEditor({
  project,
  onUpdateProjectFiles,
  id,
}: MonacoLikeEditorProps) {
  const [openTabPaths, setOpenTabPaths] = useState<string[]>(
    project.files.slice(0, 4).map((f) => f.path)
  );
  const [activeTabPath, setActiveTabPath] = useState<string>(
    project.files[0]?.path || ''
  );

  const [copied, setCopied] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [showSearch, setShowSearch] = useState(false);

  const activeFile = project.files.find((f) => f.path === activeTabPath) || null;

  const handleSelectFile = (file: ProjectFile) => {
    if (!openTabPaths.includes(file.path)) {
      setOpenTabPaths([...openTabPaths, file.path]);
    }
    setActiveTabPath(file.path);
  };

  const handleCloseTab = (path: string, e: React.MouseEvent) => {
    e.stopPropagation();
    const updated = openTabPaths.filter((p) => p !== path);
    setOpenTabPaths(updated);
    if (activeTabPath === path && updated.length > 0) {
      setActiveTabPath(updated[updated.length - 1]);
    }
  };

  const handleContentChange = (newContent: string) => {
    if (!activeFile) return;
    const updatedFiles = project.files.map((f) =>
      f.path === activeFile.path ? { ...f, content: newContent, modifiedAt: Date.now() } : f
    );
    onUpdateProjectFiles(updatedFiles);
  };

  const handleCreateFile = () => {
    const name = prompt('Enter new file path (e.g., src/services/db.ts):', 'src/newFile.ts');
    if (name && name.trim()) {
      const newFile: ProjectFile = {
        path: name.trim(),
        content: '// New File\n',
        language: name.split('.').pop() || 'plaintext',
      };
      onUpdateProjectFiles([...project.files, newFile]);
      handleSelectFile(newFile);
    }
  };

  const handleDeleteFile = (path: string) => {
    if (confirm(`Delete ${path}?`)) {
      const filtered = project.files.filter((f) => f.path !== path);
      onUpdateProjectFiles(filtered);
      setOpenTabPaths(openTabPaths.filter((p) => p !== path));
      if (activeTabPath === path) {
        setActiveTabPath(filtered[0]?.path || '');
      }
    }
  };

  const handleRenameFile = (oldPath: string) => {
    const newPath = prompt('New path:', oldPath);
    if (newPath && newPath.trim() && newPath !== oldPath) {
      const updated = project.files.map((f) => (f.path === oldPath ? { ...f, path: newPath.trim() } : f));
      onUpdateProjectFiles(updated);
      setOpenTabPaths(openTabPaths.map((p) => (p === oldPath ? newPath.trim() : p)));
      if (activeTabPath === oldPath) setActiveTabPath(newPath.trim());
    }
  };

  const lines = activeFile ? activeFile.content.split('\n') : [];

  return (
    <div id={id} className="min-h-[calc(100vh-4rem)] md:h-[calc(100vh-4rem)] flex flex-col md:flex-row bg-zinc-950 overflow-y-auto md:overflow-hidden">
      {/* Sidebar File Explorer */}
      <Sidebar
        tree={buildTreeFromFiles(project.files)}
        activeFile={activeFile}
        onSelectFile={handleSelectFile}
        onCreateFile={handleCreateFile}
        onDeleteFile={handleDeleteFile}
        onRenameFile={handleRenameFile}
      />

      {/* Editor Center Area */}
      <div className="flex-1 flex flex-col min-h-[400px] md:min-h-0 overflow-hidden bg-zinc-950">
        {/* Open File Tabs Header */}
        <div className="h-10 bg-zinc-900 border-b border-zinc-800 flex items-center overflow-x-auto shrink-0 select-none">
          {openTabPaths.map((path) => {
            const file = project.files.find((f) => f.path === path);
            const isActive = path === activeTabPath;
            if (!file) return null;

            return (
              <div
                key={path}
                onClick={() => setActiveTabPath(path)}
                className={`h-full flex items-center gap-2 px-3.5 border-r border-zinc-800 text-xs font-mono cursor-pointer transition-colors shrink-0 ${
                  isActive
                    ? 'bg-zinc-950 text-emerald-400 font-semibold border-t-2 border-t-emerald-400'
                    : 'text-zinc-400 hover:text-zinc-200 hover:bg-zinc-800/50'
                }`}
              >
                <FileCode size={13} className={isActive ? 'text-emerald-400' : 'text-zinc-500'} />
                <span className="truncate max-w-[140px]">{file.path.split('/').pop()}</span>
                <button
                  onClick={(e) => handleCloseTab(path, e)}
                  className="p-0.5 rounded hover:bg-zinc-800 text-zinc-500 hover:text-zinc-300 ml-1"
                >
                  <X size={12} />
                </button>
              </div>
            );
          })}

          <button
            onClick={handleCreateFile}
            className="p-2 text-zinc-500 hover:text-emerald-400 transition-colors"
            title="Create New File"
          >
            <Plus size={14} />
          </button>
        </div>

        {/* Editor Controls Bar */}
        {activeFile ? (
          <div className="h-9 bg-zinc-900/60 border-b border-zinc-800 px-4 flex items-center justify-between text-xs font-mono text-zinc-400 shrink-0">
            <div className="flex items-center gap-3">
              <span className="text-zinc-200 font-semibold">{activeFile.path}</span>
              <span className="px-2 py-0.5 rounded bg-zinc-800 text-[10px] uppercase text-zinc-400">
                {activeFile.language}
              </span>
              <span className="text-[11px] text-emerald-400 flex items-center gap-1">
                <Save size={12} /> Autosaved
              </span>
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={() => setShowSearch(!showSearch)}
                className="p-1 rounded hover:bg-zinc-800 text-zinc-400 hover:text-white"
                title="Search in file"
              >
                <Search size={14} />
              </button>

              <button
                onClick={() => {
                  navigator.clipboard.writeText(activeFile.content);
                  setCopied(true);
                  setTimeout(() => setCopied(false), 2000);
                }}
                className="px-2 py-1 rounded bg-zinc-800 hover:bg-zinc-700 text-zinc-300 text-[11px] flex items-center gap-1"
              >
                {copied ? <Check size={12} className="text-emerald-400" /> : <Copy size={12} />}
                <span>{copied ? 'Copied' : 'Copy'}</span>
              </button>
            </div>
          </div>
        ) : null}

        {/* Search Input Popover */}
        {showSearch && (
          <div className="p-2 bg-zinc-900 border-b border-zinc-800 flex items-center gap-2 text-xs shrink-0">
            <Search size={14} className="text-zinc-500" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Find in editor..."
              className="flex-1 bg-zinc-950 border border-zinc-800 px-2 py-1 rounded font-mono text-zinc-200 focus:outline-none"
              autoFocus
            />
            <button onClick={() => setShowSearch(false)} className="text-zinc-500 hover:text-zinc-300">
              <X size={14} />
            </button>
          </div>
        )}

        {/* Text Area Code Editor with flex-1 min-h-0 for scrolling */}
        {activeFile ? (
          <div className="flex-1 flex min-h-0 overflow-hidden font-mono text-xs leading-relaxed bg-zinc-950">
            {/* Line numbers column */}
            <div className="w-12 py-3 bg-zinc-950 border-r border-zinc-900 text-right pr-3 select-none text-zinc-600 font-mono space-y-0.5 overflow-hidden shrink-0">
              {lines.map((_, idx) => (
                <div key={idx}>{idx + 1}</div>
              ))}
            </div>

            {/* Editable code text area */}
            <textarea
              value={activeFile.content}
              onChange={(e) => handleContentChange(e.target.value)}
              className="flex-1 p-3 bg-transparent text-zinc-200 focus:outline-none resize-none leading-relaxed font-mono whitespace-pre overflow-auto min-h-0"
              spellCheck={false}
            />
          </div>
        ) : (
          <div className="flex-1 flex items-center justify-center text-zinc-500 text-xs font-mono">
            Select a file to open in Code Editor
          </div>
        )}

        {/* Status Bar Footer */}
        {activeFile && (
          <div className="h-6 bg-zinc-900 border-t border-zinc-800 px-4 flex items-center justify-between text-[11px] font-mono text-zinc-500 select-none shrink-0">
            <div className="flex items-center gap-4">
              <span>Lines: {lines.length}</span>
              <span>Language: {activeFile.language}</span>
            </div>
            <div>UTF-8 | Tab Size: 2</div>
          </div>
        )}
      </div>
    </div>
  );
}

function buildTreeFromFiles(files: ProjectFile[]) {
  const root: any = { name: 'root', path: '', type: 'folder', children: [] };
  for (const file of files) {
    const parts = file.path.split('/');
    let current = root;
    for (let i = 0; i < parts.length; i++) {
      const part = parts[i];
      const isFile = i === parts.length - 1;
      const currentPath = parts.slice(0, i + 1).join('/');
      if (!current.children) current.children = [];
      let existing = current.children.find((c: any) => c.name.toLowerCase() === part.toLowerCase());
      if (!existing) {
        if (isFile) existing = { name: part, path: currentPath, type: 'file', fileRef: file };
        else existing = { name: part, path: currentPath, type: 'folder', children: [] };
        current.children.push(existing);
      }
      current = existing;
    }
  }
  return root;
}
