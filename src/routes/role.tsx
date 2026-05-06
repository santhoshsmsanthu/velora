import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { Briefcase, GraduationCap, Loader2, Users } from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/lib/auth";
import { Button } from "@/components/ui/button";
import { InputOTP, InputOTPGroup, InputOTPSlot } from "@/components/ui/input-otp";
import { Dialog, DialogContent } from "@/components/ui/dialog";

export const Route = createFileRoute("/role")({
  head: () => ({ meta: [{ title: "Choose your role — StudyVerse" }] }),
  component: RolePage,
});

type Role = "student" | "teacher" | "personal";

const ROLES: { id: Role; title: string; desc: string; icon: any; gradient: string }[] = [
  { id: "student", title: "Student", desc: "Track syllabus, notes & papers", icon: GraduationCap, gradient: "from-fuchsia-500/30 to-cyan-400/30" },
  { id: "teacher", title: "Teacher", desc: "Manage classes & content", icon: Users, gradient: "from-cyan-400/30 to-violet-500/30" },
  { id: "personal", title: "Personal Work", desc: "Daily productivity & tasks", icon: Briefcase, gradient: "from-violet-500/30 to-pink-500/30" },
];

function RolePage() {
  const navigate = useNavigate();
  const { user, loading } = useAuth();
  const [profileName, setProfileName] = useState("Learner");
  const [stage, setStage] = useState<"choose" | "otp" | "thanks">("choose");
  const [selected, setSelected] = useState<Role | null>(null);
  const [otp, setOtp] = useState("");
  const [generatedOtp, setGeneratedOtp] = useState("");
  const [verifying, setVerifying] = useState(false);

  useEffect(() => {
    if (!loading && !user) navigate({ to: "/signin" });
  }, [user, loading, navigate]);

  useEffect(() => {
    (async () => {
      if (!user) return;
      const { data } = await supabase.from("profiles").select("full_name").eq("id", user.id).maybeSingle();
      if (data?.full_name) setProfileName(data.full_name);
    })();
  }, [user]);

  const startOtp = (role: Role) => {
    setSelected(role);
    const code = String(Math.floor(100000 + Math.random() * 900000));
    setGeneratedOtp(code);
    setOtp("");
    setStage("otp");
    toast.success(`OTP sent to ${user?.email}`, { description: `Demo code: ${code}` });
  };

  const verify = async () => {
    if (!selected || !user) return;
    setVerifying(true);
    await new Promise((r) => setTimeout(r, 600));
    if (otp !== generatedOtp) {
      toast.error("Incorrect OTP");
      setVerifying(false);
      return;
    }
    // Save role
    const { error } = await supabase.from("user_roles").upsert({ user_id: user.id, role: selected }, { onConflict: "user_id,role" });
    if (error) { toast.error(error.message); setVerifying(false); return; }
    setStage("thanks");
    setTimeout(() => {
      if (selected === "student") navigate({ to: "/student-details" });
      else navigate({ to: "/dashboard" });
    }, 1800);
  };

  return (
    <main className="min-h-screen flex items-center justify-center px-4 py-10">
      <div className="w-full max-w-4xl">
        <div className="text-center mb-10 animate-fade-in">
          <h1 className="text-4xl sm:text-5xl font-bold">Choose your <span className="text-gradient">path</span></h1>
          <p className="mt-2 text-muted-foreground">Pick how you'll use StudyVerse</p>
        </div>

        <div className="grid sm:grid-cols-3 gap-5">
          {ROLES.map((r, i) => (
            <button
              key={r.id}
              onClick={() => startOtp(r.id)}
              className={`group glass rounded-3xl p-6 text-left hover-lift relative overflow-hidden animate-slide-up bg-gradient-to-br ${r.gradient}`}
              style={{ animationDelay: `${i * 100}ms` }}
            >
              <div className="size-12 rounded-2xl gradient-cosmic grid place-items-center mb-4 group-hover:scale-110 transition-transform">
                <r.icon className="size-6 text-primary-foreground" />
              </div>
              <div className="text-xl font-bold">{r.title}</div>
              <div className="text-sm text-muted-foreground mt-1">{r.desc}</div>
            </button>
          ))}
        </div>
      </div>

      <Dialog open={stage === "otp"} onOpenChange={(o) => !o && setStage("choose")}>
        <DialogContent className="glass-strong border-border max-w-md">
          <div className="text-center py-4">
            <h2 className="text-2xl font-bold">Verify it's you</h2>
            <p className="text-sm text-muted-foreground mt-1">We sent a 6-digit code to <span className="text-foreground">{user?.email}</span></p>

            <div className="flex justify-center my-6">
              <InputOTP maxLength={6} value={otp} onChange={setOtp} autoFocus>
                <InputOTPGroup>
                  {[0,1,2,3,4,5].map((i) => (
                    <InputOTPSlot key={i} index={i} className="size-12 text-lg" />
                  ))}
                </InputOTPGroup>
              </InputOTP>
            </div>

            <Button onClick={verify} disabled={otp.length !== 6 || verifying} className="w-full h-12 rounded-full gradient-cosmic text-primary-foreground font-semibold">
              {verifying ? <Loader2 className="size-4 animate-spin" /> : "Verify"}
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      <Dialog open={stage === "thanks"}>
        <DialogContent className="glass-strong border-border max-w-md">
          <div className="text-center py-8 animate-scale-in">
            <div className="size-20 rounded-full gradient-cosmic mx-auto grid place-items-center glow-primary animate-pulse-glow">
              <span className="text-3xl">🎉</span>
            </div>
            <h2 className="mt-6 text-3xl font-bold">Thank you,<br /><span className="text-gradient">{profileName}</span></h2>
            <p className="mt-2 text-sm text-muted-foreground">Setting up your space…</p>
          </div>
        </DialogContent>
      </Dialog>
    </main>
  );
}
