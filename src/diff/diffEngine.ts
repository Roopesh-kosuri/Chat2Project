import { DiffLine, FileDiff, ProjectDiffResult, ProjectFile } from "../types";

export function compareProjects(
  oldFiles: ProjectFile[],
  newFiles: ProjectFile[],
  targetProjectId: string
): ProjectDiffResult {
  const oldMap = new Map(oldFiles.map((f) => [f.path.toLowerCase(), f]));
  const newMap = new Map(newFiles.map((f) => [f.path.toLowerCase(), f]));

  const allPaths = new Set([...oldMap.keys(), ...newMap.keys()]);
  const fileDiffs: FileDiff[] = [];

  let totalAdditions = 0;
  let totalDeletions = 0;
  let modifiedCount = 0;
  let addedCount = 0;
  let removedCount = 0;

  for (const pathKey of Array.from(allPaths)) {
    const oldFile = oldMap.get(pathKey);
    const newFile = newMap.get(pathKey);

    if (!oldFile && newFile) {
      // Added file
      const lines = newFile.content.split("\n");
      const diffLines: DiffLine[] = lines.map((line, idx) => ({
        type: "add",
        lineNumberNew: idx + 1,
        content: line,
      }));

      addedCount++;
      totalAdditions += lines.length;

      fileDiffs.push({
        path: newFile.path,
        status: "added",
        newContent: newFile.content,
        diffLines,
        additions: lines.length,
        deletions: 0,
        accepted: true,
      });
    } else if (oldFile && !newFile) {
      // Removed file
      const lines = oldFile.content.split("\n");
      const diffLines: DiffLine[] = lines.map((line, idx) => ({
        type: "delete",
        lineNumberOld: idx + 1,
        content: line,
      }));

      removedCount++;
      totalDeletions += lines.length;

      fileDiffs.push({
        path: oldFile.path,
        status: "removed",
        oldContent: oldFile.content,
        diffLines,
        additions: 0,
        deletions: lines.length,
        accepted: true,
      });
    } else if (oldFile && newFile) {
      if (oldFile.content === newFile.content) {
        // Unchanged file
        const lines = oldFile.content.split("\n");
        const diffLines: DiffLine[] = lines.map((line, idx) => ({
          type: "normal",
          lineNumberOld: idx + 1,
          lineNumberNew: idx + 1,
          content: line,
        }));

        fileDiffs.push({
          path: newFile.path,
          status: "unchanged",
          oldContent: oldFile.content,
          newContent: newFile.content,
          diffLines,
          additions: 0,
          deletions: 0,
          accepted: true,
        });
      } else {
        // Modified file
        const { diffLines, additions, deletions } = computeLineDiff(
          oldFile.content,
          newFile.content
        );

        modifiedCount++;
        totalAdditions += additions;
        totalDeletions += deletions;

        fileDiffs.push({
          path: newFile.path,
          status: "modified",
          oldContent: oldFile.content,
          newContent: newFile.content,
          diffLines,
          additions,
          deletions,
          accepted: true,
        });
      }
    }
  }

  // Sort diffs: modified first, then added, then removed, then unchanged
  const statusWeight = { modified: 0, added: 1, removed: 2, unchanged: 3 };
  fileDiffs.sort((a, b) => statusWeight[a.status] - statusWeight[b.status] || a.path.localeCompare(b.path));

  return {
    targetProjectId,
    fileDiffs,
    totalAdditions,
    totalDeletions,
    modifiedCount,
    addedCount,
    removedCount,
  };
}

export function computeLineDiff(
  oldStr: string,
  newStr: string
): { diffLines: DiffLine[]; additions: number; deletions: number } {
  const oldLines = oldStr.split("\n");
  const newLines = newStr.split("\n");

  const diffLines: DiffLine[] = [];
  let additions = 0;
  let deletions = 0;

  let i = 0;
  let j = 0;

  // High performance line-by-line comparison
  while (i < oldLines.length || j < newLines.length) {
    if (i < oldLines.length && j < newLines.length && oldLines[i] === newLines[j]) {
      diffLines.push({
        type: "normal",
        lineNumberOld: i + 1,
        lineNumberNew: j + 1,
        content: oldLines[i],
      });
      i++;
      j++;
    } else if (
      j < newLines.length &&
      (i >= oldLines.length || !oldLines.slice(i, i + 5).includes(newLines[j]))
    ) {
      diffLines.push({
        type: "add",
        lineNumberNew: j + 1,
        content: newLines[j],
      });
      j++;
      additions++;
    } else {
      diffLines.push({
        type: "delete",
        lineNumberOld: i + 1,
        content: oldLines[i],
      });
      i++;
      deletions++;
    }
  }

  return { diffLines, additions, deletions };
}
