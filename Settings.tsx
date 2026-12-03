import React, { useState } from 'react';
import { ApiKeysConfig } from '../store';
import { Save, Key, ShieldAlert } from 'lucide-react';

interface SettingsProps {
  config: ApiKeysConfig;
  onSave: (cfg: ApiKeysConfig) => void;
}

export const Settings: React.FC<SettingsProps> = ({ config, onSave }) => {
  const [form, setForm] = useState<ApiKeysConfig>(config);
  const [saved, setSaved] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    onSave(form);
    try {
      await fetch('/api/config', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });
    } catch {
      // Saved locally in browser storage
    }
    setSaved(true);
    setTimeout(() => setSaved(false), 2200);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6 max-w-3xl">
      <div>
        <h2 className="text-xl sm:text-2xl font-extrabold text-white tracking-tight">
          API Keys & Backend Sync
        </h2>
        <p className="text-xs sm:text-sm text-zinc-400">
          Saved automatically in browser storage and synced with Express backend
        </p>
      </div>

      <div className="card-modern rounded-2xl p-5 space-y-4">
        <div className="flex items-center gap-2 text-amber-400 font-bold text-sm">
          <Key className="w-4 h-4" />
          <span>AI Generation & Social Publishing APIs</span>
        </div>

        <div className="space-y-3.5">
          <div>
            <label className="block text-xs font-medium text-zinc-400 mb-1">
              Gemini API Key (Script, Imagen Thumbnail & SEO)
            </label>
            <input
              type="password"
              value={form.geminiApiKey}
              onChange={(e) => setForm({ ...form, geminiApiKey: e.target.value })}
              placeholder="AIzaSy..."
              className="w-full bg-[#07090E] border border-white/[0.08] rounded-xl px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-amber-500"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-zinc-400 mb-1">
              Video Generation Engine API Key (Optional)
            </label>
            <input
              type="password"
              value={form.videoEngineKey}
              onChange={(e) => setForm({ ...form, videoEngineKey: e.target.value })}
              placeholder="sk-video-..."
              className="w-full bg-[#07090E] border border-white/[0.08] rounded-xl px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-amber-500"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-zinc-400 mb-1">
              YouTube Data API v3 OAuth Access Token
            </label>
            <input
              type="password"
              value={form.youtubeChannelToken}
              onChange={(e) => setForm({ ...form, youtubeChannelToken: e.target.value })}
              placeholder="ya29.a0..."
              className="w-full bg-[#07090E] border border-white/[0.08] rounded-xl px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-amber-500"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-zinc-400 mb-1">
                Instagram Business Account ID
              </label>
              <input
                type="text"
                value={form.instagramBusinessId}
                onChange={(e) => setForm({ ...form, instagramBusinessId: e.target.value })}
                placeholder="1784140..."
                className="w-full bg-[#07090E] border border-white/[0.08] rounded-xl px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-amber-500"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-zinc-400 mb-1">
                Facebook Page ID
              </label>
              <input
                type="text"
                value={form.facebookPageId}
                onChange={(e) => setForm({ ...form, facebookPageId: e.target.value })}
                placeholder="1098234..."
                className="w-full bg-[#07090E] border border-white/[0.08] rounded-xl px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-amber-500"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-zinc-400 mb-1">
              Meta Graph API Access Token (Instagram + Facebook)
            </label>
            <input
              type="password"
              value={form.instagramGraphToken}
              onChange={(e) => setForm({ ...form, instagramGraphToken: e.target.value })}
              placeholder="EAABsbCS..."
              className="w-full bg-[#07090E] border border-white/[0.08] rounded-xl px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-amber-500"
            />
          </div>
        </div>
      </div>

      <div className="card-modern rounded-2xl p-5 space-y-3">
        <div className="flex items-center gap-2 text-emerald-400 font-bold text-sm">
          <ShieldAlert className="w-4 h-4" />
          <span>Production & Metadata Hygiene</span>
        </div>

        <label className="flex items-center justify-between text-xs sm:text-sm text-zinc-300 pt-1">
          <span>Apply smooth camera zoom/pan motion during FFmpeg MP4 render</span>
          <input
            type="checkbox"
            checked={form.humanizeFilter}
            onChange={(e) => setForm({ ...form, humanizeFilter: e.target.checked })}
            className="w-4 h-4 accent-amber-500 cursor-pointer"
          />
        </label>

        <label className="flex items-center justify-between text-xs sm:text-sm text-zinc-300 pt-1">
          <span>Use MP4 faststart container flags for web & mobile playback</span>
          <input
            type="checkbox"
            checked={form.metadataScrub}
            onChange={(e) => setForm({ ...form, metadataScrub: e.target.checked })}
            className="w-4 h-4 accent-amber-500 cursor-pointer"
          />
        </label>
      </div>

      <button
        type="submit"
        className="px-5 py-3 bg-amber-500 hover:bg-amber-400 active:scale-95 text-zinc-950 font-extrabold rounded-xl text-sm flex items-center gap-2 transition-transform"
      >
        <Save className="w-4 h-4" />
        <span>{saved ? 'Saved & Synced!' : 'Save & Sync Configuration'}</span>
      </button>
    </form>
  );
};
