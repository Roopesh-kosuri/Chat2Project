import { detectLanguageFromPath, detectLanguageFromContent, sanitizeFilePath, inferSmartFilePath } from "../utils/languageDetector";
import { ProjectFile } from "../types";

export interface AstParseResult {
  files: ProjectFile[];
  confidence: number;
}

export function parseWithAst(rawText: string): AstParseResult {
  const files: ProjectFile[] = [];
  const seenPaths = new Set<string>();

  if (!rawText || !rawText.trim()) {
    return { files: [], confidence: 0 };
  }

  const lines = rawText.split("\n");
  let currentFilePath: string | null = null;
  let currentLang = "plaintext";
  let inCodeBlock = false;
  let currentCodeLines: string[] = [];
  let headingContext = "";
  let blockIndex = 1;

  // Broadened regex to match paths both with and without directory slashes e.g. App.tsx, index.html, src/components/Header.tsx
  const pathInTextRegex = /(?:[a-zA-Z0-9_@\-.]+\/)*[a-zA-Z0-9_\-.]+\.(?:[a-zA-Z0-9]{1,10})/gi;

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];

    // Check headings for potential file paths
    if (line.startsWith("#")) {
      headingContext = line.replace(/^#+\s*/, "").trim();
      const matches = headingContext.match(pathInTextRegex);
      if (matches) {
        for (const m of matches) {
          if (m.includes(".")) {
            currentFilePath = sanitizeFilePath(m);
            break;
          }
        }
      }
    }

    // Check inline list items or paragraph text for path hints like "Create `src/components/Footer.tsx`:"
    if (!inCodeBlock && (line.includes("`") || line.includes("File:") || line.includes("Path:") || line.includes("Filename:"))) {
      const matches = line.match(pathInTextRegex);
      if (matches) {
        for (const m of matches) {
          if (m.includes(".")) {
            currentFilePath = sanitizeFilePath(m);
            break;
          }
        }
      }
    }

    // Code fence start / end
    if (line.trim().startsWith("```")) {
      if (!inCodeBlock) {
        // Entering code block
        inCodeBlock = true;
        currentCodeLines = [];

        const fenceContent = line.trim().substring(3).trim();
        if (fenceContent) {
          const parts = fenceContent.split(/[\s:]+/);
          currentLang = parts[0];

          // Check if path is in fence metadata e.g. ```tsx filename="src/App.tsx" or ```tsx:src/App.tsx
          const fencePathMatch = fenceContent.match(pathInTextRegex);
          if (fencePathMatch && fencePathMatch[0]) {
            currentFilePath = sanitizeFilePath(fencePathMatch[0]);
          }
        }
      } else {
        // Exiting code block
        inCodeBlock = false;
        const codeContent = currentCodeLines.join("\n").trimEnd();

        // If we don't have a path yet, look at first line of code for path comment
        if (!currentFilePath && currentCodeLines.length > 0) {
          const firstLine = currentCodeLines[0].trim();
          const commentMatch = firstLine.match(pathInTextRegex);
          if (commentMatch && commentMatch[0]) {
            currentFilePath = sanitizeFilePath(commentMatch[0]);
          }
        }

        // Fallback path if still unnamed using heading context or smart inference
        if (!currentFilePath && codeContent.length > 5) {
          if (headingContext) {
            const hMatch = headingContext.match(/([a-zA-Z0-9_\-.]+\.[a-zA-Z0-9]+)/);
            if (hMatch) {
              currentFilePath = sanitizeFilePath(hMatch[1]);
            }
          }
          if (!currentFilePath) {
            currentFilePath = inferSmartFilePath(codeContent, currentLang, blockIndex);
          }
        }

        if (currentFilePath && codeContent) {
          const cleanPath = sanitizeFilePath(currentFilePath);
          if (!seenPaths.has(cleanPath.toLowerCase())) {
            seenPaths.add(cleanPath.toLowerCase());
            files.push({
              path: cleanPath,
              content: codeContent,
              language: currentLang || detectLanguageFromPath(cleanPath) || detectLanguageFromContent(codeContent),
              confidence: 0.85,
            });
            blockIndex++;
          }
        }

        // Reset context
        currentFilePath = null;
        currentLang = "plaintext";
      }
      continue;
    }

    if (inCodeBlock) {
      currentCodeLines.push(line);
    }
  }

  const confidence = files.length > 0 ? 0.8 : 0;
  return { files, confidence };
}
