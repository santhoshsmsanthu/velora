import { Link, useNavigate } from "@tanstack/react-router";
import { Bell, BookOpen, FileText, GraduationCap, LogOut, Settings, User } from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useAuth } from "@/lib/auth";

export function AppHeader({ name, avatarUrl }: { name?: string; avatarUrl?: string | null }) {
  const { signOut } = useAuth();
  const navigate = useNavigate();
  const initials = (name ?? "U").split(" ").map((n) => n[0]).slice(0, 2).join("").toUpperCase();

  return (
    <header className="sticky top-0 z-40 glass-strong border-b border-border">
      <div className="mx-auto max-w-7xl flex items-center justify-between px-4 sm:px-6 py-3">
        <Link to="/" className="flex items-center gap-2">
          <div className="size-9 rounded-xl gradient-cosmic grid place-items-center glow-primary">
            <GraduationCap className="size-5 text-primary-foreground" />
          </div>
          <div className="hidden sm:block">
            <div className="font-bold leading-tight">Hi, <span className="text-gradient">{name ?? "Learner"}</span></div>
            <div className="text-xs text-muted-foreground">Let's win today 💫</div>
          </div>
        </Link>

        <div className="flex items-center gap-2">
          <Button variant="ghost" size="icon" className="rounded-full relative">
            <Bell className="size-5" />
            <span className="absolute top-1 right-1 size-2 rounded-full bg-primary animate-pulse" />
          </Button>

          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <button className="rounded-full ring-2 ring-border hover:ring-primary transition-all">
                <Avatar className="size-9">
                  {avatarUrl && <AvatarImage src={avatarUrl} alt={name ?? "user"} />}
                  <AvatarFallback className="gradient-cosmic text-primary-foreground font-bold">{initials}</AvatarFallback>
                </Avatar>
              </button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-56 glass-strong border-border">
              <DropdownMenuLabel>{name ?? "Account"}</DropdownMenuLabel>
              <DropdownMenuSeparator />
              <DropdownMenuItem onClick={() => navigate({ to: "/profile" })}><User className="mr-2 size-4" /> Profile Settings</DropdownMenuItem>
              <DropdownMenuItem onClick={() => navigate({ to: "/profile" })}><Settings className="mr-2 size-4" /> Update Profile</DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem onClick={() => navigate({ to: "/syllabus" })}><BookOpen className="mr-2 size-4" /> Syllabus</DropdownMenuItem>
              <DropdownMenuItem onClick={() => navigate({ to: "/notes" })}><FileText className="mr-2 size-4" /> Notes</DropdownMenuItem>
              <DropdownMenuItem onClick={() => navigate({ to: "/papers" })}><FileText className="mr-2 size-4" /> Question Papers</DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem onClick={async () => { await signOut(); navigate({ to: "/" }); }}>
                <LogOut className="mr-2 size-4" /> Logout
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>
    </header>
  );
}
