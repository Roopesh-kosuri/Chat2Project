const EXTENSION_TO_LANG: Record<string, string> = {
  ts: "typescript",
  tsx: "typescript",
  js: "javascript",
  jsx: "javascript",
  mjs: "javascript",
  cjs: "javascript",
  py: "python",
  pyw: "python",
  json: "json",
  html: "html",
  htm: "html",
  css: "css",
  scss: "css",
  sass: "css",
  less: "css",
  md: "markdown",
  markdown: "markdown",
  rs: "rust",
  go: "go",
  java: "java",
  cpp: "cpp",
  cc: "cpp",
  cxx: "cpp",
  c: "c",
  h: "c",
  hpp: "cpp",
  cs: "csharp",
  php: "php",
  rb: "ruby",
  sh: "shell",
  bash: "shell",
  zsh: "shell",
  yaml: "yaml",
  yml: "yaml",
  sql: "sql",
  dockerfile: "dockerfile",
  env: "properties",
  gitignore: "ignore",
  xml: "xml",
  swift: "swift",
  kt: "kotlin",
  kts: "kotlin",
  dart: "dart",
  vue: "vue",
  svelte: "svelte",
  astro: "astro",
  toml: "toml",
};

export function detectLanguageFromPath(filePath: string): string {
  if (!filePath) return "plaintext";
  
  const cleanPath = filePath.trim().toLowerCase();
  
  if (cleanPath.endsWith("dockerfile") || cleanPath.includes("dockerfile")) return "dockerfile";
  if (cleanPath.endsWith(".gitignore")) return "ignore";
  if (cleanPath.endsWith(".env") || cleanPath.includes(".env.")) return "properties";
  
  const parts = cleanPath.split(".");
  if (parts.length > 1) {
    const ext = parts[parts.length - 1];
    if (EXTENSION_TO_LANG[ext]) {
      return EXTENSION_TO_LANG[ext];
    }
  }
  
  return "plaintext";
}

export function detectLanguageFromContent(content: string): string {
  if (!content || !content.trim()) return "plaintext";
  
  const trimmed = content.trim();
  
  // JSON Check
  if ((trimmed.startsWith("{") && trimmed.endsWith("}")) || (trimmed.startsWith("[") && trimmed.endsWith("]"))) {
    try {
      JSON.parse(trimmed);
      return "json";
    } catch {
      // not strict json
    }
  }
  
  // HTML Check
  if (trimmed.toLowerCase().includes("<!doctype html") || (trimmed.toLowerCase().includes("<html") && trimmed.toLowerCase().includes("</html>"))) {
    return "html";
  }
  
  // React / TSX / JSX Check
  if (
    trimmed.includes("import React") ||
    trimmed.includes("export default function") ||
    trimmed.includes("useState(") ||
    trimmed.includes("useEffect(") ||
    trimmed.includes("<div") ||
    trimmed.includes("className=") ||
    trimmed.includes("interface ") ||
    trimmed.includes("type ")
  ) {
    return "typescript";
  }
  
  // CSS Check
  if (trimmed.includes("@import") || trimmed.includes("@tailwind") || (trimmed.includes("{") && (trimmed.includes("margin:") || trimmed.includes("padding:") || trimmed.includes("color:")))) {
    return "css";
  }
  
  // Python Check
  if (
    (trimmed.includes("def ") && trimmed.includes(":")) ||
    trimmed.includes("import os") ||
    trimmed.includes("from fastapi") ||
    trimmed.includes("from flask") ||
    trimmed.includes("if __name__ == '__main__':") ||
    trimmed.includes("print(")
  ) {
    return "python";
  }
  
  // Go Check
  if (trimmed.includes("package main") && trimmed.includes("func main()")) {
    return "go";
  }
  
  // Rust Check
  if (trimmed.includes("fn main()") || trimmed.includes("use std::")) {
    return "rust";
  }
  
  // SQL Check
  if (
    trimmed.toUpperCase().includes("CREATE TABLE") ||
    trimmed.toUpperCase().includes("SELECT ") ||
    trimmed.toUpperCase().includes("INSERT INTO")
  ) {
    return "sql";
  }

  // Shell script check
  if (trimmed.startsWith("#!/bin/") || trimmed.includes("npm run ") || trimmed.includes("npm install ")) {
    return "shell";
  }
  
  return "plaintext";
}

