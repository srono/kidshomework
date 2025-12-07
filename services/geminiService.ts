import { GoogleGenAI, Type, Schema } from "@google/genai";
import { Difficulty, KnowledgeBase, QuestionEvaluation, QuestionType, QuizQuestion, QuizResult, UploadedFile } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

const MODEL_NAME = 'gemini-2.5-flash';

/**
 * Ingests images and extracts knowledge/context.
 */
export const ingestHomeworkImages = async (files: UploadedFile[]): Promise<KnowledgeBase> => {
  const parts = files.map(file => ({
    inlineData: {
      mimeType: file.mimeType,
      data: file.data
    }
  }));

  const prompt = `
    Analyze the following images of homework or study materials. 
    1. Extract all relevant text and concepts.
    2. Identify the main subject and specific topics.
    3. Detect the primary language used in the materials.
    
    Output a structured summary that can be used to generate quiz questions later.
  `;

  // Schema for structured extraction
  const schema: Schema = {
    type: Type.OBJECT,
    properties: {
      summary: { type: Type.STRING, description: "A comprehensive summary of the content found in the images." },
      topics: { type: Type.ARRAY, items: { type: Type.STRING }, description: "List of specific sub-topics covered." },
      language: { type: Type.STRING, description: "The primary language of the content (e.g., 'English', 'French')." },
      rawTextContext: { type: Type.STRING, description: "The raw textual content extracted from the images for reference." }
    },
    required: ["summary", "topics", "language", "rawTextContext"]
  };

  const response = await ai.models.generateContent({
    model: MODEL_NAME,
    contents: {
      parts: [...parts, { text: prompt }]
    },
    config: {
      responseMimeType: "application/json",
      responseSchema: schema,
    }
  });

  if (!response.text) throw new Error("No response from Gemini");
  return JSON.parse(response.text) as KnowledgeBase;
};

/**
 * Creates the prompt string for generating a quiz.
 * Exposed so it can be edited by the user before generation.
 */
export const createQuizPrompt = (
  knowledge: KnowledgeBase, 
  count: number, 
  difficulty: Difficulty,
  questionTypes: QuestionType[],
  weakAreas?: string[]
): string => {
  
  let focusPrompt = "";
  if (weakAreas && weakAreas.length > 0) {
    focusPrompt = `
      IMPORTANT ADAPTIVE LEARNING INSTRUCTION:
      The student previously struggled with: ${weakAreas.join(', ')}.
      Please generate 70% of the questions specifically targeting these weak areas, and 30% covering general topics from the context.
    `;
  }

  const typeDescriptions: Record<string, string> = {
    [QuestionType.MULTIPLE_CHOICE]: "- multiple_choice (4 options)",
    [QuestionType.TRUE_FALSE]: "- true_false",
    [QuestionType.SHORT_ANSWER]: "- short_answer (conceptual understanding)",
    [QuestionType.FILL_IN_THE_BLANK]: "- fill_in_the_blank"
  };

  // Filter instructions based on selected types
  const selectedTypeInstructions = questionTypes
    .map(t => typeDescriptions[t])
    .filter(Boolean)
    .join('\n    ');

  return `
    You are a tutor creating a homework review quiz for a student (approx age 10-14).
    Context: ${knowledge.summary}
    Raw Content Ref: ${knowledge.rawTextContext}
    Language: ${knowledge.language} (Generate questions in this language).
    
    Task: Create ${count} questions.
    Difficulty Level: ${difficulty}.
    ${focusPrompt}

    Allowed Question Types:
    ${selectedTypeInstructions}

    Ensure questions are strictly based on the provided content.
  `;
};

/**
 * Generates a quiz based on the provided prompt.
 */
export const generateQuiz = async (prompt: string): Promise<QuizQuestion[]> => {
  const schema: Schema = {
    type: Type.ARRAY,
    items: {
      type: Type.OBJECT,
      properties: {
        id: { type: Type.STRING },
        type: { type: Type.STRING, enum: ["multiple_choice", "true_false", "short_answer", "fill_in_the_blank"] },
        question: { type: Type.STRING },
        options: { type: Type.ARRAY, items: { type: Type.STRING }, description: "Only for multiple_choice" },
      },
      required: ["id", "type", "question"]
    }
  };

  const response = await ai.models.generateContent({
    model: MODEL_NAME,
    contents: prompt,
    config: {
      responseMimeType: "application/json",
      responseSchema: schema,
      temperature: 0.7
    }
  });

  if (!response.text) throw new Error("Failed to generate quiz");
  return JSON.parse(response.text) as QuizQuestion[];
};

/**
 * Evaluates the user's answers against the knowledge base.
 */
export const evaluateQuiz = async (
  knowledge: KnowledgeBase,
  questions: QuizQuestion[],
  userAnswers: Record<string, string>
): Promise<QuizResult> => {

  // Construct a prompt with Q & A pairs
  const qaPairs = questions.map(q => ({
    question: q.question,
    type: q.type,
    userAnswer: userAnswers[q.id] || "(No Answer)"
  }));

  const prompt = `
    You are a kind and encouraging teacher grading a homework quiz.
    Context: ${knowledge.rawTextContext}
    Subject Language: ${knowledge.language}

    Review the following Student Answers.
    For each question:
    1. Determine if it is correct based on the Context.
    2. Give a score (0-100). Be semantic for short answers (e.g. if the meaning is right, give high score).
    3. Provide helpful feedback. If wrong, explain the correct answer referencing the context.

    After grading individual questions:
    1. Calculate overall score average.
    2. Identify specific sub-topics where the student is weak.
    3. Identify strong areas.
    4. Write a short, encouraging summary (2 sentences).
  `;

  const schema: Schema = {
    type: Type.OBJECT,
    properties: {
      evaluations: {
        type: Type.ARRAY,
        items: {
          type: Type.OBJECT,
          properties: {
            questionId: { type: Type.STRING },
            isCorrect: { type: Type.BOOLEAN },
            score: { type: Type.INTEGER },
            feedback: { type: Type.STRING },
            explanation: { type: Type.STRING }
          },
          required: ["isCorrect", "score", "feedback", "explanation"]
        }
      },
      overallScore: { type: Type.INTEGER },
      weakAreas: { type: Type.ARRAY, items: { type: Type.STRING } },
      strongAreas: { type: Type.ARRAY, items: { type: Type.STRING } },
      summary: { type: Type.STRING }
    },
    required: ["evaluations", "overallScore", "weakAreas", "summary"]
  };

  // Map IDs back after generation because the LLM might hallucinate IDs or lose order. 
  // We will pass the QA pairs as JSON string in the prompt.
  const fullPrompt = `${prompt}\n\nQA Data: ${JSON.stringify(qaPairs)}`;

  const response = await ai.models.generateContent({
    model: MODEL_NAME,
    contents: fullPrompt,
    config: {
      responseMimeType: "application/json",
      responseSchema: schema
    }
  });

  if (!response.text) throw new Error("Failed to evaluate quiz");
  
  const rawResult = JSON.parse(response.text);

  // Fix up IDs to ensure they match our original questions (Mapping by index if ID missing, 
  // but we ask LLM to be smart. For robustness, we assume order holds or we'd inject IDs into the object passed).
  // In this simplified version, we'll map by index since the array order is preserved.
  const evaluations: QuestionEvaluation[] = rawResult.evaluations.map((evalItem: any, index: number) => ({
    ...evalItem,
    questionId: questions[index].id
  }));

  return {
    ...rawResult,
    evaluations
  };
};