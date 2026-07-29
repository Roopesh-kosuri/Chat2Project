import React, { useState, useEffect } from 'react';
import { AppSettings, AiProvider } from '../../types';
import { GlassCard } from '../common/GlassCard';
import {
  Settings,
  Save,
  Check,
  Sparkles,
  Shield,
  Server,
  FileText,
  Key,
  Cpu,
  Lock,
  Database,
  CheckCircle2,
  HardDrive
} from 'lucide-react';

interface SettingsViewProps {
  settings: AppSettings;
  onSaveSettings: (newSettings: AppSettings) => void;
  id?: string;
}

const PROVIDERS: { id: AiProvider; name: string; desc: string; icon: string }[] = [
  { id: 'gemini', name: 'Google Gemini', desc: 'Gemini 3.6 / 2.5 Flash', icon: '✨' },
  { id: 'openai', name: 'OpenAI / ChatGPT', desc: 'GPT-4o / GPT-4o-mini', icon: '🤖' },
  { id: 'groq', name: 'Groq Llama 3.3', desc: 'Llama 3.3 70B Ultra-Fast', icon: '⚡' },
  { id: 'claude', name: 'Anthropic Claude', desc: 'Claude 3.5 Sonnet', icon: '🧠' },
  { id: 'deepseek', name: 'DeepSeek V3', desc: 'DeepSeek V3 / R1', icon: '🔬' },
  { id: 'openrouter', name: 'OpenRouter', desc: 'Unified API for 100+ LLMs', icon: '🌐' },
];

