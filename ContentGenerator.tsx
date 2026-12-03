import React, { useState, useCallback, useRef } from 'react';
import { ApiKeysConfig, GeneratedContent, PlatformType, TopicType } from '../store';
import { Sparkles, Loader2, ShieldCheck, Check, Copy, Download, Film } from 'lucide-react';

interface ContentGeneratorProps {
  onAddContent: (item: GeneratedContent) => void;
  config?: ApiKeysConfig;
}

const TOPIC_PRESETS: Record<TopicType, { thumb: string; sampleTitle: string; tags: string[] }> = {
  'Car Accessories': {
    thumb: 'https://images.unsplash.com/photo-1503376780353-7e6692767b70?auto=format&fit=crop&w=800&q=80',
    sampleTitle: '7 Smart Car Interior Accessories That Feel Like OEM Upgrades',
    tags: ['#CarAccessories', '#CarGadgets', '#InteriorMods', '#CarTech', '#AutoGear'],
  },
  'Engine Build': {
    thumb: 'https://images.unsplash.com/photo-1486262715619-67b85e0b08d3?auto=format&fit=crop&w=800&q=80',
    sampleTitle: 'Forged V8 Stroker Engine Complete Assembly & First Start',
    tags: ['#EngineBuild', '#V8Swap', '#MechanicLife', '#Horsepower', '#TurboBuild'],
  },
  'Home Build': {
    thumb: 'https://images.unsplash.com/photo-1513694203232-719a280e022f?auto=format&fit=crop&w=800&q=80',
    sampleTitle: 'Start-to-Finish Steel & Timber Micro Home Construction',
    tags: ['#HomeBuild', '#ConstructionLife', '#ModernHome', '#Builder', '#DIYConstruction'],
  },
  'Auto Parts Build': {
    thumb: 'https://images.unsplash.com/photo-1619642751034-765dfdf7c58e?auto=format&fit=crop&w=800&q=80',
    sampleTitle: 'CNC Machined Billet Aluminum Coilover & Brake Caliper Fabrication',
    tags: ['#AutoParts', '#CNCMachining', '#CarFabrication', '#CustomParts', '#Motorsport'],
  },
};

function parseGeminiJson(rawText: string) {
  const cleaned = rawText.replace(/```json|```/gi, '').trim();
  const start = cleaned.indexOf('{');
  const end = cleaned.lastIndexOf('}');
  if (start === -1 || end === -1 || end <= start) {
    throw new Error('Invalid JSON format from model');
  }
  return JSON.parse(cleaned.slice(start, end + 1));
}

