import { Button } from "@/components/ui/button";
import { Link } from "wouter";
import { motion } from "framer-motion";
import { BookOpen, BrainCircuit, Target, Trophy, ArrowRight, Zap } from "lucide-react";

export default function Home() {
  const features = [
    { icon: <BrainCircuit className="w-6 h-6 text-primary" />, title: "Smart Learning", desc: "Interactive MCQs designed to test and improve your core management concepts." },
    { icon: <Target className="w-6 h-6 text-accent" />, title: "Topic Focus", desc: "Isolate your study sessions to specific areas like Six Sigma, TQM, or Kaizen." },
    { icon: <Trophy className="w-6 h-6 text-secondary" />, title: "Track Progress", desc: "Take timed quizzes and view detailed analytics on your personal dashboard." },
  ];

  return (
    <div className="flex flex-col items-center">
      {/* Hero Section */}
      <section className="w-full py-12 md:py-24 lg:py-32 flex flex-col items-center text-center">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary/10 border border-primary/20 text-primary text-sm font-medium mb-8"
        >
          <Zap size={16} className="text-accent" />
          <span>V1.0 is now live — 100+ MCQs added</span>
        </motion.div>
        
        <motion.h1 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.1 }}
          className="text-4xl md:text-6xl lg:text-7xl font-extrabold tracking-tight max-w-4xl"
        >
          Master Management Practices with <br className="hidden md:block" />
          <span className="text-gradient">Smart MCQ Learning</span>
        </motion.h1>
        
        <motion.p 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.2 }}
          className="mt-6 text-lg md:text-xl text-muted-foreground max-w-2xl"
        >
          Elevate your academic and professional career with our premium study platform. 
          Covering TQM, Six Sigma, Lean, and more with instant feedback and analytics.
        </motion.p>
        
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.3 }}
          className="mt-10 flex flex-col sm:flex-row gap-4"
        >
          <Link href="/topics">
            <Button size="lg" className="w-full sm:w-auto text-lg px-8">
              Start Learning <ArrowRight className="ml-2 w-5 h-5" />
            </Button>
          </Link>
          <Link href="/quiz">
            <Button size="lg" variant="glass" className="w-full sm:w-auto text-lg px-8">
              Take a Quiz
            </Button>
          </Link>
        </motion.div>
      </section>

      {/* Feature Section */}
      <section className="w-full py-16">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {features.map((f, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.4 + i * 0.1 }}
              className="glass-card p-8 flex flex-col items-start"
            >
              <div className="p-3 rounded-2xl bg-muted/50 mb-4 border border-border/50">
                {f.icon}
              </div>
              <h3 className="text-xl font-bold mb-2">{f.title}</h3>
              <p className="text-muted-foreground">{f.desc}</p>
            </motion.div>
          ))}
        </div>
      </section>

      {/* Interactive Visual Element (using imported image if available or styled div) */}
      <motion.div 
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.8, delay: 0.6 }}
        className="w-full mt-12 rounded-3xl overflow-hidden glass border border-white/10 relative h-[300px] md:h-[400px] flex items-center justify-center group"
      >
        {/* abstract geometric background provided by generated image */}
        <img 
          src={`${import.meta.env.BASE_URL}images/hero-abstract.png`} 
          alt="Abstract geometric shapes" 
          className="absolute inset-0 w-full h-full object-cover opacity-60 group-hover:opacity-80 transition-opacity duration-700 mix-blend-screen"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-background via-background/40 to-transparent" />
        
        <div className="relative z-10 text-center p-6">
          <BookOpen className="w-16 h-16 mx-auto mb-4 text-white drop-shadow-[0_0_15px_rgba(255,255,255,0.5)]" />
          <h2 className="text-3xl md:text-4xl font-bold text-white mb-4">Ready to test your knowledge?</h2>
          <Link href="/signup">
            <Button variant="default" size="lg" className="bg-white text-primary hover:bg-white/90">
              Create Free Account
            </Button>
          </Link>
        </div>
      </motion.div>
    </div>
  );
}
