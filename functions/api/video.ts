import { apiReady, consumeDailyLimit, isSameOrigin, json, openRouterHeaders, validateImageDataUrl, type Env } from "./_shared";

export const onRequestPost = async ({ request, env }: { request: Request; env: Env }): Promise<Response> => {
  if (!isSameOrigin(request)) return json({ error: "Cross-origin requests are not allowed." }, 403);
  if (!apiReady(env)) return json({ error: "Video generation is not configured yet." }, 503);

  let input: { imageDataUrl?: unknown };
  try {
    input = await request.json();
  } catch {
    return json({ error: "Invalid request body." }, 400);
  }
  if (!validateImageDataUrl(input.imageDataUrl)) return json({ error: "The staged image is invalid or too large." }, 400);
  if (!await consumeDailyLimit(env, request, "video", 1)) return json({ error: "Daily video-generation limit reached for this network. Try again tomorrow." }, 429);

  const resolution = input.resolution === "1080p" || input.resolution === "4k" ? input.resolution : "720p";

  try {
    const response = await fetch("https://openrouter.ai/api/v1/videos", {
      method: "POST",
      headers: openRouterHeaders(env),
      body: JSON.stringify({
        model: "google/gemini-omni-1.2-flash",
        prompt: "Create a smooth, photorealistic real-estate video tour from this furnished room image. Use a gentle, steady camera push-in with subtle parallax. Preserve the exact furniture, room layout, architecture, colours, and lighting. No people, no text, no new objects, no transitions, and no dramatic camera movement.",
        frame_images: [{
          type: "image_url",
          image_url: { url: input.imageDataUrl },
          frame_type: "first_frame",
        }],
        duration: 4,
        resolution: resolution,
        aspect_ratio: "16:9",
        generate_audio: false,
      }),
      signal: AbortSignal.timeout(45_000),
    });
    const result: any = await response.json().catch(() => ({}));
    if (!response.ok || !result.id) {
      console.error("OpenRouter video submit failed", response.status, result?.error?.message || "provider error");
      return json({ error: "Video generation could not be started. Please try again." }, 502);
    }
    return json({ id: result.id, status: result.status || "pending" }, 202);
  } catch (error) {
    console.error("OpenRouter video submit error", error instanceof Error ? error.message : "unknown error");
    return json({ error: "Video service is unavailable. Please try again." }, 502);
  }
};
