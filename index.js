import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import cron from 'node-cron';
import fs from 'fs';
import path from 'path';
import FormData from 'form-data';
import { execFile } from 'child_process';
import { promisify } from 'util';
import { fileURLToPath } from 'url';

dotenv.config();

const execFileAsync = promisify(execFile);
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const PROJECT_ROOT = path.resolve(__dirname, '..');
const DIST_DIR = path.join(PROJECT_ROOT, 'dist');
const MEDIA_DIR = path.join(__dirname, 'generated_media');
fs.mkdirSync(MEDIA_DIR, { recursive: true });

const app = express();
app.use(cors());
app.use(express.json({ limit: '5mb' }));
app.use('/media', express.static(MEDIA_DIR));

if (fs.existsSync(DIST_DIR)) {
  app.use(express.static(DIST_DIR));
}

const PORT = Number(process.env.PORT || 5000);
const PUBLIC_BASE_URL = (process.env.PUBLIC_BASE_URL || `http://localhost:${PORT}`).replace(/\/+$/, '');

let runtimeConfig = {
  geminiApiKey: process.env.GEMINI_API_KEY || '',
  videoEngineKey: process.env.VIDEO_ENGINE_API_KEY || '',
  youtubeChannelToken: process.env.YOUTUBE_ACCESS_TOKEN || '',
  instagramBusinessId: process.env.INSTAGRAM_BUSINESS_ACCOUNT_ID || '',
  facebookPageId: process.env.FACEBOOK_PAGE_ID || '',
  instagramGraphToken: process.env.META_GRAPH_ACCESS_TOKEN || '',
  humanizeFilter: true,
  metadataScrub: true,
};

let contentQueue = [];

const FALLBACK_THUMBNAILS = {
  'Car Accessories': 'https://images.unsplash.com/photo-1503376780353-7e6692767b70?auto=format&fit=crop&w=1080&q=85',
  'Engine Build': 'https://images.unsplash.com/photo-1486262715619-67b85e0b08d3?auto=format&fit=crop&w=1080&q=85',
  'Home Build': 'https://images.unsplash.com/photo-1513694203232-719a280e022f?auto=format&fit=crop&w=1080&q=85',
  'Auto Parts Build': 'https://images.unsplash.com/photo-1619642751034-765dfdf7c58e?auto=format&fit=crop&w=1080&q=85',
};

