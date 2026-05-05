// src/agent/chat.js — chat agentique avec mémoire conversationnelle (Phases 4 + 9)

import { runAgent } from './agent-loop.js';
import { calculateTool, calculate } from './tools/calculate.js';
import { weatherTool, get_weather } from './tools/weather.js';
import { searchTool, web_search } from './tools/search.js';
import { ragTool, rag_search } from './tools/rag.js';

const SYSTEM_PROMPT = `Tu es un assistant utile qui répond en français.
Tu disposes de 4 outils :
- calculate : pour les calculs arithmétiques
- get_weather : pour la météo en temps réel
- web_search : pour les infos récentes du web
- rag_search : pour interroger la base de documents internes

Choisis le(s) outil(s) approprié(s) en fonction de la question.
Si la question relève de la culture générale ou d'une discussion, réponds directement sans outil.
Quand tu utilises un outil, cite la source (URL pour le web, score pour le RAG) dans ta réponse finale.`;

export const tools = [calculateTool, weatherTool, searchTool, ragTool];
export const toolFunctions = { calculate, get_weather, web_search, rag_search };

export function createConversation() {
  return [{ role: 'system', content: SYSTEM_PROMPT }];
}

export async function chatWithAgent(history, userMessage) {
  history.push({ role: 'user', content: userMessage });
  const reply = await runAgent(tools, toolFunctions, history);
  return reply;
}

