import React, { useState } from 'react';
import { ActiveTab, ProjectStructure } from '../../types';
import { GlassCard } from '../common/GlassCard';
import { SAMPLE_CONVERSATIONS } from '../../data/sampleConversations';
import { Sparkles, Folder, ArrowRight, Clock, Trash2, Files, Download, Layers, ShieldCheck, Play } from 'lucide-react';

interface DashboardViewProps {
  projects: ProjectStructure[];
  onSelectProject: (project: ProjectStructure) => void;
  onDeleteProject: (id: string) => void;
  onNavigateTab: (tab: ActiveTab) => void;
  onLoadSample: (sampleId: string) => void;
  onPasteText: (text: string) => void;
  id?: string;
}

export function DashboardView({
  projects,
  onSelectProject,
  onDeleteProject,
  onNavigateTab,
  onLoadSample,
  onPasteText,
  id,
}: DashboardViewProps) {
  const [pastedQuickText, setPastedQuickText] = useState('');

  const totalFilesAll = projects.reduce((sum, p) => sum + (p.stats?.totalFiles || 0), 0);
  const totalLinesAll = projects.reduce((sum, p) => sum + (p.stats?.totalLines || 0), 0);

  const handleQuickPasteSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (pastedQuickText.trim()) {
      onPasteText(pastedQuickText);
      onNavigateTab('import');
    }
  };

  return (
    <div id={id} className="p-6 md:p-10 max-w-7xl mx-auto space-y-10 animate-fade-in">
      {/* Top Banner / Hero Zone */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-zinc-900 via-zinc-900/90 to-zinc-950 border border-zinc-800 p-8 shadow-2xl">
        <div className="absolute top-0 right-0 w-96 h-96 bg-emerald-500/10 rounded-full blur-3xl pointer-events-none" />
        
        <div className="relative z-10 max-w-3xl space-y-4">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs font-mono font-medium">
            <Sparkles size={14} /> AI Chat to Complete Software Project
          </div>

          <h1 className="text-3xl sm:text-4xl font-extrabold text-zinc-100 tracking-tight leading-tight">
            Transform Any AI Conversation into a Production Project
          </h1>

          <p className="text-sm text-zinc-400 leading-relaxed">
            Paste raw responses from <span className="text-zinc-200 font-medium">DeepSeek, Gemini, ChatGPT, Claude, Grok, Qwen, OpenRouter</span> or markdown documents. Chat2Project automatically parses folder structures, resolves files, generates code, and validates dependencies.
          </p>

          <div className="flex flex-wrap gap-3 pt-2">
            <button
              onClick={() => onNavigateTab('import')}
              className="px-5 py-2.5 rounded-xl bg-emerald-500 text-zinc-950 font-semibold text-sm hover:bg-emerald-400 shadow-xl shadow-emerald-500/20 transition-all flex items-center gap-2 active:scale-95"
            >
              <Sparkles size={16} />
              <span>Paste AI Conversation</span>
            </button>

            <button
              onClick={() => onLoadSample('deepseek-react-dashboard')}
              className="px-5 py-2.5 rounded-xl bg-zinc-800/80 hover:bg-zinc-800 border border-zinc-700/80 text-zinc-200 font-medium text-sm transition-all flex items-center gap-2"
            >
              <Play size={15} className="text-amber-400" />
              <span>Try Sample Chat (DeepSeek)</span>
            </button>
          </div>
        </div>
      </div>

      {/* Stats Counter Bar */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <GlassCard className="p-5 flex items-center gap-4">
          <div className="p-3 rounded-2xl bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
            <Layers size={22} />
          </div>
          <div>
            <div className="text-2xl font-bold text-zinc-100 font-mono">{projects.length}</div>
            <div className="text-xs text-zinc-400 mt-0.5">Projects Reconstructed</div>
          </div>
        </GlassCard>

        <GlassCard className="p-5 flex items-center gap-4">
          <div className="p-3 rounded-2xl bg-blue-500/10 text-blue-400 border border-blue-500/20">
            <Files size={22} />
          </div>
          <div>
            <div className="text-2xl font-bold text-zinc-100 font-mono">{totalFilesAll}</div>
            <div className="text-xs text-zinc-400 mt-0.5">Total Code Files Extracted</div>
          </div>
        </GlassCard>

        <GlassCard className="p-5 flex items-center gap-4">
          <div className="p-3 rounded-2xl bg-purple-500/10 text-purple-400 border border-purple-500/20">
            <ShieldCheck size={22} />
          </div>
          <div>
            <div className="text-2xl font-bold text-zinc-100 font-mono">{totalLinesAll.toLocaleString()}</div>
            <div className="text-xs text-zinc-400 mt-0.5">Total Lines of Code</div>
          </div>
        </GlassCard>
      </div>

      {/* Quick Paste Form Card */}
      <GlassCard className="p-6 space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-semibold text-zinc-100 flex items-center gap-2">
            <Sparkles size={18} className="text-emerald-400" /> Quick Import Box
          </h2>
          <span className="text-xs text-zinc-500 font-mono">Supports all LLM formats</span>
        </div>

        <form onSubmit={handleQuickPasteSubmit} className="space-y-3">
          <textarea
            value={pastedQuickText}
            onChange={(e) => setPastedQuickText(e.target.value)}
            placeholder="Paste your AI chat output here (e.g., 'Here is the package.json and App.tsx...')"
            className="w-full h-28 p-4 rounded-xl bg-zinc-950/80 border border-zinc-800 text-xs font-mono text-zinc-200 placeholder-zinc-600 focus:outline-none focus:border-emerald-500/60 resize-none"
          />

          <div className="flex justify-between items-center">
            <div className="flex gap-2">
              {SAMPLE_CONVERSATIONS.map((sample) => (
                <button
                  type="button"
                  key={sample.id}
                  onClick={() => onLoadSample(sample.id)}
                  className="px-2.5 py-1 rounded-lg bg-zinc-800/60 hover:bg-zinc-800 border border-zinc-700/50 text-[11px] text-zinc-300 font-mono transition-colors"
                >
                  {sample.title.split(':')[0]} Sample
                </button>
              ))}
            </div>

            <button
              type="submit"
              disabled={!pastedQuickText.trim()}
              className="px-4 py-2 rounded-xl bg-emerald-500 text-zinc-950 font-medium text-xs hover:bg-emerald-400 transition-colors disabled:opacity-40 disabled:cursor-not-allowed flex items-center gap-1.5"
            >
              <span>Analyze & Build</span>
              <ArrowRight size={14} />
            </button>
          </div>
        </form>
      </GlassCard>

      {/* Recent Projects Grid */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-semibold text-zinc-100 flex items-center gap-2">
            <Folder size={18} className="text-amber-400" /> Recent Reconstructed Projects
          </h2>

          {projects.length > 0 && (
            <button
              onClick={() => onNavigateTab('history')}
              className="text-xs text-emerald-400 hover:underline flex items-center gap-1"
            >
              View All History ({projects.length}) <ArrowRight size={12} />
            </button>
          )}
        </div>

        {projects.length === 0 ? (
          <GlassCard className="p-10 text-center space-y-3">
            <div className="w-12 h-12 rounded-2xl bg-zinc-800/60 border border-zinc-700 flex items-center justify-center mx-auto text-zinc-400">
              <Folder size={24} />
            </div>
            <h3 className="text-sm font-semibold text-zinc-200">No Projects Yet</h3>
            <p className="text-xs text-zinc-500 max-w-sm mx-auto">
              Paste an AI chat response or try a sample conversation to extract your first full project folder.
            </p>
            <button
              onClick={() => onLoadSample('deepseek-react-dashboard')}
              className="px-4 py-2 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-xs font-medium hover:bg-emerald-500/20 transition-colors"
            >
              Load DeepSeek Sample Project
            </button>
          </GlassCard>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {projects.slice(0, 6).map((project) => (
              <GlassCard
                key={project.id}
                onClick={() => {
                  onSelectProject(project);
                  onNavigateTab('preview');
                }}
                className="p-5 flex flex-col justify-between space-y-4 group"
              >
                <div className="space-y-2">
                  <div className="flex items-start justify-between">
                    <div className="flex items-center gap-2">
                      <div className="p-2 rounded-lg bg-zinc-800 text-amber-400 border border-zinc-700">
                        <Folder size={16} />
                      </div>
                      <h3 className="font-semibold text-zinc-100 text-sm truncate max-w-[160px] group-hover:text-emerald-400 transition-colors">
                        {project.name}
                      </h3>
                    </div>

                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        onDeleteProject(project.id);
                      }}
                      className="p-1 hover:text-rose-400 text-zinc-600 transition-colors"
                      title="Delete Project"
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>

                  <p className="text-xs text-zinc-400 line-clamp-2">
                    {project.description || 'Extracted project files'}
                  </p>
                </div>

                <div className="pt-3 border-t border-zinc-800/80 flex items-center justify-between text-xs text-zinc-500 font-mono">
                  <span className="flex items-center gap-1">
                    <Files size={12} className="text-zinc-400" /> {project.files.length} files
                  </span>

                  <span className="flex items-center gap-1">
                    <Clock size={12} /> {new Date(project.updatedAt).toLocaleDateString()}
                  </span>
                </div>
              </GlassCard>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
