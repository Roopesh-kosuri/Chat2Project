import { detectLanguageFromPath, detectLanguageFromContent, sanitizeFilePath, inferSmartFilePath } from "../utils/languageDetector";
import { ProjectFile } from "../types";

export interface RegexParseResult {
  files: ProjectFile[];
  confidence: number;
  detectedFormat: string;
}

export function parseWithRegex(rawText: string): RegexParseResult {
  const files: ProjectFile[] = [];
  const filePathsSeen = new Set<string>();

  if (!rawText || rawText.trim().length === 0) {
    return { files: [], confidence: 0, detectedFormat: "empty" };
  }

  // Pattern 0: Code blocks with lang:path/to/file.ext syntax e.g. ```tsx:src/App.tsx or ```typescript:src/index.ts
  const colonPathCodeBlockRegex = /```([a-zA-Z0-9_+#-]+)?\s*:\s*([a-zA-Z0-9_@\-./]+\.[a-zA-Z0-9_\-]+)\s*\n([\s\S]*?)```/gi;
  let match: RegExpExecArray | null;

  while ((match = colonPathCodeBlockRegex.exec(rawText)) !== null) {
    const lang = match[1]?.trim() || "";
    const rawPath = match[2]?.trim() || "";
    const content = match[3] ?? "";

    const path = sanitizeFilePath(rawPath);
    if (path && path.includes(".") && !filePathsSeen.has(path.toLowerCase())) {
      filePathsSeen.add(path.toLowerCase());
      files.push({
        path,
        content: content.trimEnd(),
        language: lang || detectLanguageFromPath(path) || detectLanguageFromContent(content),
        confidence: 0.98,
      });
    }
  }

  // Pattern 1: Code blocks with metadata like ```tsx filename="src/App.tsx" or ```ts title="src/index.ts" or ```path=src/App.tsx
  const codeBlockMetadataRegex = /```([a-zA-Z0-9_+#-]+)?\s*(?:filename|title|path)=["']?([^\n"'\s]+)["']?\s*\n([\s\S]*?)```/gi;

  while ((match = codeBlockMetadataRegex.exec(rawText)) !== null) {
    const lang = match[1]?.trim() || "";
    const rawPath = match[2]?.trim() || "";
    const content = match[3] ?? "";

    const path = sanitizeFilePath(rawPath);
    if (path && path.includes(".") && !filePathsSeen.has(path.toLowerCase())) {
      filePathsSeen.add(path.toLowerCase());
      files.push({
        path,
        content: content.trimEnd(),
        language: lang || detectLanguageFromPath(path) || detectLanguageFromContent(content),
        confidence: 0.95,
      });
    }
  }

  // Pattern 2: Header/Label right before markdown code block:
  // e.g. "### File: src/main.py\n```python\n..." or "**Path:** `app/page.tsx`\n```tsx\n..."
  const labelBeforeCodeBlockRegex = /(?:^|\n)(?:#{1,6}\s*|\*{1,2}|File:|Path:|Filename:|Create a file (?:called|named)?|In\s+)?[\s*`"']?([a-zA-Z0-9_@\-./]+\.[a-zA-Z0-9_\-]+)[\s*`"']?\s*(?::|\n|\s)*\n```([a-zA-Z0-9_+#-]+)?\s*\n([\s\S]*?)```/gi;

  while ((match = labelBeforeCodeBlockRegex.exec(rawText)) !== null) {
    const rawPath = match[1]?.trim() || "";
    const lang = match[2]?.trim() || "";
    const content = match[3] ?? "";

    const path = sanitizeFilePath(rawPath);
    if (path && path.includes(".") && !filePathsSeen.has(path.toLowerCase())) {
      filePathsSeen.add(path.toLowerCase());
      files.push({
        path,
        content: content.trimEnd(),
        language: lang || detectLanguageFromPath(path) || detectLanguageFromContent(content),
        confidence: 0.9,
      });
    }
  }

  // Pattern 3: Header line with path e.g. "--- src/main.py ---" or "=== package.json ===" followed by code block
  const dividerHeaderRegex = /(?:---|\=\=\=|###|\/\/\s*---)\s*([a-zA-Z0-9_@\-./]+\.[a-zA-Z0-9_\-]+)\s*(?:---|---|===|###)?\s*\n(?:```([a-zA-Z0-9_+#-]+)?\n)?([\s\S]*?)(?:```|\n(?:---|\=\=\=|$))/gi;

  while ((match = dividerHeaderRegex.exec(rawText)) !== null) {
    const rawPath = match[1]?.trim() || "";
    const lang = match[2]?.trim() || "";
    const content = match[3] ?? "";

    const path = sanitizeFilePath(rawPath);
    if (path && path.includes(".") && !filePathsSeen.has(path.toLowerCase())) {
      filePathsSeen.add(path.toLowerCase());
      files.push({
        path,
        content: content.trimEnd(),
        language: lang || detectLanguageFromPath(path) || detectLanguageFromContent(content),
        confidence: 0.85,
      });
    }
  }

  // Pattern 4: Code block with first line comment containing file path:
  // ```tsx
  // // src/components/Navbar.tsx
  // ...
  // ```
  const commentFirstLineRegex = /```([a-zA-Z0-9_+#-]+)?\s*\n\s*(?:\/\/\s*|#\s*|<!--\s*|\/\*\s*)(?:file:|path:|filename:)?\s*([a-zA-Z0-9_@\-./]+\.[a-zA-Z0-9_\-]+)\s*(?:-->|\*\/)?\s*\n([\s\S]*?)```/gi;

  while ((match = commentFirstLineRegex.exec(rawText)) !== null) {
    const lang = match[1]?.trim() || "";
    const rawPath = match[2]?.trim() || "";
    const content = match[3] ?? "";

    const path = sanitizeFilePath(rawPath);
    if (path && path.includes(".") && !filePathsSeen.has(path.toLowerCase())) {
      filePathsSeen.add(path.toLowerCase());
      files.push({
        path,
        content: content.trimEnd(),
        language: lang || detectLanguageFromPath(path) || detectLanguageFromContent(content),
        confidence: 0.88,
      });
    }
  }

  // Pattern 5: Generic Code blocks if no filenames detected so far, OR for remaining unnamed code blocks!
  const genericCodeBlockRegex = /```([a-zA-Z0-9_+#-]+)?\s*\n([\s\S]*?)```/gi;
  let blockIndex = 1;

  while ((match = genericCodeBlockRegex.exec(rawText)) !== null) {
    const lang = match[1]?.trim() || "";
    const content = match[2] ?? "";

    // Check if this specific code block content was already captured in files
    const isAlreadyCaptured = files.some(f => f.content.trim() === content.trim() || (f.content.length > 50 && content.includes(f.content.slice(0, 50))));

    if (!isAlreadyCaptured && content.trim().length > 10) {
      // Use smart path inferrer rather than defaulting to file_1.txt!
      const smartPath = inferSmartFilePath(content, lang, blockIndex);
      const cleanPath = sanitizeFilePath(smartPath);

      if (!filePathsSeen.has(cleanPath.toLowerCase())) {
        filePathsSeen.add(cleanPath.toLowerCase());
        const detectedLang = detectLanguageFromPath(cleanPath) !== "plaintext" ? detectLanguageFromPath(cleanPath) : detectLanguageFromContent(content);
        files.push({
          path: cleanPath,
          content: content.trimEnd(),
          language: lang || detectedLang,
          confidence: 0.7,
        });
        blockIndex++;
      }
    }
  }

  // Pattern 6: Unfenced code blocks (when text has language labels like `html`, `jsx`, `css`, `json` or filenames on standalone lines without backticks)
  if (files.length === 0 || files.length <= 2) {
    const langKeywords = new Set([
      "html", "json", "javascript", "jsx", "tsx", "css", "python", "py",
      "markdown", "md", "typescript", "ts", "js", "sql", "sh", "bash", "xml", "yaml"
    ]);

    const lines = rawText.split(/\r?\n/);
    let currentLang = "";
    let currentPath = "";
    let currentBuffer: string[] = [];
    let unfencedIndex = blockIndex;

    const flushUnfencedBuffer = () => {
      const content = currentBuffer.join("\n").trim();
      if (content.length < 10) return;

      // Ignore purely conversational sentences unless code signatures are present
      const isConversational = !currentLang && !currentPath && !content.includes("import ") && !content.includes("export ") && !content.includes("<") && !content.includes("{") && !content.includes("# ") && !content.includes("def ");
      if (isConversational) return;

      const smartPath = currentPath ? sanitizeFilePath(currentPath) : inferSmartFilePath(content, currentLang, unfencedIndex);
      const cleanPath = sanitizeFilePath(smartPath);

      if (cleanPath && !filePathsSeen.has(cleanPath.toLowerCase())) {
        filePathsSeen.add(cleanPath.toLowerCase());
        const detectedLang = detectLanguageFromPath(cleanPath) !== "plaintext" ? detectLanguageFromPath(cleanPath) : (currentLang || detectLanguageFromContent(content));
        files.push({
          path: cleanPath,
          content,
          language: detectedLang,
          confidence: 0.8,
        });
        unfencedIndex++;
      }
    };

    for (let i = 0; i < lines.length; i++) {
      const line = lines[i].trim();
      const isLangMarker = langKeywords.has(line.toLowerCase());
      const isFilePath = /^([a-zA-Z0-9_\-./]+\.[a-zA-Z0-9_\-]+)$/.test(line);

      if (isLangMarker || isFilePath) {
        if (currentBuffer.length > 0) {
          flushUnfencedBuffer();
          currentBuffer = [];
          currentPath = "";
          currentLang = "";
        }

        if (isFilePath) {
          currentPath = line;
        } else if (isLangMarker) {
          currentLang = line.toLowerCase();
        }
      } else {
        currentBuffer.push(lines[i]);
      }
    }

    if (currentBuffer.length > 0) {
      flushUnfencedBuffer();
    }
  }

  // Calculate overall regex confidence
  let confidence = 0;
  if (files.length > 0) {
    const avgConfidence = files.reduce((acc, f) => acc + (f.confidence || 0.7), 0) / files.length;
    const hasStructure = files.some(f => f.path.includes("/")) || files.some(f => f.path.endsWith(".tsx") || f.path.endsWith(".py") || f.path.endsWith(".html"));
    confidence = Math.min(1, avgConfidence + (hasStructure ? 0.1 : 0));
  }

  return {
    files,
    confidence,
    detectedFormat: files.length > 0 ? "regex_matched" : "unstructured",
  };
}
