"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import dynamic from "next/dynamic";
import Link from "next/link";
import { Bookmark, BookmarkCheck, Box, Rotate3D, Search, SlidersHorizontal, X } from "lucide-react";
import { getSpatialWorkspace, recordRecentSpatialAsset, toggleSavedSpatialAsset } from "@/app/lib/spatialWorkspace";

const Viewer = dynamic(
  () => import("@/app/models/components/SpatialInspectionViewer"),
  {
    ssr: false,
    loading: () => <div className="model-viewer-loading" role="status">Preparing the 3D viewer…</div>,
  },
);

type ModelCategory = "All" | "Biology" | "Anatomy" | "Chemistry" | "Engineering";

type LearningModel = {
  url: string;
  name: string;
  category: Exclude<ModelCategory, "All">;
  description: string;
  subject: string;
};

const models: LearningModel[] = [
  { url: "/models/dna.glb", name: "DNA Protein", category: "Biology", subject: "Genetics", description: "Explore the structure of DNA and the molecular arrangement that carries genetic information." },
  { url: "/models/dna3.glb", name: "DNA Strand", category: "Biology", subject: "Genetics", description: "Inspect the double helix and see how the structure of DNA supports genetic inheritance." },
  { url: "/models/m2.glb", name: "Germinating Seed", category: "Biology", subject: "Plant science", description: "Observe the structure of a germinating seed and the early stages of plant development." },
  { url: "/models/molecule4.glb", name: "Heart", category: "Anatomy", subject: "Human biology", description: "Explore the major structures of the human heart and its role in the circulatory system." },
  { url: "/models/atom/scene.gltf", name: "Atom", category: "Chemistry", subject: "Atomic structure", description: "Inspect a representation of atomic structure, a foundation for chemistry and physics." },
  { url: "/models/car1/scene.gltf", name: "Modern Car", category: "Engineering", subject: "Mechanical design", description: "Explore the exterior form and engineering design of a contemporary automobile." },
  { url: "/models/digestive1/scene.gltf", name: "Digestive System", category: "Anatomy", subject: "Human biology", description: "Explore the organs that make up the human digestive system." },
  { url: "/models/engine3/scene.gltf", name: "Heavy Engine", category: "Engineering", subject: "Mechanical systems", description: "Inspect the major components of a heavy engine and its air filtration system." },
  { url: "/models/enginev8/scene.gltf", name: "V8 Engine", category: "Engineering", subject: "Mechanical systems", description: "Explore the layout and components of a V8 engine." },
  { url: "/models/molecule1/scene.gltf", name: "Molecules", category: "Chemistry", subject: "Molecular structure", description: "View molecular structures and the spatial relationships between their atoms." },
];

const categories: ModelCategory[] = ["All", "Biology", "Anatomy", "Chemistry", "Engineering"];

