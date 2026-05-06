import { Outlet, Link, createRootRoute, HeadContent, Scripts } from "@tanstack/react-router";
import appCss from "../styles.css?url";
import { AuthProvider } from "@/lib/auth";
import { Toaster } from "@/components/ui/sonner";
import { AnimatedBackground } from "@/components/AnimatedBackground";

function NotFoundComponent() {
  return (
    <div className="flex min-h-screen items-center justify-center px-4">
      <div className="glass rounded-3xl p-10 max-w-md text-center animate-scale-in">
        <h1 className="text-7xl font-bold text-gradient">404</h1>
        <h2 className="mt-4 text-xl font-semibold">Lost in the cosmos</h2>
        <p className="mt-2 text-sm text-muted-foreground">This page drifted away. Let's get you home.</p>
        <Link
          to="/"
          className="mt-6 inline-flex items-center justify-center rounded-full gradient-cosmic px-6 py-3 text-sm font-semibold text-primary-foreground hover-lift"
        >
          Take me home
        </Link>
      </div>
    </div>
  );
}

export const Route = createRootRoute({
  head: () => ({
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1" },
      { title: "StudyVerse — Your gamified study companion" },
      { name: "description", content: "A beautiful student productivity app with calendar, alarms, syllabus, notes and question papers — gamified for KSEEB, CBSE and ICSE boards." },
      { name: "theme-color", content: "#1a1030" },
    ],
    links: [{ rel: "stylesheet", href: appCss }],
  }),
  shellComponent: RootShell,
  component: RootComponent,
  notFoundComponent: NotFoundComponent,
});

function RootShell({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className="dark">
      <head><HeadContent /></head>
      <body>
        {children}
        <Scripts />
      </body>
    </html>
  );
}

function RootComponent() {
  return (
    <AuthProvider>
      <AnimatedBackground />
      <Outlet />
      <Toaster position="top-center" />
    </AuthProvider>
  );
}
