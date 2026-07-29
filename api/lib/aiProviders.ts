import { GoogleGenAI, Type } from "@google/genai";

export type AiProviderType = 'gemini' | 'openai' | 'groq' | 'claude' | 'deepseek' | 'openrouter';

export interface AiParseRequest {
  chatText: string;
  provider?: AiProviderType;
  customApiKey?: string;
  promptContext?: string;
}

export interface ExtractedFile {
  path: string;
  language: string;
  content: string;
  confidence?: number;
}

export interface AiParseResponse {
  success: boolean;
  projectName?: string;
  projectDescription?: string;
  files: ExtractedFile[];
  providerUsed: string;
  error?: string;
}

const SYSTEM_INSTRUCTION = `You are an expert AI software project reconstructor.
Analyze the provided AI chat text or conversation, extract all source code files, paths, and folder structures, and return a clean JSON object containing the files.

STRICT REQUIREMENTS:
1. Extract ALL file paths, contents, and programming languages.
2. Infer missing relative folder paths logically (e.g. package.json in root, App.tsx in src/App.tsx).
3. Do NOT truncate code. Keep full content.
4. Respond with ONLY valid JSON with this exact schema:
{
  "projectName": "project-name",
  "projectDescription": "Short description of project",
  "files": [
    {
      "path": "relative/file/path.ext",
      "language": "typescript",
      "content": "file full content string",
      "confidence": 0.95
    }
  ]
}`;

// Helper to clean JSON string from LLM responses wrapping in ```json ... ```
function cleanJsonOutput(raw: string): any {
  let cleaned = raw.trim();
  if (cleaned.startsWith("```json")) {
    cleaned = cleaned.replace(/^```json\s*/, "").replace(/\s*```$/, "");
  } else if (cleaned.startsWith("```")) {
    cleaned = cleaned.replace(/^```\s*/, "").replace(/\s*```$/, "");
  }
  return JSON.parse(cleaned);
}

export async function processAiParsing(reqData: AiParseRequest): Promise<AiParseResponse> {
  const provider = reqData.provider || "gemini";
  const userPrompt = `Reconstruct project files from this chat text:\n\n${reqData.promptContext ? `Context: ${reqData.promptContext}\n\n` : ""}${reqData.chatText.slice(0, 150000)}`;

  switch (provider) {
    case "gemini":
      return parseWithGemini(userPrompt, reqData.customApiKey);
    case "openai":
      return parseWithOpenAICompatible(
        "https://api.openai.com/v1/chat/completions",
        reqData.customApiKey || process.env.OPENAI_API_KEY,
        "gpt-4o-mini",
        userPrompt,
        "OpenAI ChatGPT"
      );
    case "groq":
      return parseWithOpenAICompatible(
        "https://api.groq.com/openai/v1/chat/completions",
        reqData.customApiKey || process.env.GROQ_API_KEY,
        "llama-3.3-70b-versatile",
        userPrompt,
        "Groq (Llama 3.3)"
      );
    case "deepseek":
      return parseWithOpenAICompatible(
        "https://api.deepseek.com/chat/completions",
        reqData.customApiKey || process.env.DEEPSEEK_API_KEY,
        "deepseek-chat",
        userPrompt,
        "DeepSeek V3"
      );
    case "openrouter":
      return parseWithOpenAICompatible(
        "https://openrouter.ai/api/v1/chat/completions",
        reqData.customApiKey || process.env.OPENROUTER_API_KEY,
        "google/gemini-2.5-flash",
        userPrompt,
        "OpenRouter"
      );
    case "claude":
      return parseWithClaude(userPrompt, reqData.customApiKey || process.env.ANTHROPIC_API_KEY);
    default:
      return parseWithGemini(userPrompt, reqData.customApiKey);
  }
}

