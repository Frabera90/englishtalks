import "server-only";

// LinkedIn publishing on the company page through the Community Management API:
// the carousel goes out as a PDF document post, as it does by hand.
// Env: LINKEDIN_ACCESS_TOKEN (scope w_organization_social), LINKEDIN_ORG_ID (the page's number);
// optional LINKEDIN_VERSION (YYYYMM).

const env = (k: string) => process.env[k]?.trim() ?? "";
const API = () => (env("LINKEDIN_API_BASE") || "https://api.linkedin.com").replace(/\/$/, ""); // override: tests
export const linkedinReady = () => Boolean(env("LINKEDIN_ACCESS_TOKEN") && env("LINKEDIN_ORG_ID"));

function headers(json = true): Record<string, string> {
  return {
    Authorization: `Bearer ${env("LINKEDIN_ACCESS_TOKEN")}`,
    "LinkedIn-Version": env("LINKEDIN_VERSION") || "202510",
    "X-Restli-Protocol-Version": "2.0.0",
    ...(json ? { "content-type": "application/json" } : {}),
  };
}

async function check(res: Response) {
  if (res.ok) return;
  const data = (await res.json().catch(() => ({}))) as { message?: string };
  throw new Error(`LinkedIn: ${data.message ?? `errore ${res.status}`}`);
}

/** LinkedIn's "little text" format: these characters must be escaped in post text. */
export function linkedinText(s: string) {
  return s.replace(/[\\|{}@[\]()<>#*_~]/g, (c) => `\\${c}`);
}

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

export async function linkedinPublishDocument(pdfUrl: string, title: string, text: string) {
  const owner = `urn:li:organization:${env("LINKEDIN_ORG_ID")}`;
  const pdf = await fetch(pdfUrl);
  if (!pdf.ok) throw new Error(`LinkedIn: PDF non raggiungibile (${pdf.status})`);
  const bytes = Buffer.from(await pdf.arrayBuffer());

  const init = await fetch(`${API()}/rest/documents?action=initializeUpload`, {
    method: "POST", headers: headers(), body: JSON.stringify({ initializeUploadRequest: { owner } }),
  });
  await check(init);
  const { value } = (await init.json()) as { value: { uploadUrl: string; document: string } };
  const put = await fetch(value.uploadUrl, { method: "PUT", headers: { Authorization: headers(false).Authorization }, body: bytes });
  await check(put);

  // The document must be processed before the post can show it.
  for (let i = 0; i < 15; i++) {
    const r = await fetch(`${API()}/rest/documents/${encodeURIComponent(value.document)}`, { headers: headers(false) });
    const st = r.ok ? ((await r.json()) as { status?: string }).status : undefined;
    if (st === "AVAILABLE") break;
    if (st === "PROCESSING_FAILED") throw new Error("LinkedIn: il PDF non è stato accettato");
    await sleep(2000);
  }

  const res = await fetch(`${API()}/rest/posts`, {
    method: "POST",
    headers: headers(),
    body: JSON.stringify({
      author: owner,
      commentary: linkedinText(text),
      visibility: "PUBLIC",
      distribution: { feedDistribution: "MAIN_FEED", targetEntities: [], thirdPartyDistributionChannels: [] },
      content: { media: { title: title.slice(0, 200), id: value.document } },
      lifecycleState: "PUBLISHED",
      isReshareDisabledByAuthor: false,
    }),
  });
  await check(res);
  const id = res.headers.get("x-restli-id") ?? "";
  return { remoteId: id, url: id ? `https://www.linkedin.com/feed/update/${id}/` : undefined };
}
