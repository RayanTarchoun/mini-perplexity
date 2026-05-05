// scripts/test-rag.js â€” Phase 8 : RAG complet (retrieve + generate)

import 'dotenv/config';
import { getEmbedding } from '../src/rag/embeddings.js';
import { queryVectors } from '../src/rag/pinecone.js';

const RAG_SYSTEM_PROMPT = `Tu es un assistant qui rÃ©pond UNIQUEMENT Ã  partir du contexte fourni.
Si l'information n'est pas dans le contexte, dis-le explicitement avec : "Je ne trouve pas cette information dans le corpus."
Cite les passages utilisÃ©s dans ta rÃ©ponse.`;

export async function ragQuery(question, { topK = 3, verbose = true } = {}) {
  const vector = await getEmbedding(question);
  const matches = await queryVectors(vector, topK);

  if (verbose) {
    console.log('\n📚 Contexte récupéré :');
    for (const m of matches) {
      console.log(`   [${m.score?.toFixed(3)}] ${m.metadata?.text?.slice(0, 100)}...`);
    }
  }

  const context = matches
    .map((m, i) => `[Source ${i + 1}, score ${m.score?.toFixed(3)}]\n${m.metadata?.text}`)
    .join('\n\n');

  const response = await fetch('https://api.mistral.ai/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${process.env.MISTRAL_API_KEY}`
    },
    body: JSON.stringify({
      model: 'mistral-small-latest',
      messages: [
        { role: 'system', content: RAG_SYSTEM_PROMPT },
        { role: 'user', content: `Contexte :\n${context}\n\nQuestion : ${question}` }
      ],
      temperature: 0.3
    })
  });

  if (!response.ok) {
    throw new Error(`Mistral ${response.status} : ${await response.text()}`);
  }

  const data = await response.json();
  return data.choices[0].message.content;
}

import { pathToFileURL } from 'node:url';
if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  const questions = [
    'Qui a créé Node.js et quand ?',
    'À quoi sert le moteur V8 ?',
    'Quelle est la capitale de la Mongolie ?' // hors-sujet
  ];

  for (const q of questions) {
    console.log('\n' + '='.repeat(70));
    console.log(`✅ ${q}`);
    console.log('='.repeat(70));
    try {
      const answer = await ragQuery(q);
      console.log(`\n💬 ${answer}\n`);
    } catch (e) {
      console.error(`❌ ${e.message}`);
    }
  }
}


