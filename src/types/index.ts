export interface ProjectFile {
  id?: string;
  path: string;
  content: string;
  language: string;
  confidence?: number;
  modifiedAt?: number;
}

export interface ProjectStats {
  totalFiles: number;
  totalLines: number;
  totalSize: number; // bytes
  languageBreakdown: Record<string, number>; // language -> count or lines
  missingDependencies: string[];
  healthScore: number; // 0 - 100
}

export interface ProjectStructure {
  id: string;
  name: string;
  description?: string;
  files: ProjectFile[];
  createdAt: number;
  updatedAt: number;
  stats: ProjectStats;
  rawChatText?: string;
  tags?: string[];
  parserUsed?: 'regex' | 'ast' | 'ai';
}

export interface FolderTreeNode {
  name: string;
  path: string;
  type: 'file' | 'folder';
  children?: FolderTreeNode[];
  language?: string;
  size?: number;
  lineCount?: number;
  fileRef?: ProjectFile;
}

export interface ParserResult {
  projectName: string;
  projectDescription: string;
  files: ProjectFile[];
  parserLayerUsed: 'regex' | 'ast' | 'ai';
  confidence: number; // 0 to 1
  warnings: string[];
  treeStructure: FolderTreeNode;
  detectedFormat?: string;
}

export interface ValidationIssue {
  id: string;
  type: 'missing_dep' | 'broken_import' | 'duplicate_file' | 'invalid_json' | 'circular_import' | 'syntax_warning';
  severity: 'warning' | 'error';
  message: string;
  file?: string;
  line?: number;
  fixSuggestion?: string;
  autoFixable?: boolean;
}

export interface DiffLine {
  type: 'add' | 'delete' | 'normal';
  lineNumberOld?: number;
  lineNumberNew?: number;
  content: string;
}

export interface FileDiff {
  path: string;
  status: 'added' | 'removed' | 'modified' | 'unchanged';
  oldContent?: string;
  newContent?: string;
  diffLines: DiffLine[];
  additions: number;
  deletions: number;
  accepted?: boolean;
}

export interface ProjectDiffResult {
  targetProjectId: string;
  fileDiffs: FileDiff[];
  totalAdditions: number;
  totalDeletions: number;
  modifiedCount: number;
  addedCount: number;
  removedCount: number;
}

export type AiProvider = 'gemini' | 'openai' | 'groq' | 'claude' | 'deepseek' | 'openrouter';

export interface AppSettings {
  theme: 'dark' | 'glass-dark' | 'minimal-light';
  parserStrictness: 'strict' | 'balanced' | 'aggressive';
  autoGenerateReadme: boolean;
  autoGeneratePackageJson: boolean;
  preferredExport: 'zip' | 'folder' | 'vscode' | 'cursor' | 'windsurf';
  enableAiFallback: boolean;
  aiProvider: AiProvider;
  customApiKeys: Record<AiProvider, string>;
  defaultAuthorName?: string;
}

export type ActiveTab = 'dashboard' | 'import' | 'preview' | 'editor' | 'diff' | 'history' | 'settings';