// 1. Google Gemini Provider
async function parseWithGemini(userPrompt: string, customKey?: string): Promise<AiParseResponse> {
  const apiKey = customKey || process.env.GEMINI_API_KEY;
  if (!apiKey) {
    return {
      success: false,
      files: [],
      providerUsed: "Gemini",
      error: "Gemini API key is not configured. Please set GEMINI_API_KEY or enter your key in Settings.",
    };
  }

  const candidateModels = ["gemini-2.0-flash", "gemini-2.5-pro"];
  let lastError = "";

  for (const modelName of candidateModels) {
    try {
      const ai = new GoogleGenAI({ apiKey });
      const response = await ai.models.generateContent({
        model: modelName,
        contents: userPrompt,
        config: {
          systemInstruction: SYSTEM_INSTRUCTION,
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              projectName: { type: Type.STRING },
              projectDescription: { type: Type.STRING },
              files: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    path: { type: Type.STRING },
                    language: { type: Type.STRING },
                    content: { type: Type.STRING },
                    confidence: { type: Type.NUMBER },
                  },
                  required: ["path", "language", "content"],
                },
              },
            },
            required: ["files"],
          },
        },
      });

      if (!response.text) {
        lastError = "Empty response from Gemini model";
        continue;
      }

      const data = JSON.parse(response.text);
      return {
        success: true,
        projectName: data.projectName || "Extracted Project",
        projectDescription: data.projectDescription || "",
        files: data.files || [],
        providerUsed: `Google Gemini (${modelName})`,
      };
    } catch (err: any) {
      lastError = err.message || "Failed calling Gemini API";
    }
  }

  return {
    success: false,
    files: [],
    providerUsed: "Gemini",
    error: lastError || "Failed calling Gemini API",
  };
}

// 2. OpenAI Compatible Provider (OpenAI, Groq, DeepSeek, OpenRouter)
async function parseWithOpenAICompatible(
  endpoint: string,
  apiKey: string | undefined,
  modelName: string,
  userPrompt: string,
  providerLabel: string
): Promise<AiParseResponse> {
  if (!apiKey) {
    return {
      success: false,
      files: [],
      providerUsed: providerLabel,
      error: `${providerLabel} API key is not configured. Please provide an API key in Settings.`,
    };
  }

  try {
    const response = await fetch(endpoint, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model: modelName,
        response_format: { type: "json_object" },
        messages: [
          { role: "system", content: SYSTEM_INSTRUCTION },
          { role: "user", content: userPrompt },
        ],
        temperature: 0.1,
      }),
    });

    if (!response.ok) {
      const errText = await response.text();
      return {
        success: false,
        files: [],
        providerUsed: providerLabel,
        error: `${providerLabel} API error (${response.status}): ${errText.slice(0, 200)}`,
      };
    }

    const resJson = await response.json();
    const contentText = resJson.choices?.[0]?.message?.content;
    if (!contentText) {
      return { success: false, files: [], providerUsed: providerLabel, error: "No text returned from API" };
    }

    const parsed = cleanJsonOutput(contentText);
    return {
      success: true,
      projectName: parsed.projectName || "Extracted Project",
      projectDescription: parsed.projectDescription || "",
      files: parsed.files || [],
      providerUsed: providerLabel,
    };
  } catch (err: any) {
    return {
      success: false,
      files: [],
      providerUsed: providerLabel,
      error: err.message || `Failed requesting ${providerLabel}`,
    };
  }
}

// 3. Anthropic Claude Provider
async function parseWithClaude(userPrompt: string, apiKey?: string): Promise<AiParseResponse> {
  if (!apiKey) {
    return {
      success: false,
      files: [],
      providerUsed: "Anthropic Claude",
      error: "Anthropic Claude API key is missing. Please enter your API key in Settings.",
    };
  }

  try {
    const response = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-api-key": apiKey,
        "anthropic-version": "2023-06-01",
      },
      body: JSON.stringify({
        model: "claude-3-5-sonnet-20241022",
        max_tokens: 8192,
        system: SYSTEM_INSTRUCTION,
        messages: [{ role: "user", content: userPrompt }],
      }),
    });

    if (!response.ok) {
      const errText = await response.text();
      return {
        success: false,
        files: [],
        providerUsed: "Anthropic Claude",
        error: `Claude API error (${response.status}): ${errText.slice(0, 200)}`,
      };
    }

    const resJson = await response.json();
    const textBlocks = resJson.content?.filter((c: any) => c.type === "text").map((c: any) => c.text).join("");
    if (!textBlocks) {
      return { success: false, files: [], providerUsed: "Anthropic Claude", error: "No response text from Claude" };
    }

    const parsed = cleanJsonOutput(textBlocks);
    return {
      success: true,
      projectName: parsed.projectName || "Extracted Project",
      projectDescription: parsed.projectDescription || "",
      files: parsed.files || [],
      providerUsed: "Anthropic Claude 3.5 Sonnet",
    };
  } catch (err: any) {
    return {
      success: false,
      files: [],
      providerUsed: "Anthropic Claude",
      error: err.message || "Failed requesting Anthropic Claude",
    };
  }
}
