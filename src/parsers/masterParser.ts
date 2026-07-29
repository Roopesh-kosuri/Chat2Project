import { FolderTreeNode, ParserResult, ProjectFile, AiProvider } from "../types";
import { parseWithRegex } from "./regexParser";
import { parseWithAst } from "./astParser";
import { parseWithAi } from "./aiParser";

export function buildFolderTree(files: ProjectFile[]): FolderTreeNode {
  const rootNode: FolderTreeNode = {
    name: "root",
    path: "",
    type: "folder",
    children: [],
  };

  for (const file of files) {
    const parts = file.path.split("/");
    let current = rootNode;

    for (let i = 0; i < parts.length; i++) {
      const part = parts[i];
      const isFile = i === parts.length - 1;
      const currentPath = parts.slice(0, i + 1).join("/");

      if (!current.children) {
        current.children = [];
      }

      let existing = current.children.find((child) => child.name.toLowerCase() === part.toLowerCase());

      if (!existing) {
        if (isFile) {
          const lineCount = file.content.split("\n").length;
          existing = {
            name: part,
            path: currentPath,
            type: "file",
            language: file.language,
            size: new Blob([file.content]).size,
            lineCount,
            fileRef: file,
          };
        } else {
          existing = {
            name: part,
            path: currentPath,
            type: "folder",
            children: [],
          };
        }
        current.children.push(existing);
      } else if (!isFile && existing.type === "folder") {
        // Continue traversing down existing folder
      }

      current = existing;
    }
  }

  // Sort folder tree: folders first, then files alphabetically
  const sortNodes = (node: FolderTreeNode) => {
    if (node.children) {
      node.children.sort((a, b) => {
        if (a.type !== b.type) {
          return a.type === "folder" ? -1 : 1;
        }
        return a.name.localeCompare(b.name);
      });
      node.children.forEach(sortNodes);
    }
  };

  sortNodes(rootNode);
  return rootNode;
}

export function inferProjectName(files: ProjectFile[], rawText: string): { name: string; description: string } {
  // Check package.json
  const pkgFile = files.find((f) => f.path.toLowerCase() === "package.json");
  if (pkgFile) {
    try {
      const parsed = JSON.parse(pkgFile.content);
      if (parsed.name) {
        return {
          name: parsed.name,
          description: parsed.description || "Node.js / Web Application",
        };
      }
    } catch {
      // ignore json parse error
    }
  }

  // Check README.md heading
  const readmeFile = files.find((f) => f.path.toLowerCase() === "readme.md");
  if (readmeFile) {
    const firstHeader = readmeFile.content.match(/^#\s+(.+)$/m);
    if (firstHeader && firstHeader[1]) {
      return {
        name: firstHeader[1].trim(),
        description: "Project from AI Chat",
      };
    }
  }

  // Check first line of chat text for title
  const titleMatch = rawText.match(/^#+\s+(.+)$/m) || rawText.match(/^Title:\s*(.+)$/im);
  if (titleMatch && titleMatch[1]) {
    const name = titleMatch[1].trim().replace(/[^\w\s-]/g, "");
    if (name.length > 2 && name.length < 40) {
      return { name, description: "Extracted AI Project" };
    }
  }

  // Check main files
  if (files.some((f) => f.path.endsWith(".tsx") || f.path.endsWith(".jsx"))) {
    return { name: "react-app", description: "React Web Application" };
  }
  if (files.some((f) => f.path.endsWith(".py"))) {
    return { name: "python-project", description: "Python Application" };
  }

  return { name: "ai-generated-project", description: "Converted from AI Chat" };
}

export async function parseProject(
  rawText: string,
  options: {
    forceAiFallback?: boolean;
    strictness?: "strict" | "balanced" | "aggressive";
    aiProvider?: AiProvider;
    customApiKey?: string;
  } = {}
): Promise<ParserResult> {
  const warnings: string[] = [];

  // Step 1: Run Regex Parser
  const regexRes = parseWithRegex(rawText);
  let files = regexRes.files;
  let layerUsed: 'regex' | 'ast' | 'ai' = 'regex';
  let confidence = regexRes.confidence;

  // Step 2: If Regex returns low files or low confidence, try AST Parser
  if (files.length === 0 || confidence < 0.6) {
    const astRes = parseWithAst(rawText);
    if (astRes.files.length > files.length) {
      files = astRes.files;
      layerUsed = 'ast';
      confidence = astRes.confidence;
    }
  }

  // Step 3: If AI Fallback is requested or confidence is still very low (<0.5) and text is substantial
  if (options.forceAiFallback || (files.length === 0 && rawText.length > 100)) {
    const aiRes = await parseWithAi(rawText, {
      provider: options.aiProvider,
      customApiKey: options.customApiKey,
    });
    if (aiRes.files.length > 0) {
      files = aiRes.files;
      layerUsed = 'ai';
      confidence = aiRes.confidence;
    } else if (aiRes.error) {
      warnings.push(`AI Fallback parser error: ${aiRes.error}`);
    }
  }

  // Deduplicate files by path
  const fileMap = new Map<string, ProjectFile>();
  for (const file of files) {
    const key = file.path.toLowerCase();
    if (!fileMap.has(key)) {
      fileMap.set(key, file);
    } else {
      warnings.push(`Merged duplicate file path: ${file.path}`);
    }
  }

  const finalFiles = Array.from(fileMap.values());
  const { name, description } = inferProjectName(finalFiles, rawText);
  const treeStructure = buildFolderTree(finalFiles);

  if (finalFiles.length === 0) {
    warnings.push("No code blocks or file structures were detected in the input chat text.");
  }

  return {
    projectName: name,
    projectDescription: description,
    files: finalFiles,
    parserLayerUsed: layerUsed,
    confidence,
    warnings,
    treeStructure,
    detectedFormat: regexRes.detectedFormat,
  };
}