export const ContentGenerator: React.FC<ContentGeneratorProps> = ({ onAddContent, config }) => {
  const [topic, setTopic] = useState<TopicType>('Engine Build');
  const [customPrompt, setCustomPrompt] = useState('');
  const [platforms, setPlatforms] = useState<PlatformType[]>(['YouTube', 'Instagram', 'Facebook']);
  const [humanizeEnabled, setHumanizeEnabled] = useState(true);
  const [isGenerating, setIsGenerating] = useState(false);
  const [preview, setPreview] = useState<GeneratedContent | null>(null);
  const [copied, setCopied] = useState(false);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  const togglePlatform = useCallback((platform: PlatformType) => {
    setPlatforms((prev) =>
      prev.includes(platform) ? prev.filter((p) => p !== platform) : [...prev, platform]
    );
  }, []);

  const handleDownloadCanvasThumbnail = () => {
    if (!preview) return;
    const canvas = canvasRef.current || document.createElement('canvas');
    canvas.width = 1280;
    canvas.height = 720;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height);

      const grad = ctx.createLinearGradient(0, canvas.height * 0.45, 0, canvas.height);
      grad.addColorStop(0, 'rgba(0,0,0,0)');
      grad.addColorStop(1, 'rgba(0,0,0,0.88)');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      ctx.fillStyle = '#f59e0b';
      ctx.fillRect(48, 44, 240, 44);
      ctx.fillStyle = '#09090b';
      ctx.font = 'bold 22px system-ui, sans-serif';
      ctx.fillText(preview.topic.toUpperCase(), 64, 74);

      ctx.fillStyle = '#ffffff';
      ctx.font = '900 54px system-ui, sans-serif';
      ctx.fillText(preview.thumbnailOverlay || 'PRO BUILD', 48, canvas.height - 115);

      ctx.fillStyle = '#fbbf24';
      ctx.font = '700 28px system-ui, sans-serif';
      ctx.fillText(preview.title.slice(0, 68), 48, canvas.height - 56);

      const link = document.createElement('a');
      link.download = `${preview.id}-thumbnail.png`;
      link.href = canvas.toDataURL('image/png');
      link.click();
    };
    img.onerror = () => {
      window.open(preview.thumbnailUrl, '_blank');
    };
    img.src = preview.thumbnailUrl;
  };

  const handleGenerate = async () => {
    if (platforms.length === 0 || isGenerating) return;
    setIsGenerating(true);

    const preset = TOPIC_PRESETS[topic];

    try {
      const response = await fetch('./api/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ topic, customPrompt, platforms, humanizeEnabled }),
      });

      if (response.ok) {
        const data = await response.json();
        if (data?.item) {
          setPreview(data.item);
          onAddContent(data.item);
          return;
        }
      }
      throw new Error('Backend unavailable');
    } catch {
      let aiJson: {
        title?: string;
        script?: string;
        caption?: string;
        hashtags?: string[];
        thumbnailText?: string;
      } | null = null;

      if (config?.geminiApiKey?.trim()) {
        try {
          const promptText = `You are a viral short-form video creator specializing in "${topic}".
Angle/Idea: "${customPrompt.trim() || preset.sampleTitle}".
Return ONLY valid JSON (no markdown) with exact keys:
{
  "title": "catchy high-CTR title under 65 chars",
  "script": "45-second natural human-sounding voiceover script with hook and pacing",
  "caption": "engaging Instagram/Facebook/YouTube caption with call to action",
  "hashtags": ["#tag1", "#tag2", "#tag3", "#tag4", "#tag5"],
  "thumbnailText": "3-word bold overlay text for thumbnail"
}`;
          const gRes = await fetch(
            `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${encodeURIComponent(config.geminiApiKey.trim())}`,
            {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({ contents: [{ parts: [{ text: promptText }] }] }),
            }
          );
          if (gRes.ok) {
            const gData = await gRes.json();
            const raw = gData?.candidates?.[0]?.content?.parts?.[0]?.text || '';
            aiJson = parseGeminiJson(raw);
          }
        } catch {
          // Fall back cleanly to preset
        }
      }

      const finalTitle =
        aiJson?.title || (customPrompt.trim() ? customPrompt.trim() : preset.sampleTitle);

      const fallbackItem: GeneratedContent = {
        id: `vid-${Date.now()}`,
        title: finalTitle,
        topic,
        script:
          aiJson?.script ||
          `Hook: Look closely at how this ${topic.toLowerCase()} comes together step by step. Every tolerance is measured to perfection for maximum durability and performance.`,
        caption:
          aiJson?.caption ||
          `${finalTitle} 🔥 Built from scratch with precision! Would you run this setup? Drop your thoughts below 👇`,
        hashtags: Array.isArray(aiJson?.hashtags) && aiJson.hashtags.length > 0 ? aiJson.hashtags : preset.tags,
        thumbnailUrl: preset.thumb,
        thumbnailEngine: aiJson ? 'Gemini Browser AI' : 'Static Preset',
        thumbnailOverlay: aiJson?.thumbnailText || 'PRO BUILD 2026',
        videoUrl: null,
        renderStatus: 'Browser/Static mode active — save PNG thumbnail or run Node backend for MP4 & live APIs',
        humanizeScore: humanizeEnabled ? 98 : 75,
        status: 'Scheduled',
        platforms,
        scheduledTime: 'Today, 08:00 PM IST',
        createdAt: new Date().toISOString().split('T')[0],
        aiPowered: Boolean(aiJson),
      };

      setPreview(fallbackItem);
      onAddContent(fallbackItem);
    } finally {
      setIsGenerating(false);
    }
  };

  const handleCopyCaption = () => {
    if (!preview) return;
    navigator.clipboard?.writeText(`${preview.caption}

${preview.hashtags.join(' ')}`);
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  return (
    <div className="space-y-6">
      <canvas ref={canvasRef} className="hidden" />
      <div>
        <h2 className="text-xl sm:text-2xl font-extrabold text-white tracking-tight">
          AI Video, Thumbnail & Caption Studio
        </h2>
        <p className="text-xs sm:text-sm text-zinc-400">
          Works as a standalone web/PWA app and connects automatically to Node backend when running
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <div className="card-modern rounded-2xl p-5 space-y-5">
          <div>
            <label className="block text-[11px] font-bold uppercase tracking-wider text-zinc-400 mb-2.5">
              1. Select Niche Topic
            </label>
            <div className="grid grid-cols-2 gap-2.5">
              {(Object.keys(TOPIC_PRESETS) as TopicType[]).map((item) => (
                <button
                  key={item}
                  type="button"
                  onClick={() => setTopic(item)}
                  className={`p-3 rounded-xl border text-left text-xs sm:text-sm font-semibold transition-transform active:scale-95 ${
                    topic === item
                      ? 'bg-amber-500/15 border-amber-500 text-amber-300'
                      : 'bg-[#07090E] border-white/[0.08] text-zinc-300 hover:border-white/20'
                  }`}
                >
                  {item}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-[11px] font-bold uppercase tracking-wider text-zinc-400 mb-2">
              2. Video Angle / Custom Topic (Optional)
            </label>
            <input
              type="text"
              value={customPrompt}
              onChange={(e) => setCustomPrompt(e.target.value)}
              placeholder={`e.g., ${TOPIC_PRESETS[topic].sampleTitle}`}
              className="w-full bg-[#07090E] border border-white/[0.08] rounded-xl px-3.5 py-2.5 text-sm text-white placeholder-zinc-600 focus:outline-none focus:border-amber-500"
            />
          </div>

          <div>
            <label className="block text-[11px] font-bold uppercase tracking-wider text-zinc-400 mb-2">
              3. Auto-Publish Destinations
            </label>
            <div className="flex flex-wrap gap-2">
              {(['YouTube', 'Instagram', 'Facebook'] as PlatformType[]).map((plat) => {
                const active = platforms.includes(plat);
                return (
                  <button
                    key={plat}
                    type="button"
                    onClick={() => togglePlatform(plat)}
                    className={`px-3.5 py-2 rounded-xl border text-xs font-bold flex items-center gap-2 transition-transform active:scale-95 ${
                      active
                        ? 'bg-emerald-500/15 border-emerald-500 text-emerald-300'
                        : 'bg-[#07090E] border-white/[0.08] text-zinc-400'
                    }`}
                  >
                    {active && <Check className="w-3.5 h-3.5" />}
                    <span>{plat}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="p-3.5 rounded-xl bg-[#07090E] border border-white/[0.08] flex items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <ShieldCheck className="w-5 h-5 text-emerald-400 shrink-0" />
              <div>
                <p className="text-xs sm:text-sm font-semibold text-white">Motion & Realism Render Mode</p>
                <p className="text-[11px] text-zinc-400">
                  Adds smooth zoom/motion & faststart MP4 container flags
                </p>
              </div>
            </div>
            <input
              type="checkbox"
              checked={humanizeEnabled}
              onChange={(e) => setHumanizeEnabled(e.target.checked)}
              className="w-4 h-4 accent-amber-500 cursor-pointer"
            />
          </div>

          <button
            type="button"
            onClick={handleGenerate}
            disabled={isGenerating || platforms.length === 0}
            className="w-full py-3.5 bg-amber-500 hover:bg-amber-400 active:scale-[0.99] disabled:opacity-50 text-zinc-950 font-extrabold rounded-xl text-sm flex items-center justify-center gap-2 transition-transform shadow-lg shadow-amber-500/10"
          >
            {isGenerating ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Generating Content...</span>
              </>
            ) : (
              <>
                <Sparkles className="w-4 h-4" />
                <span>Generate Thumbnail, Script & Queue</span>
              </>
            )}
          </button>
        </div>

        <div className="card-modern rounded-2xl p-5 flex flex-col justify-center">
          {preview ? (
            <div className="space-y-4">
              <div className="flex items-center justify-between gap-2 flex-wrap">
                <span className="text-[11px] font-bold px-2.5 py-1 rounded-full bg-emerald-500/15 text-emerald-400">
                  {preview.thumbnailEngine || 'Thumbnail'} • {preview.platforms.join(' + ')}
                </span>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={handleDownloadCanvasThumbnail}
                    className="text-xs text-amber-300 hover:text-amber-200 flex items-center gap-1 px-2.5 py-1 rounded-lg bg-amber-500/10 border border-amber-500/20"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>Save PNG</span>
                  </button>
                  <button
                    type="button"
                    onClick={handleCopyCaption}
                    className="text-xs text-zinc-300 hover:text-white flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white/5"
                  >
                    <Copy className="w-3.5 h-3.5" />
                    <span>{copied ? 'Copied!' : 'Copy'}</span>
                  </button>
                </div>
              </div>

              {preview.videoUrl ? (
                <div className="rounded-xl overflow-hidden border border-white/10 bg-black">
                  <video
                    src={preview.videoUrl}
                    poster={preview.thumbnailUrl}
                    controls
                    className="w-full max-h-64 object-contain mx-auto"
                  />
                </div>
              ) : (
                <div className="relative rounded-xl overflow-hidden border border-white/10 bg-zinc-900">
                  <img
                    src={preview.thumbnailUrl}
                    alt="Generated Thumbnail"
                    className="w-full h-48 object-cover"
                  />
                  <div className="absolute bottom-2.5 left-2.5 bg-black/85 px-3 py-1 rounded-lg text-xs font-black text-amber-400 uppercase tracking-wider">
                    {preview.thumbnailOverlay || 'AUTO THUMBNAIL'}
                  </div>
                </div>
              )}

              {preview.renderStatus && (
                <div className="text-[11px] text-zinc-400 flex items-center gap-1.5 bg-[#07090E] px-3 py-2 rounded-xl border border-white/[0.06]">
                  <Film className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                  <span>{preview.renderStatus}</span>
                </div>
              )}

              <div className="space-y-2.5">
                <h3 className="font-bold text-white text-base leading-snug">{preview.title}</h3>
                <div className="text-xs text-zinc-300 bg-[#07090E] p-3 rounded-xl border border-white/[0.07]">
                  <span className="text-amber-400 font-semibold block mb-1">Voiceover Script:</span>
                  {preview.script}
                </div>
                <div className="text-xs text-zinc-300 bg-[#07090E] p-3 rounded-xl border border-white/[0.07]">
                  <span className="text-emerald-400 font-semibold block mb-1">Caption:</span>
                  {preview.caption}
                </div>
                <p className="text-xs font-medium text-sky-400">{preview.hashtags.join(' ')}</p>
              </div>
            </div>
          ) : (
            <div className="text-center py-12 space-y-2.5">
              <div className="w-12 h-12 rounded-2xl bg-white/[0.04] border border-white/[0.08] flex items-center justify-center mx-auto">
                <Sparkles className="w-6 h-6 text-amber-400" />
              </div>
              <p className="text-sm font-bold text-zinc-200">Studio Ready</p>
              <p className="text-xs text-zinc-500 max-w-xs mx-auto">
                Select a topic and click Generate to create a thumbnail, script, caption, and queue item.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
