"use client";

import { useEffect, useState } from "react";

type Project = { id: string; slug: string; name: string; category: string; description: string; image_url: string | null; storage_path: string | null; website_url: string | null; sort_order: number; is_published: boolean };
const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL ?? "";
const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? "";
function headers(token: string) { return { apikey: supabaseKey, Authorization: `Bearer ${token}` }; }
function encodedPath(path: string) { return path.split("/").map(encodeURIComponent).join("/"); }
function slugify(value: string) { return value.toLowerCase().trim().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, ""); }

export default function AdminPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [token, setToken] = useState("");
  const [projects, setProjects] = useState<Project[]>([]);
  const [editing, setEditing] = useState<string | null>(null);
  const [name, setName] = useState("");
  const [category, setCategory] = useState("");
  const [description, setDescription] = useState("");
  const [websiteUrl, setWebsiteUrl] = useState("");
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [busy, setBusy] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  async function loadProjects(accessToken: string) {
    const response = await fetch(`${supabaseUrl}/rest/v1/portfolio_projects?select=*&order=sort_order.asc`, { headers: headers(accessToken) });
    if (!response.ok) throw new Error("Could not load portfolio projects.");
    setProjects(await response.json());
  }
  useEffect(() => { if (token) loadProjects(token).catch((reason) => setError(reason.message || "Could not load projects.")); }, [token]);

  async function signIn(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault(); setBusy("login"); setError(""); setMessage("");
    try {
      const response = await fetch(`${supabaseUrl}/auth/v1/token?grant_type=password`, { method: "POST", headers: { apikey: supabaseKey, "Content-Type": "application/json" }, body: JSON.stringify({ email, password }) });
      const result = await response.json();
      if (!response.ok) throw new Error(result.msg || result.message || "Sign-in failed.");
      const accessToken = result.access_token as string;
      const check = await fetch(`${supabaseUrl}/rest/v1/admin_users?select=user_id&user_id=eq.${result.user.id}`, { headers: headers(accessToken) });
      const admins = await check.json();
      if (!check.ok || !admins.length) throw new Error("This account does not have D'SafeLabs admin access yet.");
      setToken(accessToken); setMessage("Signed in. Your portfolio is ready to manage.");
    } catch (reason) { setError(reason instanceof Error ? reason.message : "Sign-in failed."); }
    finally { setBusy(""); }
  }

  function startNew() { setEditing("new"); setName(""); setCategory(""); setDescription(""); setWebsiteUrl(""); setImageFile(null); setError(""); setMessage(""); }
  function startEdit(project: Project) { setEditing(project.id); setName(project.name); setCategory(project.category); setDescription(project.description); setWebsiteUrl(project.website_url || ""); setImageFile(null); setError(""); setMessage(""); }

  async function saveProject(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault(); if (!token || !editing) return;
    setBusy("save"); setError(""); setMessage("");
    try {
      const slug = slugify(name);
      if (!slug) throw new Error("Enter a valid project name.");
      let project = projects.find((item) => item.id === editing);
      const payload = { slug, name: name.trim(), category: category.trim(), description: description.trim(), website_url: websiteUrl.trim() || null, updated_at: new Date().toISOString() };
      const endpoint = editing === "new" ? `${supabaseUrl}/rest/v1/portfolio_projects` : `${supabaseUrl}/rest/v1/portfolio_projects?id=eq.${editing}`;
      const saved = await fetch(endpoint, { method: editing === "new" ? "POST" : "PATCH", headers: { ...headers(token), "Content-Type": "application/json", Prefer: "return=representation" }, body: JSON.stringify(editing === "new" ? { ...payload, sort_order: projects.length + 1, is_published: true } : payload) });
      if (!saved.ok) { const body = await saved.json().catch(() => ({})); throw new Error(body.message || body.details || "Could not save project. Check that its name is unique."); }
      const rows = await saved.json(); project = rows[0];
      if (imageFile && project) {
        if (!imageFile.type.startsWith("image/") || imageFile.size > 10 * 1024 * 1024) throw new Error("Choose an image no larger than 10 MB.");
        const ext = imageFile.name.split(".").pop()?.toLowerCase() || "jpg";
        const path = `${slug}/${Date.now()}-${crypto.randomUUID()}.${ext}`;
        const upload = await fetch(`${supabaseUrl}/storage/v1/object/portfolio-images/${encodedPath(path)}`, { method: "POST", headers: { ...headers(token), "Content-Type": imageFile.type, "x-upsert": "false" }, body: imageFile });
        if (!upload.ok) { const body = await upload.json().catch(() => ({})); throw new Error(body.message || "Image upload failed."); }
        const imageUrl = `${supabaseUrl}/storage/v1/object/public/portfolio-images/${encodedPath(path)}`;
        const update = await fetch(`${supabaseUrl}/rest/v1/portfolio_projects?id=eq.${project.id}`, { method: "PATCH", headers: { ...headers(token), "Content-Type": "application/json", Prefer: "return=representation" }, body: JSON.stringify({ image_url: imageUrl, storage_path: path, updated_at: new Date().toISOString() }) });
        if (!update.ok) throw new Error("Image uploaded but could not be linked to the project.");
        const updatedRows = await update.json(); project = updatedRows[0];
        if (projects.find((item) => item.id === project?.id)?.storage_path) { const oldPath = projects.find((item) => item.id === project?.id)?.storage_path; if (oldPath) await fetch(`${supabaseUrl}/storage/v1/object/portfolio-images/${encodedPath(oldPath)}`, { method: "DELETE", headers: headers(token) }); }
      }
      await loadProjects(token); setEditing(null); setImageFile(null); setMessage(`${name.trim()} saved.`);
    } catch (reason) { setError(reason instanceof Error ? reason.message : "Could not save project."); }
    finally { setBusy(""); }
  }

  async function togglePublished(project: Project) {
    setBusy(project.id); setError(""); setMessage("");
    try {
      const response = await fetch(`${supabaseUrl}/rest/v1/portfolio_projects?id=eq.${project.id}`, { method: "PATCH", headers: { ...headers(token), "Content-Type": "application/json", Prefer: "return=minimal" }, body: JSON.stringify({ is_published: !project.is_published, updated_at: new Date().toISOString() }) });
      if (!response.ok) throw new Error("Could not update project visibility.");
      await loadProjects(token); setMessage(`${project.name} is now ${project.is_published ? "hidden" : "visible"} on the website.`);
    } catch (reason) { setError(reason instanceof Error ? reason.message : "Update failed."); }
    finally { setBusy(""); }
  }

  async function deleteProject(project: Project) {
    if (!window.confirm(`Delete ${project.name} from the portfolio?`)) return;
    setBusy(project.id); setError(""); setMessage("");
    try {
      const response = await fetch(`${supabaseUrl}/rest/v1/portfolio_projects?id=eq.${project.id}`, { method: "DELETE", headers: { ...headers(token), Prefer: "return=minimal" } });
      if (!response.ok) throw new Error("Could not delete project.");
      if (project.storage_path) await fetch(`${supabaseUrl}/storage/v1/object/portfolio-images/${encodedPath(project.storage_path)}`, { method: "DELETE", headers: headers(token) });
      await loadProjects(token); setMessage(`${project.name} deleted.`);
    } catch (reason) { setError(reason instanceof Error ? reason.message : "Delete failed."); }
    finally { setBusy(""); }
  }

  if (!token) return <main className="adminShell"><div className="adminLogin"><a className="adminBrand" href="/">D'SafeLabs <span>/ ADMIN</span></a><p className="adminEyebrow">STUDIO CONTROL</p><h1>Manage your<br/><em>portfolio.</em></h1><p className="adminIntro">Sign in with an authorised admin account to add projects, update details, upload pictures and link live websites.</p><form onSubmit={signIn} className="adminForm"><label>Email address<input type="email" value={email} onChange={(event) => setEmail(event.target.value)} autoComplete="username" required /></label><label>Password<input type="password" value={password} onChange={(event) => setPassword(event.target.value)} autoComplete="current-password" required /></label><button type="submit" disabled={busy === "login"}>{busy === "login" ? "Signing in..." : "Sign in"}</button></form>{error && <p className="adminError">{error}</p>}<a className="adminBack" href="/">Back to website</a></div></main>;

  return <main className="adminShell"><header className="adminTop"><a className="adminBrand" href="/">D'SafeLabs <span>/ ADMIN</span></a><button className="adminSignOut" onClick={() => { setToken(""); setPassword(""); setMessage(""); }}>Sign out</button></header><section className="adminWorkspace"><p className="adminEyebrow">STUDIO CONTROL / PORTFOLIO</p><h1>Manage <em>projects.</em></h1><p className="adminIntro">Add a project, upload its picture and attach its live website URL. Published projects appear automatically in Selected Work.</p>{message && <p className="adminSuccess">{message}</p>}{error && <p className="adminError">{error}</p>}
    <button className="adminAddButton" onClick={startNew}>+ Add new project</button>
    {editing && <form className="adminProjectForm" onSubmit={saveProject}><h2>{editing === "new" ? "New project" : "Edit project"}</h2><label>Project name<input value={name} onChange={(event) => setName(event.target.value)} required /></label><label>Category / project type<input value={category} onChange={(event) => setCategory(event.target.value)} placeholder="e.g. E-COMMERCE PLATFORM" /></label><label>Description<textarea value={description} onChange={(event) => setDescription(event.target.value)} rows={3} /></label><label>Website URL<input type="url" value={websiteUrl} onChange={(event) => setWebsiteUrl(event.target.value)} placeholder="https://example.com" /></label><label>Project picture<input type="file" accept="image/jpeg,image/png,image/webp,image/avif" onChange={(event) => setImageFile(event.target.files?.[0] || null)} /></label><div className="adminImageActions"><button type="submit" disabled={busy === "save"}>{busy === "save" ? "Saving..." : "Save project"}</button><button type="button" className="adminRemoveButton" onClick={() => setEditing(null)}>Cancel</button></div></form>}
    <div className="adminImageList">{projects.map((project) => <article className="adminImageRow" key={project.id}><div className="adminImagePreview">{project.image_url ? <img src={project.image_url} alt={project.name}/> : <span>NO IMAGE UPLOADED</span>}</div><div className="adminImageDetails"><p>{project.category || "PROJECT"}</p><h2>{project.name}</h2>{project.website_url && <a className="adminProjectUrl" href={project.website_url} target="_blank" rel="noreferrer">{project.website_url}</a>}<div className="adminImageActions"><button onClick={() => startEdit(project)}>Edit</button><button className="adminRemoveButton" disabled={busy === project.id} onClick={() => void togglePublished(project)}>{project.is_published ? "Hide" : "Publish"}</button><button className="adminRemoveButton" disabled={busy === project.id} onClick={() => void deleteProject(project)}>Delete</button></div></div></article>)}</div><p className="adminFootnote">Pictures up to 10 MB. JPG, PNG, WebP and AVIF supported. Website URL is optional.</p></section></main>;
}