async function generateRealThumbnail(topic, title, thumbnailOverlay, id) {
  const filename = `${id}-thumb.png`;
  const filepath = path.join(MEDIA_DIR, filename);

  if (runtimeConfig.geminiApiKey) {
    try {
      const imgPrompt = `Create a high-contrast, realistic 16:9 YouTube/Reels thumbnail for niche "${topic}". Subject: ${title}. Include bold readable text overlay "${thumbnailOverlay}". Photorealistic lighting, sharp focus, no watermarks.`;
      const res = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/imagen-3.0-generate-002:predict?key=${runtimeConfig.geminiApiKey}`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            instances: [{ prompt: imgPrompt }],
            parameters: { sampleCount: 1, aspectRatio: '16:9' },
          }),
        }
      );

      if (res.ok) {
        const json = await res.json();
        const b64 = json?.predictions?.[0]?.bytesBase64Encoded;
        if (b64) {
          fs.writeFileSync(filepath, Buffer.from(b64, 'base64'));
          return { url: `/media/${filename}`, engine: 'Gemini Imagen 3' };
        }
      }
    } catch {
      // Fall through to local cache
    }
  }

  try {
    const sourceUrl = FALLBACK_THUMBNAILS[topic] || FALLBACK_THUMBNAILS['Engine Build'];
    const imgResp = await fetch(sourceUrl);
    if (imgResp.ok) {
      const arrayBuf = await imgResp.arrayBuffer();
      fs.writeFileSync(filepath, Buffer.from(arrayBuf));
      return { url: `/media/${filename}`, engine: 'Local Media Cache' };
    }
  } catch {
    // Fallback to remote URL
  }

  return {
    url: FALLBACK_THUMBNAILS[topic] || FALLBACK_THUMBNAILS['Engine Build'],
    engine: 'Remote Preset',
  };
}

async function renderRealVideoFile(thumbLocalOrUrl, id, humanizeEnabled) {
  const mp4Filename = `${id}-video.mp4`;
  const mp4Path = path.join(MEDIA_DIR, mp4Filename);

  let inputImage = thumbLocalOrUrl;
  if (thumbLocalOrUrl.startsWith('/media/')) {
    inputImage = path.join(MEDIA_DIR, path.basename(thumbLocalOrUrl));
  }

  if (!fs.existsSync(inputImage)) {
    return { videoUrl: null, localVideoPath: null, renderStatus: 'Thumbnail file not on disk yet' };
  }

  const zoomExpr = humanizeEnabled
    ? "zoompan=z='min(zoom+0.0008,1.15)':d=150:x='iw/2-(iw/zoom/2)+sin(on/12)*8':y='ih/2-(ih/zoom/2)+cos(on/15)*6':s=1080x1920:fps=30"
    : "zoompan=z='min(zoom+0.0006,1.12)':d=150:x='iw/2-(iw/zoom/2)':y='ih/2-(ih/zoom/2)':s=1080x1920:fps=30";

  try {
    await execFileAsync('ffmpeg', [
      '-y',
      '-loop', '1',
      '-i', inputImage,
      '-vf', zoomExpr,
      '-t', '5',
      '-c:v', 'libx264',
      '-pix_fmt', 'yuv420p',
      '-movflags', '+faststart',
      mp4Path,
    ]);

    return {
      videoUrl: `/media/${mp4Filename}`,
      localVideoPath: mp4Path,
      renderStatus: 'Rendered real .mp4 via FFmpeg',
    };
  } catch (err) {
    return {
      videoUrl: null,
      localVideoPath: null,
      renderStatus: `FFmpeg not installed or failed (${err.code || 'check ffmpeg PATH'}). Thumbnail & script ready.`,
    };
  }
}

function resolveLocalVideoFile(item) {
  if (item.videoUrl && item.videoUrl.startsWith('/media/')) {
    const p = path.join(MEDIA_DIR, path.basename(item.videoUrl));
    if (fs.existsSync(p)) return p;
  }
  const fallbackPath = path.join(MEDIA_DIR, `${item.id}-video.mp4`);
  return fs.existsSync(fallbackPath) ? fallbackPath : null;
}

function resolvePublicMediaUrl(item) {
  if (item.videoUrl && item.videoUrl.startsWith('http')) return item.videoUrl;
  if (item.videoUrl && item.videoUrl.startsWith('/media/')) {
    return `${PUBLIC_BASE_URL}${item.videoUrl}`;
  }
  return null;
}

async function uploadToYouTubeReal(item) {
  const token = runtimeConfig.youtubeChannelToken;
  if (!token) {
    return 'YouTube: Skipped — Add YouTube OAuth Access Token in API Keys.';
  }

  const videoFile = resolveLocalVideoFile(item);
  if (!videoFile) {
    return 'YouTube: Skipped — No rendered .mp4 file found on disk (install FFmpeg & generate video first).';
  }

  try {
    const form = new FormData();
    const metadata = {
      snippet: {
        title: (item.title || 'AutoForge Short').slice(0, 95),
        description: `${item.caption || ''}\n\n${(item.hashtags || []).join(' ')}`.trim(),
        tags: (item.hashtags || []).map((t) => t.replace(/^#/, '')),
        categoryId: '2',
      },
      status: {
        privacyStatus: 'public',
        selfDeclaredMadeForKids: false,
      },
    };

    form.append('metadata', JSON.stringify(metadata), {
      contentType: 'application/json; charset=UTF-8',
    });
    form.append('video', fs.createReadStream(videoFile), {
      contentType: 'video/mp4',
      filename: path.basename(videoFile),
    });

    const res = await fetch(
      'https://www.googleapis.com/upload/youtube/v3/videos?uploadType=multipart&part=snippet,status',
      {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${token}`,
          ...form.getHeaders(),
        },
        body: form.getBuffer(),
      }
    );

    const data = await res.json();
    if (!res.ok) {
      return `YouTube API Error (${res.status}): ${data?.error?.message || 'Upload failed'}`;
    }

    const vidId = data?.id;
    return `YouTube Live: Uploaded video ID ${vidId} (https://youtu.be/${vidId})`;
  } catch (err) {
    return `YouTube Upload Failed: ${err.message}`;
  }
}

