import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { BookOpen, FileText, ScrollText } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/lib/auth";
import { AppHeader } from "@/components/AppHeader";
import { CalendarWidget } from "@/components/CalendarWidget";
import { AlarmWidget } from "@/components/AlarmWidget";
import { ActivityGraph } from "@/components/ActivityGraph";

export const Route = createFileRoute("/dashboard")({
  head: () => ({ meta: [{ title: "Dashboard — StudyVerse" }] }),
  component: Dashboard,
});

function Dashboard() {
  const { user, loading } = useAuth();
  const navigate = useNavigate();
  const [name, setName] = useState<string>("Learner");
  const [avatar, setAvatar] = useState<string | null>(null);
  const [board, setBoard] = useState<string>("");

  useEffect(() => { if (!loading && !user) navigate({ to: "/signin" }); }, [user, loading, navigate]);

  useEffect(() => {
    (async () => {
      if (!user) return;
      const [{ data: p }, { data: s }] = await Promise.all([
        supabase.from("profiles").select("full_name, avatar_url").eq("id", user.id).maybeSingle(),
        supabase.from("student_details").select("board").eq("user_id", user.id).maybeSingle(),
      ]);
      if (p?.full_name) setName(p.full_name);
      if (p?.avatar_url) setAvatar(p.avatar_url);
      if (s?.board) setBoard(s.board);
    })();
  }, [user]);

  return (
    <>
      <AppHeader name={name} avatarUrl={avatar} />
      <main className="mx-auto max-w-7xl px-4 sm:px-6 py-8 space-y-6">
        <section className="glass rounded-3xl p-6 sm:p-8 animate-fade-in flex flex-wrap items-center justify-between gap-4">
          <div>
            <div className="text-xs uppercase tracking-wider text-muted-foreground">{board || "Your"} Dashboard</div>
            <h1 className="text-3xl sm:text-4xl font-bold mt-1">Hi, <span className="text-gradient">{name}</span> 👋</h1>
            <p className="text-muted-foreground mt-1 text-sm">Ready to crush today's goals?</p>
          </div>
          {board && (
            <div className="glass rounded-2xl px-5 py-3">
              <div className="text-xs text-muted-foreground">Board</div>
              <div className="text-2xl font-bold text-gradient">{board}</div>
            </div>
          )}
        </section>

        <section className="grid lg:grid-cols-3 gap-4">
          {[
            { to: "/syllabus", icon: BookOpen, title: "Syllabus", desc: "Plan your subjects" },
            { to: "/notes", icon: FileText, title: "Notes", desc: "Capture every idea" },
            { to: "/papers", icon: ScrollText, title: "Question Papers", desc: "Practice past papers" },
          ].map((c, i) => (
            <Link key={c.to} to={c.to} className="glass rounded-3xl p-5 hover-lift animate-slide-up flex items-center gap-4" style={{ animationDelay: `${i * 80}ms` }}>
              <div className="size-12 rounded-2xl gradient-cosmic grid place-items-center">
                <c.icon className="size-6 text-primary-foreground" />
              </div>
              <div>
                <div className="font-bold">{c.title}</div>
                <div className="text-xs text-muted-foreground">{c.desc}</div>
              </div>
            </Link>
          ))}
        </section>

        <section className="grid lg:grid-cols-2 gap-4">
          <CalendarWidget />
          <AlarmWidget />
        </section>

        <section><ActivityGraph /></section>
      </main>
    </>
  );
}
