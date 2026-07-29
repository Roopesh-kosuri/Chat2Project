import React, { useState } from 'react';
import { ActiveTab, ProjectStructure } from '../../types';
import { GlassCard } from '../common/GlassCard';
import { exportAsZip, downloadZip } from '../../generator/projectGenerator';
import { History, Search, Folder, Trash2, Download, Clock, Files, ArrowRight, ShieldCheck } from 'lucide-react';

interface HistoryViewProps {
  projects: ProjectStructure[];
  onSelectProject: (project: ProjectStructure) => void;
  onDeleteProject: (id: string) => void;
  onClearHistory: () => void;
  onNavigateTab: (tab: ActiveTab) => void;
  id?: string;
}

export function HistoryView({
  projects,
  onSelectProject,
  onDeleteProject,
  onClearHistory,
  onNavigateTab,
  id,
}: HistoryViewProps) {
  const [searchQuery, setSearchQuery] = useState('');

  const filteredProjects = projects.filter(
    (p) =>
      p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.description?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.files.some((f) => f.path.toLowerCase().includes(searchQuery.toLowerCase()))
  );

  const handleDownloadZip = async (project: ProjectStructure, e: React.MouseEvent) => {
    e.stopPropagation();
    const blob = await exportAsZip(project.files, project.name);
    downloadZip(blob, `${project.name.toLowerCase().replace(/[^a-z0-9-]/g, '-')}.zip`);
  };

  return (
    <div id={id} className="p-6 md:p-10 max-w-6xl mx-auto space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-zinc-100 flex items-center gap-2">
            <History size={22} className="text-emerald-400" /> Import History & Saved Projects
          </h1>
          <p className="text-xs text-zinc-400 mt-1">
            Search, restore, and export previously converted AI project structures
          </p>
        </div>

        {projects.length > 0 && (
          <button
            onClick={() => {
              if (confirm('Are you sure you want to clear all project history?')) {
                onClearHistory();
              }
            }}
            className="px-3 py-1.5 rounded-xl bg-zinc-900 hover:bg-rose-950/40 border border-zinc-800 hover:border-rose-800 text-xs text-zinc-400 hover:text-rose-400 transition-colors flex items-center gap-1.5 self-start"
          >
            <Trash2 size={14} />
            <span>Clear History</span>
          </button>
        )}
      </div>

      {/* Search Bar */}
      <GlassCard className="p-4 flex items-center gap-3">
        <Search size={18} className="text-zinc-500" />
        <input
          type="text"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder="Search by project name, description, or file path..."
          className="w-full bg-transparent text-xs text-zinc-100 placeholder-zinc-500 focus:outline-none"
        />
        {searchQuery && (
          <button onClick={() => setSearchQuery('')} className="text-xs text-zinc-500 hover:text-zinc-300">
            Clear
          </button>
        )}
      </GlassCard>

      {/* Projects List */}
      {filteredProjects.length === 0 ? (
        <GlassCard className="p-10 text-center space-y-3">
          <History size={32} className="text-zinc-600 mx-auto" />
          <h3 className="text-sm font-semibold text-zinc-200">No History Records Found</h3>
          <p className="text-xs text-zinc-500">
            {searchQuery ? 'No project matched your search query.' : 'You have not imported any AI projects yet.'}
          </p>
        </GlassCard>
      ) : (
        <div className="space-y-3">
          {filteredProjects.map((project) => (
            <GlassCard
              key={project.id}
              onClick={() => {
                onSelectProject(project);
                onNavigateTab('preview');
              }}
              className="p-5 flex flex-col md:flex-row md:items-center justify-between gap-4 group"
            >
              <div className="space-y-1.5 flex-1">
                <div className="flex items-center gap-2">
                  <Folder size={16} className="text-amber-400 shrink-0" />
                  <h3 className="font-semibold text-zinc-100 text-sm group-hover:text-emerald-400 transition-colors">
                    {project.name}
                  </h3>
                  {project.parserUsed && (
                    <span className="px-2 py-0.5 rounded bg-zinc-800 text-[10px] text-zinc-400 font-mono uppercase">
                      {project.parserUsed}
                    </span>
                  )}
                </div>

                <p className="text-xs text-zinc-400 line-clamp-1">
                  {project.description || 'Reconstructed project'}
                </p>

                <div className="flex flex-wrap items-center gap-4 text-xs font-mono text-zinc-500 pt-1">
                  <span className="flex items-center gap-1">
                    <Files size={12} className="text-zinc-400" /> {project.files.length} files
                  </span>
                  <span className="flex items-center gap-1">
                    <Clock size={12} /> {new Date(project.updatedAt).toLocaleString()}
                  </span>
                  <span className="flex items-center gap-1 text-emerald-400">
                    <ShieldCheck size={12} /> Health: {project.stats?.healthScore || 100}%
                  </span>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex items-center gap-2 self-end md:self-center">
                <button
                  onClick={(e) => handleDownloadZip(project, e)}
                  className="px-3 py-1.5 rounded-xl bg-zinc-800 hover:bg-zinc-700 border border-zinc-700 text-xs text-zinc-200 font-medium transition-colors flex items-center gap-1.5"
                  title="Download ZIP"
                >
                  <Download size={14} />
                  <span className="hidden sm:inline">ZIP</span>
                </button>

                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    onDeleteProject(project.id);
                  }}
                  className="p-2 rounded-xl bg-zinc-900 hover:bg-rose-950/40 border border-zinc-800 hover:border-rose-800 text-zinc-500 hover:text-rose-400 transition-colors"
                  title="Delete Record"
                >
                  <Trash2 size={14} />
                </button>

                <button className="px-4 py-1.5 rounded-xl bg-emerald-500 text-zinc-950 font-bold text-xs hover:bg-emerald-400 shadow-md shadow-emerald-500/10 transition-all flex items-center gap-1">
                  <span>Restore</span>
                  <ArrowRight size={14} />
                </button>
              </div>
            </GlassCard>
          ))}
        </div>
      )}
    </div>
  );
}
