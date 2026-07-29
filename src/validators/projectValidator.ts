import { ProjectFile, ProjectStats, ValidationIssue } from "../types";

export function validateProject(files: ProjectFile[]): {
  issues: ValidationIssue[];
  stats: ProjectStats;
} {
  const issues: ValidationIssue[] = [];
  const filePaths = new Set(files.map((f) => f.path.toLowerCase()));
  const filePathMap = new Map(files.map((f) => [f.path.toLowerCase(), f.path]));

  let totalLines = 0;
  let totalSize = 0;
  const languageBreakdown: Record<string, number> = {};
  const referencedPackages = new Set<string>();

  // Packages built into Node or standard JS/web runtime
  const builtInModules = new Set([
    "fs", "path", "http", "https", "crypto", "events", "util", "os", "url", "stream",
    "buffer", "child_process", "querystring", "assert", "net", "tls", "zlib", "dns",
    "react", "react-dom", "react/jsx-runtime"
  ]);

  // Read existing package.json dependencies
  const declaredDependencies = new Set<string>();
  const pkgFile = files.find((f) => f.path.toLowerCase() === "package.json");

  if (pkgFile) {
    try {
      const parsed = JSON.parse(pkgFile.content);
      const deps = { ...(parsed.dependencies || {}), ...(parsed.devDependencies || {}) };
      Object.keys(deps).forEach((dep) => declaredDependencies.add(dep));
    } catch {
      issues.push({
        id: "invalid_pkg_json",
        type: "invalid_json",
        severity: "error",
        message: "package.json contains invalid JSON syntax.",
        file: pkgFile.path,
        fixSuggestion: "Format or fix package.json syntax",
        autoFixable: true,
      });
    }
  }

  // Inspect each file
  for (const file of files) {
    const lines = file.content.split("\n");
    const lineCount = lines.length;
    const byteSize = new Blob([file.content]).size;

    totalLines += lineCount;
    totalSize += byteSize;

    const lang = file.language || "plaintext";
    languageBreakdown[lang] = (languageBreakdown[lang] || 0) + lineCount;

    // Check JSON files validity
    if (file.path.endsWith(".json")) {
      try {
        JSON.parse(file.content);
      } catch (err: any) {
        issues.push({
          id: `json_err_${file.path}`,
          type: "invalid_json",
          severity: "error",
          message: `Invalid JSON syntax in ${file.path}: ${err.message}`,
          file: file.path,
          autoFixable: false,
        });
      }
    }

    // Inspect JS/TS files for imports
    if (file.path.match(/\.(tsx?|jsx?|mjs|cjs)$/i)) {
      const importRegex = /(?:import\s+(?:[\s\S]*?\s+from\s+)?['"]([^'"]+)['"]|require\(['"]([^'"]+)['"]\))/g;
      let match: RegExpExecArray | null;

      while ((match = importRegex.exec(file.content)) !== null) {
        const importPath = match[1] || match[2];
        if (!importPath) continue;

        // External package reference (e.g. "lucide-react", "express", "@tailwindcss/vite")
        if (!importPath.startsWith(".") && !importPath.startsWith("/")) {
          let pkgName = importPath;
          if (importPath.startsWith("@")) {
            const parts = importPath.split("/");
            pkgName = `${parts[0]}/${parts[1] || ""}`;
          } else {
            pkgName = importPath.split("/")[0];
          }

          if (!builtInModules.has(pkgName) && !pkgName.startsWith("@/")) {
            referencedPackages.add(pkgName);
          }
        } else if (importPath.startsWith(".")) {
          // Internal relative import resolution check
          const dir = file.path.includes("/") ? file.path.substring(0, file.path.lastIndexOf("/")) : "";
          const resolvedPath = dir ? `${dir}/${importPath}` : importPath;
          
          // Check extensions
          const extensionsToTry = ["", ".ts", ".tsx", ".js", ".jsx", "/index.ts", "/index.tsx", "/index.js"];
          const exists = extensionsToTry.some((ext) => {
            const candidate = normalizePath(resolvedPath + ext).toLowerCase();
            return filePaths.has(candidate);
          });

          if (!exists && !importPath.endsWith(".css") && !importPath.endsWith(".svg")) {
            issues.push({
              id: `broken_imp_${file.path}_${importPath}`,
              type: "broken_import",
              severity: "warning",
              message: `Broken import "${importPath}" in ${file.path} (target file missing)`,
              file: file.path,
              fixSuggestion: `Create missing file at ${resolvedPath}.tsx`,
              autoFixable: true,
            });
          }
        }
      }
    }
  }

  // Check missing package dependencies against package.json
  const missingDependencies: string[] = [];
  if (pkgFile) {
    for (const pkg of referencedPackages) {
      if (!declaredDependencies.has(pkg)) {
        missingDependencies.push(pkg);
        issues.push({
          id: `missing_dep_${pkg}`,
          type: "missing_dep",
          severity: "warning",
          message: `Package "${pkg}" is imported in code but missing from package.json`,
          fixSuggestion: `Add "${pkg}" to package.json dependencies`,
          autoFixable: true,
        });
      }
    }
  } else if (files.some((f) => f.path.match(/\.(tsx?|jsx?)$/i))) {
    issues.push({
      id: "no_pkg_json",
      type: "missing_dep",
      severity: "warning",
      message: "No package.json file found in project",
      fixSuggestion: "Auto-generate package.json",
      autoFixable: true,
    });
  }

  // Calculate Health Score (100 minus weighted issues)
  let healthScore = 100;
  issues.forEach((iss) => {
    if (iss.severity === "error") healthScore -= 15;
    else healthScore -= 5;
  });
  healthScore = Math.max(0, healthScore);

  const stats: ProjectStats = {
    totalFiles: files.length,
    totalLines,
    totalSize,
    languageBreakdown,
    missingDependencies,
    healthScore,
  };

  return { issues, stats };
}

