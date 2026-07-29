import React from 'react';
import { ActiveTab, ProjectStructure } from '../../types';
import { LayoutDashboard, Sparkles, FolderTree, Code2, GitCompare, History, Settings, Download, Search, Command, Layers } from 'lucide-react';

interface NavbarProps {
  activeTab: ActiveTab;
  setActiveTab: (tab: ActiveTab) => void;
  activeProject: ProjectStructure | null;
  onOpenExportModal: () => void;
  onOpenCommandPalette: () => void;
  id?: string;
}

export function Navbar({
  activeTab,
  setActiveTab,
  activeProject,
  onOpenExportModal,
  onOpenCommandPalette,
  id,
}: NavbarProps) {
  const navItems: { id: ActiveTab; label: string; icon: React.ComponentType<{ size?: number; className?: string }> }[] = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'import', label: 'Import AI Chat', icon: Sparkles },
    { id: 'preview', label: 'Project Tree', icon: FolderTree },
    { id: 'editor', label: 'Editor', icon: Code2 },
    { id: 'diff', label: 'Diff & Merge', icon: GitCompare },
    { id: 'history', label: 'History', icon: History },
    { id: 'settings', label: 'Settings', icon: Settings },
  ];

  return (
    <header
      id={id}
      className="sticky top-0 z-40 w-full h-16 bg-zinc-950/80 backdrop-blur-2xl border-b border-zinc-800/80 px-4 sm:px-6 flex items-center justify-between gap-4"
    >
      {/* Brand & Active Project Badge */}
      <div className="flex items-center gap-4">
        <div
          onClick={() => setActiveTab('dashboard')}
          className="flex items-center gap-2.5 cursor-pointer group"
        >
          <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-emerald-500 to-teal-400 p-0.5 shadow-lg shadow-emerald-500/20 group-hover:scale-105 transition-transform">
            <div className="w-full h-full bg-zinc-950 rounded-[10px] flex items-center justify-center">
              <Layers size={18} className="text-emerald-400" />
            </div>
          </div>
          <div>
            <span className="text-base font-bold text-zinc-100 tracking-tight flex items-center gap-1.5">
              Chat2Project
              <span className="px-1.5 py-0.5 text-[10px] font-mono font-medium rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                PRO
              </span>
            </span>
          </div>
        </div>

        {activeProject && (
          <div className="hidden lg:flex items-center gap-2 pl-4 border-l border-zinc-800 text-xs">
            <span className="text-zinc-500">Active:</span>
            <span className="px-2.5 py-1 rounded-lg bg-zinc-900 border border-zinc-800 text-zinc-200 font-medium font-mono flex items-center gap-1.5 truncate max-w-[180px]">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
              {activeProject.name}
            </span>
          </div>
        )}
      </div>

      {/* Center Nav Tabs - Scrollable on Mobile */}
      <nav className="flex overflow-x-auto max-w-[55vw] sm:max-w-none items-center gap-1 p-1 rounded-xl bg-zinc-900/90 border border-zinc-800/80 text-xs shrink-0 scrollbar-none">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              className={`flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-lg font-medium transition-all duration-150 whitespace-nowrap shrink-0 ${
                isActive
                  ? 'bg-zinc-800 text-zinc-100 shadow-sm border border-zinc-700/60'
                  : 'text-zinc-400 hover:text-zinc-200 hover:bg-zinc-800/40'
              }`}
            >
              <Icon size={14} className={isActive ? 'text-emerald-400' : 'text-zinc-400'} />
              <span>{item.label}</span>
            </button>
          );
        })}
      </nav>

      {/* Right Actions */}
      <div className="flex items-center gap-2">
        <button
          onClick={onOpenCommandPalette}
          className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-zinc-900 border border-zinc-800 text-zinc-400 hover:text-zinc-200 hover:border-zinc-700 text-xs transition-colors"
          title="Quick Open / Command Palette (Ctrl+K or Ctrl+P)"
        >
          <Search size={14} />
          <span className="hidden sm:inline font-mono text-[11px] text-zinc-500">Search</span>
          <kbd className="hidden sm:inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded bg-zinc-800 text-[10px] font-mono text-zinc-400 border border-zinc-700">
            <Command size={10} /> K
          </kbd>
        </button>

        {activeProject && (
          <button
            onClick={onOpenExportModal}
            className="flex items-center gap-2 px-3.5 py-1.5 rounded-xl bg-emerald-500 text-zinc-950 font-semibold text-xs hover:bg-emerald-400 shadow-lg shadow-emerald-500/20 transition-all active:scale-95"
          >
            <Download size={14} />
            <span className="hidden sm:inline">Export</span>
          </button>
        )}
      </div>
    </header>
  );
}
