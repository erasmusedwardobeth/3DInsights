export type SpatialAsset = {
  url: string;
  name: string;
  category: string;
  subject: string;
  description: string;
  savedAt?: number;
  viewedAt?: number;
};

type SpatialWorkspace = {
  saved: SpatialAsset[];
  recent: SpatialAsset[];
};

const STORAGE_KEY = "3dinsights:spatial-workspace:v1";

function readData(): SpatialWorkspace {
  if (typeof window === "undefined") return { saved: [], recent: [] };
  try {
    const parsed = JSON.parse(window.localStorage.getItem(STORAGE_KEY) ?? "{}") as Partial<SpatialWorkspace>;
    return {
      saved: Array.isArray(parsed.saved) ? parsed.saved : [],
      recent: Array.isArray(parsed.recent) ? parsed.recent : [],
    };
  } catch {
    return { saved: [], recent: [] };
  }
}

function writeData(data: SpatialWorkspace) {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  } catch {
    // Storage may be unavailable or full; the current page remains usable.
  }
}

export function getSpatialWorkspace() {
  return readData();
}

export function isSpatialAssetSaved(url: string) {
  return readData().saved.some((asset) => asset.url === url);
}

export function toggleSavedSpatialAsset(asset: SpatialAsset) {
  const data = readData();
  const exists = data.saved.some((item) => item.url === asset.url);
  const saved = exists
    ? data.saved.filter((item) => item.url !== asset.url)
    : [{ ...asset, savedAt: Date.now() }, ...data.saved].slice(0, 100);
  writeData({ ...data, saved });
  return !exists;
}

export function recordRecentSpatialAsset(asset: SpatialAsset) {
  const data = readData();
  const recent = [
    { ...asset, viewedAt: Date.now() },
    ...data.recent.filter((item) => item.url !== asset.url),
  ].slice(0, 20);
  writeData({ ...data, recent });
}

export function removeSavedSpatialAsset(url: string) {
  const data = readData();
  writeData({ ...data, saved: data.saved.filter((asset) => asset.url !== url) });
}
