import React, { useState, useEffect } from 'react';
import { ActiveTab, AppSettings, ProjectFile, ProjectStructure } from './types';
import { ProjectStore } from './storage/projectStore';
import { parseProject } from './parsers/masterParser';
import { autoGeneratePackageJson, autoGenerateReadme } from './validators/projectValidator';
import { SAMPLE_CONVERSATIONS } from './data/sampleConversations';

import { Navbar } from './components/layout/Navbar';
import { DashboardView } from './components/dashboard/DashboardView';
import { ImportView } from './components/import/ImportView';
import { PreviewView } from './components/preview/PreviewView';
import { MonacoLikeEditor } from './components/editor/MonacoLikeEditor';
import { DiffMergeView } from './components/diff/DiffMergeView';
import { HistoryView } from './components/history/HistoryView';
import { SettingsView } from './components/settings/SettingsView';

import { CommandPaletteModal } from './components/common/CommandPaletteModal';
import { ExportModal } from './components/export/ExportModal';

export default function App() {
  const [activeTab, setActiveTab] = useState<ActiveTab>('dashboard');
  const [settings, setSettings] = useState<AppSettings>(ProjectStore.getSettings());
  const [projects, setProjects] = useState<ProjectStructure[]>([]);
  const [activeProject, setActiveProject] = useState<ProjectStructure | null>(null);

  const [chatText, setChatText] = useState<string>('');
  const [newParsedFilesForDiff, setNewParsedFilesForDiff] = useState<ProjectFile[]>([]);

  const [isCommandPaletteOpen, setIsCommandPaletteOpen] = useState(false);
  const [isExportModalOpen, setIsExportModalOpen] = useState(false);

  // Load stored projects on mount
  useEffect(() => {
    const loadedProjects = ProjectStore.getAllProjects();
    setProjects(loadedProjects);

    const activeId = ProjectStore.getActiveProjectId();
    if (activeId) {
      const proj = loadedProjects.find((p) => p.id === activeId);
      if (proj) setActiveProject(proj);
      else if (loadedProjects.length > 0) setActiveProject(loadedProjects[0]);
    } else if (loadedProjects.length > 0) {
      setActiveProject(loadedProjects[0]);
    }
  }, []);

  // Save settings handler
  const handleSaveSettings = (newSettings: AppSettings) => {
    setSettings(newSettings);
    ProjectStore.saveSettings(newSettings);
  };

  // Main Parsing Handler
  const handleAnalyzeChat = async (options: {
    forceAiFallback?: boolean;
    strictness?: 'strict' | 'balanced' | 'aggressive';
  }) => {
    if (!chatText.trim()) return;

    const parseRes = await parseProject(chatText, {
      forceAiFallback: options.forceAiFallback,
      strictness: options.strictness || settings.parserStrictness,
      aiProvider: settings.aiProvider,
      customApiKey: settings.customApiKeys?.[settings.aiProvider],
    });

    let files = parseRes.files;

    // Auto-generate package.json if missing and setting enabled
    if (settings.autoGeneratePackageJson && !files.some((f) => f.path.toLowerCase() === 'package.json')) {
      const pkgFile = autoGeneratePackageJson(files, parseRes.projectName);
      files.push(pkgFile);
    }

    // Auto-generate README.md if missing and setting enabled
    if (settings.autoGenerateReadme && !files.some((f) => f.path.toLowerCase() === 'readme.md')) {
      const readmeFile = autoGenerateReadme(files, parseRes.projectName, parseRes.projectDescription);
      files.push(readmeFile);
    }

    if (activeTab === 'diff' && activeProject) {
      // Store new files for diff comparison mode
      setNewParsedFilesForDiff(files);
    } else {
      // Save as new or updated project
      const savedProj = ProjectStore.saveProject(
        parseRes.projectName,
        files,
        parseRes.projectDescription,
        chatText,
        undefined,
        parseRes.parserLayerUsed
      );

      setActiveProject(savedProj);
      setProjects(ProjectStore.getAllProjects());
    }
  };

  // Update active project's file list
  const handleUpdateProjectFiles = (updatedFiles: ProjectFile[]) => {
    if (!activeProject) return;

    const updated = ProjectStore.saveProject(
      activeProject.name,
      updatedFiles,
      activeProject.description,
      activeProject.rawChatText,
      activeProject.id,
      activeProject.parserUsed
    );

    setActiveProject(updated);
    setProjects(ProjectStore.getAllProjects());
  };

  // Load sample conversation
  const handleLoadSample = async (sampleId: string) => {
    const sample = SAMPLE_CONVERSATIONS.find((s) => s.id === sampleId) || SAMPLE_CONVERSATIONS[0];
    setChatText(sample.text);

    const parseRes = await parseProject(sample.text);
    const savedProj = ProjectStore.saveProject(
      sample.title.split(':')[1]?.trim() || parseRes.projectName,
      parseRes.files,
      sample.description,
      sample.text,
      undefined,
      parseRes.parserLayerUsed
    );

    setActiveProject(savedProj);
    setProjects(ProjectStore.getAllProjects());
    setActiveTab('preview');
  };

  // Delete project
  const handleDeleteProject = (id: string) => {
    ProjectStore.deleteProject(id);
    const remaining = ProjectStore.getAllProjects();
    setProjects(remaining);

    if (activeProject?.id === id) {
      setActiveProject(remaining[0] || null);
    }
  };

  // Clear history
  const handleClearHistory = () => {
    ProjectStore.clearHistory();
    setProjects([]);
    setActiveProject(null);
  };

  // Apply Merge from Diff View
  const handleApplyMerge = (mergedFiles: ProjectFile[]) => {
    if (!activeProject) return;

    const updated = ProjectStore.saveProject(
      activeProject.name,
      mergedFiles,
      activeProject.description,
      activeProject.rawChatText,
      activeProject.id,
      activeProject.parserUsed
    );

    setActiveProject(updated);
    setProjects(ProjectStore.getAllProjects());
  };

  // Add git files from Export modal
  const handleAddGitFiles = (gitFiles: ProjectFile[]) => {
    if (!activeProject) return;
    const existingMap = new Map<string, ProjectFile>(activeProject.files.map((f) => [f.path.toLowerCase(), f]));
    gitFiles.forEach((g) => existingMap.set(g.path.toLowerCase(), g));
    handleUpdateProjectFiles(Array.from(existingMap.values()));
  };

  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-100 font-sans antialiased selection:bg-emerald-500/30 selection:text-emerald-200">
      <Navbar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        activeProject={activeProject}
        onOpenExportModal={() => setIsExportModalOpen(true)}
        onOpenCommandPalette={() => setIsCommandPaletteOpen(true)}
      />

      <main className="w-full">
        {activeTab === 'dashboard' && (
          <DashboardView
            projects={projects}
            onSelectProject={(p) => setActiveProject(p)}
            onDeleteProject={handleDeleteProject}
            onNavigateTab={setActiveTab}
            onLoadSample={handleLoadSample}
            onPasteText={(txt) => setChatText(txt)}
          />
        )}

        {activeTab === 'import' && (
          <ImportView
            chatText={chatText}
            setChatText={setChatText}
            onAnalyze={handleAnalyzeChat}
            onNavigateTab={setActiveTab}
            settings={settings}
            onLoadSample={handleLoadSample}
          />
        )}

        {activeTab === 'preview' && activeProject && (
          <PreviewView
            project={activeProject}
            onUpdateProjectFiles={handleUpdateProjectFiles}
            onNavigateTab={setActiveTab}
            onOpenExportModal={() => setIsExportModalOpen(true)}
          />
        )}

        {activeTab === 'preview' && !activeProject && (
          <div className="p-10 text-center text-zinc-500 text-sm">
            No active project selected. Import an AI conversation or select a project from Dashboard.
          </div>
        )}

        {activeTab === 'editor' && activeProject && (
          <MonacoLikeEditor
            project={activeProject}
            onUpdateProjectFiles={handleUpdateProjectFiles}
          />
        )}

        {activeTab === 'editor' && !activeProject && (
          <div className="p-10 text-center text-zinc-500 text-sm">
            No active project selected to edit.
          </div>
        )}

        {activeTab === 'diff' && (
          <DiffMergeView
            existingProject={activeProject}
            newParsedFiles={newParsedFilesForDiff}
            onApplyMerge={handleApplyMerge}
            onNavigateTab={setActiveTab}
          />
        )}

        {activeTab === 'history' && (
          <HistoryView
            projects={projects}
            onSelectProject={(p) => setActiveProject(p)}
            onDeleteProject={handleDeleteProject}
            onClearHistory={handleClearHistory}
            onNavigateTab={setActiveTab}
          />
        )}

        {activeTab === 'settings' && (
          <SettingsView
            settings={settings}
            onSaveSettings={handleSaveSettings}
          />
        )}
      </main>

      {/* Global Modals */}
      <CommandPaletteModal
        isOpen={isCommandPaletteOpen}
        onClose={() => setIsCommandPaletteOpen(false)}
        activeProject={activeProject}
        onSelectFile={(f) => {
          if (activeProject) setActiveTab('editor');
        }}
        onNavigateTab={setActiveTab}
        onExport={() => setIsExportModalOpen(true)}
        onLoadSample={handleLoadSample}
      />

      <ExportModal
        isOpen={isExportModalOpen}
        onClose={() => setIsExportModalOpen(false)}
        project={activeProject}
        onAddGitFiles={handleAddGitFiles}
      />
    </div>
  );
}
