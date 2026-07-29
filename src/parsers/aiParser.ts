import { ProjectFile, AiProvider } from "../types";

export interface AiParseResult {
  projectName?: string;
  projectDescription?: string;
  files: ProjectFile[];
  confidence: number;
  providerUsed?: string;
  error?: string;
}

export async function parseWithAi(
  chatText: string,
  options: {
    promptContext?: string;
    provider?: AiProvider;
    customApiKey?: string;
  } = {}
): Promise<AiParseResult> {
  try {
    const response = await fetch("/api/parse-ai", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        chatText,
        promptContext: options.promptContext,
        provider: options.provider || "gemini",
        customApiKey: options.customApiKey,
      }),
    });

    if (!response.ok) {
      const errData = await response.json().catch(() => ({ error: "Server request failed" }));
      return {
        files: [],
        confidence: 0,
        error: errData.error || `HTTP error ${response.status}`,
      };
    }

    const data = await response.json();
    if (data.success && Array.isArray(data.files)) {
      const formattedFiles: ProjectFile[] = data.files.map((f: any) => ({
        path: f.path,
        content: f.content,
        language: f.language || "plaintext",
        confidence: f.confidence || 0.95,
      }));

      return {
        projectName: data.projectName,
        projectDescription: data.projectDescription,
        files: formattedFiles,
        confidence: 0.95,
        providerUsed: data.providerUsed,
      };
    }

    return {
      files: [],
      confidence: 0,
      error: data.error || "Invalid response format from AI parser server",
    };
  } catch (err: any) {
    return {
      files: [],
      confidence: 0,
      error: err.message || "Network error calling AI parser",
    };
  }
}
