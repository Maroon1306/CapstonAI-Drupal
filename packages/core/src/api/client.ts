export interface ApiClientConfig {
  baseUrl: string;
  pluginId: string;
}

export class ApiClient {
  private baseUrl: string;
  private pluginId: string;

  constructor(config: ApiClientConfig) {
    this.baseUrl = config.baseUrl.replace(/\/$/, "");
    this.pluginId = config.pluginId;
  }

  getPluginId(): string {
    return this.pluginId;
  }

  async get<T>(path: string, params?: Record<string, string>): Promise<T> {
    const url = new URL(`${this.baseUrl}${path}`);
    url.searchParams.set("pluginId", this.pluginId);
    if (params) {
      for (const [key, value] of Object.entries(params)) {
        url.searchParams.set(key, value);
      }
    }

    const response = await fetch(url.toString());
    if (!response.ok) {
      throw new Error(`API error: ${response.status} ${response.statusText}`);
    }
    return this.unwrap<T>(await response.json());
  }

  async post<T>(path: string, body: Record<string, unknown>): Promise<T> {
    const response = await fetch(`${this.baseUrl}${path}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...body, pluginId: this.pluginId }),
    });
    if (!response.ok) {
      throw new Error(`API error: ${response.status} ${response.statusText}`);
    }
    return this.unwrap<T>(await response.json());
  }

  private unwrap<T>(json: unknown): T {
    const obj = json as Record<string, unknown>;
    if (obj && typeof obj === "object" && "data" in obj && "status" in obj) {
      return obj.data as T;
    }
    return json as T;
  }
}
