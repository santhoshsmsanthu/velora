import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { Loader2, School } from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/lib/auth";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

export const Route = createFileRoute("/student-details")({
  head: () => ({ meta: [{ title: "Student details — StudyVerse" }] }),
  component: StudentDetails,
});

function StudentDetails() {
  const { user, loading } = useAuth();
  const navigate = useNavigate();
  const [school, setSchool] = useState("");
  const [klass, setKlass] = useState("");
  const [board, setBoard] = useState<"KSEEB" | "CBSE" | "ICSE">("CBSE");
  const [saving, setSaving] = useState(false);

  useEffect(() => { if (!loading && !user) navigate({ to: "/signin" }); }, [user, loading, navigate]);

  useEffect(() => {
    (async () => {
      if (!user) return;
      const { data } = await supabase.from("student_details").select("*").eq("user_id", user.id).maybeSingle();
      if (data) { setSchool(data.school_name); setKlass(data.class_name); setBoard(data.board); }
    })();
  }, [user]);

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    if (school.trim().length < 2 || klass.trim().length < 1) { toast.error("Please complete all fields"); return; }
    setSaving(true);
    const { error } = await supabase.from("student_details").upsert({
      user_id: user.id, school_name: school.trim(), class_name: klass.trim(), board,
    }, { onConflict: "user_id" });
    setSaving(false);
    if (error) return toast.error(error.message);
    toast.success(`Welcome to your ${board} dashboard!`);
    navigate({ to: "/dashboard" });
  };

  return (
    <main className="min-h-screen flex items-center justify-center px-4 py-10">
      <div className="w-full max-w-xl glass-strong rounded-3xl p-8 animate-scale-in">
        <div className="size-14 rounded-2xl gradient-cosmic grid place-items-center mb-4 glow-primary">
          <School className="size-7 text-primary-foreground" />
        </div>
        <h1 className="text-3xl font-bold">Tell us about <span className="text-gradient">your studies</span></h1>
        <p className="text-sm text-muted-foreground mt-1">We'll personalise your dashboard</p>

        <form onSubmit={save} className="mt-8 space-y-4">
          <div className="space-y-1.5">
            <Label className="text-xs uppercase tracking-wide text-muted-foreground">School name</Label>
            <Input value={school} onChange={(e) => setSchool(e.target.value)} placeholder="Greenwood High" />
          </div>
          <div className="space-y-1.5">
            <Label className="text-xs uppercase tracking-wide text-muted-foreground">Class</Label>
            <Input value={klass} onChange={(e) => setKlass(e.target.value)} placeholder="Class 10 / Grade 12" />
          </div>
          <div className="space-y-1.5">
            <Label className="text-xs uppercase tracking-wide text-muted-foreground">Board</Label>
            <Select value={board} onValueChange={(v: any) => setBoard(v)}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="KSEEB">KSEEB</SelectItem>
                <SelectItem value="CBSE">CBSE</SelectItem>
                <SelectItem value="ICSE">ICSE</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <Button type="submit" disabled={saving} className="w-full h-12 rounded-full gradient-cosmic text-primary-foreground font-semibold hover-lift glow-primary">
            {saving ? <Loader2 className="size-4 animate-spin" /> : "Save & continue"}
          </Button>
        </form>
      </div>
    </main>
  );
}
