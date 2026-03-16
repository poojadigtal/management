import { useState, useEffect } from "react";
import { useLocation } from "wouter";
import { motion, AnimatePresence } from "framer-motion";
import { mcqData } from "@/lib/data";
import { Button } from "@/components/ui/button";
import { CheckCircle2, XCircle, ArrowRight, ArrowLeft, RotateCcw, ListFilter } from "lucide-react";

export default function Practice() {
  const [location] = useLocation();
  const searchParams = new URLSearchParams(window.location.search);
  const initialTopic = searchParams.get("topic") || Object.keys(mcqData)[0];
  
  const [topic, setTopic] = useState(initialTopic);
  const [questions, setQuestions] = useState(mcqData[initialTopic]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [isAnswered, setIsAnswered] = useState(false);
  const [score, setScore] = useState(0);

  // When topic changes, reset state
  useEffect(() => {
    setQuestions(mcqData[topic]);
    setCurrentIndex(0);
    setSelectedOption(null);
    setIsAnswered(false);
    setScore(0);
  }, [topic]);

  const currentQ = questions[currentIndex];
  const progress = ((currentIndex + 1) / questions.length) * 100;

  const handleSelect = (index: number) => {
    if (isAnswered) return;
    setSelectedOption(index);
  };

  const handleCheck = () => {
    if (selectedOption === null) return;
    setIsAnswered(true);
    if (selectedOption === currentQ.answer) {
      setScore(s => s + 1);
    }
  };

  const handleNext = () => {
    if (currentIndex < questions.length - 1) {
      setCurrentIndex(c => c + 1);
      setSelectedOption(null);
      setIsAnswered(false);
    }
  };
  
  const handlePrev = () => {
    if (currentIndex > 0) {
      setCurrentIndex(c => c - 1);
      setSelectedOption(null);
      setIsAnswered(false); // In a real app we might remember past answers, keeping simple here
    }
  };

  return (
    <div className="max-w-4xl mx-auto">
      {/* Header Controls */}
      <div className="flex flex-col sm:flex-row justify-between items-center gap-4 mb-8">
        <div className="flex items-center gap-2">
          <ListFilter className="w-5 h-5 text-primary" />
          <select 
            value={topic}
            onChange={(e) => setTopic(e.target.value)}
            className="bg-card border border-border rounded-lg py-2 px-3 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-primary/50"
          >
            {Object.keys(mcqData).map(t => (
              <option key={t} value={t}>{t}</option>
            ))}
          </select>
        </div>
        
        <div className="flex items-center gap-4 text-sm font-medium">
          <div className="px-3 py-1 rounded-full bg-card border border-border">
            Score: <span className="text-primary">{score}</span>
          </div>
          <div className="px-3 py-1 rounded-full bg-card border border-border">
            Question {currentIndex + 1} / {questions.length}
          </div>
        </div>
      </div>

      {/* Progress Bar */}
      <div className="w-full h-2 bg-muted rounded-full mb-8 overflow-hidden">
        <div 
          className="h-full bg-gradient-to-r from-primary to-accent transition-all duration-500 ease-out"
          style={{ width: `${progress}%` }}
        />
      </div>

      {/* Question Card */}
      <AnimatePresence mode="wait">
        <motion.div
          key={currentIndex}
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -20 }}
          transition={{ duration: 0.3 }}
          className="glass-card p-6 md:p-10"
        >
          <h2 className="text-xl md:text-2xl font-bold mb-8 leading-relaxed">
            {currentQ.q}
          </h2>

          <div className="space-y-3 mb-8">
            {currentQ.options.map((opt, i) => {
              let btnClass = "w-full text-left justify-start h-auto min-h-14 p-4 rounded-xl border-2 transition-all ";
              
              if (!isAnswered) {
                btnClass += selectedOption === i 
                  ? "border-primary bg-primary/10 text-foreground" 
                  : "border-border bg-card/50 hover:border-primary/50 hover:bg-card";
              } else {
                if (i === currentQ.answer) {
                  btnClass += "border-success bg-success/10 text-success-foreground dark:text-success"; // Correct answer
                } else if (selectedOption === i) {
                  btnClass += "border-destructive bg-destructive/10 text-destructive-foreground dark:text-destructive"; // Wrong selected
                } else {
                  btnClass += "border-border bg-card/20 opacity-50"; // Others
                }
              }

              return (
                <button
                  key={i}
                  onClick={() => handleSelect(i)}
                  disabled={isAnswered}
                  className={btnClass}
                >
                  <div className="flex items-center gap-3">
                    <div className={`w-6 h-6 rounded-full border flex items-center justify-center text-xs flex-shrink-0
                      ${isAnswered && i === currentQ.answer ? 'bg-success border-success text-white' : 
                        isAnswered && selectedOption === i ? 'bg-destructive border-destructive text-white' : 
                        selectedOption === i ? 'border-primary text-primary' : 'border-muted-foreground text-muted-foreground'}`}
                    >
                      {String.fromCharCode(65 + i)}
                    </div>
                    <span className="text-base font-medium">{opt}</span>
                    
                    {/* Status Icons */}
                    {isAnswered && i === currentQ.answer && <CheckCircle2 className="w-5 h-5 text-success ml-auto flex-shrink-0" />}
                    {isAnswered && selectedOption === i && i !== currentQ.answer && <XCircle className="w-5 h-5 text-destructive ml-auto flex-shrink-0" />}
                  </div>
                </button>
              );
            })}
          </div>

          <div className="flex justify-between items-center pt-6 border-t border-border/50">
            <Button 
              variant="outline" 
              onClick={handlePrev} 
              disabled={currentIndex === 0}
            >
              <ArrowLeft className="mr-2 w-4 h-4" /> Previous
            </Button>
            
            {!isAnswered ? (
              <Button 
                onClick={handleCheck} 
                disabled={selectedOption === null}
                className="px-8"
              >
                Check Answer
              </Button>
            ) : currentIndex < questions.length - 1 ? (
              <Button onClick={handleNext} className="px-8 bg-secondary text-secondary-foreground hover:bg-secondary/90">
                Next <ArrowRight className="ml-2 w-4 h-4" />
              </Button>
            ) : (
              <Button onClick={() => setTopic(topic)} variant="outline" className="px-8">
                <RotateCcw className="mr-2 w-4 h-4" /> Restart Topic
              </Button>
            )}
          </div>
        </motion.div>
      </AnimatePresence>
    </div>
  );
}
