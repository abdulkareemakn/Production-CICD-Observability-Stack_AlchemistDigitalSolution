export interface Item {
  id: number;
  name: string;
  description: string | null;
  created_at: string;
}

export interface Health {
  status: string;
  database?: string;
}

export interface ItemPayload {
  name: string;
  description?: string | null;
}

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const response = await fetch(path, {
    ...init,
    headers: { "Content-Type": "application/json", ...init?.headers },
  });

  if (!response.ok) {
    throw new Error(`${response.status} ${response.statusText}`);
  }
  if (response.status === 204) {
    return undefined as T;
  }
  return (await response.json()) as T;
}

// Relative URLs: Nginx serves the SPA and proxies /api to the backend on the
// same origin. Vite's dev server proxies /api to localhost:8000.
export const getHealth = () => request<Health>("/api/health");
export const getItems = () => request<Item[]>("/api/items");
export const createItem = (payload: ItemPayload) =>
  request<Item>("/api/items", { method: "POST", body: JSON.stringify(payload) });
export const deleteItem = (id: number) =>
  request<void>(`/api/items/${id}`, { method: "DELETE" });
