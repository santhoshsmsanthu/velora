import { useEffect, useState } from "react";
import { Bar, BarChart, ResponsiveContainer, Tooltip, XAxis, YAxis, Legend } from "recharts";
import { format, subDays } from "date-fns";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/lib/auth";

interface Row { id: string; kind: "syllabus" | "notes" | "question_papers"; minutes: number; log_date: string; }

export function ActivityGraph() {
  const { user } = useAuth();
  const [rows, setRows] = useState<Row[]>([]);

  useEffect(() => {
    (async () => {
      if (!user) return;
      const since = format(subDays(new Date(), 13), "yyyy-MM-dd");
      const { data } = await supabase.from("activity_logs").select("*").eq("user_id", user.id).gte("log_date", since);
      setRows((data ?? []) as Row[]);
    })();
  }, [user]);

  const days = [...Array(14)].map((_, i) => {
    const d = subDays(new Date(), 13 - i);
    const key = format(d, "yyyy-MM-dd");
    const filt = rows.filter((r) => r.log_date === key);
    return {
      day: format(d, "MMM d"),
      Syllabus: filt.filter((r) => r.kind === "syllabus").reduce((s, r) => s + r.minutes, 0),
      Notes: filt.filter((r) => r.kind === "notes").reduce((s, r) => s + r.minutes, 0),
      Papers: filt.filter((r) => r.kind === "question_papers").reduce((s, r) => s + r.minutes, 0),
    };
  });

  return (
    <div className="glass rounded-3xl p-5 animate-fade-in">
      <div className="flex items-center justify-between mb-4">
        <div>
          <div className="text-xs uppercase tracking-wider text-muted-foreground">Last 14 days</div>
          <h3 className="text-xl font-bold">Your Activity Universe</h3>
        </div>
      </div>
      <div className="h-64">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={days}>
            <XAxis dataKey="day" tick={{ fill: "oklch(0.72 0.03 280)", fontSize: 11 }} />
            <YAxis tick={{ fill: "oklch(0.72 0.03 280)", fontSize: 11 }} />
            <Tooltip contentStyle={{ background: "oklch(0.20 0.05 280)", border: "1px solid oklch(1 0 0 / 0.15)", borderRadius: 12 }} />
            <Legend wrapperStyle={{ fontSize: 12 }} />
            <Bar dataKey="Syllabus" stackId="a" fill="oklch(0.72 0.21 305)" radius={[0,0,0,0]} />
            <Bar dataKey="Notes" stackId="a" fill="oklch(0.74 0.18 200)" radius={[0,0,0,0]} />
            <Bar dataKey="Papers" stackId="a" fill="oklch(0.78 0.18 320)" radius={[8,8,0,0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