export function SettingsView({ settings, onSaveSettings, id }: SettingsViewProps) {
  const [form, setForm] = useState<AppSettings>({
    ...settings,
    aiProvider: settings.aiProvider || 'gemini',
    customApiKeys: settings.customApiKeys || {
      gemini: '',
      openai: '',
      groq: '',
      claude: '',
      deepseek: '',
      openrouter: '',
    },
  });

  const [saved, setSaved] = useState(false);
  const [apiStatus, setApiStatus] = useState<'checking' | 'ok' | 'error'>('checking');

  useEffect(() => {
    fetch('/api/health')
      .then((res) => res.json())
      .then((data) => {
        if (data.status === 'ok') {
          setApiStatus('ok');
        } else {
          setApiStatus('error');
        }
      })
      .catch(() => setApiStatus('error'));
  }, []);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    onSaveSettings(form);
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  const updateApiKey = (provider: AiProvider, key: string) => {
    setForm((prev) => ({
      ...prev,
      customApiKeys: {
        ...prev.customApiKeys,
        [provider]: key,
      },
    }));
  };

  return (
    <div id={id} className="p-6 md:p-10 max-w-4xl mx-auto space-y-6 animate-fade-in font-sans">
      {/* Header */}
      <div className="flex items-center justify-between border-b border-zinc-800 pb-5">
        <div>
          <h1 className="text-xl font-bold text-zinc-100 font-mono flex items-center gap-2">
            <Settings size={20} className="text-emerald-400" /> Settings & Security Configuration
          </h1>
          <p className="text-xs text-zinc-400 mt-1 font-mono">
            Manage multi-provider AI keys, privacy guarantees, and local parser behavior
          </p>
        </div>

        <button
          onClick={handleSave}
          className="px-4 py-2 rounded-lg bg-emerald-500 text-zinc-950 font-bold text-xs hover:bg-emerald-400 transition-all flex items-center gap-2 shadow-sm"
        >
          {saved ? <Check size={16} /> : <Save size={16} />}
          <span>{saved ? 'Settings Saved' : 'Save Changes'}</span>
        </button>
      </div>

      {/* Prominent API Key Privacy Guarantee Card */}
      <div className="p-5 rounded-2xl bg-zinc-900 border border-emerald-500/30 space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2 font-mono text-sm font-bold text-emerald-400">
            <Lock size={18} />
            <span>100% Zero-Database Key Security Guarantee</span>
          </div>
          <span className="text-[10px] font-mono px-2.5 py-0.5 rounded-full bg-emerald-500/10 text-emerald-300 border border-emerald-500/20">
            TLS 1.3 Encrypted
          </span>
        </div>

        <p className="text-xs text-zinc-300 leading-relaxed font-sans">
          Chat2Project is engineered as a <strong>stateless developer tool</strong>. We do <strong>NOT</strong> maintain, host, or query any database for storing your API keys or prompts.
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-1 text-xs font-mono">
          <div className="p-3 rounded-xl bg-zinc-950 border border-zinc-800 flex items-start gap-2">
            <Database size={15} className="text-rose-400 shrink-0 mt-0.5" />
            <div>
              <div className="font-semibold text-zinc-200">No Database</div>
              <div className="text-[11px] text-zinc-400">Zero backend storage or key persistence</div>
            </div>
          </div>

          <div className="p-3 rounded-xl bg-zinc-950 border border-zinc-800 flex items-start gap-2">
            <HardDrive size={15} className="text-amber-400 shrink-0 mt-0.5" />
            <div>
              <div className="font-semibold text-zinc-200">Local Browser Storage</div>
              <div className="text-[11px] text-zinc-400">Stored exclusively in your local browser</div>
            </div>
          </div>

          <div className="p-3 rounded-xl bg-zinc-950 border border-zinc-800 flex items-start gap-2">
            <CheckCircle2 size={15} className="text-emerald-400 shrink-0 mt-0.5" />
            <div>
              <div className="font-semibold text-zinc-200">Direct LLM Pipeline</div>
              <div className="text-[11px] text-zinc-400">Proxied in-memory directly to provider APIs</div>
            </div>
          </div>
        </div>
      </div>

      <form onSubmit={handleSave} className="space-y-6">
        {/* Multi-Model AI Provider Selection */}
        <GlassCard className="p-6 space-y-5">
          <div className="flex items-center justify-between border-b border-zinc-800 pb-3">
            <h2 className="text-xs font-bold text-zinc-100 uppercase tracking-wider font-mono flex items-center gap-2">
              <Cpu size={16} className="text-purple-400" /> Active AI Provider
            </h2>

            <span className="text-[11px] font-mono px-2 py-0.5 rounded bg-purple-500/10 text-purple-300 border border-purple-500/20">
              Selected: {PROVIDERS.find((p) => p.id === form.aiProvider)?.name}
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
            {PROVIDERS.map((p) => {
              const isSelected = form.aiProvider === p.id;
              return (
                <button
                  type="button"
                  key={p.id}
                  onClick={() => setForm({ ...form, aiProvider: p.id })}
                  className={`p-3.5 rounded-xl text-left border transition-all flex flex-col justify-between space-y-2 ${
                    isSelected
                      ? 'bg-zinc-900 border-purple-500 text-zinc-100'
                      : 'bg-zinc-950/60 border-zinc-800 text-zinc-400 hover:border-zinc-700 hover:text-zinc-200'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="text-lg">{p.icon}</span>
                    {isSelected && <Check size={14} className="text-purple-400" />}
                  </div>
                  <div>
                    <div className="text-xs font-bold text-zinc-200 font-mono">{p.name}</div>
                    <div className="text-[10px] text-zinc-500 mt-0.5">{p.desc}</div>
                  </div>
                </button>
              );
            })}
          </div>

          {/* Selected Provider Key Field */}
          <div className="p-4 rounded-xl bg-zinc-950 border border-zinc-800 space-y-2.5">
            <label className="block text-xs font-mono text-zinc-300 font-semibold flex items-center justify-between">
              <span className="flex items-center gap-2">
                <Key size={14} className="text-amber-400" /> Custom API Key for{' '}
                {PROVIDERS.find((p) => p.id === form.aiProvider)?.name}
              </span>
              <span className="text-[10px] text-zinc-500 font-normal">
                (Optional - leave blank to use server environment key)
              </span>
            </label>

            <input
              type="password"
              value={form.customApiKeys[form.aiProvider] || ''}
              onChange={(e) => updateApiKey(form.aiProvider, e.target.value)}
              placeholder={`Enter your ${form.aiProvider.toUpperCase()} API key...`}
              className="w-full p-2.5 rounded-lg bg-zinc-900 border border-zinc-800 text-xs font-mono text-zinc-200 placeholder-zinc-600 focus:outline-none focus:border-purple-500/60"
            />
          </div>
        </GlassCard>

        {/* Security Protections Panel */}
        <GlassCard className="p-6 space-y-4">
          <h2 className="text-xs font-bold text-zinc-100 uppercase tracking-wider font-mono flex items-center gap-2">
            <Shield size={16} className="text-emerald-400" /> Security & DDoS Protections
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs font-mono">
            <div className="p-3.5 rounded-xl bg-zinc-950 border border-zinc-800 space-y-1">
              <div className="font-semibold text-zinc-200">Rate Limiter</div>
              <div className="text-[11px] text-emerald-400">15 req / min per IP</div>
              <div className="text-[10px] text-zinc-500">Prevents API spam & bot misuse</div>
            </div>

            <div className="p-3.5 rounded-xl bg-zinc-950 border border-zinc-800 space-y-1">
              <div className="font-semibold text-zinc-200">DDoS Payload Cap</div>
              <div className="text-[11px] text-emerald-400">5MB max payload</div>
              <div className="text-[10px] text-zinc-500">Blocks buffer overflow payloads</div>
            </div>

            <div className="p-3.5 rounded-xl bg-zinc-950 border border-zinc-800 space-y-1">
              <div className="font-semibold text-zinc-200">SQL / XSS Guard</div>
              <div className="text-[11px] text-emerald-400">Input Sanitizer Active</div>
              <div className="text-[10px] text-zinc-500">Strips script injection & exploits</div>
            </div>
          </div>
        </GlassCard>

        {/* Parser Settings */}
        <GlassCard className="p-6 space-y-4">
          <h2 className="text-xs font-bold text-zinc-100 uppercase tracking-wider font-mono flex items-center gap-2">
            <Sparkles size={16} className="text-emerald-400" /> Local Parsing Rules
          </h2>

          <div className="space-y-4 text-xs font-mono">
            <div>
              <label className="block text-zinc-300 font-semibold mb-1">Default Parser Strictness</label>
              <select
                value={form.parserStrictness}
                onChange={(e) => setForm({ ...form, parserStrictness: e.target.value as any })}
                className="w-full p-2.5 rounded-lg bg-zinc-950 border border-zinc-800 text-zinc-200 font-mono focus:outline-none"
              >
                <option value="balanced">Balanced (Recommended - supports standard code fences)</option>
                <option value="strict">Strict (Requires explicit path annotations)</option>
                <option value="aggressive">Aggressive (Infers filenames liberally)</option>
              </select>
            </div>

            <div className="flex items-center justify-between p-3 rounded-xl bg-zinc-950 border border-zinc-800">
              <div>
                <div className="font-semibold text-zinc-200">AI Fallback Trigger</div>
                <div className="text-[11px] text-zinc-500 font-sans">
                  Automatically invoke chosen AI model when local regex confidence is low
                </div>
              </div>
              <input
                type="checkbox"
                checked={form.enableAiFallback}
                onChange={(e) => setForm({ ...form, enableAiFallback: e.target.checked })}
                className="rounded border-zinc-700 bg-zinc-900 text-emerald-500 focus:ring-0 cursor-pointer"
              />
            </div>
          </div>
        </GlassCard>

        {/* Auto-Generation Settings */}
        <GlassCard className="p-6 space-y-4">
          <h2 className="text-xs font-bold text-zinc-100 uppercase tracking-wider font-mono flex items-center gap-2">
            <FileText size={16} className="text-blue-400" /> Auto-Generation Rules
          </h2>

          <div className="space-y-3 text-xs font-mono">
            <div className="flex items-center justify-between p-3 rounded-xl bg-zinc-950 border border-zinc-800">
              <div>
                <div className="font-semibold text-zinc-200">Auto-Generate package.json</div>
                <div className="text-[11px] text-zinc-500 font-sans">
                  Infers missing package dependencies automatically
                </div>
              </div>
              <input
                type="checkbox"
                checked={form.autoGeneratePackageJson}
                onChange={(e) => setForm({ ...form, autoGeneratePackageJson: e.target.checked })}
                className="rounded border-zinc-700 bg-zinc-900 text-emerald-500 focus:ring-0 cursor-pointer"
              />
            </div>

            <div className="flex items-center justify-between p-3 rounded-xl bg-zinc-950 border border-zinc-800">
              <div>
                <div className="font-semibold text-zinc-200">Auto-Generate README.md</div>
                <div className="text-[11px] text-zinc-500 font-sans">
                  Infers project architecture documentation
                </div>
              </div>
              <input
                type="checkbox"
                checked={form.autoGenerateReadme}
                onChange={(e) => setForm({ ...form, autoGenerateReadme: e.target.checked })}
                className="rounded border-zinc-700 bg-zinc-900 text-emerald-500 focus:ring-0 cursor-pointer"
              />
            </div>
          </div>
        </GlassCard>

        {/* Export & Server Health */}
        <GlassCard className="p-6 space-y-4">
          <h2 className="text-xs font-bold text-zinc-100 uppercase tracking-wider font-mono flex items-center gap-2">
            <Server size={16} className="text-purple-400" /> System & Export Defaults
          </h2>

          <div className="space-y-4 text-xs font-mono">
            <div className="flex items-center justify-between p-3 rounded-xl bg-zinc-950 border border-zinc-800">
              <div>
                <div className="font-semibold text-zinc-200">API Health Status</div>
                <div className="text-[11px] text-zinc-500">Express / Vercel Serverless Gateway</div>
              </div>

              <div className="flex items-center gap-2">
                <span
                  className={`w-2 h-2 rounded-full ${
                    apiStatus === 'ok' ? 'bg-emerald-400 animate-pulse' : 'bg-rose-500'
                  }`}
                />
                <span className={apiStatus === 'ok' ? 'text-emerald-400' : 'text-rose-400'}>
                  {apiStatus === 'ok' ? 'API Online' : 'Offline'}
                </span>
              </div>
            </div>

            <div>
              <label className="block text-zinc-300 font-semibold mb-1">Preferred Export Method</label>
              <select
                value={form.preferredExport}
                onChange={(e) => setForm({ ...form, preferredExport: e.target.value as any })}
                className="w-full p-2.5 rounded-lg bg-zinc-950 border border-zinc-800 text-zinc-200 font-mono focus:outline-none"
              >
                <option value="zip">ZIP Archive (.zip)</option>
                <option value="folder">Local Folder (FileSystem Access API)</option>
                <option value="vscode">VS Code Protocol</option>
                <option value="cursor">Cursor Protocol</option>
                <option value="windsurf">Windsurf Protocol</option>
              </select>
            </div>
          </div>
        </GlassCard>
      </form>
    </div>
  );
}
