import {
  normalizeCommunity,
  normalizeCommunityList,
  type Community,
} from "../types/community";

const API_BASE = "/api/communities";

async function readError(response: Response): Promise<string> {
  try {
    const body: unknown = await response.json();
    if (body && typeof body === "object" && "message" in body) {
      const message = (body as { message: unknown }).message;
      if (typeof message === "string") return message;
      if (Array.isArray(message)) return message.join(", ");
    }
  } catch {
    // The server may return an empty or non-JSON error response.
  }

  return `Request failed (${response.status} ${response.statusText}).`;
}

export async function getCommunities(
  search: string,
  signal?: AbortSignal,
): Promise<Community[]> {
  const params = new URLSearchParams();
  if (search.trim()) params.set("search", search.trim());

  const query = params.toString();
  const response = await fetch(`${API_BASE}${query ? `?${query}` : ""}`, {
    method: "GET",
    headers: { Accept: "application/json" },
    signal,
    credentials: "include",
  });

  if (!response.ok) throw new Error(await readError(response));

  return normalizeCommunityList(await response.json());
}

export async function getCommunity(
  id: string,
  signal?: AbortSignal,
): Promise<Community> {
  const response = await fetch(`${API_BASE}/${encodeURIComponent(id)}`, {
    method: "GET",
    headers: { Accept: "application/json" },
    signal,
    credentials: "include",
  });

  if (!response.ok) throw new Error(await readError(response));

  return normalizeCommunity(await response.json());
}
