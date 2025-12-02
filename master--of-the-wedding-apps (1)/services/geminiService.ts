
import { GoogleGenAI, Type } from "@google/genai";
import { Language } from "../types";

// Initialize the client using the environment variable
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export const generateWeddingWish = async (
  relationship: string,
  tone: string,
  senderName: string,
  language: Language
): Promise<string> => {
  const langInstruction = language === 'id' 
    ? "Bahasa Indonesia" 
    : "Bahasa Inggris (English)";

  const prompt = `
    Buatkan ucapan pernikahan yang singkat (maksimal 3 kalimat), elegan, dan menyentuh hati dalam ${langInstruction}.
    Ucapan ini ditujukan untuk pasangan pengantin bernama "Yuni & Hari".
    
    Konteks pengirim:
    - Hubungan dengan pengantin: ${relationship}
    - Nada bicara: ${tone}
    - Nama pengirim: ${senderName}

    Hanya berikan teks ucapannya saja, tanpa tanda kutip.
  `;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
            type: Type.OBJECT,
            properties: {
                wish: { type: Type.STRING }
            }
        }
      }
    });
    
    const result = JSON.parse(response.text || "{}");
    
    if (!result.wish) {
        return language === 'id' 
            ? "Selamat menempuh hidup baru, semoga bahagia selalu." 
            : "Wishing you a lifetime of love and happiness.";
    }
    return result.wish;
  } catch (error) {
    console.error("Error generating wish:", error);
    return language === 'id'
      ? "Selamat menempuh hidup baru untuk Yuni & Hari, semoga menjadi keluarga sakinah mawaddah warahmah."
      : "Congratulations to Yuni & Hari. Wishing you both a wonderful journey ahead.";
  }
};

// NEW: Function to translate text for Admin Panel
export const translateText = async (text: string, targetLang: 'en' | 'id' = 'en'): Promise<string> => {
    if (!text) return "";
    
    const prompt = `Translate the following text for a wedding invitation website from ${targetLang === 'en' ? 'Indonesian to English' : 'English to Indonesian'}. 
    Keep the tone elegant, romantic, and formal appropriate for a wedding.
    Text: "${text}"`;

    try {
        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: prompt,
            config: {
                responseMimeType: "application/json",
                responseSchema: {
                    type: Type.OBJECT,
                    properties: {
                        translatedText: { type: Type.STRING }
                    }
                }
            }
        });

        const result = JSON.parse(response.text || "{}");
        return result.translatedText || text;
    } catch (error) {
        console.error("Translation error:", error);
        return text; // Fallback to original text
    }
};
