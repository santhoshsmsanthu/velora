import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { Camera, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/lib/auth";
import { AppHeader } from "@/components/AppHeader";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

export const Route = createFileRoute("/profile")({
  head: () => ({ meta: [{ title: "Profile — StudyVerse" }] }),
  component: ProfilePage,
});

function ProfilePage() {
  const { user, loading } = useAuth();
  const navigate = useNavigate();
  const [busy, setBusy] = useState(false);
  const [form, setForm] = useState({ full_name: "", contact_number: "", date_of_birth: "", gender: "prefer_not_to_say" as any, avatar_url: "" as string | null });
  const [file, setFile] = useState<File | null>(null);

  useEffect(() => { if (!loading && !user) navigate({ to: "/signin" }); }, [user, loading, navigate]);

  useEffect(() => {
    (async () => {
      if (!user) return;
      const { data } = await supabase.from("profiles").select("*").eq("id", user.id).maybeSingle();
      if (data) setForm({
        full_name: data.full_name ?? "",
        contact_number: data.contact_number ?? "",
        date_of_birth: data.date_of_birth ?? "",
        gender: data.gender ?? "prefer_not_to_say",
        avatar_url: data.avatar_url,
      });
    })();
  }, [user]);

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    setBusy(true);
    try {
      let avatar_url = form.avatar_url;
      if (file) {
        const ext = file.name.split(".").pop();
        const path = `${user.id}/avatar.${ext}`;
        const { error } = await supabase.storage.from("avatars").upload(path, file, { upsert: true });
        if (error) throw error;
        const { data: pub } = supabase.storage.from("avatars").getPublicUrl(path);
        avatar_url = `${pub.publicUrl}?t=${Date.now()}`;
      }
      const { error } = await supabase.from("profiles").update({
        full_name: form.full_name, contact_number: form.contact_number,
        date_of_birth: form.date_of_birth || null, gender: form.gender, avatar_url,
      }).eq("id", user.id);
      if (error) throw error;
      setForm((p) => ({ ...p, avatar_url }));
      toast.success("Profile updated ✨");
    } catch (e: any) { toast.error(e.message); } finally { setBusy(false); }
  };

  return (
    <>
      <AppHeader name={form.full_name} avatarUrl={form.avatar_url} />
      <main className="mx-auto max-w-2xl px-4 sm:px-6 py-8">
        <div className="glass-strong rounded-3xl p-6 sm:p-8 animate-scale-in">
          <h1 className="text-3xl font-bold">Profile <span className="text-gradient">settings</span></h1>
          <p className="text-sm text-muted-foreground mt-1">Update your details</p>

          <form onSubmit={save} className="mt-6 space-y-4">
            <div className="flex items-center gap-4">
              <label className="relative size-20 rounded-full glass grid place-items-center overflow-hidden cursor-pointer hover-lift">
                {(file || form.avatar_url) ? (
                  <img src={file ? URL.createObjectURL(file) : form.avatar_url!} alt="avatar" className="size-full object-cover" />
                ) : (<Camera className="size-7 text-muted-foreground" />)}
                <input type="file" accept="image/*" className="hidden" onChange={(e) => setFile(e.target.files?.[0] ?? null)} />
              </label>
              <div><div className="font-medium">Profile picture</div><div className="text-xs text-muted-foreground">Click to change</div></div>
            </div>

            <div className="grid sm:grid-cols-2 gap-4">
              <div className="space-y-1.5"><Label className="text-xs uppercase tracking-wide text-muted-foreground">Full name</Label><Input value={form.full_name} onChange={(e) => setForm({ ...form, full_name: e.target.value })} /></div>
              <div className="space-y-1.5"><Label className="text-xs uppercase tracking-wide text-muted-foreground">Contact</Label><Input value={form.contact_number} onChange={(e) => setForm({ ...form, contact_number: e.target.value })} /></div>
              <div className="space-y-1.5"><Label className="text-xs uppercase tracking-wide text-muted-foreground">Date of birth</Label><Input type="date" value={form.date_of_birth} onChange={(e) => setForm({ ...form, date_of_birth: e.target.value })} /></div>
              <div className="space-y-1.5">
                <Label className="text-xs uppercase tracking-wide text-muted-foreground">Gender</Label>
                <Select value={form.gender} onValueChange={(v: any) => setForm({ ...form, gender: v })}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="female">Female</SelectItem>
                    <SelectItem value="male">Male</SelectItem>
                    <SelectItem value="other">Other</SelectItem>
                    <SelectItem value="prefer_not_to_say">Prefer not to say</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <Button type="submit" disabled={busy} className="rounded-full gradient-cosmic text-primary-foreground font-semibold px-6">
              {busy ? <Loader2 className="size-4 animate-spin" /> : "Save changes"}
            </Button>
          </form>
        </div>
      </main>
    </>
  );
}
