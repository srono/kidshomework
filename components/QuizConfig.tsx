import React, { useState, useEffect } from 'react';
import { Difficulty, KnowledgeBase, QuestionType } from '../types';
import { createQuizPrompt } from '../services/geminiService';

interface QuizConfigProps {
  knowledge: KnowledgeBase;
  onStartQuiz: (prompt: string) => void;
  isGenerating: boolean;
}

const QuizConfig: React.FC<QuizConfigProps> = ({ knowledge, onStartQuiz, isGenerating }) => {
  const [difficulty, setDifficulty] = useState<Difficulty>(Difficulty.MEDIUM);
  const [count, setCount] = useState<number>(5);
  const [selectedTypes, setSelectedTypes] = useState<QuestionType[]>([
    QuestionType.MULTIPLE_CHOICE,
    QuestionType.TRUE_FALSE,
    QuestionType.SHORT_ANSWER,
    QuestionType.FILL_IN_THE_BLANK
  ]);
  const [prompt, setPrompt] = useState<string>('');
  const [isManuallyEdited, setIsManuallyEdited] = useState(false);
  const [showPrompt, setShowPrompt] = useState(false);

  // Auto-update prompt when controls change, unless manually edited
  useEffect(() => {
    if (!isManuallyEdited) {
      const newPrompt = createQuizPrompt(knowledge, count, difficulty, selectedTypes);
      setPrompt(newPrompt);
    }
  }, [knowledge, count, difficulty, selectedTypes, isManuallyEdited]);

  const handlePromptChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setPrompt(e.target.value);
    setIsManuallyEdited(true);
  };

  const handleResetPrompt = () => {
    setIsManuallyEdited(false);
  };

  const toggleQuestionType = (type: QuestionType) => {
    setSelectedTypes(prev => {
      // Prevent deselecting the last option
      if (prev.includes(type) && prev.length === 1) return prev;
      
      if (prev.includes(type)) {
        return prev.filter(t => t !== type);
      } else {
        return [...prev, type];
      }
    });
  };

  const availableTypes = [
    { type: QuestionType.MULTIPLE_CHOICE, label: 'Multiple Choice' },
    { type: QuestionType.TRUE_FALSE, label: 'True / False' },
    { type: QuestionType.SHORT_ANSWER, label: 'Short Answer' },
    { type: QuestionType.FILL_IN_THE_BLANK, label: 'Fill in Blank' },
  ];

  const topics = knowledge.topics.slice(0, 5); // Show first 5 topics

  return (
    <div className="max-w-2xl mx-auto space-y-8 animate-fade-in">
      <div className="bg-white p-6 rounded-2xl shadow-lg border-l-4 border-indigo-500">
        <h3 className="text-lg font-bold text-gray-800 mb-2">I found these topics:</h3>
        <div className="flex flex-wrap gap-2">
          {topics.map((t, i) => (
            <span key={i} className="px-3 py-1 bg-indigo-50 text-indigo-700 rounded-full text-sm font-medium">
              {t}
            </span>
          ))}
          {knowledge.topics.length > 5 && (
            <span className="px-3 py-1 text-gray-400 text-sm">+{knowledge.topics.length - 5} more</span>
          )}
        </div>
        <p className="mt-4 text-gray-600 text-sm italic border-t pt-3">
          "{knowledge.summary.substring(0, 150)}..."
        </p>
      </div>

      <div className="bg-white p-8 rounded-2xl shadow-xl">
        <h2 className="text-2xl font-bold text-center mb-8 text-gray-800">Customize Your Quiz</h2>
        
        <div className="space-y-6">
          <div>
            <label className="block text-gray-700 font-semibold mb-3">Difficulty Level</label>
            <div className="grid grid-cols-3 gap-4">
              {[Difficulty.EASY, Difficulty.MEDIUM, Difficulty.HARD].map((level) => (
                <button
                  key={level}
                  onClick={() => setDifficulty(level)}
                  className={`py-3 rounded-xl font-bold transition-all ${
                    difficulty === level
                      ? 'bg-indigo-600 text-white shadow-lg scale-105 ring-2 ring-indigo-300'
                      : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                  }`}
                >
                  {level}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-gray-700 font-semibold mb-3">Question Types</label>
            <div className="grid grid-cols-2 gap-3">
                {availableTypes.map(({ type, label }) => {
                    const isSelected = selectedTypes.includes(type);
                    return (
                        <button
                            key={type}
                            onClick={() => toggleQuestionType(type)}
                            className={`flex items-center p-3 rounded-lg border-2 transition-all ${
                                isSelected 
                                ? 'border-indigo-500 bg-indigo-50 text-indigo-700 font-bold' 
                                : 'border-gray-200 text-gray-500 hover:border-gray-300'
                            }`}
                        >
                            <div className={`w-5 h-5 rounded border flex items-center justify-center mr-3 ${
                                isSelected ? 'bg-indigo-500 border-indigo-500' : 'border-gray-300 bg-white'
                            }`}>
                                {isSelected && <svg className="w-3 h-3 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" /></svg>}
                            </div>
                            {label}
                        </button>
                    )
                })}
            </div>
          </div>

          <div>
            <label className="block text-gray-700 font-semibold mb-3">Number of Questions: {count}</label>
            <input 
              type="range" 
              min="3" 
              max="15" 
              value={count} 
              onChange={(e) => setCount(parseInt(e.target.value))}
              className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-indigo-600"
            />
            <div className="flex justify-between text-xs text-gray-400 mt-1">
              <span>3</span>
              <span>15</span>
            </div>
          </div>

          {/* Prompt Editor Section */}
          <div className="pt-2">
             <button 
                onClick={() => setShowPrompt(!showPrompt)}
                className="flex items-center text-sm font-semibold text-indigo-600 hover:text-indigo-800 focus:outline-none transition-colors"
            >
                <svg className={`w-4 h-4 mr-1 transform transition-transform duration-200 ${showPrompt ? 'rotate-180' : ''}`} fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" /></svg>
                {showPrompt ? 'Hide AI Prompt' : 'View & Edit AI Prompt'}
            </button>
            
            <div className={`transition-all duration-300 ease-in-out overflow-hidden ${showPrompt ? 'max-h-96 opacity-100 mt-4' : 'max-h-0 opacity-0'}`}>
               <div className="flex justify-between items-center mb-2">
                    <label className="block text-gray-700 font-bold text-xs uppercase tracking-wide">Instructions for AI</label>
                    {isManuallyEdited && (
                        <button onClick={handleResetPrompt} className="text-xs text-red-500 hover:text-red-700 underline font-medium">
                            Reset to Default
                        </button>
                    )}
                </div>
                <textarea
                    value={prompt}
                    onChange={handlePromptChange}
                    rows={8}
                    className="w-full p-3 text-sm border-2 border-gray-200 rounded-lg focus:border-indigo-500 focus:ring focus:ring-indigo-200 transition-colors font-mono bg-gray-50 resize-y"
                />
                <p className="text-xs text-gray-400 mt-2 italic">
                    This is the exact prompt sent to Gemini. Feel free to add specific instructions like "Focus on dates" or "Make it funny".
                </p>
            </div>
          </div>

          <button
            onClick={() => onStartQuiz(prompt)}
            disabled={isGenerating}
            className={`w-full py-4 text-xl font-bold text-white rounded-xl shadow-lg transition-all 
              ${isGenerating ? 'bg-gray-400 cursor-wait' : 'bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700 hover:shadow-xl hover:-translate-y-1'}`}
          >
            {isGenerating ? (
              <span className="flex items-center justify-center gap-2">
                 <svg className="animate-spin h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
                Creating Magic...
              </span>
            ) : (
              "Start Quiz!"
            )}
          </button>
        </div>
      </div>
    </div>
  );
};

export default QuizConfig;