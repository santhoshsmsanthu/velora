import { useEffect, useState } from "react";
import { AlarmClock, Bell, Plus, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/lib/auth";
import { toast } from "sonner";

interface Alarm { id: string; label: string; alarm_time: string; active: boolean; }

function fmt(n: number) { return n.toString().padStart(2, "0"); }

export function AlarmWidget() {
  const { user } = useAuth();
  const [alarms, setAlarms] = useState<Alarm[]>([]);
  const [label, setLabel] = useState("");
  const [time, setTime] = useState("");
  const [now, setNow] = useState(new Date());

  useEffect(() => { const i = setInterval(() => setNow(new Date()), 1000); return () => clearInterval(i); }, []);

  const load = async () => {
    if (!user) return;
    const { data } = await supabase.from("alarms").select("*").eq("user_id", user.id).order("alarm_time");
    setAlarms((data ?? []) as Alarm[]);
  };
  useEffect(() => { load(); }, [user]);

  const add = async () => {
    if (!user || !label.trim() || !time) return;
    const today = new Date();
    const [h, m] = time.split(":").map(Number);
    today.setHours(h, m, 0, 0);
    if (today.getTime() < Date.now()) today.setDate(today.getDate() + 1);
    const { data, error } = await supabase.from("alarms").insert({
      user_id: user.id, label: label.trim(), alarm_time: today.toISOString(), active: true,
    }).select().single();
    if (error) return toast.error(error.message);
    setAlarms((p) => [...p, data as Alarm]);
    setLabel(""); setTime("");
    toast.success("Alarm set ⏰");
  };

  const remove = async (id: string) => {
    await supabase.from("alarms").delete().eq("id", id);
    setAlarms((p) => p.filter((a) => a.id !== id));
  };

  const next = alarms.filter((a) => a.active && new Date(a.alarm_time) > now)[0];
  let countdown = "—";
  if (next) {
    const diff = new Date(next.alarm_time).getTime() - now.getTime();
    const h = Math.floor(diff / 3.6e6);
    const m = Math.floor((diff % 3.6e6) / 6e4);
    const s = Math.floor((diff % 6e4) / 1000);
    countdown = `${fmt(h)}:${fmt(m)}:${fmt(s)}`;
  }

  // Live clock
  const sec = now.getSeconds() * 6;
  const min = now.getMinutes() * 6 + now.getSeconds() * 0.1;
  const hr = (now.getHours() % 12) * 30 + now.getMinutes() * 0.5;

  return (
    <div className="glass rounded-3xl p-5 animate-fade-in">
      <div className="flex items-center justify-between mb-4">
        <div>
          <div className="text-xs uppercase tracking-wider text-muted-foreground">Reminders</div>
          <h3 className="text-xl font-bold">Set the Alarm and Finish on Time</h3>
        </div>
        <AlarmClock className="size-6 text-primary" />
      </div>

      <div className="flex items-center gap-5">
        {/* Live analog clock */}
        <div className="relative size-32 rounded-full glass-strong grid place-items-center shrink-0">
          <svg viewBox="0 0 100 100" className="absolute inset-0">
            <circle cx="50" cy="50" r="46" fill="none" stroke="oklch(1 0 0 / 0.1)" strokeWidth="1" />
            {[...Array(12)].map((_, i) => (
              <line key={i} x1="50" y1="6" x2="50" y2="12" stroke="oklch(1 0 0 / 0.4)" strokeWidth="1.5" transform={`rotate(${i * 30} 50 50)`} />
            ))}
            <line x1="50" y1="50" x2="50" y2="22" stroke="oklch(0.98 0.01 280)" strokeWidth="3" strokeLinecap="round" transform={`rotate(${hr} 50 50)`} style={{ transition: "transform 0.5s" }} />
            <line x1="50" y1="50" x2="50" y2="14" stroke="oklch(0.98 0.01 280)" strokeWidth="2" strokeLinecap="round" transform={`rotate(${min} 50 50)`} style={{ transition: "transform 0.5s" }} />
            <line x1="50" y1="55" x2="50" y2="10" stroke="oklch(0.72 0.21 305)" strokeWidth="1.5" strokeLinecap="round" transform={`rotate(${sec} 50 50)`} />
            <circle cx="50" cy="50" r="3" fill="oklch(0.72 0.21 305)" />
          </svg>
        </div>

        <div className="flex-1">
          <div className="text-xs text-muted-foreground">Next alarm in</div>
          <div className="text-3xl font-bold tabular-nums text-gradient">{countdown}</div>
          {next && <div className="text-sm text-muted-foreground mt-1 truncate">{next.label}</div>}
        </div>
      </div>

      <div className="mt-5 flex gap-2">
        <Input value={label} onChange={(e) => setLabel(e.target.value)} placeholder="Alarm label" />
        <Input type="time" value={time} onChange={(e) => setTime(e.target.value)} className="w-32" />
        <Button onClick={add} className="rounded-full gradient-cosmic text-primary-foreground"><Plus className="size-4" /></Button>
      </div>

      <div className="mt-3 space-y-1.5 max-h-40 overflow-auto pr-1">
        {alarms.length === 0 && <p className="text-xs text-muted-foreground py-2">No alarms set yet.</p>}
        {alarms.map((a) => (
          <div key={a.id} className="glass rounded-xl px-3 py-2 flex items-center gap-2">
            <Bell className="size-4 text-primary shrink-0" />
            <div className="flex-1 min-w-0">
              <div className="text-sm font-medium truncate">{a.label}</div>
              <div className="text-xs text-muted-foreground tabular-nums">
                {new Date(a.alarm_time).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
              </div>
            </div>
            <Button variant="ghost" size="icon" onClick={() => remove(a.id)}><Trash2 className="size-4" /></Button>
          </div>
        ))}
      </div>
    </div>
  );
}
