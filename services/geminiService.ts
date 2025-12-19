import { GoogleGenAI, Type } from "@google/genai";
import { NewsItem, VideoPost } from "../types";

// Initialize the API client
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

/**
 * Analyzes a video frame to describe what is happening.
 */
export const analyzeVideoFrame = async (base64Image: string): Promise<string> => {
  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: {
        parts: [
          {
            inlineData: {
              mimeType: "image/jpeg",
              data: base64Image
            }
          },
          {
            text: "Describe this scene in one concise sentence, focusing on the event, activity, or atmosphere. Do not use 'This image shows'. Just describe it."
          }
        ]
      }
    });
    return response.text || "A user captured a moment.";
  } catch (error) {
    console.error("Gemini Vision Error:", error);
    return "Event captured at " + new Date().toLocaleTimeString();
  }
};

/**
 * Curates news based on a collection of recent video descriptions.
 */
export const curateNewsFromEvents = async (videos: VideoPost[]): Promise<NewsItem[]> => {
  if (videos.length === 0) return [];

  // Include IDs in the description so the AI can reference them
  const descriptions = videos.map(v => 
    `ID: ${v.id} | [${new Date(v.timestamp).toLocaleTimeString()}] ${v.location || 'Unknown Location'}: ${v.description}`
  ).join("\n");

  const prompt = `
    You are an AI News Editor for a hyperlocal real-time video app called "Lookout".
    Here is a log of recent video uploads from users in the last 12 hours:

    ${descriptions}

    Task: Group these events into distinct news stories. 
    If events are unrelated, create separate stories. 
    If they seem related (e.g. multiple videos of rain or a concert), combine them.
    
    IMPORTANT: You must include the "ID" of every video that relates to a specific news story in the "videoIds" array.
    
    Return JSON.
  `;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              headline: { type: Type.STRING, description: "Catchy, short headline like a news ticker" },
              summary: { type: Type.STRING, description: "2 sentence summary of what is happening" },
              category: { type: Type.STRING, enum: ["Local", "World", "Trending"] },
              relevanceScore: { type: Type.NUMBER, description: "1 to 10 score of importance" },
              videoIds: { 
                type: Type.ARRAY, 
                items: { type: Type.STRING },
                description: "Array of video IDs from the input list that belong to this story"
              }
            }
          }
        }
      }
    });

    const data = JSON.parse(response.text || "[]");
    
    return data.map((item: any, index: number) => {
        // Find a representative image for the news story
        // We just grab the thumbnail of the first video in the list for simplicity
        let storyImage = undefined;
        if (item.videoIds && item.videoIds.length > 0) {
            const firstVideo = videos.find(v => v.id === item.videoIds[0]);
            storyImage = firstVideo?.thumbnailUrl;
        }

        return {
            id: `news-${Date.now()}-${index}`,
            headline: item.headline,
            summary: item.summary,
            category: item.category,
            relevanceScore: item.relevanceScore,
            videoIds: item.videoIds || [],
            timestamp: Date.now(),
            imageUrl: storyImage
        };
    });

  } catch (error) {
    console.error("Gemini News Curation Error:", error);
    // Fallback if AI fails
    return [{
      id: 'fallback',
      headline: 'Lookout Updates',
      summary: 'We are processing the latest video feeds from around the world.',
      category: 'Local',
      relevanceScore: 1,
      videoIds: [],
      timestamp: Date.now()
    }];
  }
};