export function inferSmartFilePath(content: string, langHint: string = "", index: number = 1): string {
  const detectedLang = langHint || detectLanguageFromContent(content);
  const trimmed = content.trim();

  // 1. Package.json check
  if (
    trimmed.includes('"name"') &&
    (trimmed.includes('"dependencies"') || trimmed.includes('"devDependencies"') || trimmed.includes('"scripts"') || trimmed.includes('"version"')) &&
    (trimmed.startsWith("{") && trimmed.endsWith("}"))
  ) {
    return "package.json";
  }

  // 2. HTML Check
  if (detectedLang === "html" || trimmed.toLowerCase().includes("<!doctype html") || trimmed.toLowerCase().includes('<div id="root">')) {
    return index === 1 || trimmed.toLowerCase().includes("<!doctype html") ? "index.html" : `src/page_${index}.html`;
  }

  // 3. Vite Config Check
  if (trimmed.includes("defineConfig") && (trimmed.includes("vite") || trimmed.includes("@vitejs/plugin-react"))) {
    return "vite.config.js";
  }

  // 4. Tailwind Config Check
  if (
    (trimmed.includes("tailwindcss") || trimmed.includes("tailwindcss/Config")) &&
    (trimmed.includes("content:") || trimmed.includes("theme:") || trimmed.includes("extend:"))
  ) {
    return "tailwind.config.js";
  }

  // 5. PostCSS Config Check
  if (trimmed.includes("autoprefixer") && trimmed.includes("tailwindcss")) {
    return "postcss.config.js";
  }

  // 6. CSS Check
  if (detectedLang === "css" || trimmed.includes("@tailwind")) {
    if (trimmed.includes("@tailwind") || trimmed.includes(".container-custom") || trimmed.includes(".btn-primary")) {
      return "src/index.css";
    }
    return index === 1 ? "src/index.css" : `src/styles/style_${index}.css`;
  }

  // 7. React / JSX / TSX
  if (
    detectedLang === "typescript" ||
    detectedLang === "javascript" ||
    detectedLang === "tsx" ||
    detectedLang === "jsx" ||
    trimmed.includes("import React") ||
    trimmed.includes("export default") ||
    trimmed.includes("return (")
  ) {
    // Check main entry point
    if (
      trimmed.includes("createRoot") ||
      trimmed.includes("ReactDOM.render") ||
      (trimmed.includes("import React") && trimmed.includes("getElementById('root')")) ||
      (trimmed.includes("import React") && trimmed.includes('getElementById("root")'))
    ) {
      return trimmed.includes(".tsx") || trimmed.includes("interface ") || trimmed.includes(": React.") ? "src/main.tsx" : "src/main.jsx";
    }

    // Check App root component
    if (trimmed.includes("function App(") || trimmed.includes("export default function App") || trimmed.includes("const App =")) {
      return trimmed.includes(".tsx") || trimmed.includes("interface ") || trimmed.includes(": React.") ? "src/App.tsx" : "src/App.jsx";
    }

    // Check specific component name using const ComponentName = or function ComponentName(
    const compNameMatch = trimmed.match(/(?:const|function|class)\s+([A-Z][a-zA-Z0-9]+)\s*=?\s*(?:\(|function|extends|React\.FC|=>)/);
    if (compNameMatch && compNameMatch[1] && compNameMatch[1] !== "React" && compNameMatch[1] !== "App") {
      const name = compNameMatch[1];
      const ext = trimmed.includes("interface ") || trimmed.includes(": React.") ? "tsx" : "jsx";
      return `src/components/${name}.${ext}`;
    }

    // Check export default ComponentName
    const exportDefaultMatch = trimmed.match(/export\s+default\s+([A-Z][a-zA-Z0-9]+)/);
    if (exportDefaultMatch && exportDefaultMatch[1] && exportDefaultMatch[1] !== "React" && exportDefaultMatch[1] !== "App") {
      const name = exportDefaultMatch[1];
      const ext = trimmed.includes("interface ") || trimmed.includes(": React.") ? "tsx" : "jsx";
      return `src/components/${name}.${ext}`;
    }

    if (trimmed.includes("interface ") || trimmed.includes("export type ")) {
      return "src/types.ts";
    }
    if (trimmed.includes("express()") || trimmed.includes("app.listen(")) {
      return "server.ts";
    }
    return `src/components/Component${index}.jsx`;
  }

  // 8. Python
  if (detectedLang === "python") {
    if (trimmed.includes("FastAPI(") || trimmed.includes("Flask(__name__)")) {
      return "app/main.py";
    }
    return index === 1 ? "main.py" : `module_${index}.py`;
  }

  // 9. JSON
  if (detectedLang === "json") {
    return `src/data_${index}.json`;
  }

  // 10. SQL
  if (detectedLang === "sql") {
    return "schema.sql";
  }

  // 11. Markdown
  if (detectedLang === "markdown" || trimmed.startsWith("# ")) {
    return "README.md";
  }

  return `src/file_${index}.txt`;
}

export function sanitizeFilePath(filePath: string): string {
  if (!filePath) return "unnamed_file.txt";
  
  let cleaned = filePath.trim();
  
  // Remove markdown quotes, backticks, brackets, formatting stars, colons
  cleaned = cleaned.replace(/^[`"'\s*#]+|[`"'\s*:]+$/g, "");
  cleaned = cleaned.replace(/^File:\s*/i, "");
  cleaned = cleaned.replace(/^Path:\s*/i, "");
  cleaned = cleaned.replace(/^Filename:\s*/i, "");
  cleaned = cleaned.replace(/^Create a file called\s*/i, "");
  cleaned = cleaned.replace(/^Create\s*/i, "");
  cleaned = cleaned.replace(/^In\s+/i, "");
  
  // Replace backslashes with forward slashes
  cleaned = cleaned.replace(/\\/g, "/");
  
  // Trim leading slashes or dots
  cleaned = cleaned.replace(/^[\.\/]+/, "");

  // Remove trailing punctuation like colons or quotes
  cleaned = cleaned.replace(/[:"'\*\)>]+$/, "").trim();
  
  // Ensure non-empty
  if (!cleaned || cleaned.trim() === "") {
    return "unnamed_file.txt";
  }
  
  return cleaned;
}
