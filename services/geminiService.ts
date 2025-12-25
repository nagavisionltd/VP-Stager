
import { GoogleGenAI } from "@google/genai";

export class GeminiService {
  /**
   * Generates a virtually staged image by placing furniture into an empty room.
   */
  async generateStagedImage(base64Image: string, stylePrompt: string): Promise<string> {
    // Instantiate GoogleGenAI right before the call to use the current process.env.API_KEY.
    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
    const prompt = `Virtually stage this empty real estate room with high-quality interior design: ${stylePrompt}. Ensure the architectural structure of the room remains identical. The output should look like a professional real estate photograph.`;
    
    try {
      const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash-image',
        contents: {
          parts: [
            {
              inlineData: {
                data: base64Image.split(',')[1],
                mimeType: 'image/png',
              },
            },
            {
              text: prompt,
            },
          ],
        },
      });

      // Iterate through parts to find the image, as the model may return text descriptions as well.
      for (const part of response.candidates[0].content.parts) {
        if (part.inlineData) {
          return `data:image/png;base64,${part.inlineData.data}`;
        }
      }
      throw new Error("No image data returned from model");
    } catch (error) {
      console.error("Error generating staged image:", error);
      throw error;
    }
  }

  /**
   * Generates a video tour from the staged image using the Veo model.
   */
  async generateStagedVideo(base64Image: string, prompt: string): Promise<string> {
    // Instantiate GoogleGenAI right before the call to use the current process.env.API_KEY.
    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
    
    try {
      let operation = await ai.models.generateVideos({
        model: 'veo-3.1-fast-generate-preview',
        prompt: `Create a cinematic, slow-panning video tour of this virtually staged room. ${prompt}. Subtle movements of light and shadows, slow camera rotation to showcase the space. High definition, professional real estate cinematography.`,
        image: {
          imageBytes: base64Image.split(',')[1],
          mimeType: 'image/png',
        },
        config: {
          numberOfVideos: 1,
          resolution: '1080p',
          aspectRatio: '16:9'
        }
      });

      // Polling for video generation completion.
      while (!operation.done) {
        await new Promise(resolve => setTimeout(resolve, 10000));
        operation = await ai.operations.getVideosOperation({ operation: operation });
      }

      const downloadLink = operation.response?.generatedVideos?.[0]?.video?.uri;
      if (!downloadLink) throw new Error("Video generation failed");

      // Appending the API key to the fetch request as required for Veo video downloads.
      const videoResponse = await fetch(`${downloadLink}&key=${process.env.API_KEY}`);
      if (!videoResponse.ok) {
        const errorBody = await videoResponse.text();
        if (errorBody.includes("Requested entity was not found")) {
            throw new Error("KEY_RESET");
        }
        throw new Error("Failed to fetch video file.");
      }
      
      const blob = await videoResponse.blob();
      return URL.createObjectURL(blob);
    } catch (error: any) {
      // Catch specific errors that signal an invalid or missing API key session.
      if (error.message?.includes("Requested entity was not found") || error.message === "KEY_RESET") {
        throw new Error("KEY_RESET");
      }
      console.error("Error generating staged video:", error);
      throw error;
    }
  }
}

export const geminiService = new GeminiService();
