
import { GoogleGenAI, Modality, Type } from "@google/genai";
import { CharacterId, DailyQuote, UserProfile, TarotCard } from "../types";
import { SYSTEM_INSTRUCTIONS } from "../constants.tsx";

export function decodeBase64(base64: string): Uint8Array {
  const binaryString = atob(base64);
  const len = binaryString.length;
  const bytes = new Uint8Array(len);
  for (let i = 0; i < len; i++) {
    bytes[i] = binaryString.charCodeAt(i);
  }
  return bytes;
}

export async function decodeAudioData(
  data: Uint8Array,
  ctx: AudioContext,
  sampleRate: number,
  numChannels: number,
): Promise<AudioBuffer> {
  const dataInt16 = new Int16Array(data.buffer);
  const frameCount = dataInt16.length / numChannels;
  const buffer = ctx.createBuffer(numChannels, frameCount, sampleRate);

  for (let channel = 0; channel < numChannels; channel++) {
    const channelData = buffer.getChannelData(channel);
    for (let i = 0; i < frameCount; i++) {
      channelData[i] = dataInt16[i * numChannels + channel] / 32768.0;
    }
  }
  return buffer;
}

export class GeminiService {
  private ai: GoogleGenAI;

  constructor() {
    this.ai = new GoogleGenAI({ apiKey: process.env.API_KEY || '' });
  }

  async getDailyQuote(): Promise<DailyQuote> {
    try {
      const response = await this.ai.models.generateContent({
        model: "gemini-3-flash-preview",
        contents: "สร้างคำอวยพรหรือข้อความให้กำลังใจรายวันแบบ Poetic และ Deeply Healing สำหรับคนไทยที่ต้องการพลังบวก (ภาษาไทย) โดยสุ่มหัวข้อ เช่น ความรัก, การทำงาน, การเห็นคุณค่าในตัวเอง หรือความสงบใจ รูปแบบ JSON เท่านั้น: { \"text\": \"ข้อความอวยพร\", \"author\": \"ชื่อผู้แต่งหรือแหล่งที่มา\" }",
        config: { 
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              text: { type: Type.STRING },
              author: { type: Type.STRING }
            },
            required: ["text", "author"]
          }
        }
      });
      
      const cleanText = response.text.trim();
      return JSON.parse(cleanText);
    } catch (e) {
      console.error("Gemini Quote Error:", e);
      const fallbacks = [
        { text: "วันนี้ความสุขชิ้นเล็กๆ จะเดินทางมาหาคุณเหมือนลมเย็นที่พัดผ่าน", author: "ขวดโหลเยียวยาใจ" },
        { text: "ไม่เป็นไรนะที่จะเหนื่อย พักผ่อนให้เต็มที่แล้วพรุ่งนี้ค่อยเริ่มใหม่", author: "เพื่อนร่วมทาง" },
        { text: "คุณเก่งมากแล้วที่ผ่านวันนี้มาได้ ภูมิใจในตัวเองหน่อยนะ", author: "ท้องฟ้าของวันนี้" },
        { text: "ขอให้โลกใบนี้โอบกอดคุณด้วยความอ่อนโยนในทุกย่างก้าว", author: "แสงดาวนำทาง" }
      ];
      return fallbacks[Math.floor(Math.random() * fallbacks.length)];
    }
  }

  async interpretTarot(card: TarotCard, userProfile: UserProfile): Promise<string> {
    const response = await this.ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: `คุณคือ 'Tarot Healer' ผู้มีพลังในการทำนายและเยียวยาจิตใจ
ผู้ใช้ชื่อ "${userProfile.nickname}" (ความชอบ/ความสนใจ: ${userProfile.preferences})
เขาเปิดได้ไพ่: "${card.name}" (${card.meaning})

ช่วยวิเคราะห์ดวงชะตารายวันของเขาในภาษาไทยที่อ่อนโยน สุภาพ และให้กำลังใจ โดยแบ่งเป็น:
1. ความหมายของหน้าไพ่ในวันนี้
2. คำทำนายดวงชะตา (เน้นพลังบวก)
3. แนวทางปฏิบัติหรือคำแนะนำเพื่อให้วันนี้เป็นวันที่ดี

จัดรูปแบบให้อ่านง่าย มีการใช้เว้นวรรคที่เหมาะสม`,
    });
    return response.text;
  }

  async chat(
    characterId: CharacterId, 
    model: string, 
    message: string, 
    history: { role: 'user' | 'model', parts: { text: string }[] }[],
    userProfile?: UserProfile
  ) {
    let instruction = SYSTEM_INSTRUCTIONS[characterId];
    if (userProfile) {
      instruction += `\n\n[CONTEXT ผู้สนทนา]
ชื่อเล่น: ${userProfile.nickname}
สิ่งที่เขาชอบ/สนใจ: ${userProfile.preferences}
เป้าหมาย: คุยอย่างเป็นกันเองและใส่ใจ โดยนำข้อมูลข้างต้นมาใช้อย่างเป็นธรรมชาติที่สุด หากเขามีเรื่องเล่าในอดีต (จากประวัติแชท) จงทำเหมือนคุณจำเรื่องนั้นได้เสมอ`;
    }

    const chat = this.ai.chats.create({
      model: model,
      config: { 
        systemInstruction: instruction,
        temperature: 0.8
      }
    });

    const response = await chat.sendMessage({ message });
    return response.text;
  }

  async speak(text: string, voiceName: string): Promise<string> {
    const response = await this.ai.models.generateContent({
      model: "gemini-2.5-flash-preview-tts",
      contents: [{ parts: [{ text }] }],
      config: {
        responseModalities: [Modality.AUDIO],
        speechConfig: { voiceConfig: { prebuiltVoiceConfig: { voiceName } } }
      }
    });
    return response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data || "";
  }
}
