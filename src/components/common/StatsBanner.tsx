import React from 'react';
import { ProjectStats } from '../../types';
import { Files, Code, ShieldCheck, HardDrive, AlertTriangle } from 'lucide-react';

interface StatsBannerProps {
  stats: ProjectStats;
  projectName?: string;
  id?: string;
}

export function StatsBanner({ stats, projectName, id }: StatsBannerProps) {
  const languageColors: Record<string, string> = {
    typescript: 'bg-blue-500',
    javascript: 'bg-amber-400',
    python: 'bg-emerald-400',
    html: 'bg-orange-500',
    css: 'bg-indigo-400',
    json: 'bg-zinc-400',
    markdown: 'bg-purple-400',
    go: 'bg-cyan-400',
    rust: 'bg-rose-500',
    plaintext: 'bg-zinc-600',
  };

  const formatSize = (bytes: number) => {
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  };

  const totalLines = stats.totalLines || 1;

  return (
    <div id={id} className="p-5 rounded-2xl bg-zinc-900/80 border border-zinc-800 backdrop-blur-md">
      <div className="flex flex-wrap items-center justify-between gap-4 mb-4">
        <div>
          <h3 className="text-base font-semibold text-zinc-100 flex items-center gap-2">
            {projectName || 'Project Summary'}
          </h3>
          <p className="text-xs text-zinc-400 mt-0.5">Code metrics & structure health</p>
        </div>

        <div className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-zinc-800/80 border border-zinc-700/50">
          {stats.healthScore >= 80 ? (
            <ShieldCheck size={16} className="text-emerald-400" />
          ) : (
            <AlertTriangle size={16} className="text-amber-400" />
          )}
          <span className="text-xs font-medium text-zinc-300">
            Health: <span className={stats.healthScore >= 80 ? 'text-emerald-400 font-bold' : 'text-amber-400 font-bold'}>{stats.healthScore}%</span>
          </span>
        </div>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-4">
        <div className="p-3 rounded-xl bg-zinc-950/60 border border-zinc-800/80">
          <div className="flex items-center gap-2 text-zinc-400 text-xs mb-1">
            <Files size={14} className="text-blue-400" />
            <span>Total Files</span>
          </div>
          <div className="text-xl font-semibold text-zinc-100 font-mono">{stats.totalFiles}</div>
        </div>

        <div className="p-3 rounded-xl bg-zinc-950/60 border border-zinc-800/80">
          <div className="flex items-center gap-2 text-zinc-400 text-xs mb-1">
            <Code size={14} className="text-emerald-400" />
            <span>Lines of Code</span>
          </div>
          <div className="text-xl font-semibold text-zinc-100 font-mono">{stats.totalLines.toLocaleString()}</div>
        </div>

        <div className="p-3 rounded-xl bg-zinc-950/60 border border-zinc-800/80">
          <div className="flex items-center gap-2 text-zinc-400 text-xs mb-1">
            <HardDrive size={14} className="text-purple-400" />
            <span>Total Size</span>
          </div>
          <div className="text-xl font-semibold text-zinc-100 font-mono">{formatSize(stats.totalSize)}</div>
        </div>

        <div className="p-3 rounded-xl bg-zinc-950/60 border border-zinc-800/80">
          <div className="flex items-center gap-2 text-zinc-400 text-xs mb-1">
            <AlertTriangle size={14} className="text-amber-400" />
            <span>Missing Deps</span>
          </div>
          <div className="text-xl font-semibold text-zinc-100 font-mono">{stats.missingDependencies.length}</div>
        </div>
      </div>

      {/* Language breakdown progress bar */}
      {Object.keys(stats.languageBreakdown).length > 0 && (
        <div>
          <div className="flex justify-between text-xs text-zinc-400 mb-1.5 font-mono">
            <span>Language Composition</span>
            <span>{Object.keys(stats.languageBreakdown).length} Languages</span>
          </div>
          <div className="h-2 w-full rounded-full bg-zinc-800 overflow-hidden flex">
            {Object.entries(stats.languageBreakdown).map(([lang, count]) => {
              const pct = Math.round((count / totalLines) * 100);
              if (pct === 0) return null;
              return (
                <div
                  key={lang}
                  style={{ width: `${pct}%` }}
                  className={`h-full ${languageColors[lang] || 'bg-zinc-500'}`}
                  title={`${lang}: ${pct}% (${count} lines)`}
                />
              );
            })}
          </div>

          <div className="flex flex-wrap gap-3 mt-2 text-[11px] text-zinc-400 font-mono">
            {Object.entries(stats.languageBreakdown).map(([lang, count]) => {
              const pct = Math.round((count / totalLines) * 100);
              if (pct === 0) return null;
              return (
                <div key={lang} className="flex items-center gap-1.5">
                  <span className={`w-2 h-2 rounded-full ${languageColors[lang] || 'bg-zinc-500'}`} />
                  <span className="capitalize text-zinc-300">{lang}</span>
                  <span className="text-zinc-500">{pct}%</span>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
