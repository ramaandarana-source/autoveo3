
import React, { useState, useEffect, useCallback } from 'react';
import { generateRecordingJson } from '../utils/recordingGenerator';

const MAX_PASSWORDS = 5;
const STORAGE_KEY = 'generated_passwords';

const RecordingGenerator: React.FC = () => {
    const [email, setEmail] = useState('');
    const [passwords, setPasswords] = useState<string[]>([]);
    const [error, setError] = useState('');
    const [copiedPassword, setCopiedPassword] = useState<string | null>(null);

    useEffect(() => {
        try {
            const storedPasswords = localStorage.getItem(STORAGE_KEY);
            if (storedPasswords) {
                setPasswords(JSON.parse(storedPasswords));
            }
        } catch (e) {
            console.error("Gagal memuat sandi:", e);
        }
    }, []);

    const handleGenerate = useCallback((emailToProcess: string) => {
        setError('');
        try {
            const { recording, filename, password: newPassword } = generateRecordingJson(emailToProcess);
            const jsonString = JSON.stringify(recording, null, 2);
            const blob = new Blob([jsonString], { type: 'application/json' });
            const url = URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = filename;
            document.body.appendChild(a);
            a.click();
            document.body.removeChild(a);
            URL.revokeObjectURL(url);
            
            setPasswords(prev => {
                const updated = [newPassword, ...prev.filter(p => p !== newPassword)].slice(0, MAX_PASSWORDS);
                localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
                return updated;
            });
            setEmail('');
        } catch (err) {
            console.error('Gagal membuat rekaman:', err);
            setError('Gagal membuat rekaman.');
        }
    }, []);
    
    useEffect(() => {
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!email || !emailRegex.test(email)) {
            return;
        }

        const handler = setTimeout(() => {
            handleGenerate(email);
        }, 800); // Tunggu 800ms setelah pengguna berhenti mengetik/menempelkan

        return () => {
            clearTimeout(handler);
        };
    }, [email, handleGenerate]);

    const handleClearPasswords = () => {
        setPasswords([]);
        localStorage.removeItem(STORAGE_KEY);
    };

    const handleCopy = (password: string) => {
        navigator.clipboard.writeText(password);
        setCopiedPassword(password);
        setTimeout(() => setCopiedPassword(null), 1500);
    };

    return (
        <div className="flex items-center gap-4 flex-grow">
            <div className="relative flex-shrink-0 w-72">
                <input
                    type="email"
                    placeholder="Tempel email untuk membuat rekaman..."
                    value={email}
                    onChange={e => setEmail(e.target.value)}
                    className="w-full bg-background border border-border px-4 py-2 text-sm text-text-primary focus:ring-2 focus:ring-primary focus:outline-none placeholder-text-secondary"
                    aria-label="Email untuk pembuatan rekaman otomatis"
                />
                {error && <p className="text-danger text-xs mt-1 absolute" role="alert">{error}</p>}
            </div>

            {passwords.length > 0 && (
                <div className="flex items-center gap-2 flex-grow min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                        {passwords.map((p, i) => (
                            <button
                                key={i}
                                onClick={() => handleCopy(p)}
                                className="bg-background border border-border px-2 py-1 text-xs font-mono text-primary hover:bg-primary/10 hover:border-primary/50 transition-all duration-200"
                                title="Klik untuk menyalin"
                                aria-label={`Salin sandi ${p}`}
                            >
                                {copiedPassword === p ? 'Disalin!' : p}
                            </button>
                        ))}
                    </div>
                    <button 
                        onClick={handleClearPasswords} 
                        className="text-danger hover:opacity-75 p-1 flex-shrink-0" 
                        aria-label="Hapus semua sandi"
                        title="Hapus semua sandi"
                    >
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                            <path strokeLinecap="round" strokeLinejoin="round" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                        </svg>
                    </button>
                </div>
            )}
        </div>
    );
};

export default RecordingGenerator;
