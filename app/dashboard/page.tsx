"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight, Bookmark, Box, Clock3, Compass, GraduationCap, Trash2, FolderKanban, Activity, Bot } from "lucide-react";
import { getSpatialWorkspace, removeSavedSpatialAsset, type SpatialAsset } from "@/app/lib/spatialWorkspace";

export default function WorkspacePage() {
  const [saved, setSaved] = useState<SpatialAsset[]>([]);
  const [recent, setRecent] = useState<SpatialAsset[]>([]);
  const [accountSynced, setAccountSynced] = useState(false);

  useEffect(() => {
    const workspace = getSpatialWorkspace();
    setSaved(workspace.saved);
    setRecent(workspace.recent);
    let active = true;
    (async () => {
      try {
        const session = await fetch("/api/auth/session", { cache: "no-store" }).then((response) => response.json());
        if (!session.user) return;
        const response = await fetch("/api/workspace/models", { cache: "no-store" });
        const data = await response.json();
        if (!response.ok || !active) return;
        const assets = (data.models ?? []).map((item: { model_url: string; name: string; category: string; subject: string; description: string; saved_at?: string | null; viewed_at?: string | null }) => ({
          url: item.model_url, name: item.name, category: item.category, subject: item.subject, description: item.description,
          savedAt: item.saved_at ? Date.parse(item.saved_at) : undefined,
          viewedAt: item.viewed_at ? Date.parse(item.viewed_at) : undefined,
        }));
        setSaved(assets.filter((asset: SpatialAsset) => asset.savedAt).sort((a: SpatialAsset,b: SpatialAsset) => (b.savedAt??0)-(a.savedAt??0)));
        setRecent(assets.filter((asset: SpatialAsset) => asset.viewedAt).sort((a: SpatialAsset,b: SpatialAsset) => (b.viewedAt??0)-(a.viewedAt??0)));
        setAccountSynced(true);
      } catch { /* Keep local-first data available when account services are unavailable. */ }
    })();
    return () => { active = false; };
  }, []);

  const removeSaved = async (url: string) => {
    if (accountSynced) await fetch("/api/workspace/models?model_url=" + encodeURIComponent(url), { method: "DELETE" });
    else removeSavedSpatialAsset(url);
    setSaved((current) => current.filter((asset) => asset.url !== url));
  };

  return (
    <main className="spatial-dashboard">
      <header className="spatial-dashboard-header">
        <div>
          <p className="spatial-dashboard-kicker">PERSONAL WORKSPACE</p>
          <h1>Your spatial workspace</h1>
          <p>Return to models you have explored and keep useful structures close at hand.</p>
        </div>
        <Link href="/models" className="spatial-dashboard-primary"><Compass size={16} /> Explore models <ArrowRight size={15} /></Link>
      </header>

      <div className="spatial-dashboard-shortcuts">
        <Link href="/models" className="spatial-shortcut-card"><span><Box size={19} /></span><div><strong>Explore 3D models</strong><p>Inspect structures in the spatial viewer.</p></div><ArrowRight size={16} /></Link>
        <Link href="/courses" className="spatial-shortcut-card"><span><GraduationCap size={20} /></span><div><strong>Continue learning</strong><p>Browse available guided courses.</p></div><ArrowRight size={16} /></Link>
        <Link href="/projects" className="spatial-shortcut-card"><span><FolderKanban size={19} /></span><div><strong>Spatial projects</strong><p>Organise models, research notes and studies.</p></div><ArrowRight size={16} /></Link>
        <Link href="/simulations" className="spatial-shortcut-card"><span><Activity size={19} /></span><div><strong>Simulation lab</strong><p>Run interactive physics experiments.</p></div><ArrowRight size={16} /></Link>
        <Link href="/assistant" className="spatial-shortcut-card"><span><Bot size={19} /></span><div><strong>Spatial assistant</strong><p>Ask questions about structures and concepts.</p></div><ArrowRight size={16} /></Link>
      </div>

      <section className="spatial-dashboard-section" aria-labelledby="saved-models-heading">
        <div className="spatial-dashboard-section-heading"><div><p>SAVED LIBRARY</p><h2 id="saved-models-heading">Saved models <span>{saved.length}</span></h2></div><Bookmark size={19} /></div>
        {saved.length ? (
          <div className="spatial-dashboard-assets">
            {saved.map((asset) => (
              <article className="spatial-dashboard-asset" key={asset.url}>
                <div className="spatial-asset-mark"><Box size={20} /></div>
                <div className="spatial-asset-copy"><span>{asset.category} · {asset.subject}</span><h3>{asset.name}</h3><p>{asset.description}</p></div>
                <div className="spatial-asset-actions"><Link href={`/models?model=${encodeURIComponent(asset.url)}`} className="spatial-asset-open">Open <ArrowRight size={14} /></Link><button type="button" onClick={() => removeSaved(asset.url)} aria-label={`Remove ${asset.name} from saved models`}><Trash2 size={15} /></button></div>
              </article>
            ))}
          </div>
        ) : (
          <div className="spatial-dashboard-empty"><Bookmark size={22} /><h3>Your saved models will appear here</h3><p>Save a model from the Explore page to build a personal reference library.</p><Link href="/models">Browse the model library <ArrowRight size={14} /></Link></div>
        )}
      </section>

      <section className="spatial-dashboard-section" aria-labelledby="recent-models-heading">
        <div className="spatial-dashboard-section-heading"><div><p>RECENT ACTIVITY</p><h2 id="recent-models-heading">Recently explored <span>{recent.length}</span></h2></div><Clock3 size={19} /></div>
        {recent.length ? (
          <div className="spatial-dashboard-recent">
            {recent.slice(0, 8).map((asset) => (
              <article className="spatial-recent-item" key={asset.url}>
                <span><Box size={16} /></span><div><strong>{asset.name}</strong><small>{asset.category} · {asset.subject}</small></div><Link href={`/models?model=${encodeURIComponent(asset.url)}`} aria-label={`Explore ${asset.name}`}><ArrowRight size={15} /></Link>
              </article>
            ))}
          </div>
        ) : (
          <div className="spatial-dashboard-empty spatial-dashboard-empty-compact"><Clock3 size={20} /><p>Your recent model activity will appear here as you explore.</p></div>
        )}
      </section>

      <p className="spatial-dashboard-storage-note">{accountSynced ? "Saved models and recent activity are synced to your account." : "This workspace stores saved and recent models in this browser. Sign in and configure account services to sync across devices."}</p>
    </main>
  );
}
