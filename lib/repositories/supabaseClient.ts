export type QueryValue = string | number | boolean | null;

export interface SupabaseConfig {
  url: string;
  anonKey: string;
  houseId: string;
  accessToken?: string;
}

export interface SupabaseRestClient {
  readonly houseId: string;
  select<T>(table: string, options?: { columns?: string; query?: Record<string, string> }): Promise<T[]>;
  getOne<T>(table: string, id: string, options?: { columns?: string; query?: Record<string, string> }): Promise<T | null>;
  insert<T>(table: string, row: Record<string, unknown>, options?: { columns?: string }): Promise<T>;
  patch<T>(table: string, query: Record<string, string>, row: Record<string, unknown>, options?: { columns?: string }): Promise<T[]>;
  delete(table: string, query: Record<string, string>): Promise<void>;
}

export function getSupabaseConfig(): SupabaseConfig {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  const houseId = process.env.NEXT_PUBLIC_HOUSE_ID;

  if (!url || !anonKey || !houseId) {
    throw new Error("Supabase is not configured. Set NEXT_PUBLIC_SUPABASE_URL, NEXT_PUBLIC_SUPABASE_ANON_KEY, and NEXT_PUBLIC_HOUSE_ID.");
  }

  return {
    url,
    anonKey,
    houseId,
    accessToken: getBrowserAccessToken()
  };
}

export function hasSupabaseConfig() {
  return Boolean(process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY && process.env.NEXT_PUBLIC_HOUSE_ID);
}

export function createSupabaseRestClient(config = getSupabaseConfig()): SupabaseRestClient {
  const baseUrl = `${config.url.replace(/\/$/, "")}/rest/v1`;
  const token = config.accessToken || config.anonKey;

  async function request<T>(table: string, init: RequestInit & { query?: Record<string, string>; columns?: string } = {}): Promise<T> {
    const url = new URL(`${baseUrl}/${table}`);
    const columns = init.columns ?? "*";

    if (init.method === undefined || init.method === "GET") {
      url.searchParams.set("select", columns);
    }

    for (const [key, value] of Object.entries(init.query ?? {})) {
      url.searchParams.set(key, value);
    }

    const response = await fetch(url.toString(), {
      ...init,
      headers: {
        apikey: config.anonKey,
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
        Prefer: "return=representation",
        ...(init.headers ?? {})
      }
    });

    if (!response.ok) {
      const detail = await response.text();
      throw new Error(detail || `Supabase request failed with ${response.status}`);
    }

    if (response.status === 204) {
      return undefined as T;
    }

    return (await response.json()) as T;
  }

  return {
    houseId: config.houseId,
    select<T>(table: string, options?: { columns?: string; query?: Record<string, string> }) {
      return request<T[]>(table, { method: "GET", columns: options?.columns, query: options?.query });
    },
    async getOne<T>(table: string, id: string, options?: { columns?: string; query?: Record<string, string> }) {
      const rows = await request<T[]>(table, {
        method: "GET",
        columns: options?.columns,
        query: { id: `eq.${id}`, ...(options?.query ?? {}), limit: "1" }
      });

      return rows[0] ?? null;
    },
    async insert<T>(table: string, row: Record<string, unknown>, options?: { columns?: string }) {
      const rows = await request<T[]>(table, { method: "POST", columns: options?.columns, body: JSON.stringify(row) });
      return rows[0];
    },
    patch<T>(table: string, query: Record<string, string>, row: Record<string, unknown>, options?: { columns?: string }) {
      return request<T[]>(table, { method: "PATCH", columns: options?.columns, query, body: JSON.stringify(row) });
    },
    async delete(table: string, query: Record<string, string>) {
      await request<void>(table, { method: "DELETE", query });
    }
  };
}

function getBrowserAccessToken() {
  if (typeof window === "undefined") {
    return undefined;
  }

  return window.localStorage.getItem("supabase_access_token") ?? undefined;
}
