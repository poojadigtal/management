import { useState } from "react";
import { Link } from "wouter";
import { motion } from "framer-motion";
import { mcqData, topicMeta } from "@/lib/data";
import { Button } from "@/components/ui/button";
import { Search, ChevronRight, Users, TrendingUp, BarChart, Award, CheckSquare, Kanban, Settings, Factory } from "lucide-react";

// Helper to map string to icon component
const getIcon = (name: string) => {
  const props = { className: "w-8 h-8 text-primary" };
  switch (name) {
    case "Users": return <Users {...props} />;
    case "TrendingUp": return <TrendingUp {...props} />;
    case "BarChart": return <BarChart {...props} />;
    case "Award": return <Award {...props} />;
    case "CheckSquare": return <CheckSquare {...props} />;
    case "Kanban": return <Kanban {...props} />;
    case "Settings": return <Settings {...props} />;
    case "Factory": return <Factory {...props} />;
    default: return <BookOpen {...props} />;
  }
};

export default function Topics() {
  const [search, setSearch] = useState("");
  
  const topics = Object.entries(mcqData).map(([key, value]) => ({
    name: key,
    count: value.length,
    ...topicMeta[key as keyof typeof topicMeta]
  }));

  const filtered = topics.filter(t => t.name.toLowerCase().includes(search.toLowerCase()) || t.desc.toLowerCase().includes(search.toLowerCase()));

  return (
    <div className="w-full">
      <div className="mb-10 text-center md:text-left flex flex-col md:flex-row justify-between items-center gap-6">
        <div>
          <h1 className="text-4xl font-bold mb-2">Explore Topics</h1>
          <p className="text-muted-foreground text-lg">Master 8 core management domains with 100+ questions.</p>
        </div>
        <div className="relative w-full md:w-72">
          <Search className="absolute left-3 top-3 h-5 w-5 text-muted-foreground" />
          <input
            type="text"
            placeholder="Search topics..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full bg-card border-2 border-border/50 rounded-2xl py-2.5 pl-10 pr-4 focus:outline-none focus:border-primary focus:ring-4 focus:ring-primary/10 transition-all"
          />
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="text-center py-20">
          <p className="text-xl text-muted-foreground">No topics found matching "{search}"</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {filtered.map((topic, i) => (
            <motion.div
              key={topic.name}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, delay: i * 0.05 }}
              className="glass-card p-6 flex flex-col h-full relative group overflow-hidden"
            >
              {/* Decorative gradient blob */}
              <div className="absolute top-0 right-0 w-32 h-32 bg-primary/10 rounded-full blur-3xl group-hover:bg-primary/20 transition-all duration-500" />
              
              <div className="w-14 h-14 rounded-2xl bg-primary/10 border border-primary/20 flex items-center justify-center mb-6">
                {getIcon(topic.icon)}
              </div>
              
              <h3 className="text-xl font-bold mb-2 z-10">{topic.name}</h3>
              <p className="text-muted-foreground text-sm flex-1 mb-6 z-10 line-clamp-2">
                {topic.desc}
              </p>
              
              <div className="flex items-center justify-between mt-auto z-10">
                <span className="text-xs font-semibold px-2.5 py-1 rounded-md bg-secondary/10 text-secondary border border-secondary/20">
                  {topic.count} MCQs
                </span>
                
                <Link href={`/mcqs?topic=${encodeURIComponent(topic.name)}`}>
                  <Button size="sm" variant="ghost" className="p-0 hover:bg-transparent hover:text-primary group/btn">
                    Practice <ChevronRight className="ml-1 w-4 h-4 group-hover/btn:translate-x-1 transition-transform" />
                  </Button>
                </Link>
              </div>
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
}
