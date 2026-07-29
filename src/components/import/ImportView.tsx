import React, { useState } from 'react';
import { ActiveTab, AppSettings } from '../../types';
import { GlassCard } from '../common/GlassCard';
import { SAMPLE_CONVERSATIONS } from '../../data/sampleConversations';
import {
  Sparkles,
  FileText,
  ArrowRight,
  Loader2,
  Play,
  Sliders,
  CheckCircle,
  AlertCircle,
  ShieldCheck,
  Cpu,
} from 'lucide-react';

interface ImportViewProps {
  chatText: string;
  setChatText: (text: string) => void;
  onAnalyze: (options: { forceAiFallback?: boolean; strictness?: 'strict' | 'balanced' | 'aggressive' }) => Promise<void>;
  onNavigateTab: (tab: ActiveTab) => void;
  settings: AppSettings;
  onLoadSample: (sampleId: string) => void;
  id?: string;
}

const PROVIDER_NAMES: Record<string, string> = {
  gemini: 'Google Gemini 3.6',
  openai: 'ChatGPT / OpenAI',
  groq: 'Groq Llama 3.3',
  claude: 'Anthropic Claude 3.5',
  deepseek: 'DeepSeek V3',
  openrouter: 'OpenRouter Multi-LLM',
};

export function ImportView({
  chatText,
  setChatText,
  onAnalyze,
  onNavigateTab,
  settings,
  onLoadSample,
  id,
}: ImportViewProps) {
  const [isParsing, setIsParsing] = useState(false);
  const [strictness, setStrictness] = useState<'strict' | 'balanced' | 'aggressive'>(settings.parserStrictness);
  const [useAiFallback, setUseAiFallback] = useState(settings.enableAiFallback);
  const [parseStatus, setParseStatus] = useState<string | null>(null);

  const charCount = chatText.length;
  const tokenCountEst = Math.round(charCount / 4);

  const handleStartAnalysis = async (forceAi = false) => {
    if (!chatText.trim()) return;

    setIsParsing(true);
    setParseStatus(forceAi ? `Connecting to ${PROVIDER_NAMES[settings.aiProvider] || 'AI Model'}...` : 'Parsing code fences and files...');

    try {
      await onAnalyze({
        forceAiFallback: forceAi || useAiFallback,
        strictness,
      });
      setParseStatus('Project files extracted successfully!');
      setTimeout(() => {
        setIsParsing(false);
        onNavigateTab('preview');
      }, 500);
    } catch (err: any) {
      setParseStatus(`Error: ${err.message}`);
      setIsParsing(false);
    }
  };

  return (
    <div id={id} className="p-6 md:p-10 max-w-6xl mx-auto space-y-6 animate-fade-in font-sans">
      {/* Privacy & Engine Status Banner */}
      <div className="p-3.5 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 text-xs text-emerald-300 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <ShieldCheck size={18} className="text-emerald-400 shrink-0" />
          <span>
            <strong className="font-semibold text-emerald-200">Local Browser Parser:</strong> Extracts code files directly in your browser without requiring an account or API key.
          </span>
        </div>

        <button
          onClick={() => onNavigateTab('settings')}
          className="px-3 py-1 rounded-lg bg-emerald-500/20 hover:bg-emerald-500/30 text-emerald-200 font-mono text-[11px] border border-emerald-500/30 transition-colors shrink-0 flex items-center gap-1.5"
        >
          <Cpu size={12} />
          <span>AI Model: {PROVIDER_NAMES[settings.aiProvider] || 'Gemini'}</span>
        </button>
      </div>

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-zinc-100 flex items-center gap-2">
            <Sparkles size={22} className="text-emerald-400" /> Import AI Conversation
          </h1>
          <p className="text-xs text-zinc-400 mt-1">
            Paste raw responses from ChatGPT, DeepSeek, Gemini, Claude, Grok, Qwen, or OpenRouter
          </p>
        </div>

        {/* Quick Sample Selector */}
        <div className="flex items-center gap-2 overflow-x-auto max-w-full pb-1 shrink-0">
          <span className="text-xs text-zinc-500 font-mono hidden sm:inline shrink-0">Try Sample:</span>
          {SAMPLE_CONVERSATIONS.map((sample) => (
            <button
              key={sample.id}
              onClick={() => onLoadSample(sample.id)}
              className="px-3 py-1.5 rounded-xl bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 text-xs text-zinc-300 font-mono transition-colors flex items-center gap-1.5 shrink-0 whitespace-nowrap"
            >
              <Play size={12} className="text-amber-400 shrink-0" />
              <span>{sample.title.split('(')[0].trim()}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Settings Bar */}
      <GlassCard className="p-4 flex flex-wrap items-center justify-between gap-4 text-xs">
        <div className="flex items-center gap-3">
          <Sliders size={16} className="text-zinc-400" />
          <span className="font-semibold text-zinc-300">Parser Strictness:</span>

          <div className="flex p-1 rounded-xl bg-zinc-950 border border-zinc-800">
            {(['strict', 'balanced', 'aggressive'] as const).map((mode) => (
              <button
                key={mode}
                onClick={() => setStrictness(mode)}
                className={`px-3 py-1 rounded-lg capitalize transition-all font-mono ${
                  strictness === mode
                    ? 'bg-zinc-800 text-zinc-100 font-medium shadow-sm'
                    : 'text-zinc-500 hover:text-zinc-300'
                }`}
              >
                {mode}
              </button>
            ))}
          </div>
        </div>

        <div className="flex items-center gap-2 cursor-pointer" onClick={() => setUseAiFallback(!useAiFallback)}>
          <input
            type="checkbox"
            checked={useAiFallback}
            onChange={() => {}}
            className="rounded border-zinc-700 bg-zinc-900 text-emerald-500 focus:ring-0 cursor-pointer"
          />
          <span className="text-zinc-300 font-medium">Auto AI Fallback ({PROVIDER_NAMES[settings.aiProvider] || 'Gemini'})</span>
        </div>
      </GlassCard>

      {/* Main Text Area */}
      <GlassCard className="p-5 space-y-3">
        <div className="flex items-center justify-between border-b border-zinc-800/80 pb-3">
          <span className="text-xs font-mono text-zinc-400 flex items-center gap-2">
            <FileText size={14} className="text-emerald-400" /> Raw Conversation Text Input
          </span>

          <div className="flex items-center gap-3 text-xs font-mono text-zinc-500">
            <span>{charCount.toLocaleString()} chars</span>
            <span>~{tokenCountEst.toLocaleString()} tokens</span>
            {chatText.trim().length > 0 && (
              <button
                onClick={() => setChatText('')}
                className="text-zinc-500 hover:text-rose-400 transition-colors"
              >
                Clear
              </button>
            )}
          </div>
        </div>

        <textarea
          value={chatText}
          onChange={(e) => setChatText(e.target.value)}
          placeholder={`Paste conversation or markdown files here...\n\nExample:\n### File: src/main.py\n\`\`\`python\nprint("Hello World")\n\`\`\`\n\nPath: app/page.tsx\n\`\`\`tsx\nexport default function Page() {}\n\`\`\``}
          className="w-full h-96 p-4 rounded-xl bg-zinc-950/90 border border-zinc-800 font-mono text-xs text-zinc-200 placeholder-zinc-600 focus:outline-none focus:border-emerald-500/60 leading-relaxed resize-y"
        />

        {/* AI Recommendation Prompt if Text is Huge or Complex */}
        {charCount > 3000 && (
          <div className="p-3.5 rounded-xl bg-purple-500/10 border border-purple-500/20 text-xs text-purple-300 flex items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <Sparkles size={16} className="text-purple-400 shrink-0" />
              <span>
                Large input text detected (~{tokenCountEst.toLocaleString()} tokens). If local regex misses files, try <strong>AI Deep Parse ({PROVIDER_NAMES[settings.aiProvider]})</strong>.
              </span>
            </div>
            <button
              onClick={() => handleStartAnalysis(true)}
              disabled={isParsing}
              className="px-3 py-1.5 rounded-lg bg-purple-500/20 hover:bg-purple-500/30 text-purple-200 font-mono text-[11px] border border-purple-500/40 transition-colors shrink-0"
            >
              Parse with {PROVIDER_NAMES[settings.aiProvider]}
            </button>
          </div>
        )}

        {parseStatus && (
          <div className="p-3 rounded-xl bg-zinc-950 border border-zinc-800 text-xs text-zinc-300 flex items-center gap-2">
            {isParsing ? (
              <Loader2 size={16} className="text-emerald-400 animate-spin" />
            ) : parseStatus.includes('Error') ? (
              <AlertCircle size={16} className="text-rose-400" />
            ) : (
              <CheckCircle size={16} className="text-emerald-400" />
            )}
            <span>{parseStatus}</span>
          </div>
        )}

        {/* Action Buttons */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-3">
          <div className="text-xs text-zinc-500 font-mono">
            Auto-detects code fences, file paths, folder trees & comment headers.
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={() => handleStartAnalysis(true)}
              disabled={isParsing || !chatText.trim()}
              className="px-4 py-2.5 rounded-xl bg-zinc-800 hover:bg-zinc-700 border border-zinc-700 text-xs font-medium text-zinc-200 transition-all flex items-center gap-2 disabled:opacity-50"
            >
              <Sparkles size={14} className="text-purple-400" />
              <span>AI Deep Parse ({PROVIDER_NAMES[settings.aiProvider] || 'AI'})</span>
            </button>

            <button
              onClick={() => handleStartAnalysis(false)}
              disabled={isParsing || !chatText.trim()}
              className="px-6 py-2.5 rounded-xl bg-emerald-500 text-zinc-950 font-bold text-xs hover:bg-emerald-400 shadow-xl shadow-emerald-500/20 transition-all flex items-center gap-2 disabled:opacity-40 disabled:cursor-not-allowed"
            >
              {isParsing ? (
                <>
                  <Loader2 size={16} className="animate-spin" />
                  <span>Parsing Architecture...</span>
                </>
              ) : (
                <>
                  <span>Local Analyse & Generate</span>
                  <ArrowRight size={16} />
                </>
              )}
            </button>
          </div>
        </div>
      </GlassCard>
    </div>
  );
}
