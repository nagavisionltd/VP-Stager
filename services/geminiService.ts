async function apiJson<T>(url: string, body?: unknown): Promise<T> {
  const response = await fetch(url, {
    method: body === undefined ? "GET" : "POST",
    headers: body === undefined ? undefined : { "Content-Type": "application/json" },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  const result = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(result?.error || `Request failed (${response.status}).`);
  return result as T;
}

export class OpenRouterService {
  async generateStagedImage(imageDataUrl: string, styleId: string): Promise<string> {
    const result = await apiJson<{ imageDataUrl?: string; imageUrl?: string }>("/api/stage", {
      imageDataUrl,
      styleId,
    });
    if (result.imageDataUrl) return result.imageDataUrl;
    if (result.imageUrl) return result.imageUrl;
    throw new Error("The image service returned no image.");
  }

  async generateStagedVideo(imageDataUrl: string, resolution: "720p" | "1080p" | "4k" = "720p"): Promise<string> {
    const { id } = await apiJson<{ id: string }>("/api/video", { imageDataUrl, resolution });
    const deadline = Date.now() + 6 * 60 * 1000;

    while (Date.now() < deadline) {
      await new Promise(resolve => setTimeout(resolve, 8000));
      const status = await apiJson<{ status?: string; error?: string | null }>(`/api/video/${encodeURIComponent(id)}`);
      const current = (status.status || "").toLowerCase();
      if (current === "failed" || current === "cancelled" || current === "expired") {
        throw new Error(status.error || "Video generation failed. Please try again.");
      }
      if (current === "completed" || current === "succeeded" || current === "success") {
        const response = await fetch(`/api/video/${encodeURIComponent(id)}?download=1`);
        if (!response.ok) {
          const result = await response.json().catch(() => ({}));
          throw new Error(result?.error || "Video download failed.");
        }
        return URL.createObjectURL(await response.blob());
      }
    }
    throw new Error("Video generation is taking too long. Please try again later.");
  }
}

// Compatibility wrapper for old App.tsx interface
export class GeminiService {
  async generateStagedImage(base64Image: string, stylePrompt: string): Promise<string> {
    // Extract styleId from promptSuffix or use default
    const styleId = stylePrompt.includes('minimalist') ? 'modern' : 
                    stylePrompt.includes('Scandinavian') ? 'scandinavian' :
                    stylePrompt.includes('industrial') ? 'industrial' :
                    stylePrompt.includes('traditional') ? 'traditional' : 'bohemian';
    return openRouterService.generateStagedImage(base64Image, styleId);
  }

  async generateStagedVideo(base64Image: string, prompt: string): Promise<string> {
    return openRouterService.generateStagedVideo(base64Image, "720p");
  }
}

export const openRouterService = new OpenRouterService();
export const geminiService = new GeminiService();
