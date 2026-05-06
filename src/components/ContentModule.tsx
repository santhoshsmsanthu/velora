import { useEffect, useState, type ReactNode } from "react";
import { useNavigate } from "@tanstack/react-router";
import { Loader2, Plus, Trash2, Upload } from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/lib/auth";
import { AppHeader } from "@/components/AppHeader";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

interface Item { id: string; subject: string; title: string; content?: string | null; description?: string | null; year?: number | null; file_url?: string | null; created_at: string; }

export function ContentModule({
  table, kind, heading, subtitle, withContent, withYear,
}: {
  table: "syllabus" | "notes" | "question_papers";
  kind: "syllabus" | "notes" | "question_papers";
  heading: string; subtitle: string; withContent?: boolean; withYear?: boolean;
}): ReactNode {
  const { user, loading } = useAuth();
  const navigate = useNavigate();
  const [name, setName] = useState("Learner");
  const [avatar, setAvatar] = useState<string | null>(null);
  const [items, setItems] = useState<Item[]>([]);
  const [subject, setSubject] = useState("");
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [year, setYear] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => { if (!loading && !user) navigate({ to: "/signin" }); }, [user, loading, navigate]);

  useEffect(() => {
    (async () => {
      if (!user) return;
      const [{ data: p }, { data: list }] = await Promise.all([
        supabase.from("profiles").select("full_name, avatar_url").eq("id", user.id).maybeSingle(),
        supabase.from(table).select("*").eq("user_id", user.id).order("created_at", { ascending: false }),
      ]);
      if (p?.full_name) setName(p.full_name);
      if (p?.avatar_url) setAvatar(p.avatar_url);
      setItems((list ?? []) as Item[]);
    })();
  }, [user, table]);

  const add = async () => {
    if (!user || !subject.trim() || !title.trim()) return toast.error("Subject and title are required");
    setBusy(true);
    let file_url: string | null = null;
    try {
      if (file) {
        const path = `${user.id}/${table}/${Date.now()}-${file.name}`;
        const { error: upErr } = await supabase.storage.from("content").upload(path, file);
        if (upErr) throw upErr;
        file_url = path;
      }
      const payload: any = { user_id: user.id, subject: subject.trim(), title: title.trim(), file_url };
      if (withContent) payload.content = content || null;
      if (table === "syllabus") payload.description = content || null;
      if (withYear) payload.year = year ? parseInt(year) : null;
      const { data, error } = await supabase.from(table).insert(payload).select().single();
      if (error) throw error;
      setItems((p) => [data as Item, ...p]);
      // Log activity
      await supabase.from("activity_logs").insert({ user_id: user.id, kind, minutes: 5 });
      setSubject(""); setTitle(""); setContent(""); setYear(""); setFile(null);
      toast.success("Added ✨");
    } catch (e: any) { toast.error(e.message); } finally { setBusy(false); }
  };

  const remove = async (it: Item) => {
    await supabase.from(table).delete().eq("id", it.id);
    if (it.file_url) await supabase.storage.from("content").remove([it.file_url]);
    setItems((p) => p.filter((x) => x.id !== it.id));
  };

  const openFile = async (path: string) => {
    const { data } = await supabase.storage.from("content").createSignedUrl(path, 3600);
    if (data?.signedUrl) window.open(data.signedUrl, "_blank");
  };

  return (
    <>
      <AppHeader name={name} avatarUrl={avatar} />
      <main className="mx-auto max-w-5xl px-4 sm:px-6 py-8 space-y-6">
        <div className="animate-fade-in">
          <h1 className="text-3xl sm:text-4xl font-bold">{heading}</h1>
          <p className="text-muted-foreground mt-1">{subtitle}</p>
        </div>

        <section className="glass-strong rounded-3xl p-5 sm:p-6 animate-scale-in">
          <h2 className="font-semibold mb-4 flex items-center gap-2"><Plus className="size-4 text-primary" /> Add new</h2>
          <div className="grid sm:grid-cols-2 gap-3">
            <div className="space-y-1.5"><Label className="text-xs uppercase tracking-wide text-muted-foreground">Subject</Label><Input value={subject} onChange={(e) => setSubject(e.target.value)} placeholder="Mathematics" /></div>
            <div className="space-y-1.5"><Label className="text-xs uppercase tracking-wide text-muted-foreground">Title</Label><Input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Chapter 1 — Real Numbers" /></div>
            {withYear && <div className="space-y-1.5"><Label className="text-xs uppercase tracking-wide text-muted-foreground">Year</Label><Input type="number" value={year} onChange={(e) => setYear(e.target.value)} placeholder="2024" /></div>}
            <div className="space-y-1.5 sm:col-span-2">
              <Label className="text-xs uppercase tracking-wide text-muted-foreground">{withContent ? "Content" : "Description"}</Label>
              <Textarea value={content} onChange={(e) => setContent(e.target.value)} placeholder="Write here…" rows={3} />
            </div>
            <div className="space-y-1.5 sm:col-span-2">
              <Label className="text-xs uppercase tracking-wide text-muted-foreground">Attachment (optional)</Label>
              <label className="glass rounded-xl px-3 py-3 flex items-center gap-2 cursor-pointer hover-lift">
                <Upload className="size-4 text-primary" />
                <span className="text-sm text-muted-foreground truncate flex-1">{file?.name ?? "Choose a PDF, image, or doc…"}</span>
                <input type="file" className="hidden" onChange={(e) => setFile(e.target.files?.[0] ?? null)} />
              </label>
            </div>
          </div>
          <Button onClick={add} disabled={busy} className="mt-4 rounded-full gradient-cosmic text-primary-foreground font-semibold px-6">
            {busy ? <Loader2 className="size-4 animate-spin" /> : "Save"}
          </Button>
        </section>

        <section className="grid sm:grid-cols-2 gap-3">
          {items.length === 0 && <div className="glass rounded-3xl p-8 text-center text-muted-foreground sm:col-span-2">Nothing yet — add your first item above ✨</div>}
          {items.map((it, i) => (
            <article key={it.id} className="glass rounded-2xl p-4 hover-lift animate-slide-up" style={{ animationDelay: `${i * 60}ms` }}>
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0 flex-1">
                  <div className="text-xs text-primary uppercase tracking-wider">{it.subject}{it.year ? ` · ${it.year}` : ""}</div>
                  <h3 className="font-bold mt-0.5 truncate">{it.title}</h3>
                  {(it.content ?? it.description) && <p className="text-sm text-muted-foreground mt-1 line-clamp-3">{it.content ?? it.description}</p>}
                  {it.file_url && (
                    <button onClick={() => openFile(it.file_url!)} className="mt-2 text-xs text-accent hover:underline">📎 Open attachment</button>
                  )}
                </div>
                <Button variant="ghost" size="icon" onClick={() => remove(it)}><Trash2 className="size-4" /></Button>
              </div>
            </article>
          ))}
        </section>
      </main>
    </>
  );
}
