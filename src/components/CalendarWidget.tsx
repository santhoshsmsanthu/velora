import { useEffect, useMemo, useState } from "react";
import { Calendar } from "@/components/ui/calendar";
import { format, isSameDay } from "date-fns";
import { Plus, Sparkles, Trophy } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/lib/auth";
import { toast } from "sonner";

interface Task { id: string; title: string; task_date: string; completed: boolean; }

export function CalendarWidget() {
  const { user } = useAuth();
  const [date, setDate] = useState<Date | undefined>(new Date());
  const [tasks, setTasks] = useState<Task[]>([]);
  const [title, setTitle] = useState("");

  const load = async () => {
    if (!user) return;
    const { data } = await supabase.from("tasks").select("*").eq("user_id", user.id).order("task_date");
    setTasks((data ?? []) as Task[]);
  };
  useEffect(() => { load(); }, [user]);

  const dayTasks = useMemo(() => date ? tasks.filter((t) => isSameDay(new Date(t.task_date), date)) : [], [tasks, date]);
  const markedDates = useMemo(() => tasks.map((t) => new Date(t.task_date)), [tasks]);

  const add = async () => {
    if (!user || !date || title.trim().length < 2) return;
    const { data, error } = await supabase.from("tasks").insert({
      user_id: user.id, title: title.trim(), task_date: format(date, "yyyy-MM-dd"),
    }).select().single();
    if (error) return toast.error(error.message);
    setTasks((p) => [...p, data as Task]);
    setTitle("");
    toast.success("Task added 🎯");
  };

  const toggle = async (t: Task) => {
    const { error } = await supabase.from("tasks").update({ completed: !t.completed }).eq("id", t.id);
    if (error) return toast.error(error.message);
    setTasks((p) => p.map((x) => x.id === t.id ? { ...x, completed: !t.completed } : x));
  };

  const completed = tasks.filter((t) => t.completed).length;
  const progress = tasks.length ? Math.round((completed / tasks.length) * 100) : 0;

  return (
    <div className="glass rounded-3xl p-5 animate-fade-in">
      <div className="flex items-center justify-between mb-4">
        <div>
          <div className="text-xs uppercase tracking-wider text-muted-foreground">Calendar</div>
          <h3 className="text-xl font-bold">Choose Your Winning Date</h3>
        </div>
        <div className="flex items-center gap-2 text-xs glass rounded-full px-3 py-1.5">
          <Trophy className="size-3.5 text-primary" />
          <span>{completed}/{tasks.length}</span>
        </div>
      </div>

      <Calendar
        mode="single" selected={date} onSelect={setDate}
        modifiers={{ marked: markedDates }}
        modifiersClassNames={{ marked: "relative after:absolute after:bottom-1 after:left-1/2 after:-translate-x-1/2 after:size-1.5 after:rounded-full after:bg-primary" }}
        className="p-3 pointer-events-auto rounded-2xl bg-transparent"
      />

      {/* Snake-style level progress */}
      <div className="mt-4">
        <div className="flex items-center justify-between text-xs mb-2">
          <span className="text-muted-foreground">Today's progress</span>
          <span className="font-semibold text-primary">{progress}%</span>
        </div>
        <svg viewBox="0 0 300 30" className="w-full h-7">
          <defs>
            <linearGradient id="snake" x1="0" x2="1">
              <stop offset="0%" stopColor="oklch(0.72 0.21 305)" />
              <stop offset="100%" stopColor="oklch(0.74 0.18 200)" />
            </linearGradient>
          </defs>
          <path d="M5 15 Q 40 -5, 75 15 T 145 15 T 215 15 T 295 15" fill="none" stroke="oklch(1 0 0 / 0.1)" strokeWidth="6" strokeLinecap="round" />
          <path d="M5 15 Q 40 -5, 75 15 T 145 15 T 215 15 T 295 15" fill="none" stroke="url(#snake)" strokeWidth="6" strokeLinecap="round"
            style={{ strokeDasharray: 1000, strokeDashoffset: 1000 - (progress / 100) * 1000, transition: "stroke-dashoffset 0.8s cubic-bezier(0.22,1,0.36,1)" }} />
        </svg>
      </div>

      <div className="mt-5 flex gap-2">
        <Input value={title} onChange={(e) => setTitle(e.target.value)} placeholder={`Task for ${date ? format(date, "MMM d") : "today"}…`} />
        <Button onClick={add} className="rounded-full gradient-cosmic text-primary-foreground"><Plus className="size-4" /></Button>
      </div>

      <div className="mt-3 space-y-1.5 max-h-40 overflow-auto pr-1">
        {dayTasks.length === 0 && <p className="text-xs text-muted-foreground py-2">No tasks for this day yet.</p>}
        {dayTasks.map((t) => (
          <button key={t.id} onClick={() => toggle(t)} className="w-full text-left glass rounded-xl px-3 py-2 flex items-center gap-2 hover-lift">
            <div className={`size-4 rounded-full border-2 ${t.completed ? "gradient-cosmic border-transparent" : "border-border"}`}>
              {t.completed && <Sparkles className="size-3 m-auto text-primary-foreground" />}
            </div>
            <span className={`text-sm ${t.completed ? "line-through text-muted-foreground" : ""}`}>{t.title}</span>
          </button>
        ))}
      </div>
    </div>
  );
}