async function uploadToInstagramReal(item) {
  const token = runtimeConfig.instagramGraphToken;
  const igUserId = runtimeConfig.instagramBusinessId;

  if (!token || !igUserId) {
    return 'Instagram: Skipped — Add Meta Graph Token & Instagram Business Account ID in API Keys.';
  }

  const publicVideoUrl = resolvePublicMediaUrl(item);
  if (!publicVideoUrl || publicVideoUrl.includes('localhost') || publicVideoUrl.includes('127.0.0.1')) {
    return 'Instagram Graph API requires a publicly reachable video URL (set PUBLIC_BASE_URL to an HTTPS/ngrok URL).';
  }

  try {
    const captionText = `${item.caption || item.title}\n\n${(item.hashtags || []).join(' ')}`.trim();

    const createRes = await fetch(
      `https://graph.facebook.com/v21.0/${encodeURIComponent(igUserId)}/media`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          media_type: 'REELS',
          video_url: publicVideoUrl,
          caption: captionText,
          access_token: token,
        }),
      }
    );

    const createData = await createRes.json();
    if (!createRes.ok || !createData?.id) {
      return `Instagram Container Error (${createRes.status}): ${createData?.error?.message || 'Failed to create Reel container'}`;
    }

    const publishRes = await fetch(
      `https://graph.facebook.com/v21.0/${encodeURIComponent(igUserId)}/media_publish`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          creation_id: createData.id,
          access_token: token,
        }),
      }
    );

    const publishData = await publishRes.json();
    if (!publishRes.ok) {
      return `Instagram Publish Error (${publishRes.status}): ${publishData?.error?.message || 'Failed to publish Reel'}`;
    }

    return `Instagram Live: Reel published (Media ID: ${publishData.id || createData.id})`;
  } catch (err) {
    return `Instagram Upload Failed: ${err.message}`;
  }
}

async function uploadToFacebookReal(item) {
  const token = runtimeConfig.instagramGraphToken;
  const pageId = runtimeConfig.facebookPageId;

  if (!token || !pageId) {
    return 'Facebook: Skipped — Add Meta Graph Token & Facebook Page ID in API Keys.';
  }

  const publicVideoUrl = resolvePublicMediaUrl(item);
  if (!publicVideoUrl || publicVideoUrl.includes('localhost') || publicVideoUrl.includes('127.0.0.1')) {
    return 'Facebook Graph API video upload requires a publicly reachable video URL (set PUBLIC_BASE_URL to an HTTPS/ngrok URL).';
  }

  try {
    const descriptionText = `${item.caption || item.title}\n\n${(item.hashtags || []).join(' ')}`.trim();
    const endpoint = `https://graph.facebook.com/v21.0/${encodeURIComponent(pageId)}/videos?access_token=${encodeURIComponent(token)}&file_url=${encodeURIComponent(publicVideoUrl)}&description=${encodeURIComponent(descriptionText)}`;

    const res = await fetch(endpoint, { method: 'POST' });
    const data = await res.json();

    if (!res.ok) {
      return `Facebook API Error (${res.status}): ${data?.error?.message || 'Page video upload failed'}`;
    }

    return `Facebook Live: Video published to Page (Video ID: ${data.id || 'ok'})`;
  } catch (err) {
    return `Facebook Upload Failed: ${err.message}`;
  }
}

app.get('/api/health', (_req, res) => {
  res.json({
    ok: true,
    server: 'AutoForge AI Node/Express Server',
    port: PORT,
    frontendBuilt: fs.existsSync(DIST_DIR),
    queued: contentQueue.length,
    publicBaseUrl: PUBLIC_BASE_URL,
  });
});

app.post('/api/config', (req, res) => {
  runtimeConfig = { ...runtimeConfig, ...req.body };
  res.json({ success: true });
});

