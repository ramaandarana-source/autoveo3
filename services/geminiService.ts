import { GoogleGenAI, Type } from "@google/genai";
import type { GeneratedVideo } from '../types';

// Helper untuk mengubah blob menjadi base64
const blobToBase64 = (blob: Blob): Promise<string> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => resolve(reader.result as string);
    reader.onerror = reject;
    reader.readAsDataURL(blob);
  });
};

/**
 * Menangani siklus hidup penuh untuk menghasilkan satu video dan metadatanya.
 * 1. Memulai pembuatan video.
 * 2. Melakukan polling untuk penyelesaian.
 * 3. Mengunduh video.
 * 4. Menghasilkan judul dan hashtag.
 * 
 * @param prompt - Prompt teks untuk video.
 * @param apiKey - Kunci API Gemini pengguna.
 * @returns Promise yang diselesaikan menjadi objek GeneratedVideo.
 */
export const generateVideoAndMetadata = async (prompt: string, apiKey: string): Promise<Omit<GeneratedVideo, 'id'>> => {
    if (!apiKey) {
        throw new Error("Kunci API harus disediakan.");
    }
    const ai = new GoogleGenAI({ apiKey });

    try {
        // Langkah 1: Memulai pembuatan video
        let operation = await ai.models.generateVideos({
            model: 'veo-3.0-generate-preview',
            prompt: prompt,
            config: { numberOfVideos: 1 }
        });

        // Langkah 2: Melakukan polling untuk penyelesaian
        while (!operation.done) {
            await new Promise(resolve => setTimeout(resolve, 10000)); // Tunggu 10 detik antar polling
            operation = await ai.operations.getVideosOperation({ operation });
        }
        
        // Periksa error setelah operasi selesai
        if (operation.error) {
            const errorMessage = (operation.error as any).message || JSON.stringify(operation.error);
            throw new Error(`Pembuatan video gagal: ${errorMessage}`);
        }

        const downloadLink = operation.response?.generatedVideos?.[0]?.video?.uri;
        if (!downloadLink) {
            throw new Error(`Operasi selesai tetapi tidak ada URI video yang ditemukan untuk prompt: "${prompt.substring(0, 30)}..."`);
        }

        // Langkah 3: Mengunduh video
        // Kunci API harus ditambahkan ke URL unduhan
        const videoResponse = await fetch(`${downloadLink}&key=${apiKey}`);
        if (!videoResponse.ok) {
            throw new Error(`Gagal mengunduh video (${videoResponse.statusText})`);
        }
        const blob = await videoResponse.blob();
        const videoDataUrl = await blobToBase64(blob);

        // Langkah 4: Menghasilkan metadata
        const metaPrompt = `Berdasarkan prompt video berikut: "${prompt}", buat judul YouTube yang menarik dan daftar tepat 10 hashtag yang relevan. Respons HANYA dalam format JSON dengan kunci: "title" dan "hashtags" (sebuah array string).`;
        const metaResponse = await ai.models.generateContent({
            model: "gemini-2.5-flash",
            contents: metaPrompt,
            config: {
              responseMimeType: "application/json",
              responseSchema: {
                 type: Type.OBJECT,
                 properties: {
                   title: { type: Type.STRING },
                   hashtags: { type: Type.ARRAY, items: { type: Type.STRING } },
                 },
                 required: ["title", "hashtags"],
               },
            },
         });
        const metaData = JSON.parse(metaResponse.text);

        return {
            videoDataUrl,
            title: metaData.title,
            hashtags: metaData.hashtags,
            prompt: prompt,
        };
    } catch (error) {
        console.error(`Error processing prompt "${prompt.substring(0, 30)}...":`, error);
        
        let errorMessage = 'Terjadi kesalahan tidak dikenal.';
        if (error instanceof Error) {
            errorMessage = error.message;
        } else if (typeof error === 'string') {
            errorMessage = error;
        }

        // Standarisasi pesan kuota untuk pemeriksaan yang mudah di frontend
        const lowerCaseError = errorMessage.toLowerCase();
        if (lowerCaseError.includes('quota') || 
            lowerCaseError.includes('resource has been exhausted') ||
            lowerCaseError.includes('billing')) {
            // Awali dengan kata kunci agar frontend dapat memeriksanya
            throw new Error(`Quota Limit Error: ${errorMessage}`);
        }
        
        throw new Error(`Gagal untuk prompt "${prompt.substring(0, 30)}...": ${errorMessage}`);
    }
};