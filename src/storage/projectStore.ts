import { AppSettings, ProjectFile, ProjectStructure } from "../types";
import { validateProject } from "../validators/projectValidator";

const PROJECTS_KEY = "chat2project_projects_v1";
const SETTINGS_KEY = "chat2project_settings_v1";
const ACTIVE_PROJECT_ID_KEY = "chat2project_active_id";

const DEFAULT_SETTINGS: AppSettings = {
  theme: "dark",
  parserStrictness: "balanced",
  autoGenerateReadme: true,
  autoGeneratePackageJson: true,
  preferredExport: "zip",
  enableAiFallback: true,
  aiProvider: "gemini",
  customApiKeys: {
    gemini: "",
    openai: "",
    groq: "",
    claude: "",
    deepseek: "",
    openrouter: "",
  },
  defaultAuthorName: "Developer",
};

export class ProjectStore {
  static getSettings(): AppSettings {
    try {
      const stored = localStorage.getItem(SETTINGS_KEY);
      if (stored) {
        return { ...DEFAULT_SETTINGS, ...JSON.parse(stored) };
      }
    } catch {
      // fallback
    }
    return DEFAULT_SETTINGS;
  }

  static saveSettings(settings: AppSettings): void {
    try {
      localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
    } catch {
      // ignore
    }
  }

  static getAllProjects(): ProjectStructure[] {
    try {
      const stored = localStorage.getItem(PROJECTS_KEY);
      if (stored) {
        const parsed: ProjectStructure[] = JSON.parse(stored);
        return parsed.sort((a, b) => b.updatedAt - a.updatedAt);
      }
    } catch {
      // fallback
    }
    return [];
  }

  static getProjectById(id: string): ProjectStructure | null {
    const projects = this.getAllProjects();
    return projects.find((p) => p.id === id) || null;
  }

  static saveProject(
    name: string,
    files: ProjectFile[],
    description?: string,
    rawChatText?: string,
    existingId?: string,
    parserUsed?: 'regex' | 'ast' | 'ai'
  ): ProjectStructure {
    const projects = this.getAllProjects();
    const now = Date.now();
    const id = existingId || `proj_${now}_${Math.random().toString(36).substring(2, 7)}`;

    const { stats } = validateProject(files);

    const project: ProjectStructure = {
      id,
      name: name || "Untitled Project",
      description: description || "Reconstructed AI Project",
      files,
      createdAt: existingId ? (projects.find((p) => p.id === existingId)?.createdAt || now) : now,
      updatedAt: now,
      stats,
      rawChatText,
      parserUsed,
      tags: inferTagsFromFiles(files),
    };

    const existingIndex = projects.findIndex((p) => p.id === id);
    if (existingIndex >= 0) {
      projects[existingIndex] = project;
    } else {
      projects.unshift(project);
    }

    try {
      localStorage.setItem(PROJECTS_KEY, JSON.stringify(projects));
      localStorage.setItem(ACTIVE_PROJECT_ID_KEY, id);
    } catch (e) {
      console.warn("Storage warning: LocalStorage full or blocked", e);
    }

    return project;
  }

  static deleteProject(id: string): void {
    let projects = this.getAllProjects();
    projects = projects.filter((p) => p.id !== id);
    try {
      localStorage.setItem(PROJECTS_KEY, JSON.stringify(projects));
      if (localStorage.getItem(ACTIVE_PROJECT_ID_KEY) === id) {
        localStorage.removeItem(ACTIVE_PROJECT_ID_KEY);
      }
    } catch {
      // ignore
    }
  }

  static clearHistory(): void {
    try {
      localStorage.removeItem(PROJECTS_KEY);
      localStorage.removeItem(ACTIVE_PROJECT_ID_KEY);
    } catch {
      // ignore
    }
  }

  static getActiveProjectId(): string | null {
    return localStorage.getItem(ACTIVE_PROJECT_ID_KEY);
  }

  static setActiveProjectId(id: string): void {
    localStorage.setItem(ACTIVE_PROJECT_ID_KEY, id);
  }
}

function inferTagsFromFiles(files: ProjectFile[]): string[] {
  const tags = new Set<string>();

  files.forEach((f) => {
    const ext = f.path.split(".").pop()?.toLowerCase();
    if (ext === "tsx" || ext === "jsx") tags.add("React");
    if (ext === "ts") tags.add("TypeScript");
    if (ext === "py") tags.add("Python");
    if (ext === "go") tags.add("Go");
    if (ext === "rs") tags.add("Rust");
    if (ext === "css") tags.add("CSS");
    if (f.path.includes("docker")) tags.add("Docker");
    if (f.path === "package.json") tags.add("Node.js");
  });

  return Array.from(tags);
}
