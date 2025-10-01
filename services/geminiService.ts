
import { GoogleGenAI } from "@google/genai";

const POLLING_INTERVAL_MS = 10000; // 10 seconds

export const generateVideo = async (prompt: string): Promise<string> => {
  if (!process.env.API_KEY) {
    throw new Error("API key is missing. Please set the API_KEY environment variable.");
  }
  
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

  console.log("Starting video generation...");
  let operation = await ai.models.generateVideos({
    model: 'veo-2.0-generate-001',
    prompt: prompt,
    config: {
      numberOfVideos: 1,
    }
  });

  console.log("Polling for video generation status...");
  while (!operation.done) {
    await new Promise(resolve => setTimeout(resolve, POLLING_INTERVAL_MS));
    try {
      operation = await ai.operations.getVideosOperation({ operation: operation });
      console.log(`Polling... Operation status: ${operation.done ? 'Done' : 'In Progress'}`);
    } catch (error) {
      console.error("Error during polling:", error);
      throw new Error("فشل استرداد حالة إنشاء الفيديو.");
    }
  }

  const downloadLink = operation.response?.generatedVideos?.[0]?.video?.uri;
  
  if (!downloadLink) {
    console.error("No download link found in operation response:", operation.response);
    throw new Error("فشل إنشاء الفيديو. لم يتم العثور على رابط التنزيل.");
  }

  console.log("Fetching generated video from:", downloadLink);
  // The response.body contains the MP4 bytes. You must append an API key when fetching from the download link.
  const response = await fetch(`${downloadLink}&key=${process.env.API_KEY}`);
  
  if (!response.ok) {
    const errorText = await response.text();
    console.error(`Failed to fetch video: ${response.statusText}`, errorText);
    throw new Error(`فشل تحميل الفيديو الذي تم إنشاؤه. الحالة: ${response.status}`);
  }

  const videoBlob = await response.blob();
  const videoUrl = URL.createObjectURL(videoBlob);
  
  console.log("Video generation successful. Object URL created.");
  return videoUrl;
};
