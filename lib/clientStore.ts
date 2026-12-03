// Everything a participant does stays on their device: small things in localStorage ("et-*" keys),
// voice recordings in IndexedDB (they are files). Nothing is sent to the server.
// Safari may clear a site's storage after 7 days of Safari use without visiting it, so we ask the
// browser to keep it (navigator.storage.persist) and offer a backup file in "Le mie parole".

export function readJSON<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

export function writeJSON(key: string, value: unknown) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    /* storage full or unavailable (private mode): the page keeps working without saving */
  }
  askToPersist();
}

let persistAsked = false;
/** Asks the browser not to evict this site's storage. Silent, once per page load. */
export function askToPersist() {
  if (persistAsked || typeof navigator === "undefined") return;
  persistAsked = true;
  try {
    void navigator.storage?.persist?.().catch(() => undefined);
  } catch {
    /* not supported */
  }
}

// ---- Voice recordings (IndexedDB) ----

const DB_NAME = "english-talks";
const STORE = "recordings";

function openDb(): Promise<IDBDatabase | null> {
  return new Promise((resolve) => {
    if (typeof indexedDB === "undefined") return resolve(null);
    try {
      const req = indexedDB.open(DB_NAME, 1);
      req.onupgradeneeded = () => {
        if (!req.result.objectStoreNames.contains(STORE)) req.result.createObjectStore(STORE);
      };
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => resolve(null);
      req.onblocked = () => resolve(null);
    } catch {
      resolve(null);
    }
  });
}

async function withStore<T>(mode: IDBTransactionMode, run: (s: IDBObjectStore) => IDBRequest<T> | undefined): Promise<T | undefined> {
  const db = await openDb();
  if (!db) return undefined;
  return new Promise((resolve) => {
    try {
      const tx = db.transaction(STORE, mode);
      const req = run(tx.objectStore(STORE));
      tx.oncomplete = () => { resolve(req !== undefined ? req.result : undefined); db.close(); };
      tx.onerror = () => { resolve(undefined); db.close(); };
      tx.onabort = () => { resolve(undefined); db.close(); };
    } catch {
      resolve(undefined);
      db.close();
    }
  });
}

export const getRecording = <T>(key: string) => withStore<T>("readonly", (s) => s.get(key) as IDBRequest<T>);
export const putRecording = (key: string, value: unknown) => { askToPersist(); return withStore("readwrite", (s) => { s.put(value, key); return undefined; }); };
export const deleteRecording = (key: string) => withStore("readwrite", (s) => { s.delete(key); return undefined; });

// ---- Backup of the small things (words, exercises, speaking log, Open Talk card) ----

const PREFIX = "et-";

export function exportBackup(): string {
  const data: Record<string, unknown> = {};
  try {
    for (let i = 0; i < localStorage.length; i++) {
      const k = localStorage.key(i);
      if (k && k.startsWith(PREFIX)) data[k] = JSON.parse(localStorage.getItem(k) || "null");
    }
  } catch {
    /* unavailable */
  }
  return JSON.stringify({ app: "english-talks", version: 1, savedAt: new Date().toISOString(), data }, null, 2);
}

/** Restores a backup file. Words are merged with the ones already here; other keys are replaced. Returns how many keys were restored. */
export function importBackup(text: string): number {
  const parsed = JSON.parse(text) as { app?: string; data?: Record<string, unknown> };
  if (parsed.app !== "english-talks" || !parsed.data) throw new Error("not a backup");
  let n = 0;
  for (const [k, v] of Object.entries(parsed.data)) {
    if (!k.startsWith(PREFIX)) continue;
    if (k === "et-words" && Array.isArray(v)) {
      const here = readJSON<{ w: string }[]>(k, []);
      const seen = new Set(here.map((x) => x.w));
      writeJSON(k, [...here, ...(v as { w: string }[]).filter((x) => x && !seen.has(x.w))]);
    } else {
      writeJSON(k, v);
    }
    n += 1;
  }
  return n;
}
