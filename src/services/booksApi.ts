import type { Book } from "../types/book";

const BASE_API = "https://us-central1-summaristt.cloudfunctions.net";

export async function fetchSelectedBook(): Promise<Book | null> {
  const res = await fetch(`${BASE_API}/getBooks?status=selected`);
  if (!res.ok) throw new Error("Failed to fetch selected book");
  const data = await res.json();
  if (Array.isArray(data)) {
    return data[0] ?? null;
  }
  return data ?? null;
}

export async function fetchRecommendedBooks(): Promise<Book[]> {
  const res = await fetch(`${BASE_API}/getBooks?status=recommended`);
  if (!res.ok) throw new Error("Failed to fetch recommended books");
  const data = await res.json();
  return Array.isArray(data) ? data : [];
}

export async function fetchSuggestedBooks(): Promise<Book[]> {
  const res = await fetch(`${BASE_API}/getBooks?status=suggested`);
  if (!res.ok) throw new Error("Failed to fetch suggested books");
  const data = await res.json();
  return Array.isArray(data) ? data : [];
}

export async function fetchBookById(id: string): Promise<Book> {
  const res = await fetch(`${BASE_API}/getBook?id=${encodeURIComponent(id)}`);
  if (!res.ok) throw new Error("Failed to fetch book details");
  const data = await res.json();
  if (!data || !data.id) {
    throw new Error("Book not found");
  }
  return data;
}

export async function searchBooks(query: string): Promise<Book[]> {
  const trimmed = query.trim();
  if (!trimmed) return [];
  const res = await fetch(
    `${BASE_API}/getBooksByAuthorOrTitle?search=${encodeURIComponent(trimmed)}`
  );
  if (!res.ok) throw new Error("Failed to search books");
  const data = await res.json();
  return Array.isArray(data) ? data : [];
}

const durationCache = new Map<string, number>();

export function getCachedDuration(audioLink: string): number | null {
  return durationCache.has(audioLink) ? durationCache.get(audioLink)! : null;
}

export function loadAudioDuration(audioLink: string): Promise<number> {
  if (!audioLink) return Promise.resolve(0);
  const cached = durationCache.get(audioLink);
  if (cached !== undefined) return Promise.resolve(cached);

  return new Promise((resolve) => {
    const audio = new Audio();
    audio.preload = "metadata";

    const cleanup = () => {
      audio.removeEventListener("loadedmetadata", onLoaded);
      audio.removeEventListener("error", onError);
    };

    const onLoaded = () => {
      const dur = Number.isFinite(audio.duration) ? audio.duration : 0;
      if (dur > 0) durationCache.set(audioLink, dur);
      cleanup();
      resolve(dur);
    };

    const onError = () => {
      cleanup();
      resolve(0);
    };

    audio.addEventListener("loadedmetadata", onLoaded);
    audio.addEventListener("error", onError);
    audio.src = audioLink;
  });
}

export function formatTimeMMSS(seconds: number): string {
  if (!Number.isFinite(seconds) || seconds <= 0) return "00:00";
  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);
  return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
}

export function formatTimeVerbose(seconds: number): string {
  if (!Number.isFinite(seconds) || seconds <= 0) return "0 mins 0 secs";
  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);
  return `${mins} mins ${secs} secs`;
}
