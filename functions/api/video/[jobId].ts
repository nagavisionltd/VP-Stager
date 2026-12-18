import { apiReady, isSameOrigin, json, type Env } from "../_shared";

export const onRequestGet = async ({ request, env, params }: { request: Request; env: Env; params: { jobId: string } }): Promise<Response> => {
  if (!isSameOrigin(request)) return json({ error: "Cross-origin requests are not allowed." }, 403);
  if (!apiReady(env)) return json({ error: "Video generation is not configured yet." }, 503);
  const jobId = String(params.jobId || "");
  if (!/^[A-Za-z0-9_-]{1,128}$/.test(jobId)) return json({ error: "Invalid video job." }, 400);

  const headers = {
    Authorization: `Bearer ${env.OPENROUTER_API_KEY}`,
    "HTTP-Referer": "https://vp-stager.pages.dev",
    "X-Title": "VP Stager",
  };

  if (new URL(request.url).searchParams.get("download") === "1") {
    try {
      const response = await fetch(`https://openrouter.ai/api/v1/videos/${encodeURIComponent(jobId)}/content`, { headers });
      if (!response.ok) {
        console.error("OpenRouter video download failed", response.status);
        return json({ error: "The video is not ready to download yet." }, response.status === 404 ? 404 : 502);
      }
      const outHeaders = new Headers(response.headers);
      outHeaders.set("cache-control", "no-store");
      outHeaders.set("content-type", response.headers.get("content-type") || "video/mp4");
      outHeaders.delete("content-length");
      return new Response(response.body, { status: 200, headers: outHeaders });
    } catch (error) {
      console.error("OpenRouter video download error", error instanceof Error ? error.message : "unknown error");
      return json({ error: "Video download failed. Please try again." }, 502);
    }
  }

  try {
    const response = await fetch(`https://openrouter.ai/api/v1/videos/${encodeURIComponent(jobId)}`, { headers });
    const result: any = await response.json().catch(() => ({}));
    if (!response.ok) {
      console.error("OpenRouter video status failed", response.status);
      return json({ error: "Could not check video status." }, 502);
    }
    return json({ status: result.status, progress: result.progress, error: result.error || null });
  } catch (error) {
    console.error("OpenRouter video poll error", error instanceof Error ? error.message : "unknown error");
    return json({ error: "Could not check video status." }, 502);
  }
};