export default function Page() {
  const [selectedUrl, setSelectedUrl] = useState(models[0].url);
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState<ModelCategory>("All");
  const [savedUrls, setSavedUrls] = useState<string[]>([]);
  const [accountSynced, setAccountSynced] = useState(false);
  const syncControllerRef = useRef<AbortController | null>(null);
  useEffect(() => () => syncControllerRef.current?.abort(), []);

  useEffect(() => {
    setSavedUrls(getSpatialWorkspace().saved.map((asset) => asset.url));
    const controller = new AbortController();
    fetch("/api/auth/session", { cache: "no-store", signal: controller.signal }).then((response) => response.json()).then(async (session) => {
      if (!session.user) return;
      const response = await fetch("/api/workspace/models", { cache: "no-store", signal: controller.signal });
      const data = await response.json();
      if (response.ok) { setAccountSynced(true); setSavedUrls((data.models ?? []).filter((item: { saved_at?: string | null }) => item.saved_at).map((item: { model_url: string }) => item.model_url)); }
    }).catch(() => undefined);
    const requestedModel = new URLSearchParams(window.location.search).get("model");
    if (requestedModel && models.some((model) => model.url === requestedModel)) setSelectedUrl(requestedModel);
    return () => controller.abort();
  }, []);

  const visibleModels = useMemo(() => {
    const term = query.trim().toLocaleLowerCase();
    return models.filter((model) => {
      const matchesCategory = category === "All" || model.category === category;
      const matchesQuery = !term || [model.name, model.category, model.subject, model.description]
        .some((value) => value.toLocaleLowerCase().includes(term));
      return matchesCategory && matchesQuery;
    });
  }, [category, query]);

  const selected = visibleModels.find((model) => model.url === selectedUrl) ?? visibleModels[0] ?? null;

  useEffect(() => {
    if (!selected) return;
    recordRecentSpatialAsset(selected);
    if (accountSynced) {
      syncControllerRef.current?.abort();
      syncControllerRef.current = new AbortController();
      void fetch("/api/workspace/models", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ model: selected, viewed: true }), signal: syncControllerRef.current.signal });
    }
  }, [selected, accountSynced]);

  const toggleSaved = () => {
    if (!selected) return;
    const isSaved = toggleSavedSpatialAsset(selected);
    setSavedUrls((current) => isSaved ? [...current.filter((url) => url !== selected.url), selected.url] : current.filter((url) => url !== selected.url));
    if (accountSynced) {
      syncControllerRef.current?.abort();
      syncControllerRef.current = new AbortController();
      void fetch("/api/workspace/models", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ model: selected, saved: isSaved }), signal: syncControllerRef.current.signal });
    }
  };

  return (
    <main className="models-page">
      <header className="models-page-heading">
        <div className="models-heading-icon"><Box size={20} aria-hidden="true" /></div>
        <div>
          <p className="models-eyebrow">SPATIAL KNOWLEDGE LIBRARY</p>
          <h1>Explore 3D models</h1>
          <p>Find a model, open it in the viewer, and inspect the structure from every angle.</p>
        </div>
      </header>

      <div className="models-workspace">
        <aside className="models-library" aria-label="3D model library">
          <div className="models-library-heading">
            <div><strong>Model library</strong><span>{visibleModels.length} of {models.length} models</span></div>
            <span className="models-count">{visibleModels.length}</span>
          </div>

          <div className="px-3 pt-3">
            <label htmlFor="model-search" className="sr-only">Search models</label>
            <div className="flex items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3">
              <Search size={16} className="shrink-0 text-slate-400" aria-hidden="true" />
              <input
                id="model-search"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Search models or subjects"
                className="h-11 min-w-0 flex-1 bg-transparent text-sm text-slate-800 outline-none placeholder:text-slate-400"
              />
              {query && (
                <button type="button" onClick={() => setQuery("")} aria-label="Clear model search" className="rounded-md p-1 text-slate-400 hover:bg-slate-200 hover:text-slate-700">
                  <X size={15} />
                </button>
              )}
            </div>
          </div>

          <div className="flex flex-wrap gap-1.5 px-3 py-3" aria-label="Filter models by subject">
            <span className="flex w-full items-center gap-1.5 pb-1 text-[10px] font-bold uppercase tracking-wider text-slate-400">
              <SlidersHorizontal size={12} aria-hidden="true" /> Subject
            </span>
            {categories.map((item) => (
              <button
                key={item}
                type="button"
                onClick={() => setCategory(item)}
                aria-pressed={category === item}
                className={`rounded-full border px-2.5 py-1.5 text-[11px] font-semibold transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-600 ${
                  category === item
                    ? "border-teal-700 bg-teal-700 text-white"
                    : "border-slate-200 bg-white text-slate-600 hover:border-teal-300 hover:text-teal-800"
                }`}
              >
                {item}
              </button>
            ))}
          </div>

          <div className="models-list" aria-label="Choose a 3D model">
            {visibleModels.length > 0 ? visibleModels.map((model) => (
              <button
                key={model.url}
                type="button"
                onClick={() => setSelectedUrl(model.url)}
                className={`model-choice${selected?.url === model.url ? " is-selected" : ""}`}
                aria-pressed={selected?.url === model.url}
              >
                <span className="model-choice-name">{model.name}</span>
                <span className="model-choice-indicator" />
              </button>
            )) : (
              <div className="px-4 py-8 text-center">
                <p className="text-sm font-semibold text-slate-700">No matching models</p>
                <p className="mt-1 text-xs leading-relaxed text-slate-500">Try another search term or clear the subject filter.</p>
                <button type="button" onClick={() => { setQuery(""); setCategory("All"); }} className="mt-3 text-xs font-semibold text-teal-700 underline underline-offset-4">Clear filters</button>
              </div>
            )}
          </div>
          <div className="models-library-tip"><Rotate3D size={17} aria-hidden="true" /> Drag to rotate · Scroll to zoom</div>
        </aside>

        <section className="models-viewer-column" aria-label="Selected 3D model">
          {selected ? (
            <>
              <div className="models-viewer-card">
                <div className="models-viewer-toolbar">
                  <div><span className="models-viewer-kicker">{selected.category.toUpperCase()} · {selected.subject.toUpperCase()}</span><h2>{selected.name}</h2></div>
                  <div className="models-viewer-actions"><button type="button" onClick={toggleSaved} className="models-save-button" aria-pressed={savedUrls.includes(selected.url)}>{savedUrls.includes(selected.url) ? <BookmarkCheck size={15} /> : <Bookmark size={15} />}{savedUrls.includes(selected.url) ? "Saved" : "Save model"}</button><Link href={"/assistant?model="+encodeURIComponent(selected.name)+"&subject="+encodeURIComponent(selected.subject)} className="models-save-button">Ask assistant</Link><span className="models-live-label"><span /> 3D VIEW</span></div>
                </div>
                <div className="models-viewer-stage" aria-label={`Interactive 3D inspection workspace for ${selected.name}`}>
                  <Viewer key={selected.url} model={{ url: selected.url, name: selected.name }} />
                </div>
                <div className="models-viewer-footer">
                  <span><Rotate3D size={15} aria-hidden="true" /> Interactive model</span>
                  <span>Use mouse, trackpad or touch to explore</span>
                </div>
              </div>
              <article className="models-description-card">
                <div className="models-description-icon"><Box size={18} aria-hidden="true" /></div>
                <div><h3>About this model</h3><p>{selected.description}</p></div>
              </article>
            </>
          ) : (
            <div className="models-viewer-card grid min-h-80 place-items-center p-8 text-center">
              <div><Box size={30} className="mx-auto text-slate-300" aria-hidden="true" /><h2 className="mt-3 text-lg font-semibold text-slate-800">Your next discovery starts here</h2><p className="mt-2 max-w-sm text-sm leading-relaxed text-slate-500">Choose a subject or search the library to find a model to explore.</p></div>
            </div>
          )}
        </section>
      </div>
    </main>
  );
}
