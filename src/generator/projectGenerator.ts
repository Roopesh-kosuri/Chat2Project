import JSZip from "jszip";
import { ProjectFile } from "../types";

export async function exportAsZip(files: ProjectFile[], projectName = "project"): Promise<Blob> {
  const zip = new JSZip();

  for (const file of files) {
    // Add file to ZIP with relative path
    zip.file(file.path, file.content);
  }

  return await zip.generateAsync({
    type: "blob",
    compression: "DEFLATE",
    compressionOptions: { level: 6 },
  });
}

export function downloadZip(blob: Blob, filename = "project.zip") {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

export async function exportToLocalFolder(files: ProjectFile[]): Promise<{ success: boolean; message: string }> {
  if (!("showDirectoryPicker" in window)) {
    return {
      success: false,
      message: "Directory Picker API is not supported in this browser. Downloading as ZIP instead.",
    };
  }

  try {
    const dirHandle = await (window as any).showDirectoryPicker({
      mode: "readwrite",
    });

    for (const file of files) {
      const parts = file.path.split("/");
      let currentDir = dirHandle;

      // Navigate / Create directories
      for (let i = 0; i < parts.length - 1; i++) {
        const folderName = parts[i];
        if (folderName) {
          currentDir = await currentDir.getDirectoryHandle(folderName, { create: true });
        }
      }

      // Create file
      const fileName = parts[parts.length - 1];
      const fileHandle = await currentDir.getFileHandle(fileName, { create: true });
      const writable = await fileHandle.createWritable();
      await writable.write(file.content);
      await writable.close();
    }

    return {
      success: true,
      message: `Successfully created ${files.length} files in selected folder!`,
    };
  } catch (err: any) {
    if (err.name === "AbortError") {
      return { success: false, message: "Folder selection cancelled." };
    }
    return { success: false, message: `Failed to write folder: ${err.message}` };
  }
}

export function generateGitInitFiles(): ProjectFile[] {
  const gitignore: ProjectFile = {
    path: ".gitignore",
    content: `# Logs
logs
*.log
npm-debug.log*
yarn-debug.log*
yarn-error.log*

# Dependency directories
node_modules/
.pnpm-store

# Optional npm cache directory
.npm

# Output build
dist/
build/
.next/
out/

# Environment
.env
.env.local
.env.development.local
.env.production.local

# IDE
.vscode/
.idea/
*.swp
*.swo
.DS_Store
`,
    language: "ignore",
    confidence: 1,
  };

  return [gitignore];
}

export function openInIde(ide: "vscode" | "cursor" | "windsurf", pathName = "."): string {
  const protocols = {
    vscode: `vscode://file/${pathName}`,
    cursor: `cursor://file/${pathName}`,
    windsurf: `windsurf://file/${pathName}`,
  };

  const uri = protocols[ide] || protocols.vscode;
  try {
    window.location.href = uri;
  } catch {
    // fallback
  }
  return uri;
}
