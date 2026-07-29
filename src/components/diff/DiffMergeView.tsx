import React, { useState } from 'react';
import { ActiveTab, FileDiff, ProjectDiffResult, ProjectFile, ProjectStructure } from '../../types';
import { compareProjects } from '../../diff/diffEngine';
import { GlassCard } from '../common/GlassCard';
import { GitCompare, Check, X, ArrowRight, FilePlus, FileEdit, FileMinus, Sparkles } from 'lucide-react';

interface DiffMergeViewProps {
  existingProject: ProjectStructure | null;
  newParsedFiles: ProjectFile[];
  onApplyMerge: (mergedFiles: ProjectFile[]) => void;
  onNavigateTab: (tab: ActiveTab) => void;
  id?: string;
}

export function DiffMergeView({
  existingProject,
  newParsedFiles,
  onApplyMerge,
  onNavigateTab,
  id,
}: DiffMergeViewProps) {
  if (!existingProject) {
    return (
      <div id={id} className="p-10 max-w-4xl mx-auto text-center space-y-4">
        <GlassCard className="p-8 space-y-3">
          <GitCompare size={32} className="text-emerald-400 mx-auto" />
          <h2 className="text-lg font-bold text-zinc-100">No Target Project Selected for Diff</h2>
          <p className="text-xs text-zinc-400 max-w-md mx-auto">
            Select an existing project from your Dashboard or History first, then paste an updated AI response to compare and merge changes.
          </p>
          <button
            onClick={() => onNavigateTab('dashboard')}
            className="px-4 py-2 rounded-xl bg-emerald-500 text-zinc-950 font-bold text-xs hover:bg-emerald-400 transition-colors"
          >
            Go to Dashboard
          </button>
        </GlassCard>
      </div>
    );
  }

  const diffResult: ProjectDiffResult = compareProjects(
    existingProject.files,
    newParsedFiles,
    existingProject.id
  );

  const [fileDiffs, setFileDiffs] = useState<FileDiff[]>(diffResult.fileDiffs);
  const [selectedPath, setSelectedPath] = useState<string>(fileDiffs[0]?.path || '');

  const activeDiff = fileDiffs.find((d) => d.path === selectedPath) || fileDiffs[0];

  const handleToggleAccept = (path: string) => {
    setFileDiffs(
      fileDiffs.map((d) => (d.path === path ? { ...d, accepted: !d.accepted } : d))
    );
  };

  const handleAcceptAll = () => {
    setFileDiffs(fileDiffs.map((d) => ({ ...d, accepted: true })));
  };

  const handleRejectAll = () => {
    setFileDiffs(fileDiffs.map((d) => ({ ...d, accepted: false })));
  };

  const handleFinalMerge = () => {
    // Construct final merged file list
    const finalFilesMap = new Map<string, ProjectFile>(
      existingProject.files.map((f) => [f.path.toLowerCase(), f])
    );

    for (const diff of fileDiffs) {
      if (diff.status === 'added' && diff.accepted && diff.newContent) {
        finalFilesMap.set(diff.path.toLowerCase(), {
          path: diff.path,
          content: diff.newContent,
          language: diff.path.split('.').pop() || 'plaintext',
        });
      } else if (diff.status === 'modified' && diff.accepted && diff.newContent) {
        finalFilesMap.set(diff.path.toLowerCase(), {
          path: diff.path,
          content: diff.newContent,
          language: diff.path.split('.').pop() || 'plaintext',
        });
      } else if (diff.status === 'removed' && diff.accepted) {
        finalFilesMap.delete(diff.path.toLowerCase());
      }
    }

    onApplyMerge(Array.from(finalFilesMap.values()));
    onNavigateTab('preview');
  };

  return (
    <div id={id} className="min-h-[calc(100vh-4rem)] md:h-[calc(100vh-4rem)] flex flex-col bg-zinc-950 overflow-y-auto md:overflow-hidden">
      {/* Top Merge Header */}
      <div className="p-4 bg-zinc-900/90 border-b border-zinc-800 flex flex-wrap items-center justify-between gap-4 shrink-0">
        <div>
          <h1 className="text-xl font-bold text-zinc-100 flex items-center gap-2">
            <GitCompare size={20} className="text-emerald-400" /> Compare & Merge Changes
          </h1>
          <p className="text-xs text-zinc-400 mt-0.5">
            Comparing <span className="text-zinc-200 font-semibold">{existingProject.name}</span> with new AI response
          </p>
        </div>

        {/* Change Stats Pills */}
        <div className="flex items-center gap-3 text-xs font-mono">
          <span className="px-2.5 py-1 rounded-lg bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
            +{diffResult.totalAdditions} lines
          </span>
          <span className="px-2.5 py-1 rounded-lg bg-rose-500/10 text-rose-400 border border-rose-500/20">
            -{diffResult.totalDeletions} lines
          </span>
          <span className="px-2.5 py-1 rounded-lg bg-blue-500/10 text-blue-400 border border-blue-500/20">
            {diffResult.modifiedCount} modified files
          </span>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={handleAcceptAll}
            className="px-3 py-1.5 rounded-xl bg-zinc-800 hover:bg-zinc-700 text-xs text-zinc-200 font-medium transition-colors"
          >
            Accept All
          </button>
          <button
            onClick={handleRejectAll}
            className="px-3 py-1.5 rounded-xl bg-zinc-800 hover:bg-zinc-700 text-xs text-zinc-400 transition-colors"
          >
            Reject All
          </button>

          <button
            onClick={handleFinalMerge}
            className="px-5 py-2 rounded-xl bg-emerald-500 text-zinc-950 font-bold text-xs hover:bg-emerald-400 shadow-lg shadow-emerald-500/20 transition-all flex items-center gap-2"
          >
            <Check size={16} />
            <span>Apply Selected Merge</span>
          </button>
        </div>
      </div>

      {/* Main Body */}
      <div className="flex-1 flex overflow-hidden">
        {/* Left File Diff List */}
        <aside className="w-72 bg-zinc-950 border-r border-zinc-800/80 p-3 overflow-y-auto space-y-1 text-xs select-none">
          <div className="px-2 py-1 text-[10px] font-mono text-zinc-500 uppercase tracking-wider">
            Changed Files ({fileDiffs.length})
          </div>

          {fileDiffs.map((diff) => {
            const isSelected = diff.path === selectedPath;
            return (
              <div
                key={diff.path}
                onClick={() => setSelectedPath(diff.path)}
                className={`group flex items-center justify-between p-2 rounded-xl cursor-pointer transition-colors ${
                  isSelected
                    ? 'bg-zinc-850 border border-zinc-700 text-zinc-100 font-medium'
                    : 'hover:bg-zinc-900 text-zinc-300'
                }`}
              >
                <div className="flex items-center gap-2 truncate">
                  {diff.status === 'added' && <FilePlus size={14} className="text-emerald-400 shrink-0" />}
                  {diff.status === 'modified' && <FileEdit size={14} className="text-blue-400 shrink-0" />}
                  {diff.status === 'removed' && <FileMinus size={14} className="text-rose-400 shrink-0" />}
                  {diff.status === 'unchanged' && <GitCompare size={14} className="text-zinc-500 shrink-0" />}
                  <span className="truncate">{diff.path}</span>
                </div>

                <div className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={diff.accepted !== false}
                    onChange={(e) => {
                      e.stopPropagation();
                      handleToggleAccept(diff.path);
                    }}
                    className="rounded border-zinc-700 bg-zinc-900 text-emerald-500 focus:ring-0 cursor-pointer"
                  />
                </div>
              </div>
            );
          })}
        </aside>

        {/* Right Side-by-Side Diff Viewer */}
        <main className="flex-1 flex flex-col bg-zinc-950 overflow-hidden">
          {activeDiff ? (
            <div className="flex-1 flex flex-col overflow-hidden">
              <div className="p-3 bg-zinc-900/80 border-b border-zinc-800 flex items-center justify-between text-xs font-mono">
                <span className="text-zinc-200 font-semibold">{activeDiff.path}</span>
                <span className="text-zinc-400">
                  Status:{' '}
                  <span className="uppercase text-emerald-400 font-bold">{activeDiff.status}</span>
                </span>
              </div>

              {/* Line by line diff table */}
              <div className="flex-1 overflow-auto p-4 font-mono text-xs leading-relaxed select-text space-y-0.5">
                {activeDiff.diffLines.map((line, idx) => {
                  let bg = 'bg-transparent text-zinc-300';
                  let symbol = ' ';

                  if (line.type === 'add') {
                    bg = 'bg-emerald-950/40 text-emerald-300 border-l-2 border-emerald-500 pl-2';
                    symbol = '+';
                  } else if (line.type === 'delete') {
                    bg = 'bg-rose-950/40 text-rose-300 border-l-2 border-rose-500 pl-2';
                    symbol = '-';
                  }

                  return (
                    <div key={idx} className={`flex items-start gap-3 py-0.5 font-mono ${bg}`}>
                      <span className="w-8 text-right text-zinc-600 select-none">
                        {line.lineNumberOld || line.lineNumberNew || ''}
                      </span>
                      <span className="w-4 text-center font-bold">{symbol}</span>
                      <span className="whitespace-pre flex-1">{line.content}</span>
                    </div>
                  );
                })}
              </div>
            </div>
          ) : (
            <div className="flex-1 flex items-center justify-center text-zinc-500 text-sm">
              Select a file to inspect side-by-side diffs
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
