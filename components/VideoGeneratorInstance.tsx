import React, { useState, useEffect, useRef } from 'react';
import type { GeneratedVideo } from '../types';
import type { GeneratorStatus } from './VideoGenerator';
import { generateVideoAndMetadata } from '../services/geminiService';
import * as db from '../services/dbService';

interface VideoGeneratorInstanceProps {
    storageKey: string;
    instanceId: string;
    onStatusChange: (status: GeneratorStatus) => void;
    resumeTrigger: number;
    onProgressChange: (instanceId: string, progress: { current: number; total: number } | null) => void;
    onDataChange: () => void;
}

const loadingMessagesList = [
    'Mempersiapkan mesin video...',
    'Mengumpulkan piksel kreatif...',
    'Sedang merender mahakarya Anda...',
    'Mengatur frame demi frame...',
    'Memberi warna pada imajinasi...',
    'Hampir selesai, sentuhan akhir...',
    'Video Anda akan segera siap!',
];

const VideoGeneratorInstance: React.FC<VideoGeneratorInstanceProps> = ({ storageKey, instanceId, onStatusChange, resumeTrigger, onProgressChange, onDataChange }) => {
    const [prompts, setPrompts] = useState<string[]>(['']);
    const [status, setStatus] = useState<GeneratorStatus>('idle');
    const [promptsQueue, setPromptsQueue] = useState<string[]>([]);
    const [batchTotal, setBatchTotal] = useState(0);
    
    const [currentMessage, setCurrentMessage] = useState<string>('');
    const [gallery, setGallery] = useState<GeneratedVideo[]>([]);
    const [error, setError] = useState<string>('');
    const [copySuccess, setCopySuccess] = useState('');
    const [successfulPrompts, setSuccessfulPrompts] = useState<Set<string>>(new Set());

    const [apiKey, setApiKey] = useState('');
    const [apiKeyInput, setApiKeyInput] = useState('');
    const [isKeySet, setIsKeySet] = useState(false);
    const [apiKeyStatus, setApiKeyStatus] = useState('');
    
    const messageIntervalRef = useRef<number | null>(null);
    const fileInputRef = useRef<HTMLInputElement>(null);
    const isProcessing = useRef(false);
    const audioContextRef = useRef<AudioContext | null>(null);

    const apiKeyStorageKey = `${storageKey}_api_key`;
    
    useEffect(() => {
        if (!audioContextRef.current) {
            try {
                audioContextRef.current = new (window.AudioContext || (window as any).webkitAudioContext)();
            } catch (e) {
                console.error("Web Audio API is not supported in this browser.", e);
            }
        }
    }, []);

    const playSound = (type: 'success' | 'error') => {
        const context = audioContextRef.current;
        if (!context) return;
        if (context.state === 'suspended') {
            context.resume();
        }
    
        const oscillator = context.createOscillator();
        const gainNode = context.createGain();
        oscillator.connect(gainNode);
        gainNode.connect(context.destination);
    
        gainNode.gain.setValueAtTime(0, context.currentTime);
        gainNode.gain.linearRampToValueAtTime(0.4, context.currentTime + 0.01);
    
        if (type === 'success') {
            oscillator.type = 'sine';
            oscillator.frequency.setValueAtTime(659.25, context.currentTime); // E5
            oscillator.frequency.setValueAtTime(880.00, context.currentTime + 0.1); // A5
            gainNode.gain.exponentialRampToValueAtTime(0.00001, context.currentTime + 0.5);
        } else { // error
            oscillator.type = 'square';
            oscillator.frequency.setValueAtTime(220, context.currentTime); // A3
            oscillator.frequency.setValueAtTime(164.81, context.currentTime + 0.1); // E3
            gainNode.gain.exponentialRampToValueAtTime(0.00001, context.currentTime + 0.3);
        }
    
        oscillator.start(context.currentTime);
        oscillator.stop(context.currentTime + 0.5);
    };


    useEffect(() => { onStatusChange(status); }, [status, onStatusChange]);

    useEffect(() => {
        if (resumeTrigger > 0 && status === 'error') {
            setError('');
            setStatus('running');
        }
    }, [resumeTrigger, status]);


    useEffect(() => {
        const storedKey = localStorage.getItem(apiKeyStorageKey);
        if (storedKey) {
            setApiKey(storedKey);
            setIsKeySet(true);
        }
    }, [apiKeyStorageKey]);


    useEffect(() => {
        const loadGallery = async () => {
            try {
                const storedGallery = await db.getVideosByStorageKey(storageKey);
                setGallery(storedGallery.reverse());
            } catch (e) {
                console.error("Gagal memuat galeri video dari DB:", e);
                setError("Tidak dapat memuat galeri video yang ada.");
                setGallery([]);
            }
        };
        loadGallery();
    }, [storageKey]);
    
    useEffect(() => {
        if (status === 'running') {
            setCurrentMessage(loadingMessagesList[0]);
            messageIntervalRef.current = window.setInterval(() => {
                setCurrentMessage(prev => {
                    const currentIndex = loadingMessagesList.indexOf(prev);
                    const nextIndex = (currentIndex + 1) % loadingMessagesList.length;
                    return loadingMessagesList[nextIndex];
                });
            }, 4000);
        } else {
            if (messageIntervalRef.current) clearInterval(messageIntervalRef.current);
        }
        return () => {
            if (messageIntervalRef.current) clearInterval(messageIntervalRef.current);
        };
    }, [status]);

    useEffect(() => {
        const processQueue = async () => {
            if (status !== 'running' || promptsQueue.length === 0 || isProcessing.current) {
                return;
            }

            isProcessing.current = true;
            const currentPrompt = promptsQueue[0];

            try {
                setCurrentMessage(`Membuat video untuk: "${currentPrompt.substring(0, 30)}..."`);
                const newVideo = await generateVideoAndMetadata(currentPrompt, apiKey);
                const videoWithId = { ...newVideo, id: Date.now(), storageKey };
                
                await db.addVideo(videoWithId);
                onDataChange();
                setGallery(prev => [videoWithId, ...prev]);
                
                const newSuccessfulPrompts = new Set(successfulPrompts).add(currentPrompt);
                setSuccessfulPrompts(newSuccessfulPrompts);

                const remainingInQueue = promptsQueue.length - 1;
                setPromptsQueue(prev => prev.slice(1));
                
                if (remainingInQueue > 0) {
                     onProgressChange(instanceId, { current: batchTotal - remainingInQueue, total: batchTotal });
                } else {
                    setStatus('finished');
                    playSound('success');
                    onProgressChange(instanceId, null);
                }

            } catch (err: any) {
                console.error("Gagal saat memproses prompt:", err);
                setError(`Gagal pada prompt "${currentPrompt.substring(0, 30)}...": ${err.message}. Klik 'Lanjutkan' untuk mencoba lagi.`);
                setStatus('error');
                playSound('error');
                onProgressChange(instanceId, null);
            } finally {
                isProcessing.current = false;
            }
        };

        processQueue();
    }, [status, promptsQueue, apiKey, storageKey, onDataChange, onProgressChange, instanceId, batchTotal, successfulPrompts]);


    const handlePromptChange = (index: number, value: string) => {
        const newPrompts = [...prompts];
        newPrompts[index] = value;
        setPrompts(newPrompts);
    };

    const handleAddPrompt = () => setPrompts([...prompts, '']);

    const handleRemovePrompt = (index: number) => {
        const newPrompts = prompts.filter((_, i) => i !== index);
        setPrompts(newPrompts.length === 0 ? [''] : newPrompts);
    };

    const handleFileImport = (event: React.ChangeEvent<HTMLInputElement>) => {
        const file = event.target.files?.[0];
        if (file) {
            const reader = new FileReader();
            reader.onload = (e) => {
                const text = e.target?.result as string;
                const importedPrompts = text.split(/\r?\n/).map(p => p.trim()).filter(Boolean);
                setPrompts(prev => {
                    const existingValid = prev.filter(p => p.trim() !== '');
                    const newUniquePrompts = importedPrompts.filter(p => !existingValid.includes(p));
                    const combined = [...existingValid, ...newUniquePrompts];
                    return combined.length > 0 ? combined : [''];
                });
            };
            reader.readAsText(file);
            event.target.value = '';
        }
    };
    
    const handleDeleteVideo = async (id: number) => {
        try {
            await db.deleteVideo(id);
            setGallery(gallery.filter(video => video.id !== id));
            onDataChange();
        } catch (e) {
            console.error("Gagal menghapus video:", e);
            setError("Gagal menghapus video dari database.");
        }
    };

    const handleCopyInfo = (title: string, hashtags: string[]) => {
        const textToCopy = `${title}\n\n${hashtags.join(' ')}`;
        navigator.clipboard.writeText(textToCopy);
        setCopySuccess('Info video berhasil disalin!');
        setTimeout(() => setCopySuccess(''), 2000);
    };

    const handleDownloadVideo = (videoDataUrl: string, title: string) => {
        const a = document.createElement('a');
        a.href = videoDataUrl;
        a.download = `${title.replace(/[^a-zA-Z0-9]/g, '_')}.mp4`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
    };

    const showApiKeyMessage = (message: string) => {
        setApiKeyStatus(message);
        setTimeout(() => setApiKeyStatus(''), 2500);
    };

    const handleSaveKey = () => {
        if (!apiKeyInput.trim()) {
            showApiKeyMessage('Kunci API tidak boleh kosong.');
            return;
        }
        localStorage.setItem(apiKeyStorageKey, apiKeyInput);
        setApiKey(apiKeyInput);
        setIsKeySet(true);
        setApiKeyInput('');
        showApiKeyMessage('Kunci API berhasil disimpan!');
    };

    const handleDeleteKey = () => {
        localStorage.removeItem(apiKeyStorageKey);
        setApiKey('');
        setIsKeySet(false);
        showApiKeyMessage('Kunci API berhasil dihapus.');
    };

    const handleGeneration = () => {
        if (status === 'running') return;
        
        if (status === 'error') {
            setError('');
            setStatus('running');
            return;
        }

        const validPrompts = prompts.filter(p => p.trim() !== '' && !successfulPrompts.has(p));
        if (!isKeySet || !apiKey) {
            setError('Silakan atur dan simpan Kunci API Anda terlebih dahulu.');
            return;
        }
        if (validPrompts.length === 0) {
            setError('Silakan masukkan setidaknya satu prompt baru yang valid, atau bersihkan prompt yang berhasil.');
            return;
        }
        
        setBatchTotal(validPrompts.length);
        onProgressChange(instanceId, { current: 0, total: validPrompts.length });
        setError('');
        setPromptsQueue(validPrompts);
        setStatus('running');
    };
    
    const hasValidNewPrompts = prompts.some(p => p.trim() !== '' && !successfulPrompts.has(p));
    const isLoading = status === 'running';

    const getButtonContent = () => {
        switch (status) {
            case 'running':
                return (
                    <>
                        <svg className="animate-spin -ml-1 mr-3 h-5 w-5" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path></svg>
                        <span>{currentMessage || 'Memulai...'}</span>
                    </>
                );
            case 'error':
                 return (
                    <>
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                           <path d="M10.894 2.553a1 1 0 00-1.788 0l-7 14a1 1 0 001.169 1.409l5-1.429A1 1 0 009 15.571V11a1 1 0 112 0v4.571a1 1 0 00.725.962l5 1.428a1 1 0 001.17-1.408l-7-14z" />
                        </svg>
                        Lanjutkan Pembuatan
                    </>
                );
            case 'finished':
                return <>✅ Selesai! Buat Lagi</>;
            default:
                return (
                    <>
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor"><path d="M2 6a2 2 0 012-2h6a2 2 0 012 2v8a2 2 0 01-2-2H4a2 2 0 01-2-2V6zM14.553 7.106A1 1 0 0014 8v4a1 1 0 001.553.832l3-2a1 1 0 000-1.664l-3-2z" /></svg>
                        Buat Video Baru yang Tersisa
                    </>
                );
        }
    }


    return (
        <div className="space-y-8">
            <div className="p-6 bg-foreground border border-border">
                <h2 className="text-xl font-semibold text-text-primary mb-4">Buat Video Baru</h2>

                <div className="p-4 bg-background border border-border mb-6">
                    <h3 className="text-lg font-semibold text-text-primary mb-2">Manajemen Kunci API ({instanceId})</h3>
                    <p className="text-xs text-text-secondary mb-3">
                        Kunci API ini spesifik untuk generator ini dan disimpan di browser Anda.
                    </p>
                    <div className="space-y-3">
                        <input
                            type="password"
                            placeholder={isKeySet ? 'Kunci API sudah diatur' : 'Masukkan Kunci API Gemini Anda'}
                            value={apiKeyInput}
                            onChange={e => setApiKeyInput(e.target.value)}
                            className="w-full bg-foreground border border-border px-3 py-2 text-text-primary focus:ring-2 focus:ring-primary focus:outline-none placeholder-text-secondary"
                            aria-label="Input Kunci API Gemini"
                        />
                        <div className="flex gap-2">
                            <button onClick={handleSaveKey} className="flex-1 bg-primary text-primary-foreground text-sm font-semibold py-2 px-3 hover:opacity-90 transition-opacity">
                                Simpan Kunci
                            </button>
                            {isKeySet && (
                                <button onClick={handleDeleteKey} className="flex-1 bg-danger text-white text-sm font-semibold py-2 px-3 hover:opacity-90 transition-opacity">
                                    Hapus Kunci
                                </button>
                            )}
                        </div>
                        {apiKeyStatus && <p className="text-primary text-xs text-center pt-1" role="status">{apiKeyStatus}</p>}
                    </div>
                </div>


                <div className="space-y-4">
                    <div className="space-y-3">
                         {prompts.map((prompt, index) => {
                            const isSuccess = successfulPrompts.has(prompt) && prompt.trim() !== '';
                            return (
                                <div key={index} className="flex items-start gap-2">
                                    <textarea
                                        rows={2}
                                        placeholder={`Prompt #${index + 1}`}
                                        value={prompt}
                                        onChange={(e) => handlePromptChange(index, e.target.value)}
                                        className={`w-full bg-background border px-4 py-2 text-text-primary focus:ring-2 focus:ring-primary focus:outline-none placeholder-text-secondary resize-y transition-colors disabled:opacity-50 disabled:cursor-not-allowed ${isSuccess ? 'border-primary/50 text-text-secondary' : 'border-border'}`}
                                        disabled={isLoading || isSuccess}
                                        aria-label={`Prompt video ${index + 1}`}
                                    />
                                    <div className="flex-shrink-0 flex items-center gap-1 mt-1">
                                        {isSuccess && (
                                            <div className="text-primary" title="Berhasil dibuat">
                                                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" /></svg>
                                            </div>
                                        )}
                                        <button onClick={() => handleRemovePrompt(index)} className="p-1 text-text-secondary hover:text-danger transition-colors flex-shrink-0 disabled:opacity-50 disabled:cursor-not-allowed" aria-label={`Hapus prompt ${index + 1}`} disabled={isLoading}>
                                            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>
                                        </button>
                                    </div>
                                </div>
                            );
                        })}
                    </div>

                    <div className="flex flex-wrap gap-2">
                        <button onClick={handleAddPrompt} disabled={isLoading} className="text-sm text-primary disabled:opacity-50 flex items-center gap-2 px-3 py-1 border border-primary/30 hover:bg-primary/10">
                            <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M10 5a1 1 0 011 1v3h3a1 1 0 110 2h-3v3a1 1 0 11-2 0v-3H6a1 1 0 110 2h3V6a1 1 0 011-1z" clipRule="evenodd" /></svg>
                            Tambah Prompt
                        </button>
                        <button onClick={() => fileInputRef.current?.click()} disabled={isLoading} className="text-sm text-primary disabled:opacity-50 flex items-center gap-2 px-3 py-1 border border-primary/30 hover:bg-primary/10">
                            Impor Teks 📂
                        </button>
                        <input type="file" ref={fileInputRef} onChange={handleFileImport} className="hidden" accept=".txt" />
                    </div>
                    
                    <button onClick={handleGeneration} disabled={isLoading || (!hasValidNewPrompts && status !== 'error') || !isKeySet} className="w-full bg-primary text-primary-foreground font-semibold py-3 px-4 hover:opacity-90 transition-opacity flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed">
                        {getButtonContent()}
                    </button>
                </div>
            </div>

            {error && <div className="p-4 bg-danger/20 text-danger border border-danger text-center" role="alert">{error}</div>}
            {copySuccess && <div className="p-3 bg-primary/20 text-primary border border-primary text-center fixed bottom-4 right-4 z-50" role="status">{copySuccess}</div>}
            
            {gallery.length > 0 && (
                <div className="space-y-6">
                    <h2 className="text-2xl font-semibold text-text-primary">Galeri Video</h2>
                    <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
                        {gallery.map(video => (
                            <div key={video.id} className="bg-foreground border border-border p-4 flex flex-col group animate-[fadeInUp_0.5s_ease-in-out]">
                                <div className="relative mb-4">
                                     <video controls loop src={video.videoDataUrl} className="w-full border border-border aspect-video bg-background" title={video.prompt}>
                                         Browser Anda tidak mendukung tag video.
                                     </video>
                                     <button onClick={() => handleDeleteVideo(video.id)} className="absolute top-2 right-2 bg-background/50 text-white p-1.5 rounded-full hover:bg-danger transition-colors opacity-0 group-hover:opacity-100" aria-label="Hapus video">
                                         <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" /></svg>
                                     </button>
                                </div>
                                <h3 className="font-semibold text-text-primary mb-2 flex-grow">{video.title}</h3>
                                <div className="flex flex-wrap gap-1 mb-4">
                                    {video.hashtags.slice(0, 5).map(tag => <span key={tag} className="text-xs text-primary bg-primary/10 px-2 py-0.5">{tag}</span>)}
                                </div>
                                <div className="flex gap-2 mt-auto">
                                    <button onClick={() => handleCopyInfo(video.title, video.hashtags)} className="flex-1 text-sm text-center bg-background border border-border text-text-secondary font-semibold py-2 px-2 hover:border-primary hover:text-primary transition-colors duration-200">Salin Info</button>
                                    <button onClick={() => handleDownloadVideo(video.videoDataUrl, video.title)} className="flex-1 text-sm text-center bg-background border border-border text-text-secondary font-semibold py-2 px-2 hover:border-primary hover:text-primary transition-colors duration-200">Unduh</button>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            )}
        </div>
    );
};

export default VideoGeneratorInstance;