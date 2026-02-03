
import { GoogleGenAI, Type } from "@google/genai";

const MODEL_NAME = "gemini-3-flash-preview";

export interface DailyMarketMood {
  mood: 'BULL' | 'BEAR' | 'VOLATILE';
  narrative: string;
  globalImpact: number;
}

/**
 * Generates a single global market mood for the day.
 * This is called exactly once per day to stay within rate limits.
 */
export const generateDailyMarketMood = async (day: number): Promise<DailyMarketMood> => {
  const fallback: DailyMarketMood = {
    mood: 'VOLATILE',
    narrative: "市場は落ち着きを見せていますが、一部のアーティストに注目が集まっています。",
    globalImpact: 1.0
  };

  if (!process.env.API_KEY) return fallback;

  try {
    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
    
    const response = await ai.models.generateContent({
      model: MODEL_NAME,
      contents: `Generate a market mood for Day ${day} of a music artist investment simulation.
Moods: BULL (positive), BEAR (negative), VOLATILE (mixed).
Narrative: 1-2 sentences in Japanese about the general music industry vibe.
Impact: Multiplier between 0.95 and 1.05.`,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            mood: { type: Type.STRING, enum: ['BULL', 'BEAR', 'VOLATILE'] },
            narrative: { type: Type.STRING },
            globalImpact: { type: Type.NUMBER },
          },
          required: ["mood", "narrative", "globalImpact"],
        },
      },
    });

    return JSON.parse(response.text.trim());
  } catch (error) {
    console.error("Gemini Daily Mood Error:", error);
    return fallback;
  }
};

/**
 * Local rule-based event generator (No API calls)
 * Uses the daily mood to simulate artist-specific events.
 */
export const getLocalArtistEvent = (artistName: string, genre: string, mood: DailyMarketMood) => {
  const categories = ['SNS', 'EVENT', 'CHART', 'RELEASE', 'MARKET'];
  const category = categories[Math.floor(Math.random() * categories.length)];
  
  // Base impact from mood
  let impact = mood.globalImpact;
  
  // Add some genre-specific or random variance
  const variance = 0.9 + Math.random() * 0.2; // 0.9 to 1.1
  impact *= variance;

  // Rule-based headlines/descriptions based on category
  const eventTemplates: Record<string, { h: string, d: string }> = {
    'SNS': { h: 'SNSでの言及が急増', d: 'インフルエンサーによる楽曲紹介をきっかけに、ファンベースが拡大しています。' },
    'EVENT': { h: 'ライブ出演が決定', d: '次回の大型イベントへの出演が発表され、動員への期待が高まっています。' },
    'CHART': { h: 'チャートを逆走中', d: '過去の楽曲がリバイバルヒットし、ストリーミング数が安定しています。' },
    'RELEASE': { h: '新譜の制作が進行', d: '制作スタジオからのリーク情報により、ファンの間で期待が膨らんでいます。' },
    'MARKET': { h: '業界内評価が上昇', d: '音楽評論家による特集記事が掲載され、アーティストとしての深みが評価されています。' }
  };

  const template = eventTemplates[category];

  return {
    category,
    headline: `${artistName}: ${template.h}`,
    description: template.d,
    impact,
    pros: ["着実な認知度拡大", "コアファンの支持"],
    cons: ["市場全体の不透明感", "期待の先行しすぎ"]
  };
};
