import React, { useState, useEffect, useCallback } from 'react';
import { generateContent } from './services/geminiService';
import { fallbackContent } from './services/fallbackContent';
import type { AppData } from './types';

// Import Components
import { Header } from './components/Header';
import { LoadingSpinner } from './components/LoadingSpinner';
import { GettingStarted } from './components/GettingStarted';
import { BreakupPhases } from './components/BreakupPhases';
import { DailyActions } from './components/DailyActions';
import { Prayers } from './components/Prayers';
import { Vibes } from './components/Vibes';
import { InstallApp } from './components/InstallApp';
import { ProgressTracker } from './components/ProgressTracker';
import { DailyReflection } from './components/DailyReflection';
import { TherapeuticSupport } from './components/TherapeuticSupport';
import { PreviewCTA } from './components/PreviewCTA';

// Define Tabs
type Tab = 'inicio' | 'fases' | 'acoes' | 'oracoes' | 'vibes' | 'apoio' | 'instalar';

const TabIcons: Record<Tab, React.FC<{className: string}>> = {
  inicio: ({className}) => <svg xmlns="http://www.w3.org/2000/svg" className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" /></svg>,
  fases: ({ className }) => (<svg xmlns="http://www.w3.org/2000/svg" className={className} viewBox="0 0 24 24" fill="currentColor"><circle cx="4" cy="12" r="2.5" /><circle cx="12" cy="12" r="2.5" /><circle cx="20" cy="12" r="2.5" /><rect x="6" y="11" width="4" height="2" /><rect x="14" y="11" width="4" height="2" /><rect x="19.5" y="4" width="1" height="8" /><path d="M20.5 4 L16.5 6 L20.5 8 Z" /></svg>),
  acoes: ({className}) => <svg xmlns="http://www.w3.org/2000/svg" className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4" /></svg>,
  oracoes: ({className}) => <svg xmlns="http://www.w3.org/2000/svg" className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" /></svg>,
  vibes: ({className}) => <svg xmlns="http://www.w3.org/2000/svg" className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 3v4M3 5h4M6 17v4m-2-2h4m5-16l2.286 6.857L21 12l-5.714 2.143L13 21l-2.286-6.857L5 12l5.714-2.143L13 3z" /></svg>,
  apoio: ({className}) => <svg xmlns="http://www.w3.org/2000/svg" className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M18.364 5.636l-1.414 1.414M5.636 18.364l-1.414 1.414M12 22a10 10 0 100-20 10 10 0 000 20zm0-14a4 4 0 100 8 4 4 0 000-8z" /></svg>,
  instalar: ({className}) => <svg xmlns="http://www.w3.org/2000/svg" className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" /></svg>,
};

