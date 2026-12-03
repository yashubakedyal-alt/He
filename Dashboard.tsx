import React, { memo, useMemo } from 'react';
import { GeneratedContent } from '../store';
import { Video, CheckCircle2, Clock, Shield, ArrowUpRight, Sparkles } from 'lucide-react';

interface DashboardProps {
  contents: GeneratedContent[];
  onNavigate: (tab: string) => void;
}

export const Dashboard: React.FC<DashboardProps> = memo(({ contents, onNavigate }) => {
  const stats = useMemo(() => {
    const published = contents.filter((c) => c.status === 'Published').length;
    const scheduled = contents.filter((c) => c.status === 'Scheduled').length;
    const avgScore =
      contents.length > 0
        ? (contents.reduce((acc, c) => acc + c.humanizeScore, 0) / contents.length).toFixed(1)
        : '98.0';
    return { published, scheduled, avgScore };
  }, [contents]);

  return (
    <div className="space-y-6">
      <div className="card-modern rounded-2xl p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 relative overflow-hidden">
        <div className="space-y-1.5 z-10">
          <div className="inline-flex items-center gap-1.5 text-[11px] font-semibold px-2.5 py-1 rounded-full bg-amber-500/10 text-amber-400 border border-amber-500/20">
            <Sparkles className="w-3 h-3" />
            <span>v4 Real Thumbnail & MP4 Media Pipeline</span>
          </div>
          <h2 className="text-xl sm:text-2xl font-extrabold text-white tracking-tight">
            Command Center
          </h2>
          <p className="text-xs sm:text-sm text-zinc-400 max-w-xl">
            Car Accessories, Engine Build, Home Build & Auto Parts — generate real thumbnails, compile MP4 videos, and queue social posts.
          </p>
        </div>

        <button
          onClick={() => onNavigate('generator')}
          className="px-4 py-3 bg-amber-500 hover:bg-amber-400 active:scale-95 text-zinc-950 font-bold rounded-xl text-sm transition-transform flex items-center justify-center gap-2 shrink-0"
        >
          <span>Create New Video</span>
          <ArrowUpRight className="w-4 h-4" />
        </button>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5 sm:gap-4">
        <div className="card-modern p-4 sm:p-5 rounded-2xl">
          <div className="flex items-center justify-between text-zinc-400 text-xs sm:text-sm mb-2">
            <span>Total Videos</span>
            <Video className="w-4 h-4 text-amber-400" />
          </div>
          <p className="text-2xl sm:text-3xl font-extrabold text-white">{contents.length}</p>
          <p className="text-[11px] text-emerald-400 mt-1">Media pipeline ready</p>
        </div>

        <div className="card-modern p-4 sm:p-5 rounded-2xl">
          <div className="flex items-center justify-between text-zinc-400 text-xs sm:text-sm mb-2">
            <span>Published</span>
            <CheckCircle2 className="w-4 h-4 text-emerald-400" />
          </div>
          <p className="text-2xl sm:text-3xl font-extrabold text-white">{stats.published}</p>
          <p className="text-[11px] text-zinc-400 mt-1">YT • IG • FB</p>
        </div>

        <div className="card-modern p-4 sm:p-5 rounded-2xl">
          <div className="flex items-center justify-between text-zinc-400 text-xs sm:text-sm mb-2">
            <span>Scheduled</span>
            <Clock className="w-4 h-4 text-sky-400" />
          </div>
          <p className="text-2xl sm:text-3xl font-extrabold text-white">{stats.scheduled}</p>
          <p className="text-[11px] text-sky-400 mt-1">Auto-queue active</p>
        </div>

        <div className="card-modern p-4 sm:p-5 rounded-2xl">
          <div className="flex items-center justify-between text-zinc-400 text-xs sm:text-sm mb-2">
            <span>Realism Score</span>
            <Shield className="w-4 h-4 text-purple-400" />
          </div>
          <p className="text-2xl sm:text-3xl font-extrabold text-white">{stats.avgScore}%</p>
          <p className="text-[11px] text-purple-400 mt-1">Natural pacing</p>
        </div>
      </div>

      <div className="card-modern rounded-2xl overflow-hidden">
        <div className="px-5 py-4 border-b border-white/[0.07] flex items-center justify-between">
          <h3 className="font-bold text-sm sm:text-base text-white">Recent Productions</h3>
          <button
            onClick={() => onNavigate('library')}
            className="text-xs font-semibold text-amber-400 hover:text-amber-300"
          >
            Open Full Queue →
          </button>
        </div>
        <div className="divide-y divide-white/[0.06]">
          {contents.slice(0, 5).map((item) => (
            <div
              key={item.id}
              className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:bg-white/[0.02] transition-colors"
            >
              <div className="flex items-center gap-3.5">
                <img
                  src={item.thumbnailUrl}
                  alt={item.title}
                  loading="lazy"
                  decoding="async"
                  className="w-20 h-12 object-cover rounded-xl border border-white/10 shrink-0 bg-zinc-900"
                />
                <div className="min-w-0">
                  <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-md bg-amber-500/10 text-amber-400">
                    {item.topic}
                  </span>
                  <h4 className="font-semibold text-sm text-white mt-1 truncate">{item.title}</h4>
                  <p className="text-xs text-zinc-400 truncate">
                    {item.platforms.join(' • ')} • {item.videoUrl ? 'MP4 Ready' : 'Thumbnail Ready'}
                  </p>
                </div>
              </div>
              <span
                className={`text-[11px] font-bold px-3 py-1 rounded-full w-fit shrink-0 ${
                  item.status === 'Published'
                    ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
                    : 'bg-sky-500/10 text-sky-400 border border-sky-500/20'
                }`}
              >
                {item.status}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
});
