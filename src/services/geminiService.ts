import { GoogleGenAI } from "@google/genai";
import { Pillar, Variation, Course, UserIntent, DifficultyLevel } from "../types";

// CORRECCIÓN: Usar import.meta.env.VITE_API_KEY para que funcione en Netlify
const apiKey = import.meta.env.VITE_API_KEY || process.env.API_KEY || '';
const ai = new GoogleGenAI({ apiKey });

const extractJson = (text: string): any => {
  try { return JSON.parse(text); } catch (e) {
    const match = text.match(/```json\s*([\s\S]*?)\s*```/) || text.match(/```\s*([\s\S]*?)\s*```/);
    if (match) { try { return JSON.parse(match[1]); } catch (e2) {} }
    const firstBrace = text.indexOf('{'); const lastBrace = text.lastIndexOf('}');
    if (firstBrace !== -1 && lastBrace !== -1) { try { return JSON.parse(text.substring(firstBrace, lastBrace + 1)); } catch (e3) {} }
    const firstBracket = text.indexOf('['); const lastBracket = text.lastIndexOf(']');
    if (firstBracket !== -1 && lastBracket !== -1) { try { return JSON.parse(text.substring(firstBracket, lastBracket + 1)); } catch (e4) {} }
    throw new Error("La IA no devolvió un JSON válido.");
  }
};

const SYSTEM_INSTRUCTION = `Eres "CursoAPP Mentor". Objetivo: MATERIAL VISUALMENTE LIMPIO Y PROFUNDO. Idioma: Español.
REGLAS:
1. MATEMÁTICAS: SOLO UNICODE (√x, x², ½, π). NO LaTeX.
2. TEXTO: Párrafos cortos, listas, negritas.
3. SALIDA: JSON válido siempre.`;

export const generatePillars = async (topic: string, intent: UserIntent, level: DifficultyLevel): Promise<Pillar[]> => {
  const prompt = `Contexto: ${intent==='teach'?'ENSEÑAR':'APRENDER'}. Nivel: ${level}. Tema: "${topic}". Genera 10 Temas Pilar. JSON: [{"id":"1","title":"...","description":"..."}]`;
  const res = await ai.models.generateContent({ model: 'gemini-2.5-flash', contents: prompt, config: { systemInstruction: SYSTEM_INSTRUCTION, tools: [{ googleSearch: {} }], temperature: 0.3 } });
  return extractJson(res.text || '[]');
};

export const generateVariations = async (pillarTitle: string): Promise<Variation[]> => {
  const prompt = `Pilar: "${pillarTitle}". Genera 10 Variaciones. JSON: [{"id":"1","title":"...","focus":"..."}]`;
  const res = await ai.models.generateContent({ model: 'gemini-2.5-flash', contents: prompt, config: { systemInstruction: SYSTEM_INSTRUCTION, tools: [{ googleSearch: {} }], temperature: 0.3 } });
  return extractJson(res.text || '[]');
};

export const generateCourse = async (variationTitle: string): Promise<Course> => {
  const prompt = `Crea CURSO MAGISTRAL: "${variationTitle}". Módulos con 'keyPoints', 'realWorldCase', 'solvedActivity'. Enlaces: "GOOGLE_SEARCH" si no verificas. JSON Object Course.`;
  const res = await ai.models.generateContent({ model: 'gemini-2.5-flash', contents: prompt, config: { systemInstruction: SYSTEM_INSTRUCTION, tools: [{ googleSearch: {} }], temperature: 0.3 } });
  return extractJson(res.text || '{}');
};