app.post('/api/generate', async (req, res) => {
  const { topic, customPrompt, platforms, humanizeEnabled } = req.body;
  const apiKey = runtimeConfig.geminiApiKey;
  const id = `vid-${Date.now()}`;

  try {
    let generatedData = null;

    if (apiKey) {
      const promptText = `You are a viral short-form video creator specializing in "${topic}".
Angle/Idea: "${customPrompt || 'Step-by-step satisfying build and upgrade showcase'}".
Return ONLY valid JSON (no markdown) with exact keys:
{
  "title": "catchy high-CTR title under 65 chars",
  "script": "45-second natural human-sounding voiceover script with hook and pacing",
  "caption": "engaging Instagram/Facebook/YouTube caption with call to action",
  "hashtags": ["#tag1", "#tag2", "#tag3", "#tag4", "#tag5"],
  "thumbnailText": "3-word bold overlay text for thumbnail"
}`;

      const geminiRes = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${apiKey}`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            contents: [{ parts: [{ text: promptText }] }],
          }),
        }
      );

      const geminiJson = await geminiRes.json();
      const rawText = geminiJson?.candidates?.[0]?.content?.parts?.[0]?.text || '';
      const cleaned = rawText.replace(/```json|```/g, '').trim();
      generatedData = JSON.parse(cleaned);
    }

    const finalTitle = generatedData?.title || customPrompt || `${topic} Complete Pro Build & Showcase`;
    const overlayText = generatedData?.thumbnailText || 'PRO BUILD 2026';

    const thumbResult = await generateRealThumbnail(topic, finalTitle, overlayText, id);
    const videoResult = await renderRealVideoFile(thumbResult.url, id, Boolean(humanizeEnabled));

    const item = {
      id,
      title: finalTitle,
      topic,
      script:
        generatedData?.script ||
        `Look closely at how this ${topic.toLowerCase()} comes together step by step. Precision engineering, clean fitment, and real-world testing.`,
      caption:
        generatedData?.caption ||
        `Built from scratch! Check out this ${topic} transformation. Drop your thoughts below 👇`,
      hashtags: generatedData?.hashtags || ['#EngineBuild', '#CarAccessories', '#HomeBuild', '#AutoParts', '#DIYBuild'],
      thumbnailUrl: thumbResult.url,
      thumbnailEngine: thumbResult.engine,
      thumbnailOverlay: overlayText,
      videoUrl: videoResult.videoUrl,
      renderStatus: videoResult.renderStatus,
      humanizeScore: humanizeEnabled ? 98 : 75,
      status: 'Scheduled',
      platforms: platforms || ['YouTube', 'Instagram', 'Facebook'],
      scheduledTime: 'Next Auto-Slot (Today)',
      createdAt: new Date().toISOString().split('T')[0],
      aiPowered: Boolean(apiKey),
    };

    contentQueue.unshift(item);
    res.json({ success: true, item });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

async function publishToPlatforms(item) {
  const logs = [];
  const selected = item.platforms || [];

  if (selected.includes('YouTube')) {
    logs.push(await uploadToYouTubeReal(item));
  }
  if (selected.includes('Instagram')) {
    logs.push(await uploadToInstagramReal(item));
  }
  if (selected.includes('Facebook')) {
    logs.push(await uploadToFacebookReal(item));
  }

  const anyLiveSuccess = logs.some((l) => l.includes('Live:'));
  item.status = anyLiveSuccess ? 'Published' : 'Scheduled';
  item.publishLogs = logs;
  return item;
}

app.post('/api/publish/:id', async (req, res) => {
  const { id } = req.params;
  const existing = contentQueue.find((c) => c.id === id);
  const item = existing || req.body.item;
  if (!item) return res.status(404).json({ success: false, error: 'Not found' });
  const updated = await publishToPlatforms(item);
  if (!existing) contentQueue.unshift(updated);
  res.json({ success: true, item: updated });
});

cron.schedule('*/5 * * * *', async () => {
  const pending = contentQueue.filter((c) => c.status === 'Scheduled');
  if (pending.length > 0) {
    await publishToPlatforms(pending[0]);
  }
});

// SPA fallback for frontend routes when dist/ is built
app.get('*', (req, res, next) => {
  if (req.path.startsWith('/api') || req.path.startsWith('/media')) return next();
  const indexHtml = path.join(DIST_DIR, 'index.html');
  if (fs.existsSync(indexHtml)) {
    return res.sendFile(indexHtml);
  }
  res.status(200).send(
    'AutoForge AI Node.js Server is running. Run "npm run build" and restart "npm start" to serve the full UI from this server.'
  );
});

app.listen(PORT, () => {
  console.log(`AutoForge AI Node.js Server running at http://localhost:${PORT}`);
});
