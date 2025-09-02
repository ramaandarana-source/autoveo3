import React, { useState, useEffect, useCallback } from 'react';
import { GoogleGenAI, Type } from "@google/genai";
import type { Website } from '../types';

interface AddWebsiteFormProps {
  onAddWebsite: (website: Omit<Website, 'id' | 'isUserAdded'>) => void;
  existingCategories: string[];
}

const isValidUrl = (urlString: string) => {
    try { 
        return Boolean(new URL(urlString)); 
    }
    catch(e){ 
        return false; 
    }
}

const AddWebsiteForm: React.FC<AddWebsiteFormProps> = ({ onAddWebsite, existingCategories }) => {
  const [url, setUrl] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  
  const apiKey = process.env.API_KEY;

  const processUrl = useCallback(async (urlToProcess: string) => {
    if (!apiKey) {
      setError('Kunci API tidak dikonfigurasi dalam file .env.');
      return;
    }
    if (!isValidUrl(urlToProcess)) {
      setError('URL tidak valid. Harus diawali dengan http:// atau https://.');
      return;
    }

    setError('');
    setIsLoading(true);

    try {
      const ai = new GoogleGenAI({ apiKey });
      
      let prompt = `Analisis URL ini: ${urlToProcess}. Buat judul yang informatif, deskripsi singkat (satu kalimat), dan satu kategori yang relevan. Gunakan Bahasa Indonesia yang baik dan benar. Respons HANYA dalam format JSON dengan kunci: "title", "description", "category".`;

      if (existingCategories && existingCategories.length > 0) {
        const categoriesString = existingCategories.join(', ');
        prompt += `\n\nBerikut adalah daftar kategori yang sudah ada: [${categoriesString}]. Jika URL cocok dengan salah satu kategori ini, HARAP GUNAKAN salah satu dari kategori yang ada. Jika tidak, buatlah kategori baru yang paling sesuai.`;
      }

      const response = await ai.models.generateContent({
        model: "gemini-2.5-flash",
        contents: prompt,
        config: {
          responseMimeType: "application/json",
          responseSchema: {
             type: Type.OBJECT,
             properties: {
               title: { type: Type.STRING, description: 'Judul situs web yang informatif.' },
               description: { type: Type.STRING, description: 'Deskripsi singkat situs web.' },
               category: { type: Type.STRING, description: 'Satu kategori yang paling relevan.' },
             },
             required: ["title", "description", "category"],
           },
        },
     });

      const resultText = response.text.trim();
      const websiteData = JSON.parse(resultText);

      if (websiteData.title && websiteData.description && websiteData.category) {
        onAddWebsite({
          title: websiteData.title,
          url: urlToProcess,
          description: websiteData.description,
          category: websiteData.category,
        });
        setUrl('');
      } else {
        throw new Error('Respons dari AI tidak lengkap.');
      }

    } catch (err) {
      console.error("Gagal saat memanggil AI:", err);
      setError('Gagal memproses URL. Pastikan Kunci API di .env valid dan coba lagi.');
    } finally {
      setIsLoading(false);
    }
  }, [existingCategories, onAddWebsite, apiKey]);

  useEffect(() => {
    const handler = setTimeout(() => {
      // Hanya proses jika URL valid dan tidak sedang memuat
      if (url && !isLoading && isValidUrl(url)) {
        processUrl(url);
      }
    }, 800); // Tunggu 800ms setelah pengguna berhenti mengetik

    return () => {
      clearTimeout(handler);
    };
  }, [url, isLoading, processUrl]);


  return (
    <div className="p-6 bg-foreground border border-border">
      <div className="space-y-4">
        <div>
            <label htmlFor="url-input" className="block text-sm font-medium text-text-secondary mb-1">Tempelkan URL untuk menambahkannya secara otomatis.</label>
            <input
            id="url-input"
            type="url"
            placeholder="https://..."
            value={url}
            onChange={e => {
                setError('');
                setUrl(e.target.value);
            }}
            className="w-full bg-background border border-border px-4 py-2 text-text-primary focus:ring-2 focus:ring-primary focus:outline-none placeholder-text-secondary disabled:opacity-50 disabled:cursor-not-allowed"
            disabled={isLoading}
            aria-label="URL Situs Web"
            />
        </div>
        {error && <p className="text-danger text-sm" role="alert">{error}</p>}
        {isLoading && (
            <div className="text-primary text-sm flex items-center" aria-live="polite">
                <span>Menganalisis URL</span>
                <span className="blinking-cursor">_</span>
            </div>
        )}
      </div>
    </div>
  );
};

export default AddWebsiteForm;