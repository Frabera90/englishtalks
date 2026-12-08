import "server-only";

// Instagram publishing through the official Graph API (Instagram Business or Creator account).
// Env: INSTAGRAM_USER_ID, INSTAGRAM_ACCESS_TOKEN; optional INSTAGRAM_GRAPH_HOST
// (graph.facebook.com when the account is linked to a Facebook page, graph.instagram.com
// with "Instagram Login") and INSTAGRAM_GRAPH_VERSION.
// Images must be public JPEG URLs; reels a public MP4 (H.264 + AAC, 9:16).

const env = (k: string) => process.env[k]?.trim() ?? "";
export const instagramReady = () => Boolean(env("INSTAGRAM_USER_ID") && env("INSTAGRAM_ACCESS_TOKEN"));

function base() {
  const host = env("INSTAGRAM_GRAPH_HOST") || "graph.facebook.com";
  const origin = /^https?:\/\//.test(host) ? host.replace(/\/$/, "") : `https://${host}`; // full URL: tests
  return `${origin}/${env("INSTAGRAM_GRAPH_VERSION") || "v21.0"}`;
}

async function graph<T>(path: string, params: Record<string, string> = {}, method: "GET" | "POST" = "POST"): Promise<T> {
  const body = new URLSearchParams({ ...params, access_token: env("INSTAGRAM_ACCESS_TOKEN") });
  const url = `${base()}/${path}`;
  const res = method === "GET" ? await fetch(`${url}?${body}`) : await fetch(url, { method, body });
  const data = (await res.json().catch(() => ({}))) as T & { error?: { message?: string } };
  if (!res.ok || data.error) throw new Error(`Instagram: ${data.error?.message ?? `errore ${res.status}`}`);
  return data;
}

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

async function waitReady(containerId: string, tries = 10) {
  for (let i = 0; i < tries; i++) {
    const { status_code } = await graph<{ status_code?: string }>(containerId, { fields: "status_code" }, "GET");
    if (status_code === "FINISHED" || status_code === undefined) return;
    if (status_code === "ERROR" || status_code === "EXPIRED") throw new Error(`Instagram: il file non è stato accettato (${status_code})`);
    await sleep(2000);
  }
  throw new Error("Instagram: il file è ancora in elaborazione");
}

async function publishContainer(creationId: string) {
  const user = env("INSTAGRAM_USER_ID");
  const { id } = await graph<{ id: string }>(`${user}/media_publish`, { creation_id: creationId });
  const { permalink } = await graph<{ permalink?: string }>(id, { fields: "permalink" }, "GET").catch(() => ({ permalink: undefined }));
  return { remoteId: id, url: permalink };
}

/** One image, or a carousel of 2–10 images. `aiGenerated` applies Instagram's "AI info" label
 *  (`is_ai_generated`, Content Publishing API since 22 Jun 2026; on carousels only on the parent container). */
export async function instagramPublishImages(urls: string[], caption: string, aiGenerated = false) {
  const ai: Record<string, string> = aiGenerated ? { is_ai_generated: "true" } : {};
  if (!urls.length) throw new Error("Instagram: nessuna immagine");
  if (urls.length > 10) throw new Error("Instagram: un carosello ha al massimo 10 immagini");
  const user = env("INSTAGRAM_USER_ID");
  if (urls.length === 1) {
    const { id } = await graph<{ id: string }>(`${user}/media`, { image_url: urls[0], caption, ...ai });
    await waitReady(id);
    return publishContainer(id);
  }
  const children: string[] = [];
  for (const image_url of urls) children.push((await graph<{ id: string }>(`${user}/media`, { image_url, is_carousel_item: "true" })).id);
  for (const c of children) await waitReady(c);
  const { id } = await graph<{ id: string }>(`${user}/media`, { media_type: "CAROUSEL", children: children.join(","), caption, ...ai });
  await waitReady(id);
  return publishContainer(id);
}

/** Starts a reel: Instagram downloads and processes the video, then it can be published. */
export async function instagramStartReel(videoUrl: string, caption: string) {
  const { id } = await graph<{ id: string }>(`${env("INSTAGRAM_USER_ID")}/media`, { media_type: "REELS", video_url: videoUrl, caption, share_to_feed: "true" });
  return id;
}

/** Publishes a reel once processed; "pending" while Instagram is still working on it. */
export async function instagramFinishReel(containerId: string): Promise<{ state: "pending" } | { state: "published"; remoteId: string; url?: string }> {
  const { status_code } = await graph<{ status_code?: string }>(containerId, { fields: "status_code" }, "GET");
  if (status_code === "IN_PROGRESS") return { state: "pending" };
  if (status_code !== "FINISHED") throw new Error(`Instagram: il video non è stato accettato (${status_code ?? "stato sconosciuto"})`);
  return { state: "published", ...(await publishContainer(containerId)) };
}
