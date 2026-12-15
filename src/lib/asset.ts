/** URL of a file in /public, respecting Vite's `base` (with or without a trailing slash). */
export function asset(path: string): string {
  return `${import.meta.env.BASE_URL.replace(/\/$/, "")}/${path.replace(/^\//, "")}`;
}
