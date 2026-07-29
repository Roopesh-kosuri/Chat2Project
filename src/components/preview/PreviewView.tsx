import React, { useState } from 'react';
import { ActiveTab, FolderTreeNode, ProjectFile, ProjectStructure } from '../../types';
import { StatsBanner } from '../common/StatsBanner';
import { GlassCard } from '../common/GlassCard';
import { Sidebar } from '../layout/Sidebar';
import { validateProject, autoGeneratePackageJson, autoGenerateReadme } from '../../validators/projectValidator';
import { Code2, Download, AlertTriangle, Wrench, FileCode, Copy, Check, Edit3, Trash2, Plus } from 'lucide-react';

interface PreviewViewProps {
  project: ProjectStructure;
  onUpdateProjectFiles: (updatedFiles: ProjectFile[]) => void;
  onNavigateTab: (tab: ActiveTab) => void;
  onOpenExportModal: () => void;
  id?: string;
}

export function PreviewView({
  project,
  onUpdateProjectFiles,
  onNavigateTab,
  onOpenExportModal,
  id,
}: PreviewViewProps) {
  const [selectedFile, setSelectedFile] = useState<ProjectFile | null>(project.files[0] || null);
  const [copied, setCopied] = useState(false);

  const { issues, stats } = validateProject(project.files);

  const handleCopyCode = () => {
    if (selectedFile) {
      navigator.clipboard.writeText(selectedFile.content);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const handleCreateFile = (parentPath = '') => {
    const filename = prompt('Enter new file path (e.g., src/utils/helpers.ts):', parentPath ? `${parentPath}/` : 'src/newFile.ts');
    if (filename && filename.trim()) {
      const newFile: ProjectFile = {
        path: filename.trim(),
        content: '',
        language: filename.split('.').pop() || 'plaintext',
        confidence: 1,
      };
      onUpdateProjectFiles([...project.files, newFile]);
      setSelectedFile(newFile);
    }
  };

  const handleDeleteFile = (pathToDelete: string) => {
    if (confirm(`Are you sure you want to delete ${pathToDelete}?`)) {
      const filtered = project.files.filter((f) => f.path !== pathToDelete);
      onUpdateProjectFiles(filtered);
      if (selectedFile?.path === pathToDelete) {
        setSelectedFile(filtered[0] || null);
      }
    }
  };

  const handleRenameFile = (oldPath: string) => {
    const newPath = prompt('Enter new file path:', oldPath);
    if (newPath && newPath.trim() && newPath !== oldPath) {
      const updated = project.files.map((f) => (f.path === oldPath ? { ...f, path: newPath.trim() } : f));
      onUpdateProjectFiles(updated);
      if (selectedFile?.path === oldPath) {
        setSelectedFile(updated.find((f) => f.path === newPath.trim()) || null);
      }
    }
  };

  const handleAutoFixMissingPkgJson = () => {
    const pkgFile = autoGeneratePackageJson(project.files, project.name);
    onUpdateProjectFiles([...project.files, pkgFile]);
  };

  const handleAutoFixReadme = () => {
    const readmeFile = autoGenerateReadme(project.files, project.name, project.description);
    onUpdateProjectFiles([...project.files, readmeFile]);
  };

  return (
    <div id={id} className="min-h-[calc(100vh-4rem)] md:h-[calc(100vh-4rem)] flex flex-col bg-zinc-950 overflow-y-auto md:overflow-hidden">
      {/* Top Banner & Stats */}
      <div className="p-4 bg-zinc-950 border-b border-zinc-800 space-y-3 shrink-0">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-xl font-bold text-zinc-100 font-mono flex items-center gap-2">
              <Code2 size={20} className="text-emerald-400" /> {project.name}
            </h1>
            <p className="text-xs text-zinc-400 mt-0.5 max-w-xl truncate font-mono">
              {project.description || 'Project Overview'}
            </p>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={() => handleCreateFile()}
              className="px-3.5 py-1.5 rounded-lg bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 text-xs font-mono text-zinc-200 transition-colors flex items-center gap-2"
            >
              <Plus size={14} className="text-emerald-400" />
              <span>Add File</span>
            </button>

            <button
              onClick={onOpenExportModal}
              className="px-4 py-1.5 rounded-lg bg-emerald-500 text-zinc-950 font-bold text-xs hover:bg-emerald-400 transition-all flex items-center gap-2 shadow-sm"
            >
              <Download size={14} />
              <span>Export Project</span>
            </button>
          </div>
        </div>

        {/* Validation Issues Alert Banner */}
        {issues.length > 0 && (
          <div className="p-2.5 rounded-xl bg-amber-500/10 border border-amber-500/20 text-xs flex flex-wrap items-center justify-between gap-3 font-mono">
            <div className="flex items-center gap-2 text-amber-300">
              <AlertTriangle size={15} className="text-amber-400 shrink-0" />
              <span>
                Found <strong>{issues.length} missing configuration items</strong> ({issues.map((i) => i.message).join(', ')}).
              </span>
            </div>

            <div className="flex items-center gap-2">
              {!project.files.some((f) => f.path.toLowerCase() === 'package.json') && (
                <button
                  onClick={handleAutoFixMissingPkgJson}
                  className="px-2 py-1 rounded bg-amber-500/20 hover:bg-amber-500/30 text-amber-200 font-mono text-[11px] border border-amber-500/30 transition-colors flex items-center gap-1"
                >
                  <Wrench size={12} /> Add package.json
                </button>
              )}

              {!project.files.some((f) => f.path.toLowerCase() === 'readme.md') && (
                <button
                  onClick={handleAutoFixReadme}
                  className="px-2 py-1 rounded bg-zinc-800 hover:bg-zinc-700 text-zinc-300 font-mono text-[11px] border border-zinc-700 transition-colors"
                >
                  Add README.md
                </button>
              )}
            </div>
          </div>
        )}

        <StatsBanner stats={stats} />
      </div>

      {/* Main Structural Explorer View */}
      <div className="flex-1 flex flex-col md:flex-row min-h-0 overflow-y-auto md:overflow-hidden">
        {/* Left Side: Directory & File Tree Explorer */}
        <Sidebar
          tree={buildTreeFromFiles(project.files)}
          activeFile={selectedFile}
          onSelectFile={setSelectedFile}
          onCreateFile={handleCreateFile}
          onDeleteFile={handleDeleteFile}
          onRenameFile={handleRenameFile}
        />

        {/* Right Side: Architectural File Inspector & Structure Breakdown */}
        <main className="flex-1 p-6 bg-zinc-950 overflow-y-auto space-y-6">
          {selectedFile ? (
            <div className="space-y-6 max-w-4xl">
              {/* File Detail Header */}
              <div className="p-5 rounded-2xl bg-zinc-900 border border-zinc-800 flex flex-wrap items-center justify-between gap-4">
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <FileCode size={20} className="text-blue-400" />
                    <h2 className="text-base font-bold font-mono text-zinc-100">{selectedFile.path}</h2>
                    <span className="px-2.5 py-0.5 rounded-full bg-zinc-800 border border-zinc-700 text-[10px] text-zinc-300 uppercase font-mono">
                      {selectedFile.language}
                    </span>
                  </div>
                  <p className="text-xs text-zinc-400 font-mono">
                    {selectedFile.content.split('\n').length} lines &bull; {(new Blob([selectedFile.content]).size / 1024).toFixed(1)} KB &bull; Included in build bundle
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    onClick={() => onNavigateTab('editor')}
                    className="px-4 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-zinc-950 font-bold text-xs font-mono transition-all flex items-center gap-2 shadow-md shadow-emerald-500/10"
                  >
                    <Code2 size={16} />
                    <span>Open in Code Editor</span>
                  </button>
                </div>
              </div>

              {/* Quick Structural Outline & Code Snapshot */}
              <div className="p-5 rounded-2xl bg-zinc-900/60 border border-zinc-800/80 space-y-4">
                <div className="flex items-center justify-between border-b border-zinc-800 pb-3">
                  <h3 className="text-xs font-bold uppercase tracking-wider font-mono text-zinc-300">
                    Structure Snapshot
                  </h3>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={handleCopyCode}
                      className="px-2.5 py-1 rounded-lg bg-zinc-800 hover:bg-zinc-700 text-zinc-300 text-xs font-mono transition-colors flex items-center gap-1.5"
                    >
                      {copied ? <Check size={13} className="text-emerald-400" /> : <Copy size={13} />}
                      <span>{copied ? 'Copied' : 'Copy Path'}</span>
                    </button>
                    <button
                      onClick={() => handleRenameFile(selectedFile.path)}
                      className="p-1.5 rounded-lg bg-zinc-800 hover:bg-zinc-700 text-zinc-400 hover:text-white transition-colors"
                      title="Rename File"
                    >
                      <Edit3 size={14} />
                    </button>
                    <button
                      onClick={() => handleDeleteFile(selectedFile.path)}
                      className="p-1.5 rounded-lg bg-zinc-800 hover:bg-zinc-700 text-zinc-400 hover:text-rose-400 transition-colors"
                      title="Delete File"
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                </div>

                {/* Readonly Code Preview Snippet (First 18 lines) */}
                <div className="relative rounded-xl bg-zinc-950 p-4 font-mono text-xs text-zinc-300 border border-zinc-800/60 overflow-hidden">
                  <pre className="whitespace-pre overflow-x-auto select-text leading-relaxed">
                    <code>
                      {selectedFile.content.split('\n').slice(0, 18).join('\n')}
                      {selectedFile.content.split('\n').length > 18 && '\n\n... (file truncated in structure view - open editor to edit)'}
                    </code>
                  </pre>
                  {selectedFile.content.split('\n').length > 18 && (
                    <div className="absolute inset-x-0 bottom-0 h-12 bg-gradient-to-t from-zinc-950 to-transparent pointer-events-none" />
                  )}
                </div>
              </div>
            </div>
          ) : (
            <div className="p-8 rounded-2xl bg-zinc-900/40 border border-zinc-800/80 text-center space-y-3">
              <FileCode size={32} className="mx-auto text-zinc-600" />
              <h3 className="text-sm font-semibold text-zinc-300">Select a file from the tree</h3>
              <p className="text-xs text-zinc-500 max-w-md mx-auto">
                Explore the project directory hierarchy on the left to inspect file sizes, line counts, and architecture organization.
              </p>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}

function buildTreeFromFiles(files: ProjectFile[]): FolderTreeNode {
  const root: FolderTreeNode = { name: 'root', path: '', type: 'folder', children: [] };

  for (const file of files) {
    const parts = file.path.split('/');
    let current = root;

    for (let i = 0; i < parts.length; i++) {
      const part = parts[i];
      const isFile = i === parts.length - 1;
      const currentPath = parts.slice(0, i + 1).join('/');

      if (!current.children) current.children = [];

      let existing = current.children.find((c) => c.name.toLowerCase() === part.toLowerCase());

      if (!existing) {
        if (isFile) {
          existing = {
            name: part,
            path: currentPath,
            type: 'file',
            language: file.language,
            fileRef: file,
          };
        } else {
          existing = { name: part, path: currentPath, type: 'folder', children: [] };
        }
        current.children.push(existing);
      }
      current = existing;
    }
  }

  return root;
}
