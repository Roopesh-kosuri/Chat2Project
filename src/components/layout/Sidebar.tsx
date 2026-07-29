import React, { useState } from 'react';
import { FolderTreeNode, ProjectFile } from '../../types';
import { Folder, FolderOpen, FileCode, FileText, ChevronRight, ChevronDown, Plus, Trash2, Edit3, Search, FileJson } from 'lucide-react';

interface SidebarProps {
  tree: FolderTreeNode;
  activeFile: ProjectFile | null;
  onSelectFile: (file: ProjectFile) => void;
  onCreateFile: (parentPath?: string) => void;
  onDeleteFile: (path: string) => void;
  onRenameFile: (oldPath: string) => void;
  id?: string;
}

export function Sidebar({
  tree,
  activeFile,
  onSelectFile,
  onCreateFile,
  onDeleteFile,
  onRenameFile,
  id,
}: SidebarProps) {
  const [searchQuery, setSearchQuery] = useState('');

  return (
    <aside id={id} className="w-full md:w-64 h-56 md:h-full bg-zinc-950/90 border-b md:border-b-0 md:border-r border-zinc-800/80 flex flex-col select-none shrink-0">
      {/* Search & Actions Header */}
      <div className="p-3 border-b border-zinc-800/80 flex items-center gap-2">
        <div className="relative flex-1">
          <Search size={14} className="absolute left-2.5 top-2.5 text-zinc-500" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Filter files..."
            className="w-full pl-8 pr-3 py-1.5 rounded-lg bg-zinc-900 border border-zinc-800 text-xs text-zinc-200 placeholder-zinc-500 focus:outline-none focus:border-emerald-500/50"
          />
        </div>
        <button
          onClick={() => onCreateFile('')}
          className="p-1.5 rounded-lg bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 text-zinc-400 hover:text-emerald-400 transition-colors"
          title="New File"
        >
          <Plus size={16} />
        </button>
      </div>

      {/* Tree View */}
      <div className="flex-1 overflow-y-auto p-2 space-y-0.5 text-xs">
        {tree.children && tree.children.length > 0 ? (
          tree.children.map((child) => (
            <TreeNode
              key={child.path}
              node={child}
              activeFile={activeFile}
              onSelectFile={onSelectFile}
              onDeleteFile={onDeleteFile}
              onRenameFile={onRenameFile}
              searchQuery={searchQuery.toLowerCase()}
            />
          ))
        ) : (
          <div className="p-4 text-center text-zinc-500 text-xs">No files found</div>
        )}
      </div>
    </aside>
  );
}

interface TreeNodeProps {
  node: FolderTreeNode;
  activeFile: ProjectFile | null;
  onSelectFile: (file: ProjectFile) => void;
  onDeleteFile: (path: string) => void;
  onRenameFile: (oldPath: string) => void;
  searchQuery: string;
  key?: React.Key;
}

function TreeNode({
  node,
  activeFile,
  onSelectFile,
  onDeleteFile,
  onRenameFile,
  searchQuery,
}: TreeNodeProps) {
  const [isOpen, setIsOpen] = useState(true);

  if (searchQuery && node.type === 'file' && !node.name.toLowerCase().includes(searchQuery)) {
    return null;
  }

  const isFolder = node.type === 'folder';
  const isSelected = activeFile && activeFile.path.toLowerCase() === node.path.toLowerCase();

  const getFileIcon = (fileName: string) => {
    if (fileName.endsWith('.json')) return <FileJson size={14} className="text-amber-400" />;
    if (fileName.endsWith('.tsx') || fileName.endsWith('.ts')) return <FileCode size={14} className="text-blue-400" />;
    if (fileName.endsWith('.py')) return <FileCode size={14} className="text-emerald-400" />;
    if (fileName.endsWith('.md')) return <FileText size={14} className="text-purple-400" />;
    return <FileText size={14} className="text-zinc-400" />;
  };

  return (
    <div className="space-y-0.5">
      <div
        onClick={() => {
          if (isFolder) setIsOpen(!isOpen);
          else if (node.fileRef) onSelectFile(node.fileRef);
        }}
        className={`group flex items-center justify-between px-2 py-1.5 rounded-lg cursor-pointer transition-colors ${
          isSelected
            ? 'bg-emerald-500/15 text-emerald-300 font-medium border border-emerald-500/20'
            : 'text-zinc-300 hover:bg-zinc-900 hover:text-zinc-100'
        }`}
      >
        <div className="flex items-center gap-2 truncate">
          {isFolder ? (
            <>
              <span className="text-zinc-500">
                {isOpen ? <ChevronDown size={14} /> : <ChevronRight size={14} />}
              </span>
              {isOpen ? (
                <FolderOpen size={14} className="text-amber-400/90" />
              ) : (
                <Folder size={14} className="text-amber-400/90" />
              )}
            </>
          ) : (
            <>
              <span className="ml-4">{getFileIcon(node.name)}</span>
            </>
          )}
          <span className="truncate">{node.name}</span>
        </div>

        {/* Quick hover actions for file */}
        {!isFolder && (
          <div className="hidden group-hover:flex items-center gap-1">
            <button
              onClick={(e) => {
                e.stopPropagation();
                onRenameFile(node.path);
              }}
              className="p-1 hover:text-blue-400 text-zinc-500"
              title="Rename"
            >
              <Edit3 size={12} />
            </button>
            <button
              onClick={(e) => {
                e.stopPropagation();
                onDeleteFile(node.path);
              }}
              className="p-1 hover:text-rose-400 text-zinc-500"
              title="Delete"
            >
              <Trash2 size={12} />
            </button>
          </div>
        )}
      </div>

      {isFolder && isOpen && node.children && (
        <div className="pl-3 border-l border-zinc-800/60 ml-2 space-y-0.5">
          {node.children.map((child) => (
            <TreeNode
              key={child.path}
              node={child}
              activeFile={activeFile}
              onSelectFile={onSelectFile}
              onDeleteFile={onDeleteFile}
              onRenameFile={onRenameFile}
              searchQuery={searchQuery}
            />
          ))}
        </div>
      )}
    </div>
  );
}
