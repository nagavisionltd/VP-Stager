import { apiReady, consumeDailyLimit, isSameOrigin, json, openRouterHeaders, validateImageDataUrl, type Env } from "./_shared";

const STYLE_PROMPTS: Record<string, string> = {
  modern: "modern minimalist interior design, restrained neutral palette, sculptural contemporary furniture, warm natural materials, considered styling",
  scandinavian: "Scandinavian interior design, pale oak, soft neutral textiles, clean functional furniture, bright calm atmosphere",
  industrial: "refined industrial interior design, dark metal accents, tactile leather, warm wood, balanced loft-inspired styling",
  traditional: "modern traditional interior design, elegant classic forms, layered natural fabrics, timeless furniture, subtle contemporary details",
  bohemian: "elevated bohemian interior design, layered natural textures, artisan details, warm colours, curated plants and textiles",
};

export const onRequestPost = async ({ request, env }: { request: Request; env: Env }): Promise<Response> => {
  if (!isSameOrigin(request)) return json({ error: "Cross-origin requests are not allowed." }, 403);
  if (!apiReady(env)) return json({ error: "Image generation is not configured yet." }, 503);

  let input: { imageDataUrl?: unknown; styleId?: unknown };
  try {
    input = await request.json();
  } catch {
    return json({ error: "Invalid request body." }, 400);
  }

  if (!validateImageDataUrl(input.imageDataUrl)) return json({ error: "Please upload a supported image under 7 MB." }, 400);
  if (typeof input.styleId !== "string" || !STYLE_PROMPTS[input.styleId]) return json({ error: "Choose a valid staging style." }, 400);
  if (!await consumeDailyLimit(env, request, "image", 5)) return json({ error: "Daily image-generation limit reached for this network. Try again tomorrow." }, 429);

  const prompt = `Virtually stage the attached real-estate room photograph in ${STYLE_PROMPTS[input.styleId]}. Preserve the room exactly: keep its architecture, proportions, camera angle, walls, windows, doors, ceiling, flooring, fixed fittings and lighting direction unchanged. Add realistic, correctly scaled furniture and decor only. Do not remove or alter architectural features. The result must look like a photorealistic professional property-listing photograph, with no people, no text, no watermark, and no collage.`;

  try {
    const response = await fetch("https://openrouter.ai/api/v1/images", {
      method: "POST",
      headers: openRouterHeaders(env),
      body: JSON.stringify({
        model: "google/gemini-2.5-flash-image",
        prompt,
        input_references: [{ type: "image_url", image_url: { url: input.imageDataUrl } }],
        response_format: "b64_json",
      }),
      signal: AbortSignal.timeout(110_000),
    });

    const result: any = await response.json().catch(() => ({}));
    if (!response.ok) {
      console.error("OpenRouter image request failed", response.status, result?.error?.message || "provider error");
      return json({ error: "Image generation failed. Please try again." }, 502);
    }

    const image = result?.data?.[0];
    if (image?.b64_json) {
      return json({ imageDataUrl: `data:${image.media_type || "image/png"};base64,${image.b64_json}` });
    }
    if (image?.url) return json({ imageUrl: image.url });
    return json({ error: "The image service returned no image." }, 502);
  } catch (error) {
    console.error("OpenRouter image request error", error instanceof Error ? error.message : "unknown error");
    return json({ error: "Image generation service timed out or is unavailable. Please try again." }, 502);
  }
};
