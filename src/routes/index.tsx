import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect } from "react";
import { ArrowRight, Sparkles, Target, Trophy } from "lucide-react";
import { useAuth } from "@/lib/auth";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "StudyVerse — Beautiful study app for students" },
      { name: "description", content: "Gamified learning, smart calendar, alarms and content management for KSEEB, CBSE and ICSE." },
    ],
  }),
  component: Welcome,
});

function Welcome() {
  const { session, loading } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (!loading && session) navigate({ to: "/role" });
  }, [session, loading, navigate]);

  return (
    <main className="min-h-screen flex items-center justify-center px-4 py-12">
      <div className="max-w-3xl w-full text-center animate-fade-in">
        <div className="inline-flex items-center gap-2 glass rounded-full px-4 py-1.5 text-xs mb-6 animate-scale-in">
          <Sparkles className="size-3.5 text-primary" />
          <span className="text-muted-foreground">Welcome to your learning universe</span>
        </div>

        <h1 className="text-5xl sm:text-7xl font-bold tracking-tight leading-[1.05]">
          Study smarter.<br />
          <span className="text-gradient">Win bigger.</span>
        </h1>

        <p className="mt-6 text-lg text-muted-foreground max-w-xl mx-auto">
          A beautifully gamified study companion with smart calendars, alarms, and your full syllabus, notes and question papers — all in one cosmic place.
        </p>

        <div className="mt-10 flex flex-col sm:flex-row items-center justify-center gap-3">
          <Link
            to="/signup"
            className="group inline-flex items-center gap-2 rounded-full gradient-cosmic px-7 py-4 font-semibold text-primary-foreground hover-lift glow-primary animate-pulse-glow"
          >
            Get started <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" />
          </Link>
          <Link
            to="/signin"
            className="inline-flex items-center gap-2 rounded-full glass px-7 py-4 font-semibold hover-lift"
          >
            I already have an account
          </Link>
        </div>

        <div className="mt-16 grid grid-cols-1 sm:grid-cols-3 gap-4">
          {[
            { icon: Target, title: "Stay on target", desc: "Smart calendar + alarms" },
            { icon: Trophy, title: "Level up daily", desc: "Activity graph + streaks" },
            { icon: Sparkles, title: "All boards", desc: "KSEEB, CBSE & ICSE" },
          ].map((f, i) => (
            <div key={f.title} className="glass rounded-2xl p-5 text-left animate-slide-up" style={{ animationDelay: `${i * 120}ms` }}>
              <div className="size-10 rounded-xl gradient-cosmic grid place-items-center mb-3">
                <f.icon className="size-5 text-primary-foreground" />
              </div>
              <div className="font-semibold">{f.title}</div>
              <div className="text-sm text-muted-foreground">{f.desc}</div>
            </div>
          ))}
        </div>
      </div>
    </main>
  );
}
