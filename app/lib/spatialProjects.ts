export type SimulationSettings = {
  mass: number;
  stiffness: number;
  damping: number;
  initialDisplacement: number;
  initialVelocity: number;
  duration: number;
};

export type SpatialProject = {
  id: string;
  title: string;
  description: string;
  modelUrl: string;
  modelName: string;
  notes: string;
  simulation?: SimulationSettings;
  createdAt: number;
  updatedAt: number;
};

const KEY = "3dinsights:projects:v1";
const MAX_PROJECTS = 100;

function readProjects(): SpatialProject[] {
  if (typeof window === "undefined") return [];
  try {
    const value = JSON.parse(localStorage.getItem(KEY) || "[]");
    if (!Array.isArray(value)) return [];
    return value.filter((item): item is SpatialProject =>
      item && typeof item.id === "string" && typeof item.title === "string" &&
      typeof item.modelUrl === "string" && typeof item.updatedAt === "number"
    );
  } catch { return []; }
}

function writeProjects(projects: SpatialProject[]) {
  if (typeof window !== "undefined") localStorage.setItem(KEY, JSON.stringify(projects.slice(0, MAX_PROJECTS)));
}

export function listSpatialProjects() { return readProjects().sort((a,b) => b.updatedAt-a.updatedAt); }
export function getSpatialProject(id: string) { return readProjects().find((project) => project.id === id) ?? null; }

export function saveSpatialProject(input: Omit<SpatialProject, "id" | "createdAt" | "updatedAt"> & { id?: string }) {
  const projects = readProjects();
  const now = Date.now();
  const existing = input.id ? projects.find((project) => project.id === input.id) : undefined;
  const project: SpatialProject = {
    ...input,
    id: existing?.id ?? input.id ?? crypto.randomUUID(),
    createdAt: existing?.createdAt ?? now,
    updatedAt: now,
    title: input.title.trim().slice(0, 120) || "Untitled spatial project",
    description: input.description.slice(0, 1000),
    notes: input.notes.slice(0, 10000),
  };
  writeProjects([project, ...projects.filter((item) => item.id !== project.id)]);
  return project;
}

export function deleteSpatialProject(id: string) {
  writeProjects(readProjects().filter((project) => project.id !== id));
}

function toBase64Url(value: string) {
  const bytes = new TextEncoder().encode(value);
  let binary = "";
  bytes.forEach((byte) => { binary += String.fromCharCode(byte); });
  return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/g, "");
}
function fromBase64Url(value: string) {
  const base64 = value.replace(/-/g, "+").replace(/_/g, "/");
  const binary = atob(base64 + "=".repeat((4 - base64.length % 4) % 4));
  const bytes = Uint8Array.from(binary, (character) => character.charCodeAt(0));
  return new TextDecoder().decode(bytes);
}

export function createProjectShareUrl(project: SpatialProject) {
  const payload = JSON.stringify({ version: 1, project: { ...project, id: "shared-snapshot" } });
  if (payload.length > 18000) throw new Error("This project is too large to share as a link. Export it as a JSON file instead.");
  const url = new URL(window.location.origin + "/projects/shared");
  url.searchParams.set("snapshot", toBase64Url(payload));
  return url.toString();
}

export function readSharedProject(snapshot: string): SpatialProject {
  if (!snapshot || snapshot.length > 24000) throw new Error("The shared project link is invalid or too large.");
  const parsed = JSON.parse(fromBase64Url(snapshot));
  if (parsed.version !== 1 || !parsed.project || typeof parsed.project.title !== "string" || typeof parsed.project.modelUrl !== "string") {
    throw new Error("The shared project format is not supported.");
  }
  return {
    ...parsed.project,
    id: "shared-snapshot",
    createdAt: Number(parsed.project.createdAt) || Date.now(),
    updatedAt: Number(parsed.project.updatedAt) || Date.now(),
  } as SpatialProject;
}
