import React from 'react';
import { QuizResult, QuizQuestion, QuestionEvaluation } from '../types';

interface ResultsAnalysisProps {
  result: QuizResult;
  questions: QuizQuestion[];
  userAnswers: Record<string, string>;
  onRetryWeakAreas: () => void;
  onNewTopic: () => void;
  isRegenerating: boolean;
}

const ResultsAnalysis: React.FC<ResultsAnalysisProps> = ({ 
  result, 
  questions, 
  userAnswers, 
  onRetryWeakAreas, 
  onNewTopic,
  isRegenerating 
}) => {

  const getScoreColor = (score: number) => {
    if (score >= 80) return 'text-green-600';
    if (score >= 50) return 'text-yellow-600';
    return 'text-red-600';
  };

  const getScoreBg = (score: number) => {
    if (score >= 80) return 'bg-green-100 border-green-200';
    if (score >= 50) return 'bg-yellow-100 border-yellow-200';
    return 'bg-red-100 border-red-200';
  };

  return (
    <div className="max-w-4xl mx-auto pb-12 animate-fade-in">
      {/* Header Card */}
      <div className="bg-white rounded-3xl shadow-xl overflow-hidden mb-8">
        <div className={`p-8 text-center ${getScoreBg(result.overallScore)}`}>
          <h2 className="text-3xl font-bold text-gray-800 mb-2">Quiz Complete!</h2>
          <div className="text-6xl font-black mb-2 flex justify-center items-baseline gap-2">
            <span className={getScoreColor(result.overallScore)}>{result.overallScore}</span>
            <span className="text-2xl text-gray-500">/ 100</span>
          </div>
          <p className="text-gray-700 text-lg max-w-2xl mx-auto font-medium">
            {result.summary}
          </p>
        </div>
        
        <div className="p-6 grid md:grid-cols-2 gap-6 bg-white">
          {result.weakAreas.length > 0 && (
            <div className="bg-red-50 p-4 rounded-xl border border-red-100">
              <h3 className="text-red-800 font-bold mb-2 flex items-center">
                <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" /></svg>
                Needs Practice
              </h3>
              <ul className="list-disc list-inside text-red-700 space-y-1">
                {result.weakAreas.map((area, i) => <li key={i}>{area}</li>)}
              </ul>
            </div>
          )}
          {result.strongAreas.length > 0 && (
            <div className="bg-green-50 p-4 rounded-xl border border-green-100">
              <h3 className="text-green-800 font-bold mb-2 flex items-center">
                <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
                Great Job On
              </h3>
              <ul className="list-disc list-inside text-green-700 space-y-1">
                {result.strongAreas.map((area, i) => <li key={i}>{area}</li>)}
              </ul>
            </div>
          )}
        </div>
      </div>

      {/* Action Buttons */}
      <div className="flex flex-col sm:flex-row gap-4 justify-center mb-12">
        {result.weakAreas.length > 0 && (
          <button 
            onClick={onRetryWeakAreas}
            disabled={isRegenerating}
            className="px-8 py-3 bg-indigo-600 text-white font-bold rounded-xl shadow-lg hover:bg-indigo-700 hover:scale-105 transition-transform flex items-center justify-center gap-2"
          >
            {isRegenerating ? (
              <>Processing...</>
            ) : (
              <>
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" /></svg>
                Practice Weak Areas
              </>
            )}
          </button>
        )}
        <button 
          onClick={onNewTopic}
          className="px-8 py-3 bg-white text-gray-700 font-bold rounded-xl shadow border border-gray-200 hover:bg-gray-50 transition-colors"
        >
          Upload New Homework
        </button>
      </div>

      {/* Question Breakdown */}
      <h3 className="text-2xl font-bold text-gray-800 mb-6 pl-2 border-l-4 border-indigo-500">Detailed Review</h3>
      <div className="space-y-6">
        {result.evaluations.map((ev: QuestionEvaluation, idx) => {
          const q = questions.find(qu => qu.id === ev.questionId);
          if (!q) return null;

          return (
            <div key={idx} className="bg-white rounded-xl shadow-md overflow-hidden border border-gray-100">
              <div className="p-6">
                <div className="flex items-start justify-between mb-4">
                  <div className="flex-1">
                    <span className="text-xs font-bold text-gray-400 uppercase tracking-wide">Question {idx + 1}</span>
                    <p className="text-lg font-semibold text-gray-900 mt-1">{q.question}</p>
                  </div>
                  <div className={`ml-4 px-3 py-1 rounded-full text-sm font-bold whitespace-nowrap ${ev.isCorrect ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                    {ev.score}/100
                  </div>
                </div>

                <div className="space-y-3 bg-gray-50 p-4 rounded-lg">
                  <div>
                    <span className="text-xs font-bold text-gray-500 uppercase">Your Answer</span>
                    <p className={`font-medium ${ev.isCorrect ? 'text-green-700' : 'text-red-600'}`}>
                      {userAnswers[q.id] || "(No Answer)"}
                    </p>
                  </div>
                  {!ev.isCorrect && (
                     <div>
                      <span className="text-xs font-bold text-gray-500 uppercase">Feedback</span>
                      <p className="text-gray-700">{ev.feedback}</p>
                    </div>
                  )}
                  {ev.isCorrect && (
                     <div>
                      <span className="text-xs font-bold text-gray-500 uppercase">Comments</span>
                      <p className="text-gray-700">{ev.feedback}</p>
                    </div>
                  )}
                </div>
                
                <div className="mt-4 pt-4 border-t border-gray-100">
                  <span className="text-xs font-bold text-indigo-500 uppercase flex items-center mb-1">
                    <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
                    Explanation
                  </span>
                  <p className="text-gray-600 text-sm">{ev.explanation}</p>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default ResultsAnalysis;