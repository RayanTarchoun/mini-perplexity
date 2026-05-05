// index.js — agent hybride CLI : Phase 9 (les 4 outils + mémoire)

import 'dotenv/config';
import readline from 'node:readline';
import { createConversation, chatWithAgent } from './src/agent/chat.js';

const rl = readline.createInterface({ input: process.stdin, output: process.stdout });
const question = (prompt) => new Promise(resolve => rl.question(prompt, resolve));

const history = createConversation();

console.log('🤖 Mini-Perplexity — agent hybride (calculate / weather / web_search / rag_search)');
console.log('   Tapez votre question. /clear pour réinitialiser, /quit pour sortir.\n');

while (true) {
  const input = (await question('Vous : ')).trim();
  if (!input) continue;

  if (input === '/quit' || input === '/exit') {
    console.log('À bientôt !');
    break;
  }

  if (input === '/clear') {
    history.length = 1; // garde le system prompt
    console.log('✅ Conversation réinitialisée.\n');
    continue;
  }

  try {
    const reply = await chatWithAgent(history, input);
    console.log(`\n🤖 ${reply}\n`);
  } catch (e) {
    console.error(`❌ ${e.message}\n`);
  }
}

rl.close();

