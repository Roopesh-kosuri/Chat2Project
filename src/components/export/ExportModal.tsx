import React, { useState } from 'react';
import { ProjectFile, ProjectStructure } from '../../types';
import { exportAsZip, downloadZip, exportToLocalFolder, generateGitInitFiles, openInIde } from '../../generator/projectGenerator';
import { Download, FolderDown, GitBranch, Code2, Check, AlertCircle, X, Terminal } from 'lucide-react';

interface ExportModalProps {
  isOpen: boolean;
  onClose: () => void;
  project: ProjectStructure | null;
  onAddGitFiles?: (gitFiles: ProjectFile[]) => void;
  id?: string;
}

export function ExportModal({
  isOpen,
  onClose,
  project,
  onAddGitFiles,
  id,
}: ExportModalProps) {
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const [isExporting, setIsExporting] = useState(false);

  if (!isOpen || !project) return null;

  const handleDownloadZip = async () => {
    setIsExporting(true);
    setStatusMsg('Generating DEFLATE compressed ZIP archive...');
    try {
      const blob = await exportAsZip(project.files, project.name);
      downloadZip(blob, `${project.name.toLowerCase().replace(/[^a-z0-9-]/g, '-')}.zip`);
      setStatusMsg('ZIP downloaded successfully!');
    } catch (err: any) {
      setStatusMsg(`Export error: ${err.message}`);
    } finally {
      setIsExporting(false);
    }
  };

  const handleExportLocalFolder = async () => {
    setIsExporting(true);
    setStatusMsg('Opening Folder Picker...');
    const result = await exportToLocalFolder(project.files);
    setStatusMsg(result.message);
    setIsExporting(false);
  };

  const handleGenerateGitRepo = () => {
    const gitFiles = generateGitInitFiles();
    if (onAddGitFiles) {
      onAddGitFiles(gitFiles);
      setStatusMsg('Added .gitignore and Git repository files to project!');
    }
  };

  return (
    <div
      id={id}
      className="fixed inset-0 z-50 bg-zinc-950/80 backdrop-blur-md flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div
        className="w-full max-w-lg rounded-3xl bg-zinc-900 border border-zinc-800 shadow-2xl p-6 space-y-6 relative"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-zinc-800 pb-4">
          <div>
            <h2 className="text-lg font-bold text-zinc-100 flex items-center gap-2">
              <Download size={20} className="text-emerald-400" /> Export Software Project
            </h2>
            <p className="text-xs text-zinc-400 mt-0.5">
              Export <span className="text-zinc-200 font-semibold">{project.name}</span> ({project.files.length} files)
            </p>
          </div>

          <button onClick={onClose} className="p-1 text-zinc-500 hover:text-zinc-300">
            <X size={18} />
          </button>
        </div>

        {statusMsg && (
          <div className="p-3 rounded-xl bg-zinc-950 border border-zinc-800 text-xs text-zinc-300 flex items-center gap-2 font-mono">
            <Check size={14} className="text-emerald-400" />
            <span>{statusMsg}</span>
          </div>
        )}

        {/* Export Action Cards */}
        <div className="space-y-3">
          {/* Action 1: Download ZIP */}
          <div
            onClick={handleDownloadZip}
            className="p-4 rounded-2xl bg-zinc-950/80 border border-zinc-800 hover:border-emerald-500/50 hover:bg-zinc-950 cursor-pointer transition-all flex items-center justify-between group"
          >
            <div className="flex items-center gap-3">
              <div className="p-2.5 rounded-xl bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 group-hover:scale-105 transition-transform">
                <Download size={20} />
              </div>
              <div>
                <h3 className="text-sm font-semibold text-zinc-100">Download ZIP Archive</h3>
                <p className="text-xs text-zinc-400">Export all files and folders in a single compressed .zip</p>
              </div>
            </div>
            <span className="text-xs text-emerald-400 font-medium font-mono">.zip</span>
          </div>

          {/* Action 2: Direct Local Folder */}
          <div
            onClick={handleExportLocalFolder}
            className="p-4 rounded-2xl bg-zinc-950/80 border border-zinc-800 hover:border-blue-500/50 hover:bg-zinc-950 cursor-pointer transition-all flex items-center justify-between group"
          >
            <div className="flex items-center gap-3">
              <div className="p-2.5 rounded-xl bg-blue-500/10 text-blue-400 border border-blue-500/20 group-hover:scale-105 transition-transform">
                <FolderDown size={20} />
              </div>
              <div>
                <h3 className="text-sm font-semibold text-zinc-100">Export to Local Directory</h3>
                <p className="text-xs text-zinc-400">Write directly to your local disk using FileSystem API</p>
              </div>
            </div>
            <span className="text-xs text-blue-400 font-medium font-mono">Folder</span>
          </div>

          {/* Action 3: Git Init */}
          <div
            onClick={handleGenerateGitRepo}
            className="p-4 rounded-2xl bg-zinc-950/80 border border-zinc-800 hover:border-purple-500/50 hover:bg-zinc-950 cursor-pointer transition-all flex items-center justify-between group"
          >
            <div className="flex items-center gap-3">
              <div className="p-2.5 rounded-xl bg-purple-500/10 text-purple-400 border border-purple-500/20 group-hover:scale-105 transition-transform">
                <GitBranch size={20} />
              </div>
              <div>
                <h3 className="text-sm font-semibold text-zinc-100">Initialize Git Repository</h3>
                <p className="text-xs text-zinc-400">Auto-generate .gitignore and initial commit setup</p>
              </div>
            </div>
            <span className="text-xs text-purple-400 font-medium font-mono">Git</span>
          </div>
        </div>

        {/* IDE Launch Shortcuts */}
        <div className="pt-2 border-t border-zinc-800">
          <div className="text-xs font-mono text-zinc-400 mb-2">Open directly in IDE:</div>
          <div className="grid grid-cols-3 gap-2">
            <button
              onClick={() => openInIde('vscode')}
              className="p-2.5 rounded-xl bg-zinc-950 hover:bg-zinc-800 border border-zinc-800 text-xs font-medium text-zinc-300 hover:text-white transition-colors flex items-center justify-center gap-1.5"
            >
              <Code2 size={14} className="text-blue-400" /> VS Code
            </button>
            <button
              onClick={() => openInIde('cursor')}
              className="p-2.5 rounded-xl bg-zinc-950 hover:bg-zinc-800 border border-zinc-800 text-xs font-medium text-zinc-300 hover:text-white transition-colors flex items-center justify-center gap-1.5"
            >
              <Terminal size={14} className="text-emerald-400" /> Cursor
            </button>
            <button
              onClick={() => openInIde('windsurf')}
              className="p-2.5 rounded-xl bg-zinc-950 hover:bg-zinc-800 border border-zinc-800 text-xs font-medium text-zinc-300 hover:text-white transition-colors flex items-center justify-center gap-1.5"
            >
              <Code2 size={14} className="text-cyan-400" /> Windsurf
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
