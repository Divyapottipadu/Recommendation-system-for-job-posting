import { GoogleGenAI, Type } from "@google/genai";
import { JobPosting, UserProfile, Recommendation, AIModel } from '../types';
import { SYSTEM_INSTRUCTION } from '../constants';

const API_KEY = process.env.API_KEY || '';

// Fallback to fetch for model listing as per specific prompt requirement to use the URL
export const fetchSupportedModels = async (): Promise<AIModel[]> => {
  if (!API_KEY) throw new Error("API Key is missing");
  
  try {
    const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models?key=${API_KEY}`);
    if (!response.ok) {
        throw new Error(`Failed to fetch models: ${response.statusText}`);
    }
    const data = await response.json();
    return data.models
        .filter((m: any) => m.name.includes('gemini'))
        .map((m: any) => ({
            name: m.name.replace('models/', ''),
            displayName: m.displayName
        }));
  } catch (error) {
    console.error("Error fetching models:", error);
    // Fallback list if API fails (e.g. CORS or key issues in dev)
    return [
        { name: 'gemini-2.5-flash-latest', displayName: 'Gemini 2.5 Flash' },
        { name: 'gemini-3-flash-preview', displayName: 'Gemini 3 Flash' },
        { name: 'gemini-3-pro-preview', displayName: 'Gemini 3 Pro' },
    ];
  }
};

export const getJobRecommendations = async (
  userProfile: UserProfile,
  jobs: JobPosting[],
  modelName: string = 'gemini-3-flash-preview'
): Promise<Recommendation[]> => {
    if (!API_KEY) throw new Error("API Key is missing");

    const ai = new GoogleGenAI({ apiKey: API_KEY });

    const prompt = `
    CANDIDATE PROFILE:
    Title: ${userProfile.title}
    Skills: ${userProfile.skills.join(', ')}
    Experience: ${userProfile.experienceYears} years
    Preferences: ${userProfile.preferences}

    AVAILABLE JOBS (JSON):
    ${JSON.stringify(jobs.map(j => ({ id: j.id, title: j.title, skills: j.skills, description: j.description })))}
    `;

    try {
        const response = await ai.models.generateContent({
            model: modelName,
            contents: prompt,
            config: {
                systemInstruction: SYSTEM_INSTRUCTION,
                responseMimeType: "application/json",
                responseSchema: {
                    type: Type.ARRAY,
                    items: {
                        type: Type.OBJECT,
                        properties: {
                            jobId: { type: Type.STRING },
                            matchScore: { type: Type.NUMBER },
                            explanation: { type: Type.STRING },
                            skillGap: { 
                                type: Type.ARRAY,
                                items: { type: Type.STRING }
                            }
                        },
                        required: ["jobId", "matchScore", "explanation", "skillGap"]
                    }
                }
            }
        });

        const text = response.text;
        if (!text) return [];
        
        return JSON.parse(text) as Recommendation[];
    } catch (error) {
        console.error("Gemini API Error:", error);
        throw error;
    }
};
