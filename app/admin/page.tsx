"use client";

import { useEffect, useState } from "react";

const projects = [
  { key: "dsafemarket", name: "D'SafeMarket", note: "Marketplace showcase" },
  { key: "adunni-prestige", name: "Adunni Prestige", note: "Fashion ecommerce showcase" },
  { key: "fixflow", name: "FixFlow", note: "Service platform showcase" },
  { key: "naijaroof", name: "NaijaRoof", note: "Property platform showcase" },
  { key: "prestige-autos", name: "Prestige Autos", note: "Automotive platform showcase" },
];

type ImageRow = { id: string; project_key: string; image_url: string; storage_path: string; alt_text: string };

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL ?? "";
const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? "";

function headers(token: string) {
  return { apikey: supabaseKey, Authorization: `Bearer ${token}` };
}

function encodedPath(path: string) {
  return path.split("/").map(encodeURIComponent).join("/");
}

export default function AdminPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [token, setToken] = useState("");
  const [images, setImages] = useState<Record<string, ImageRow>>({});
  const [busy, setBusy] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    if (!token) return;
    fetch(`${supabaseUrl}/rest/v1/site_images?select=*`, { headers: headers(token) })
      .then(async (response) => {
        if (!response.ok) throw new Error("Could not load portfolio images.");
        return response.json();
      })
      .then((rows: ImageRow[]) => setImages(Object.fromEntries(rows.map((row) => [row.project_key, row]))))
      .catch((reason) => setError(reason instanceof Error ? reason.message : "Could not load images."));
  }, [token]);

  async function signIn(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy("login");
    setError("");
    setMessage("");
    try {
      const response = await fetch(`${supabaseUrl}/auth/v1/token?grant_type=password`, {
        method: "POST",
        headers: { apikey: supabaseKey, "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.msg || result.message || "Sign-in failed.");
      const accessToken = result.access_token as string;
      const check = await fetch(`${supabaseUrl}/rest/v1/admin_users?select=user_id&user_id=eq.${result.user.id}`, { headers: headers(accessToken) });
      const admins = await check.json();
      if (!check.ok || !admins.length) throw new Error("This account does not have D'SafeLabs admin access yet.");
      setToken(accessToken);
      setMessage("Signed in. You can now manage the project pictures.");
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Sign-in failed.");
    } finally {
      setBusy("");
    }
  }

  async function uploadImage(projectKey: string, file?: File) {
    if (!file || !token) return;
    if (!file.type.startsWith("image/")) {
      setError("Choose an image file.");
      return;
    }
    if (file.size > 10 * 1024 * 1024) {
      setError("Image must be 10 MB or smaller.");
      return;
    }
    setBusy(projectKey);
    setError("");
    setMessage("");
    const oldImage = images[projectKey];
    const extension = file.name.split(".").pop()?.toLowerCase() || "jpg";
    const path = `${projectKey}/${Date.now()}-${crypto.randomUUID()}.${extension}`;
    try {
      const upload = await fetch(`${supabaseUrl}/storage/v1/object/portfolio-images/${encodedPath(path)}`, {
        method: "POST",
        headers: { ...headers(token), "Content-Type": file.type, "x-upsert": "false" },
        body: file,
      });
      if (!upload.ok) {
        const result = await upload.json().catch(() => ({}));
        throw new Error(result.message || "Image upload failed.");
      }
      const publicUrl = `${supabaseUrl}/storage/v1/object/public/portfolio-images/${encodedPath(path)}`;
      const save = await fetch(`${supabaseUrl}/rest/v1/site_images?on_conflict=project_key`, {
        method: "POST",
        headers: { ...headers(token), "Content-Type": "application/json", Prefer: "resolution=merge-duplicates,return=representation" },
        body: JSON.stringify({ project_key: projectKey, image_url: publicUrl, storage_path: path, alt_text: `${projects.find((item) => item.key === projectKey)?.name} project preview`, updated_at: new Date().toISOString() }),
      });
      if (!save.ok) {
        const result = await save.json().catch(() => ({}));
        throw new Error(result.message || "Image uploaded, but saving its portfolio record failed.");
      }
      const rows = await save.json();
      setImages((current) => ({ ...current, [projectKey]: rows[0] }));
      if (oldImage?.storage_path) {
        await fetch(`${supabaseUrl}/storage/v1/object/portfolio-images/${encodedPath(oldImage.storage_path)}`, { method: "DELETE", headers: headers(token) });
      }
      setMessage(`${projects.find((item) => item.key === projectKey)?.name} picture updated.`);
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Upload failed.");
    } finally {
      setBusy("");
    }
  }

  async function removeImage(projectKey: string) {
    const row = images[projectKey];
    if (!row || !token) return;
    setBusy(projectKey);
    setError("");
    setMessage("");
    try {
      const removeRecord = await fetch(`${supabaseUrl}/rest/v1/site_images?project_key=eq.${encodeURIComponent(projectKey)}`, {
        method: "DELETE",
        headers: { ...headers(token), Prefer: "return=minimal" },
      });
      if (!removeRecord.ok) throw new Error("Could not remove the portfolio image record.");
      await fetch(`${supabaseUrl}/storage/v1/object/portfolio-images/${encodedPath(row.storage_path)}`, { method: "DELETE", headers: headers(token) });
      setImages((current) => {
        const next = { ...current };
        delete next[projectKey];
        return next;
      });
      setMessage("Picture removed from the website.");
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Could not remove image.");
    } finally {
      setBusy("");
    }
  }

  if (!token) {
    return (
      <main className="adminShell">
        <div className="adminLogin">
          <a className="adminBrand" href="/">D'SafeLabs <span>/ ADMIN</span></a>
          <p className="adminEyebrow">STUDIO CONTROL</p>
          <h1>Manage your<br /><em>portfolio images.</em></h1>
          <p className="adminIntro">Sign in with an authorised admin account to upload and update the pictures shown in Selected Work.</p>
          <form onSubmit={signIn} className="adminForm">
            <label>Email address<input type="email" value={email} onChange={(event) => setEmail(event.target.value)} autoComplete="username" required /></label>
            <label>Password<input type="password" value={password} onChange={(event) => setPassword(event.target.value)} autoComplete="current-password" required /></label>
            <button type="submit" disabled={busy === "login"}>{busy === "login" ? "Signing in..." : "Sign in"}</button>
          </form>
          {error && <p className="adminError">{error}</p>}
          <a className="adminBack" href="/">Back to website</a>
        </div>
      </main>
    );
  }

  return (
    <main className="adminShell">
      <header className="adminTop">
        <a className="adminBrand" href="/">D'SafeLabs <span>/ ADMIN</span></a>
        <button className="adminSignOut" onClick={() => { setToken(""); setPassword(""); setMessage(""); }}>Sign out</button>
      </header>
      <section className="adminWorkspace">
        <p className="adminEyebrow">STUDIO CONTROL / MEDIA</p>
        <h1>Portfolio <em>images.</em></h1>
        <p className="adminIntro">Upload the real project pictures you want visitors to see. Each upload replaces that project's current showcase image.</p>
        {message && <p className="adminSuccess">{message}</p>}
        {error && <p className="adminError">{error}</p>}
        <div className="adminImageList">
          {projects.map((project) => {
            const row = images[project.key];
            return (
              <article className="adminImageRow" key={project.key}>
                <div className="adminImagePreview">
                  {row ? <img src={row.image_url} alt={row.alt_text || project.name} /> : <span>NO IMAGE UPLOADED</span>}
                </div>
                <div className="adminImageDetails">
                  <p>{project.note}</p>
                  <h2>{project.name}</h2>
                  <div className="adminImageActions">
                    <label className="adminUploadButton">{busy === project.key ? "Uploading..." : row ? "Replace picture" : "Upload picture"}
                      <input type="file" accept="image/jpeg,image/png,image/webp,image/avif" disabled={!!busy} onChange={(event) => { const file = event.target.files?.[0]; void uploadImage(project.key, file); event.currentTarget.value = ""; }} />
                    </label>
                    {row && <button className="adminRemoveButton" disabled={!!busy} onClick={() => void removeImage(project.key)}>Remove</button>}
                  </div>
                </div>
              </article>
            );
          })}
        </div>
        <p className="adminFootnote">Images are limited to 10 MB each. JPG, PNG, WebP and AVIF are supported.</p>
      </section>
    </main>
  );
}
