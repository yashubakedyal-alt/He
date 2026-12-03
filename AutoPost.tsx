import React, { useState, memo } from 'react';
import { Youtube, Instagram, Facebook, CheckCircle2, Clock } from 'lucide-react';

export const AutoPost: React.FC = memo(() => {
  const [ytConnected, setYtConnected] = useState(true);
  const [igConnected, setIgConnected] = useState(true);
  const [fbConnected, setFbConnected] = useState(true);
  const [dailySlots, setDailySlots] = useState(['10:00 AM', '06:30 PM', '09:00 PM']);

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl sm:text-2xl font-extrabold text-white tracking-tight">
          Multi-Platform Auto-Post Hub
        </h2>
        <p className="text-xs sm:text-sm text-zinc-400">
          Automated cron worker syncs your queue with YouTube Shorts, Instagram Reels & Facebook
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="card-modern p-5 rounded-2xl space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <Youtube className="w-6 h-6 text-rose-500" />
              <h3 className="font-bold text-white">YouTube Shorts</h3>
            </div>
            {ytConnected && <CheckCircle2 className="w-5 h-5 text-emerald-400" />}
          </div>
          <p className="text-xs text-zinc-400">
            Auto-uploads rendered vertical videos with thumbnail & SEO tags.
          </p>
          <button
            onClick={() => setYtConnected(!ytConnected)}
            className={`w-full py-2.5 rounded-xl text-xs font-bold transition-transform active:scale-95 ${
              ytConnected
                ? 'bg-emerald-500/15 text-emerald-400 border border-emerald-500/30'
                : 'bg-white/10 text-white'
            }`}
          >
            {ytConnected ? 'Auto-Upload Active' : 'Enable YouTube Auto-Upload'}
          </button>
        </div>

        <div className="card-modern p-5 rounded-2xl space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <Instagram className="w-6 h-6 text-pink-500" />
              <h3 className="font-bold text-white">Instagram Reels</h3>
            </div>
            {igConnected && <CheckCircle2 className="w-5 h-5 text-emerald-400" />}
          </div>
          <p className="text-xs text-zinc-400">
            Publishes Reels with cover thumbnail & niche hashtags via Meta Graph API.
          </p>
          <button
            onClick={() => setIgConnected(!igConnected)}
            className={`w-full py-2.5 rounded-xl text-xs font-bold transition-transform active:scale-95 ${
              igConnected
                ? 'bg-emerald-500/15 text-emerald-400 border border-emerald-500/30'
                : 'bg-white/10 text-white'
            }`}
          >
            {igConnected ? 'Auto-Reels Active' : 'Enable Instagram Auto-Reels'}
          </button>
        </div>

        <div className="card-modern p-5 rounded-2xl space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <Facebook className="w-6 h-6 text-blue-500" />
              <h3 className="font-bold text-white">Facebook Reels</h3>
            </div>
            {fbConnected && <CheckCircle2 className="w-5 h-5 text-emerald-400" />}
          </div>
          <p className="text-xs text-zinc-400">
            Cross-posts directly to your Facebook Page via Graph API Reels endpoint.
          </p>
          <button
            onClick={() => setFbConnected(!fbConnected)}
            className={`w-full py-2.5 rounded-xl text-xs font-bold transition-transform active:scale-95 ${
              fbConnected
                ? 'bg-emerald-500/15 text-emerald-400 border border-emerald-500/30'
                : 'bg-white/10 text-white'
            }`}
          >
            {fbConnected ? 'Page Auto-Post Active' : 'Enable Facebook Auto-Post'}
          </button>
        </div>
      </div>

      <div className="card-modern p-5 rounded-2xl space-y-4">
        <div className="flex items-center gap-2 text-white font-bold text-sm">
          <Clock className="w-4 h-4 text-amber-400" />
          <h3>Daily Automated Posting Windows (IST)</h3>
        </div>
        <div className="flex flex-wrap gap-2.5">
          {dailySlots.map((slot, i) => (
            <div
              key={i}
              className="px-4 py-2 rounded-xl bg-[#07090E] border border-white/[0.08] text-xs sm:text-sm text-amber-400 font-bold"
            >
              Slot {i + 1}: {slot}
            </div>
          ))}
          <button
            onClick={() => setDailySlots([...dailySlots, '11:00 PM'])}
            className="px-4 py-2 rounded-xl border border-dashed border-white/20 text-xs font-semibold text-zinc-400 hover:text-white"
          >
            + Add Time Slot
          </button>
        </div>
      </div>
    </div>
  );
});