const App: React.FC = () => {
    const [activeTab, setActiveTab] = useState<Tab>('inicio');
    const [appData, setAppData] = useState<AppData>(fallbackContent);
    const [isLoading, setIsLoading] = useState(true);
    const [lastActivityDate, setLastActivityDate] = useState<string | null>(new Date().toISOString());
    const [isPreviewMode, setIsPreviewMode] = useState(false);

    useEffect(() => {
        const params = new URLSearchParams(window.location.search);
        if (params.get('mode') === 'preview') {
            setIsPreviewMode(true);
            setActiveTab('inicio');
        }
    }, []);

    const loadContent = useCallback(async (forceRefresh = false) => {
        // Set loading state only for explicit user action (forceRefresh) or if there's no cache to display initially.
        const cachedDataString = localStorage.getItem('elaSuperouData');
        if (forceRefresh || !cachedDataString) {
            setIsLoading(true);
        }
        
        let initialDataLoaded = false;
    
        // 1. Try to load from cache for a seamless initial experience
        if (cachedDataString && !forceRefresh) {
            try {
                const parsedCache = JSON.parse(cachedDataString);
                if (parsedCache.reflexaoInicial && parsedCache.fases && parsedCache.acoes) {
                    setAppData(parsedCache);
                    initialDataLoaded = true;
                    console.log("Loaded content from valid cache.");
                    setIsLoading(false); // Hide main spinner, content is now visible.
                } else {
                    console.warn("Invalid cached data found, will fetch fresh content.");
                }
            } catch (e) {
                console.error("Failed to parse cached data, will fetch fresh content.", e);
            }
        }
    
        // 2. Decide whether to fetch fresh data from the API
        const cacheTime = localStorage.getItem('elaSuperouDataTimestamp');
        const now = new Date().getTime();
        const twelveHours = 12 * 60 * 60 * 1000;
        const isCacheStale = !cacheTime || (now - parseInt(cacheTime, 10) > twelveHours);
    
        if (forceRefresh || isCacheStale) {
            try {
                console.log("Fetching fresh content from API...");
                const freshData = await generateContent();
                
                setAppData(freshData);
                // This will now only store text data, solving the quota issue.
                localStorage.setItem('elaSuperouData', JSON.stringify(freshData));
                localStorage.setItem('elaSuperouDataTimestamp', now.toString());
                console.log("Successfully fetched and updated content.");
    
            } catch (e) {
                console.error("Failed to fetch fresh content. Using fallback or cached data.", e);
                // If API fails and we never loaded from cache, use fallback.
                if (!initialDataLoaded) {
                    setAppData(fallbackContent);
                }
            } finally {
                // After any API attempt, ensure the loading state is turned off.
                setIsLoading(false);
            }
        }
    }, []);
    
    useEffect(() => {
        loadContent();
    }, [loadContent]);
    
    useEffect(() => {
        // This effect tracks user activity to update the progress tracker
        setLastActivityDate(new Date().toISOString());
    }, [activeTab]);

    const renderContent = () => {
        if (isLoading) {
            return <div className="flex justify-center items-center py-20"><LoadingSpinner /></div>;
        }

        switch (activeTab) {
            case 'inicio':
                return (
                    <>
                        <div className="mb-8">
                            <DailyReflection reflection={appData.reflexaoInicial} />
                        </div>
                        <GettingStarted />
                    </>
                );
            case 'fases':
                return <BreakupPhases phases={appData.fases} />;
            case 'acoes':
                return <DailyActions actions={appData.acoes} />;
            case 'oracoes':
                return <Prayers prayers={appData.oracoes} />;
            case 'vibes':
                return <Vibes affirmations={appData.affirmations} playlist={appData.playlist} />;
            case 'apoio':
                return <TherapeuticSupport />;
            case 'instalar':
                return <InstallApp />;
            default:
                return <GettingStarted />;
        }
    };

    const tabs: { key: Tab, label: string }[] = [
        { key: 'inicio', label: 'Início' },
        { key: 'fases', label: 'Fases' },
        { key: 'oracoes', label: 'Orações' },
        { key: 'vibes', label: 'Vibes' },
        { key: 'acoes', label: 'Ações' },
        { key: 'apoio', label: 'Apoio' },
        { key: 'instalar', label: 'Instalar' }
    ];

    return (
        <div className="min-h-screen flex flex-col">
            <Header 
                onRefresh={() => loadContent(true)}
                isLoading={isLoading}
                isPreviewMode={isPreviewMode}
            />
            
            <main className="flex-grow max-w-4xl w-full mx-auto p-4 sm:p-6 md:p-8">
                {activeTab === 'inicio' && !isPreviewMode && <ProgressTracker lastActivityDate={lastActivityDate} />}
                {renderContent()}
                {isPreviewMode && <PreviewCTA />}
            </main>

            {!isPreviewMode && (
                <nav className="sticky bottom-0 bg-white/70 backdrop-blur-lg border-t border-purple-200/80 shadow-top z-10">
                    <div className="max-w-4xl mx-auto flex justify-around items-center px-2">
                        {tabs.map(({ key, label }) => {
                            const Icon = TabIcons[key];
                            const isActive = activeTab === key;
                            return (
                                <button
                                    key={key}
                                    onClick={() => setActiveTab(key)}
                                    className={`flex-1 flex flex-col items-center justify-center py-2 px-1 transition-colors duration-200 ${
                                        isActive ? 'text-purple-700' : 'text-gray-500 hover:text-purple-600'
                                    }`}
                                >
                                    <Icon className="h-6 w-6" />
                                    <span className="text-xs font-medium mt-1">{label}</span>
                                </button>
                            );
                        })}
                    </div>
                </nav>
            )}
        </div>
    );
};

export default App;