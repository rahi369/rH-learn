/**
 * Prerender-only stub for firestoreService (aliased in vite.ssr.config.ts).
 * The public pages only call these inside useEffect, which never runs during
 * server rendering; the stubs exist so the import graph stays light.
 */
export async function fetchDeveloperProfile(): Promise<null> {
  return null;
}

export async function fetchCertificateById(): Promise<null> {
  return null;
}
