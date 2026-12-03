import React, { useState, useEffect, useCallback, lazy, Suspense } from 'react';
import { Sidebar } from './components/Sidebar';
import { Dashboard } from './components/Dashboard';
import { ApiKeysConfig, GeneratedContent, INITIAL_CONTENT } from './store';

const ContentGenerator = lazy(() =>
  import('./components/ContentGenerator').then((m) => ({ default: m.ContentGenerator }))
);
const ContentList = lazy(() =>
  import('./components/ContentList').then((m) => ({ default: m.ContentList }))
);
const AutoPost = lazy(() =>
  import('./components/AutoPost').then((m) => ({ default: m.AutoPost }))
);
const Analytics = lazy(() =>
  import('./components/Analytics').then((m) => ({ default: m.Analytics }))
);
const Settings = lazy(() =>
  import('./components/Settings').then((m) => ({ default: m.Settings }))
);

const STORAGE_KEY_ITEMS = 'autoforge_v6_items';
const STORAGE_KEY_CFG = 'autoforge_v6_cfg';

export function App() {
  const [activeTab, setActiveTab] = useState('dashboard');

  const [contents, setContents] = useState<GeneratedContent[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY_ITEMS);
      return saved ? JSON.parse(saved) : INITIAL_CONTENT;
    } catch {
      return INITIAL_CONTENT;
    }
  });

  const [config, setConfig] = useState<ApiKeysConfig>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY_CFG);
      return saved
        ? JSON.parse(saved)
        : {
            geminiApiKey: '',
            videoEngineKey: '',
            youtubeChannelToken: '',
            instagramBusinessId: '',
            facebookPageId: '',
            instagramGraphToken: '',
            humanizeFilter: true,
            metadataScrub: true,
          };
    } catch {
      return {
        geminiApiKey: '',
        videoEngineKey: '',
        youtubeChannelToken: '',
        instagramBusinessId: '',
        facebookPageId: '',
        instagramGraphToken: '',
        humanizeFilter: true,
        metadataScrub: true,
      };
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY_ITEMS, JSON.stringify(contents));
    } catch {
      // Ignore quota errors
    }
  }, [contents]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY_CFG, JSON.stringify(config));
    } catch {
      // Ignore quota errors
    }
  }, [config]);

  const handleAddContent = useCallback((item: GeneratedContent) => {
    setContents((prev) => [item, ...prev]);
  }, []);

  const handlePublishNow = useCallback(
    async (id: string) => {
      const target = contents.find((c) => c.id === id);
      try {
        const res = await fetch(`/api/publish/${id}`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ item: target }),
        });
        if (res.ok) {
          const data = await res.json();
          if (data?.item) {
            setContents((prev) =>
              prev.map((item) => (item.id === id ? { ...item, ...data.item } : item))
            );
            return;
          }
        }
        throw new Error('Static mode');
      } catch {
        setContents((prev) =>
          prev.map((item) =>
            item.id === id
              ? {
                  ...item,
                  status: 'Published',
                  publishLogs: [
                    'Marked Published in browser queue (GitHub Pages static mode — run Node server for live API calls).',
                  ],
                }
              : item
          )
        );
      }
    },
    [contents]
  );

  const handleDelete = useCallback((id: string) => {
    setContents((prev) => prev.filter((item) => item.id !== id));
  }, []);

  const queuedCount = contents.filter((c) => c.status === 'Scheduled').length;

  return (
    <div className="min-h-screen bg-[#07090E] text-zinc-100 flex flex-col md:flex-row">
      <Sidebar activeTab={activeTab} setActiveTab={setActiveTab} queuedCount={queuedCount} />
      <main className="flex-1 p-4 sm:p-6 lg:p-8 overflow-y-auto">
        <div className="max-w-6xl mx-auto">
          <Suspense
            fallback={
              <div className="py-16 text-center text-xs text-zinc-500 animate-pulse">
                Loading module...
              </div>
            }
          >
            {activeTab === 'dashboard' && (
              <Dashboard contents={contents} onNavigate={setActiveTab} />
            )}
            {activeTab === 'generator' && (
              <ContentGenerator onAddContent={handleAddContent} config={config} />
            )}
            {activeTab === 'library' && (
              <ContentList
                contents={contents}
                onPublishNow={handlePublishNow}
                onDelete={handleDelete}
              />
            )}
            {activeTab === 'autopost' && <AutoPost />}
            {activeTab === 'analytics' && <Analytics />}
            {activeTab === 'settings' && (
              <Settings config={config} onSave={setConfig} />
            )}
          </Suspense>
        </div>
      </main>
    </div>
  );
}

export default App;
