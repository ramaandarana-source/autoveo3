import React, { useState } from 'react';
import VideoGeneratorInstance from './VideoGeneratorInstance';

type GeneratorTab = 'generator1' | 'generator2' | 'generator3' | 'generator4' | 'generator5';
export type GeneratorStatus = 'idle' | 'running' | 'error' | 'finished';

const generators: { id: GeneratorTab; label: string; storageKey: string }[] = [
    { id: 'generator1', label: 'Generator 1', storageKey: 'video_gallery_1' },
    { id: 'generator2', label: 'Generator 2', storageKey: 'video_gallery_2' },
    { id: 'generator3', label: 'Generator 3', storageKey: 'video_gallery_3' },
    { id: 'generator4', label: 'Generator 4', storageKey: 'video_gallery_4' },
    { id: 'generator5', label: 'Generator 5', storageKey: 'video_gallery_5' },
];

const StatusIcon: React.FC<{ status: GeneratorStatus; onResume: () => void; }> = ({ status, onResume }) => {
    switch (status) {
        case 'running':
            return (
                // Fix: Replaced title attribute with <title> tag for SVG accessibility.
                <svg className="animate-spin h-5 w-5 text-primary" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                    <title>Sedang Berjalan</title>
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
            );
        case 'error':
            return (
                <button onClick={onResume} className="text-primary hover:text-primary/80" title="Lanjutkan Pembuatan">
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                        <path d="M10.894 2.553a1 1 0 00-1.788 0l-7 14a1 1 0 001.169 1.409l5-1.429A1 1 0 009 15.571V11a1 1 0 112 0v4.571a1 1 0 00.725.962l5 1.428a1 1 0 001.17-1.408l-7-14z" />
                    </svg>
                </button>
            );
        default:
            return null;
    }
};


const VideoGenerator: React.FC = () => {
    const [activeTab, setActiveTab] = useState<GeneratorTab>('generator1');
    const [statuses, setStatuses] = useState<Record<string, GeneratorStatus>>(() => {
        const initialStatuses: Record<string, GeneratorStatus> = {};
        generators.forEach(g => initialStatuses[g.id] = 'idle');
        return initialStatuses;
    });
    const [resumeTriggers, setResumeTriggers] = useState<Record<string, number>>({});

    const handleStatusChange = (instanceId: string, status: GeneratorStatus) => {
        setStatuses(prev => ({ ...prev, [instanceId]: status }));
    };

    const handleResume = (instanceId: string) => {
        setResumeTriggers(prev => ({ ...prev, [instanceId]: (prev[instanceId] || 0) + 1 }));
    };

    return (
        <div className="flex flex-col md:flex-row gap-8 animate-[fadeInUp_0.5s_ease-in-out]">
             <aside className="w-full md:w-1/4 xl:w-1/5 flex-shrink-0 animate-[slideInLeft_0.5s_ease-in-out]">
                <div className="sticky top-8 space-y-2 bg-foreground border border-border p-4">
                    <h2 className="text-lg font-semibold text-text-secondary px-2 pb-2">Generator</h2>
                    {generators.map(gen => (
                        <button
                            key={gen.id}
                            onClick={() => setActiveTab(gen.id)}
                            className={`w-full flex items-center justify-between gap-4 px-3 py-2 text-left transition-all duration-200 border-l-2 ${
                                activeTab === gen.id
                                    ? 'bg-primary/10 text-primary border-primary'
                                    : 'text-text-secondary border-transparent hover:bg-background hover:text-text-primary'
                            }`}
                        >
                            <span className="font-semibold">{gen.label}</span>
                            <StatusIcon status={statuses[gen.id]} onResume={() => handleResume(gen.id)} />
                        </button>
                    ))}
                </div>
            </aside>
            
            <main className="w-full md:flex-grow">
                {generators.map(gen => (
                    <div key={gen.id} style={{ display: activeTab === gen.id ? 'block' : 'none' }} role="tabpanel">
                        <VideoGeneratorInstance 
                            instanceId={gen.id} 
                            storageKey={gen.storageKey}
                            onStatusChange={(status) => handleStatusChange(gen.id, status)}
                            resumeTrigger={resumeTriggers[gen.id] || 0}
                         />
                    </div>
                ))}
            </main>
        </div>
    );
};

export default VideoGenerator;