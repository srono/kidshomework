import React, { useState } from 'react';
import { AppStage, Difficulty, KnowledgeBase, QuestionType, QuizQuestion, QuizResult, UploadedFile } from './types';
import * as GeminiService from './services/geminiService';
import FileUpload from './components/FileUpload';
import QuizConfig from './components/QuizConfig';
import QuizTaking from './components/QuizTaking';
import ResultsAnalysis from './components/ResultsAnalysis';

function App() {
  const [stage, setStage] = useState<AppStage>(AppStage.UPLOAD);
  const [knowledge, setKnowledge] = useState<KnowledgeBase | null>(null);
  const [questions, setQuestions] = useState<QuizQuestion[]>([]);
  const [userAnswers, setUserAnswers] = useState<Record<string, string>>({});
  const [result, setResult] = useState<QuizResult | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // -- Handlers --

  const handleFilesSelected = async (files: UploadedFile[]) => {
    setIsLoading(true);
    setError(null);
    try {
      // 1. Ingest
      const kb = await GeminiService.ingestHomeworkImages(files);
      setKnowledge(kb);
      setStage(AppStage.CONFIG);
    } catch (e: any) {
      console.error(e);
      setError("Failed to analyze images. Please try clearer photos.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleStartQuiz = async (prompt: string) => {
    if (!knowledge) return;
    setIsLoading(true);
    setError(null);
    try {
      // 2. Generate Quiz using the prompt
      const qs = await GeminiService.generateQuiz(prompt);
      setQuestions(qs);
      setStage(AppStage.QUIZ);
    } catch (e: any) {
      console.error(e);
      setError("Failed to generate quiz. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleQuizComplete = async (answers: Record<string, string>) => {
    if (!knowledge) return;
    setUserAnswers(answers);
    setStage(AppStage.EVALUATING);
    try {
      // 3. Evaluate
      const res = await GeminiService.evaluateQuiz(knowledge, questions, answers);
      setResult(res);
      setStage(AppStage.RESULTS);
    } catch (e: any) {
      console.error(e);
      setError("Failed to evaluate quiz. Please check internet connection.");
      setStage(AppStage.QUIZ); // Go back so they don't lose answers
    }
  };

  const handleRetryWeakAreas = () => {
    if (result && result.weakAreas.length > 0 && knowledge) {
      // Logic for adaptive learning
      // We manually construct the prompt here for the retry action
      // Default to all question types for adaptive retry to ensure variety
      const allTypes = Object.values(QuestionType);
      const prompt = GeminiService.createQuizPrompt(knowledge, 5, Difficulty.MEDIUM, allTypes, result.weakAreas);
      handleStartQuiz(prompt);
    }
  };

  const handleNewTopic = () => {
    setKnowledge(null);
    setQuestions([]);
    setResult(null);
    setUserAnswers({});
    setStage(AppStage.UPLOAD);
  };

  // -- Render Helpers --

  const renderStage = () => {
    switch (stage) {
      case AppStage.UPLOAD:
      case AppStage.ANALYZING:
        return (
          <FileUpload 
            onFilesSelected={handleFilesSelected} 
            isLoading={isLoading} 
          />
        );
      
      case AppStage.CONFIG:
      case AppStage.GENERATING_QUIZ:
        return knowledge ? (
          <QuizConfig 
            knowledge={knowledge} 
            onStartQuiz={(prompt) => handleStartQuiz(prompt)} 
            isGenerating={isLoading} 
          />
        ) : null;
      
      case AppStage.QUIZ:
      case AppStage.EVALUATING:
        return (
          <QuizTaking 
            questions={questions} 
            onComplete={handleQuizComplete} 
            isEvaluating={stage === AppStage.EVALUATING} 
          />
        );

      case AppStage.RESULTS:
        return result ? (
          <ResultsAnalysis 
            result={result} 
            questions={questions} 
            userAnswers={userAnswers}
            onRetryWeakAreas={handleRetryWeakAreas}
            onNewTopic={handleNewTopic}
            isRegenerating={isLoading}
          />
        ) : null;

      default:
        return <div>Unknown Stage</div>;
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col font-sans">
      {/* Header */}
      <header className="bg-white shadow-sm sticky top-0 z-10">
        <div className="max-w-6xl mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2 cursor-pointer" onClick={() => { if(confirm('Go back home? Progress will be lost.')) handleNewTopic() }}>
            <div className="bg-indigo-600 p-2 rounded-lg">
              <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
              </svg>
            </div>
            <h1 className="text-xl font-bold text-gray-800 tracking-tight">Homework Hero</h1>
          </div>
          <div className="text-sm font-medium text-gray-500">
            {stage === AppStage.UPLOAD && "Step 1: Upload"}
            {stage === AppStage.CONFIG && "Step 2: Setup"}
            {stage === AppStage.QUIZ && "Step 3: Quiz"}
            {stage === AppStage.RESULTS && "Step 4: Review"}
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-grow p-4 md:p-8">
        {error && (
          <div className="max-w-2xl mx-auto mb-6 bg-red-100 border-l-4 border-red-500 text-red-700 p-4 rounded shadow-sm" role="alert">
            <p className="font-bold">Error</p>
            <p>{error}</p>
          </div>
        )}
        
        {renderStage()}
      </main>

      {/* Footer */}
      <footer className="bg-white border-t py-6 mt-8">
        <div className="max-w-6xl mx-auto px-4 text-center text-gray-400 text-sm">
          <p>© {new Date().getFullYear()} Homework Hero. Powered by Gemini.</p>
        </div>
      </footer>
    </div>
  );
}

export default App;