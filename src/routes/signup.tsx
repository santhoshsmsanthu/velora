import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { Camera, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

export const Route = createFileRoute("/signup")({
  head: () => ({ meta: [{ title: "Sign up — StudyVerse" }, { name: "description", content: "Create your StudyVerse account in seconds." }] }),
  component: SignUp,
});

function SignUp() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [avatarFile, setAvatarFile] = useState<File | null>(null);
  const [avatarPreview, setAvatarPreview] = useState<string>("");
  const [form, setForm] = useState({
    full_name: "", email: "", contact_number: "", date_of_birth: "",
    gender: "prefer_not_to_say" as const, password: "", confirm: "",
  });

  const onAvatar = (f: File | null) => {
    setAvatarFile(f);
    setAvatarPreview(f ? URL.createObjectURL(f) : "");
  };

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (form.password !== form.confirm) {
      toast.error("Passwords don't match");
      return;
    }
    setLoading(true);
    try {
      const { data, error } = await supabase.auth.signUp({
        email: form.email,
        password: form.password,
        options: {
          emailRedirectTo: window.location.origin,
          data: {
            full_name: form.full_name,
            contact_number: form.contact_number,
            date_of_birth: form.date_of_birth,
            gender: form.gender,
          },
        },
      });
      if (error) throw error;

      const userId = data.user?.id;
      if (userId && data.session && avatarFile) {
        const ext = avatarFile.name.split(".").pop();
        const path = `${userId}/avatar.${ext}`;
        const { error: upErr } = await supabase.storage.from("avatars").upload(path, avatarFile, { upsert: true });
        if (upErr) {
          throw upErr;
        }
        const { data: pub } = supabase.storage.from("avatars").getPublicUrl(path);
        const { error: avatarUpdateError } = await supabase.from("profiles").update({ avatar_url: pub.publicUrl }).eq("id", userId);
        if (avatarUpdateError) {
          throw avatarUpdateError;
        }
      } else if (avatarFile) {
        toast.warning("Account was created, but the profile picture needs a confirmed login session before it can be uploaded.");
      }

      toast.success("Account created and saved in the database ✨");
      navigate({ to: "/role" });
    } catch (e: any) {
      toast.error(e?.message ?? "Sign up failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="min-h-screen flex items-center justify-center px-4 py-10">
      <div className="w-full max-w-2xl glass-strong rounded-3xl p-6 sm:p-10 animate-scale-in">
        <h1 className="text-3xl sm:text-4xl font-bold">Create your <span className="text-gradient">account</span></h1>
        <p className="text-muted-foreground mt-1 text-sm">Begin your gamified study journey</p>

        <form onSubmit={onSubmit} className="mt-8 space-y-5">
          {/* Avatar */}
          <div className="flex items-center gap-4">
            <label className="relative size-20 rounded-full glass grid place-items-center overflow-hidden cursor-pointer hover-lift group">
              {avatarPreview ? (
                <img src={avatarPreview} alt="avatar" className="size-full object-cover" />
              ) : (
                <Camera className="size-7 text-muted-foreground group-hover:text-primary transition-colors" />
              )}
              <input type="file" accept="image/*" className="hidden" onChange={(e) => onAvatar(e.target.files?.[0] ?? null)} />
            </label>
            <div>
              <div className="font-medium">Profile picture</div>
              <div className="text-xs text-muted-foreground">PNG, JPG up to 5MB</div>
            </div>
          </div>

          <div className="grid sm:grid-cols-2 gap-4">
            <Field label="Full name"><Input value={form.full_name} onChange={(e) => setForm({ ...form, full_name: e.target.value })} placeholder="Ananya Sharma" /></Field>
            <Field label="Email"><Input type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} placeholder="you@email.com" /></Field>
            <Field label="Contact number"><Input value={form.contact_number} onChange={(e) => setForm({ ...form, contact_number: e.target.value })} placeholder="+91 90000 00000" /></Field>
            <Field label="Date of birth"><Input type="date" value={form.date_of_birth} onChange={(e) => setForm({ ...form, date_of_birth: e.target.value })} /></Field>
            <Field label="Gender">
              <Select value={form.gender} onValueChange={(v: any) => setForm({ ...form, gender: v })}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="female">Female</SelectItem>
                  <SelectItem value="male">Male</SelectItem>
                  <SelectItem value="other">Other</SelectItem>
                  <SelectItem value="prefer_not_to_say">Prefer not to say</SelectItem>
                </SelectContent>
              </Select>
            </Field>
            <Field label="Password"><Input type="password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} placeholder="At least 8 characters" /></Field>
            <Field label="Re-enter password"><Input type="password" value={form.confirm} onChange={(e) => setForm({ ...form, confirm: e.target.value })} /></Field>
          </div>

          <Button type="submit" disabled={loading} className="w-full h-12 rounded-full gradient-cosmic text-primary-foreground font-semibold hover-lift glow-primary">
            {loading ? <Loader2 className="size-4 animate-spin" /> : "Create account"}
          </Button>

          <p className="text-center text-sm text-muted-foreground">
            Already have one? <Link to="/signin" className="text-primary hover:underline">Sign in</Link>
          </p>
        </form>
      </div>
    </main>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="space-y-1.5">
      <Label className="text-xs uppercase tracking-wide text-muted-foreground">{label}</Label>
      {children}
    </div>
  );
}
