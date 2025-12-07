import React, { useState } from 'react';
import { QuizQuestion, QuestionType } from '../types';

interface QuizTakingProps {
  questions: QuizQuestion[];
  onComplete: (answers: Record<string, string>) => void;
  isEvaluating: boolean;
}

const QuizTaking: React.FC<QuizTakingProps> = ({ questions, onComplete, isEvaluating }) => {
  const [currentIdx, setCurrentIdx] = useState(0);
  const [answers, setAnswers] = useState<Record<string, string>>({});

  const currentQ = questions[currentIdx];
  const progress = ((currentIdx + 1) / questions.length) * 100;

  const handleAnswerChange = (val: string) => {
    setAnswers(prev => ({
      ...prev,
      [currentQ.id]: val
    }));
  };

  const handleNext = () => {
    if (currentIdx < questions.length - 1) {
      setCurrentIdx(prev => prev + 1);
    } else {
      onComplete(answers);
    }
  };

  const isCurrentAnswered = !!answers[currentQ.id];

  // Render different input types
  const renderInput = () => {
    switch (currentQ.type) {
      case QuestionType.MULTIPLE_CHOICE:
        return (
          <div className="space-y-3">
            {currentQ.options?.map((opt, i) => (
              <button
                key={i}
                onClick={() => handleAnswerChange(opt)}
                className={`w-full p-4 text-left rounded-xl border-2 transition-all ${
                  answers[currentQ.id] === opt
                    ? 'border-indigo-500 bg-indigo-50 ring-2 ring-indigo-200'
                    : 'border-gray-200 hover:border-indigo-300 hover:bg-gray-50'
                }`}
              >
                <div className="flex items-center">
                  <div className={`w-6 h-6 rounded-full border flex items-center justify-center mr-3 ${
                    answers[currentQ.id] === opt ? 'bg-indigo-500 border-indigo-500 text-white' : 'border-gray-300'
                  }`}>
                    {answers[currentQ.id] === opt && <div className="w-2 h-2 bg-white rounded-full" />}
                  </div>
                  <span className="text-gray-800">{opt}</span>
                </div>
              </button>
            ))}
          </div>
        );
      
      case QuestionType.TRUE_FALSE:
        return (
          <div className="flex gap-4">
            {['True', 'False'].map((opt) => (
              <button
                key={opt}
                onClick={() => handleAnswerChange(opt)}
                className={`flex-1 p-6 text-center rounded-xl border-2 font-bold text-lg transition-all ${
                  answers[currentQ.id] === opt
                    ? opt === 'True' ? 'border-green-500 bg-green-50 text-green-700' : 'border-red-500 bg-red-50 text-red-700'
                    : 'border-gray-200 hover:bg-gray-50 text-gray-600'
                }`}
              >
                {opt}
              </button>
            ))}
          </div>
        );

      case QuestionType.FILL_IN_THE_BLANK:
      case QuestionType.SHORT_ANSWER:
        return (
          <div>
            <textarea
              value={answers[currentQ.id] || ''}
              onChange={(e) => handleAnswerChange(e.target.value)}
              placeholder="Type your answer here..."
              rows={4}
              className="w-full p-4 border-2 border-gray-300 rounded-xl focus:border-indigo-500 focus:ring focus:ring-indigo-200 transition-colors text-lg"
            />
          </div>
        );
      
      default:
        return null;
    }
  };

  if (isEvaluating) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[50vh] space-y-6">
        <div className="w-24 h-24 border-4 border-indigo-200 border-t-indigo-600 rounded-full animate-spin"></div>
        <h2 className="text-2xl font-bold text-gray-800">Checking your work...</h2>
        <p className="text-gray-500">Our AI teacher is reviewing your answers!</p>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto">
      {/* Progress Bar */}
      <div className="mb-8">
        <div className="flex justify-between text-sm font-semibold text-gray-500 mb-2">
          <span>Question {currentIdx + 1} of {questions.length}</span>
          <span>{Math.round(progress)}%</span>
        </div>
        <div className="w-full bg-gray-200 rounded-full h-3 overflow-hidden">
          <div 
            className="bg-indigo-500 h-3 rounded-full transition-all duration-500 ease-out" 
            style={{ width: `${progress}%` }}
          />
        </div>
      </div>

      <div className="bg-white p-8 rounded-2xl shadow-xl min-h-[400px] flex flex-col">
        <div className="mb-8">
          <span className="inline-block px-3 py-1 bg-gray-100 text-gray-500 rounded-full text-xs font-bold uppercase tracking-wide mb-3">
            {currentQ.type.replace(/_/g, ' ')}
          </span>
          <h2 className="text-2xl font-bold text-gray-800 leading-snug">
            {currentQ.question}
          </h2>
        </div>

        <div className="flex-grow">
          {renderInput()}
        </div>

        <div className="mt-8 pt-6 border-t flex justify-between items-center">
           <button 
              onClick={() => setCurrentIdx(Math.max(0, currentIdx - 1))}
              disabled={currentIdx === 0}
              className="text-gray-500 font-semibold hover:text-indigo-600 disabled:opacity-30 disabled:hover:text-gray-500"
            >
              Back
            </button>
            <button
              onClick={handleNext}
              disabled={!isCurrentAnswered}
              className={`px-8 py-3 rounded-lg font-bold text-white transition-all transform ${
                isCurrentAnswered
                  ? 'bg-indigo-600 hover:bg-indigo-700 hover:scale-105 shadow-md'
                  : 'bg-gray-300 cursor-not-allowed'
              }`}
            >
              {currentIdx === questions.length - 1 ? 'Finish & Check' : 'Next Question'}
            </button>
        </div>
      </div>
    </div>
  );
};

export default QuizTaking;