function normalizePath(p: string): string {
  const parts = p.split("/");
  const stack: string[] = [];
  for (const part of parts) {
    if (part === "." || part === "") continue;
    if (part === "..") {
      stack.pop();
    } else {
      stack.push(part);
    }
  }
  return stack.join("/");
}

export function autoGeneratePackageJson(files: ProjectFile[], projectName = "chat2project-app"): ProjectFile {
  const referencedPackages = new Set<string>();

  files.forEach((file) => {
    if (file.path.match(/\.(tsx?|jsx?)$/i)) {
      const importRegex = /(?:import\s+(?:[\s\S]*?\s+from\s+)?['"]([^'"]+)['"]|require\(['"]([^'"]+)['"]\))/g;
      let match: RegExpExecArray | null;
      while ((match = importRegex.exec(file.content)) !== null) {
        const imp = match[1] || match[2];
        if (imp && !imp.startsWith(".") && !imp.startsWith("/") && !imp.startsWith("@/")) {
          const pkg = imp.startsWith("@") ? imp.split("/").slice(0, 2).join("/") : imp.split("/")[0];
          if (pkg !== "react" && pkg !== "react-dom") {
            referencedPackages.add(pkg);
          }
        }
      }
    }
  });

  const dependencies: Record<string, string> = {
    react: "^19.0.0",
    "react-dom": "^19.0.0",
    "lucide-react": "^0.546.0",
    motion: "^12.0.0",
  };

  referencedPackages.forEach((pkg) => {
    dependencies[pkg] = "latest";
  });

  const content = JSON.stringify(
    {
      name: projectName.toLowerCase().replace(/[^a-z0-9-]/g, "-"),
      private: true,
      version: "1.0.0",
      type: "module",
      scripts: {
        dev: "vite",
        build: "tsc && vite build",
        preview: "vite preview",
      },
      dependencies,
      devDependencies: {
        "@types/react": "^19.0.0",
        "@types/react-dom": "^19.0.0",
        "@vitejs/plugin-react": "^5.0.0",
        typescript: "^5.8.0",
        vite: "^6.2.0",
      },
    },
    null,
    2
  );

  return {
    path: "package.json",
    content,
    language: "json",
    confidence: 1,
  };
}

export function autoGenerateReadme(
  files: ProjectFile[],
  projectName: string,
  description?: string
): ProjectFile {
  const fileList = files.map((f) => `- \`${f.path}\` (${f.language || "code"})`).join("\n");

  const content = `# ${projectName}

${description || "An application reconstructed using Chat2Project."}

## 📁 Project Architecture

\`\`\`
${files.map((f) => f.path).join("\n")}
\`\`\`

## 🚀 Getting Started

### Prerequisites
- Node.js (v18+ recommended)
- npm or pnpm / yarn

### Installation

\`\`\`bash
npm install
\`\`\`

### Running the Development Server

\`\`\`bash
npm run dev
\`\`\`

---
*Generated automatically with [Chat2Project](https://ai.studio)*
`;

  return {
    path: "README.md",
    content,
    language: "markdown",
    confidence: 1,
  };
}
