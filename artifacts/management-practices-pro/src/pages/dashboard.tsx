import { useAuth } from "@/hooks/use-auth";
import { useQuizStore } from "@/hooks/use-quiz-store";
import { mcqData } from "@/lib/data";
import { motion } from "framer-motion";
import { BookOpen, Trophy, Target, Activity, ArrowRight, BarChart2 } from "lucide-react";
import { Link, useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, Cell } from "recharts";
import { useEffect } from "react";

export default function Dashboard() {
  const { user } = useAuth();
  const [, setLocation] = useLocation();
  const { results } = useQuizStore(user?.id);

  // Protected route logic
  useEffect(() => {
    if (!user) {
      setLocation("/login");
    }
  }, [user, setLocation]);

  if (!user) return null;

  // Calculate Stats
  const totalTopics = Object.keys(mcqData).length;
  const totalMcqs = Object.values(mcqData).reduce((acc, curr) => acc + curr.length, 0);
  const quizzesAttempted = results.length;
  const avgScore = results.length > 0 
    ? Math.round(results.reduce((acc, r) => acc + r.percentage, 0) / results.length) 
    : 0;

  // Prepare chart data (average per topic)
  const topicStats = Object.keys(mcqData).map(topic => {
    const topicResults = results.filter(r => r.topic === topic);
    const avg = topicResults.length > 0 
      ? Math.round(topicResults.reduce((a, b) => a + b.percentage, 0) / topicResults.length)
      : 0;
    return { name: topic.split(" ")[0], fullName: topic, score: avg, attempts: topicResults.length };
  });
  
  // Mixed topic stats
  const mixedResults = results.filter(r => r.topic === "Mixed");
  if (mixedResults.length > 0) {
    const mixedAvg = Math.round(mixedResults.reduce((a, b) => a + b.percentage, 0) / mixedResults.length);
    topicStats.unshift({ name: "Mixed", fullName: "Mixed Review", score: mixedAvg, attempts: mixedResults.length });
  }

  // Strongest/Weakest
  const attemptedTopics = topicStats.filter(t => t.attempts > 0);
  const strongest = attemptedTopics.length > 0 ? attemptedTopics.reduce((prev, current) => (prev.score > current.score) ? prev : current) : null;
  const weakest = attemptedTopics.length > 0 ? attemptedTopics.reduce((prev, current) => (prev.score < current.score) ? prev : current) : null;

  // Colors for chart
  const getBarColor = (score: number) => {
    if (score >= 80) return "hsl(var(--success))";
    if (score >= 60) return "hsl(var(--chart-4))";
    if (score > 0) return "hsl(var(--destructive))";
    return "hsl(var(--muted))";
  };

  return (
    <div className="w-full">
      <div className="mb-8 flex flex-col md:flex-row justify-between items-start md:items-end gap-4">
        <div>
          <h1 className="text-3xl font-bold mb-2">Welcome, {user.name}</h1>
          <p className="text-muted-foreground">Here is an overview of your learning progress.</p>
        </div>
        <Link href="/topics">
          <Button>
            Continue Learning <ArrowRight className="ml-2 w-4 h-4" />
          </Button>
        </Link>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }} className="glass-card p-6 flex items-center gap-4 border-l-4 border-l-primary">
          <div className="p-3 bg-primary/10 text-primary rounded-xl"><BookOpen size={24} /></div>
          <div>
            <p className="text-sm text-muted-foreground font-medium">Total MCQs</p>
            <h3 className="text-2xl font-bold">{totalMcqs}</h3>
          </div>
        </motion.div>
        
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }} className="glass-card p-6 flex items-center gap-4 border-l-4 border-l-accent">
          <div className="p-3 bg-accent/10 text-accent rounded-xl"><Activity size={24} /></div>
          <div>
            <p className="text-sm text-muted-foreground font-medium">Quizzes Taken</p>
            <h3 className="text-2xl font-bold">{quizzesAttempted}</h3>
          </div>
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }} className="glass-card p-6 flex items-center gap-4 border-l-4 border-l-secondary">
          <div className="p-3 bg-secondary/10 text-secondary rounded-xl"><Trophy size={24} /></div>
          <div>
            <p className="text-sm text-muted-foreground font-medium">Avg. Score</p>
            <h3 className="text-2xl font-bold">{avgScore}%</h3>
          </div>
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }} className="glass-card p-6 flex items-center gap-4 border-l-4 border-l-[hsl(var(--success))]">
          <div className="p-3 bg-[hsl(var(--success))]/10 text-[hsl(var(--success))] rounded-xl"><Target size={24} /></div>
          <div>
            <p className="text-sm text-muted-foreground font-medium">Strongest Topic</p>
            <h3 className="text-lg font-bold leading-tight truncate w-32" title={strongest?.fullName || "N/A"}>
              {strongest ? strongest.name : "-"}
            </h3>
          </div>
        </motion.div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Chart Section */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.5 }} className="glass-card p-6 lg:col-span-2">
          <div className="flex items-center gap-2 mb-6">
            <BarChart2 className="text-primary w-5 h-5" />
            <h2 className="text-xl font-bold">Performance by Topic</h2>
          </div>
          
          <div className="h-[300px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={topicStats} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" vertical={false} />
                <XAxis dataKey="name" tick={{ fontSize: 12, fill: 'hsl(var(--muted-foreground))' }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 12, fill: 'hsl(var(--muted-foreground))' }} axisLine={false} tickLine={false} domain={[0, 100]} />
                <Tooltip 
                  cursor={{ fill: 'hsl(var(--muted)/0.5)' }}
                  contentStyle={{ backgroundColor: 'hsl(var(--card))', borderColor: 'hsl(var(--border))', borderRadius: '0.5rem', color: 'hsl(var(--foreground))' }}
                />
                <Bar dataKey="score" radius={[4, 4, 0, 0]}>
                  {topicStats.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.attempts > 0 ? getBarColor(entry.score) : 'hsl(var(--muted))'} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
          {quizzesAttempted === 0 && (
             <div className="text-center mt-2 text-sm text-muted-foreground">Take a quiz to see your data here!</div>
          )}
        </motion.div>

        {/* Recent Activity */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.6 }} className="glass-card p-6">
          <h2 className="text-xl font-bold mb-6">Recent Quizzes</h2>
          
          {results.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-[250px] text-center text-muted-foreground border-2 border-dashed border-border rounded-xl">
              <Trophy className="w-10 h-10 mb-2 opacity-20" />
              <p>No activity yet.</p>
              <Link href="/quiz" className="mt-4 text-primary hover:underline text-sm font-medium">Take your first quiz</Link>
            </div>
          ) : (
            <div className="space-y-4 max-h-[300px] overflow-y-auto pr-2 custom-scrollbar">
              {[...results].reverse().slice(0, 5).map((result) => (
                <div key={result.id} className="flex items-center justify-between p-4 rounded-xl bg-card border border-border/50 hover:border-primary/30 transition-colors">
                  <div>
                    <h4 className="font-semibold text-sm">{result.topic}</h4>
                    <p className="text-xs text-muted-foreground">{new Date(result.date).toLocaleDateString()}</p>
                  </div>
                  <div className={`font-bold text-lg ${result.percentage >= 70 ? 'text-success' : result.percentage >= 50 ? 'text-[hsl(var(--chart-4))]' : 'text-destructive'}`}>
                    {result.percentage}%
                  </div>
                </div>
              ))}
            </div>
          )}
        </motion.div>
      </div>
    </div>
  );
}
