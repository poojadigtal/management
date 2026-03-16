import { useState, useEffect, useRef } from "react";
import { Link } from "wouter";
import { motion, AnimatePresence } from "framer-motion";
import { mcqData, MCQ } from "@/lib/data";
import { useAuth } from "@/hooks/use-auth";
import { useQuizStore } from "@/hooks/use-quiz-store";
import { Button } from "@/components/ui/button";
import { Clock, Play, Trophy, AlertTriangle, ArrowRight } from "lucide-react";
import confetti from "canvas-confetti";

type QuizState = 'setup' | 'active' | 'results';

export default function Quiz() {
  const { user } = useAuth();
  const { saveResult } = useQuizStore(user?.id);
  
  const [state, setState] = useState<QuizState>('setup');
  const [topic, setTopic] = useState<string>("Mixed");
  const [timeLimit, setTimeLimit] = useState<number>(0); // 0 means no limit, otherwise seconds
  
  const [questions, setQuestions] = useState<MCQ[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<number, number>>({});
  
  const [timeLeft, setTimeLeft] = useState(0);
  const timerRef = useRef<NodeJS.Timeout | null>(null);

  // Setup Quiz
  const startQuiz = () => {
    let selectedQs: MCQ[] = [];
    if (topic === "Mixed") {
      // Pick 2 questions from each topic
      Object.values(mcqData).forEach(qs => {
        const shuffled = [...qs].sort(() => 0.5 - Math.random());
        selectedQs.push(...shuffled.slice(0, 2));
      });
      selectedQs = selectedQs.sort(() => 0.5 - Math.random()); // Shuffle all
    } else {
      selectedQs = [...mcqData[topic]].sort(() => 0.5 - Math.random());
    }
    
    setQuestions(selectedQs);
    setCurrentIndex(0);
    setAnswers({});
    
    if (timeLimit > 0) {
      setTimeLeft(timeLimit * selectedQs.length);
    }
    setState('active');
  };

  // Timer Effect
  useEffect(() => {
    if (state === 'active' && timeLimit > 0) {
      timerRef.current = setInterval(() => {
        setTimeLeft(prev => {
          if (prev <= 1) {
            clearInterval(timerRef.current!);
            finishQuiz();
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    }
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [state, timeLimit]);

  const handleSelect = (index: number) => {
    setAnswers(prev => ({ ...prev, [currentIndex]: index }));
  };

  const handleNext = () => {
    if (currentIndex < questions.length - 1) setCurrentIndex(c => c + 1);
  };
  
  const handlePrev = () => {
    if (currentIndex > 0) setCurrentIndex(c => c - 1);
  };

  const finishQuiz = () => {
    if (timerRef.current) clearInterval(timerRef.current);
    
    let score = 0;
    questions.forEach((q, i) => {
      if (answers[i] === q.answer) score++;
    });
    
    const percentage = Math.round((score / questions.length) * 100);
    
    if (user) {
      saveResult({
        topic,
        score,
        total: questions.length,
        percentage
      });
    }

    if (percentage >= 70) {
      confetti({
        particleCount: 150,
        spread: 70,
        origin: { y: 0.6 },
        colors: ['#8B5CF6', '#00E5FF', '#EC4899']
      });
    }
    
    setState('results');
  };

  const formatTime = (seconds: number) => {
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${m}:${s.toString().padStart(2, '0')}`;
  };

  if (!user) {
    return (
      <div className="flex flex-col items-center justify-center py-20 text-center">
        <div className="w-20 h-20 bg-muted rounded-full flex items-center justify-center mb-6">
          <AlertTriangle className="w-10 h-10 text-muted-foreground" />
        </div>
        <h2 className="text-3xl font-bold mb-4">Login Required</h2>
        <p className="text-muted-foreground mb-8 max-w-md">You need to be logged in to take formal quizzes and save your progress to the dashboard.</p>
        <div className="flex gap-4">
          <Link href="/login"><Button>Sign In</Button></Link>
          <Link href="/mcqs"><Button variant="outline">Practice without saving</Button></Link>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto w-full">
      {state === 'setup' && (
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="glass-card p-8 md:p-12">
          <div className="flex items-center gap-4 mb-8 border-b border-border/50 pb-6">
            <div className="p-3 bg-primary/10 rounded-xl text-primary"><Trophy size={28} /></div>
            <div>
              <h1 className="text-3xl font-bold">Quiz Setup</h1>
              <p className="text-muted-foreground">Configure your test environment</p>
            </div>
          </div>
          
          <div className="space-y-8">
            <div>
              <label className="block text-sm font-semibold mb-3">Select Topic</label>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <button 
                  onClick={() => setTopic("Mixed")}
                  className={`p-4 rounded-xl border-2 text-left font-medium transition-all ${topic === "Mixed" ? 'border-primary bg-primary/10' : 'border-border bg-card hover:border-primary/50'}`}
                >
                  Mixed Review (All Topics)
                </button>
                {Object.keys(mcqData).map(t => (
                  <button 
                    key={t}
                    onClick={() => setTopic(t)}
                    className={`p-4 rounded-xl border-2 text-left font-medium transition-all ${topic === t ? 'border-primary bg-primary/10' : 'border-border bg-card hover:border-primary/50'}`}
                  >
                    {t}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-sm font-semibold mb-3">Time Limit (Per Question)</label>
              <div className="flex flex-wrap gap-3">
                {[0, 30, 60, 90].map(t => (
                  <button 
                    key={t}
                    onClick={() => setTimeLimit(t)}
                    className={`px-6 py-3 rounded-xl border-2 font-medium transition-all ${timeLimit === t ? 'border-secondary bg-secondary/10 text-secondary-foreground dark:text-secondary' : 'border-border bg-card hover:border-secondary/50'}`}
                  >
                    {t === 0 ? "No Limit" : `${t} Seconds`}
                  </button>
                ))}
              </div>
            </div>
          </div>
          
          <div className="mt-10 flex justify-end">
            <Button size="lg" onClick={startQuiz} className="px-10 text-lg">
              <Play className="mr-2 w-5 h-5" /> Start Quiz
            </Button>
          </div>
        </motion.div>
      )}

      {state === 'active' && (
        <div className="w-full">
          <div className="flex justify-between items-center mb-6 bg-card border border-border p-4 rounded-2xl shadow-sm">
            <div className="font-semibold text-lg">
              Question {currentIndex + 1} <span className="text-muted-foreground text-sm font-normal">of {questions.length}</span>
            </div>
            {timeLimit > 0 && (
              <div className={`flex items-center gap-2 font-mono text-lg font-bold px-4 py-1.5 rounded-lg ${timeLeft < 30 ? 'bg-destructive/10 text-destructive' : 'bg-primary/10 text-primary'}`}>
                <Clock size={20} /> {formatTime(timeLeft)}
              </div>
            )}
          </div>
          
          <div className="w-full h-2 bg-muted rounded-full mb-8 overflow-hidden">
            <div 
              className="h-full bg-gradient-to-r from-primary to-accent transition-all duration-300"
              style={{ width: `${((currentIndex) / questions.length) * 100}%` }}
            />
          </div>

          <motion.div
            key={currentIndex}
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            className="glass-card p-6 md:p-10 mb-6"
          >
            <h2 className="text-xl md:text-2xl font-bold mb-8 leading-relaxed">
              {questions[currentIndex].q}
            </h2>

            <div className="space-y-3">
              {questions[currentIndex].options.map((opt, i) => (
                <button
                  key={i}
                  onClick={() => handleSelect(i)}
                  className={`w-full text-left justify-start h-auto min-h-14 p-4 rounded-xl border-2 transition-all flex items-center gap-3
                    ${answers[currentIndex] === i 
                      ? "border-primary bg-primary/10 text-foreground" 
                      : "border-border bg-card/50 hover:border-primary/50 hover:bg-card"}`}
                >
                  <div className={`w-6 h-6 rounded-full border flex items-center justify-center text-xs flex-shrink-0
                      ${answers[currentIndex] === i ? 'border-primary text-primary' : 'border-muted-foreground text-muted-foreground'}`}
                  >
                    {String.fromCharCode(65 + i)}
                  </div>
                  <span className="text-base font-medium">{opt}</span>
                </button>
              ))}
            </div>
          </motion.div>

          <div className="flex justify-between items-center">
            <Button variant="outline" onClick={handlePrev} disabled={currentIndex === 0}>
              Previous
            </Button>
            
            {currentIndex < questions.length - 1 ? (
              <Button onClick={handleNext} disabled={answers[currentIndex] === undefined}>
                Next <ArrowRight className="ml-2 w-4 h-4" />
              </Button>
            ) : (
              <Button 
                onClick={finishQuiz} 
                disabled={Object.keys(answers).length < questions.length}
                className="bg-success hover:bg-success/90 text-white"
              >
                Submit Quiz
              </Button>
            )}
          </div>
        </div>
      )}

      {state === 'results' && (
        <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="glass-card p-8 text-center">
          <div className="w-24 h-24 mx-auto bg-gradient-to-br from-primary to-accent rounded-full flex items-center justify-center text-white mb-6 shadow-xl shadow-primary/30">
            <Trophy size={40} />
          </div>
          
          <h1 className="text-4xl font-bold mb-2">Quiz Complete!</h1>
          <p className="text-muted-foreground text-lg mb-8">Topic: {topic}</p>
          
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-10">
            <div className="p-4 bg-card border border-border rounded-2xl">
              <div className="text-3xl font-bold text-primary mb-1">
                {Math.round((Object.values(answers).filter((a,i) => a === questions[i].answer).length / questions.length) * 100)}%
              </div>
              <div className="text-xs text-muted-foreground uppercase tracking-wider font-semibold">Score</div>
            </div>
            <div className="p-4 bg-card border border-border rounded-2xl">
              <div className="text-3xl font-bold text-success mb-1">
                {Object.values(answers).filter((a,i) => a === questions[i].answer).length}
              </div>
              <div className="text-xs text-muted-foreground uppercase tracking-wider font-semibold">Correct</div>
            </div>
            <div className="p-4 bg-card border border-border rounded-2xl">
              <div className="text-3xl font-bold text-destructive mb-1">
                {questions.length - Object.values(answers).filter((a,i) => a === questions[i].answer).length}
              </div>
              <div className="text-xs text-muted-foreground uppercase tracking-wider font-semibold">Incorrect</div>
            </div>
            <div className="p-4 bg-card border border-border rounded-2xl">
              <div className="text-3xl font-bold text-foreground mb-1">{questions.length}</div>
              <div className="text-xs text-muted-foreground uppercase tracking-wider font-semibold">Total</div>
            </div>
          </div>
          
          <div className="flex flex-col sm:flex-row justify-center gap-4">
            <Button size="lg" onClick={() => setState('setup')} variant="outline">
              Take Another Quiz
            </Button>
            <Link href="/dashboard">
              <Button size="lg" className="w-full sm:w-auto">
                View Dashboard
              </Button>
            </Link>
          </div>
        </motion.div>
      )}
    </div>
  );
}
