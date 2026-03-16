import { useState, useEffect } from 'react';

export type QuizResult = {
  id: string;
  topic: string;
  score: number;
  total: number;
  percentage: number;
  date: string;
  userId: string;
};

export function useQuizStore(userId: string | undefined) {
  const [results, setResults] = useState<QuizResult[]>([]);

  useEffect(() => {
    const loadResults = () => {
      const stored = localStorage.getItem('mpp_quiz_results');
      if (stored) {
        try {
          const parsed = JSON.parse(stored) as QuizResult[];
          setResults(parsed.filter(r => r.userId === userId));
        } catch (e) {
          console.error("Failed to parse quiz results", e);
        }
      }
    };
    if (userId) {
      loadResults();
    } else {
      setResults([]);
    }
  }, [userId]);

  const saveResult = (result: Omit<QuizResult, 'id' | 'date'>) => {
    if (!userId) return;
    
    const newResult: QuizResult = {
      ...result,
      id: crypto.randomUUID(),
      date: new Date().toISOString(),
    };

    const stored = localStorage.getItem('mpp_quiz_results');
    let allResults: QuizResult[] = [];
    if (stored) {
      try {
        allResults = JSON.parse(stored);
      } catch (e) {
        // ignore
      }
    }
    
    allResults.push(newResult);
    localStorage.setItem('mpp_quiz_results', JSON.stringify(allResults));
    setResults(allResults.filter(r => r.userId === userId));
    return newResult;
  };

  return { results, saveResult };
}
