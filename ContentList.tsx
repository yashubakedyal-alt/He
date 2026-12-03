import React, { memo, useState } from 'react';
import { GeneratedContent } from '../store';
import { Send, Trash2 } from 'lucide-react';

interface ContentListProps {
  contents: GeneratedContent[];
  onPublishNow: (id: string) => void;
  onDelete: (id: string) => void;
}

export const ContentList: React.FC<ContentListProps> = memo(({ contents, onPublishNow, onDelete }) => {
  const [filter, setFilter] = useState<'ALL' | 'Scheduled' | 'Published'>('ALL');

  const filtered = filter === 'ALL' ? contents : contents.filter((c) => c.status === filter);

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-xl sm:text-2xl font-extrabold text-white tracking-tight">
            Content Queue & Library
          </h2>
          <p className="text-xs sm:text-sm text-zinc-400">
            Preview generated videos/thumbnails and trigger instant publishing
          </p>
        </div>

        <div className="flex gap-1.5 bg-[#0E121B] p-1 rounded-xl border border-white/[0.07] w-fit">
          {(['ALL', 'Scheduled', 'Published'] as const).map((tab) => (
            <button
              key={tab}
              onClick={() => setFilter(tab)}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-colors ${
                filter === tab ? 'bg-amber-500 text-zinc-950' : 'text-zinc-400 hover:text-white'
              }`}
            >
              {tab}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filtered.map((item) => (
          <div
            key={item.id}
            className="card-modern rounded-2xl overflow-hidden flex flex-col justify-between"
          >
            <div>
              <div className="relative h-44 bg-zinc-900">
                {item.videoUrl ? (
                  <video
                    src={item.videoUrl}
                    poster={item.thumbnailUrl}
                    controls
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <img
                    src={item.thumbnailUrl}
                    alt={item.title}
                    loading="lazy"
                    decoding="async"
                    className="w-full h-full object-cover"
                  />
                )}
                <span className="absolute top-2.5 left-2.5 bg-black/80 text-amber-400 text-[11px] font-bold px-2.5 py-1 rounded-lg">
                  {item.topic}
                </span>
                <span
                  className={`absolute top-2.5 right-2.5 text-[11px] font-bold px-2.5 py-1 rounded-lg ${
                    item.status === 'Published'
                      ? 'bg-emerald-500 text-zinc-950'
                      : 'bg-sky-500 text-zinc-950'
                  }`}
                >
                  {item.status}
                </span>
              </div>

              <div className="p-4 space-y-2.5">
                <h3 className="font-bold text-white text-sm line-clamp-2">{item.title}</h3>
                <p className="text-xs text-zinc-400 line-clamp-2">{item.caption}</p>
                <div className="flex flex-wrap gap-1.5 pt-1">
                  {item.platforms.map((p) => (
                    <span
                      key={p}
                      className="text-[11px] font-medium bg-white/[0.06] text-zinc-300 px-2 py-0.5 rounded-md"
                    >
                      {p}
                    </span>
                  ))}
                </div>
                {item.publishLogs && item.publishLogs.length > 0 && (
                  <div className="text-[11px] text-emerald-400 bg-[#07090E] p-2.5 rounded-xl border border-white/[0.07] space-y-1">
                    {item.publishLogs.map((log, i) => (
                      <div key={i}>• {log}</div>
                    ))}
                  </div>
                )}
              </div>
            </div>

            <div className="p-4 pt-0 flex items-center justify-between gap-2">
              {item.status !== 'Published' ? (
                <button
                  onClick={() => onPublishNow(item.id)}
                  className="flex-1 py-2.5 bg-emerald-500 hover:bg-emerald-400 active:scale-95 text-zinc-950 font-bold rounded-xl text-xs flex items-center justify-center gap-1.5 transition-transform"
                >
                  <Send className="w-3.5 h-3.5" />
                  <span>Post Now Everywhere</span>
                </button>
              ) : (
                <span className="text-xs text-emerald-400 font-semibold">
                  Live on {item.platforms.join(', ')}
                </span>
              )}
              <button
                onClick={() => onDelete(item.id)}
                className="p-2.5 text-zinc-400 hover:text-rose-400 rounded-xl hover:bg-white/[0.05] transition-colors"
                title="Delete"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
});
