function readEnv(key: keyof ImportMetaEnv): string {
  const value = import.meta.env[key];
  if (typeof value !== "string" || value.length === 0) {
    throw new Error(`Missing required env var: ${key}`);
  }
  return value;
}

export const env = {
  apiUrl: readEnv("VITE_API_URL"),
} as const;
