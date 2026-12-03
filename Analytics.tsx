import React, { memo } from 'react';
import { TrendingUp, Eye, ThumbsUp, Users } from 'lucide-react';

const NICHE_STATS = [
  { niche: 'Engine Build', views: '142.8K', ctr: '8.4%', retention: '76%' },
  { niche: 'Car Accessories', views: '98.2K', ctr: '7.9%', retention: '71%' },
  { niche: 'Home Build', views: '215.4K', ctr: '9.1%', retention: '82%' },
  { niche: 'Auto Parts Build', views: '64.5K', ctr: '7.2%', retention: '69%' },
];

export const Analytics: React.FC = memo(() => {
  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl sm:text-2xl font-extrabold text-white tracking-tight">
          Cross-Platform Analytics
        </h2>
        <p className="text-xs sm:text-sm text-zinc-400">
          Combined reach across YouTube Shorts, Instagram Reels & Facebook
        </p>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5 sm:gap-4">
        <div className="card-modern p-4 sm:p-5 rounded-2xl">
          <div className="flex items-center justify-between text-zinc-400 text-xs sm:text-sm mb-2">
            <span>Total Views</span>
            <Eye className="w-4 h-4 text-amber-400" />
          </div>
          <p className="text-2xl font-extrabold text-white">520.9K</p>
          <p className="text-[11px] text-emerald-400 mt-1">+34.2% this month</p>
        </div>

        <div className="card-modern p-4 sm:p-5 rounded-2xl">
          <div className="flex items-center justify-between text-zinc-400 text-xs sm:text-sm mb-2">
            <span>Avg. CTR</span>
            <TrendingUp className="w-4 h-4 text-emerald-400" />
          </div>
          <p className="text-2xl font-extrabold text-white">8.15%</p>
          <p className="text-[11px] text-emerald-400 mt-1">AI Thumbnail boost</p>
        </div>

        <div className="card-modern p-4 sm:p-5 rounded-2xl">
          <div className="flex items-center justify-between text-zinc-400 text-xs sm:text-sm mb-2">
            <span>Engagement</span>
            <ThumbsUp className="w-4 h-4 text-sky-400" />
          </div>
          <p className="text-2xl font-extrabold text-white">6.8%</p>
          <p className="text-[11px] text-zinc-400 mt-1">Shares & Saves</p>
        </div>

        <div className="card-modern p-4 sm:p-5 rounded-2xl">
          <div className="flex items-center justify-between text-zinc-400 text-xs sm:text-sm mb-2">
            <span>Followers</span>
            <Users className="w-4 h-4 text-purple-400" />
          </div>
          <p className="text-2xl font-extrabold text-white">+14.3K</p>
          <p className="text-[11px] text-purple-400 mt-1">Organic reach</p>
        </div>
      </div>

      <div className="card-modern rounded-2xl overflow-hidden">
        <div className="px-5 py-4 border-b border-white/[0.07] font-bold text-sm text-white">
          Performance by Niche
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-[#07090E] text-zinc-400 text-xs uppercase">
              <tr>
                <th className="px-5 py-3">Niche Topic</th>
                <th className="px-5 py-3">Views</th>
                <th className="px-5 py-3">CTR</th>
                <th className="px-5 py-3">Retention</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/[0.06]">
              {NICHE_STATS.map((row) => (
                <tr key={row.niche} className="hover:bg-white/[0.02]">
                  <td className="px-5 py-3.5 font-semibold text-white">{row.niche}</td>
                  <td className="px-5 py-3.5 text-zinc-300">{row.views}</td>
                  <td className="px-5 py-3.5 text-amber-400 font-bold">{row.ctr}</td>
                  <td className="px-5 py-3.5 text-emerald-400 font-semibold">{row.retention}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
});
