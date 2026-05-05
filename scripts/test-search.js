// scripts/test-search.js — Phase 7 : recherche par similarité

import { getEmbedding } from '../src/rag/embeddings.js';
import { queryVectors } from '../src/rag/pinecone.js';

const QUESTIONS = [
  'Qui a créé Node.js ?',
  'C\'est quoi le moteur V8 ?',
  'Quelle est la recette du couscous ?'  // hors-sujet attendu
];

for (const question of QUESTIONS) {
  console.log('\n' + '='.repeat(70));
  console.log(`✅ ${question}`);
  console.log('='.repeat(70));

  const vector = await getEmbedding(question);
  const matches = await queryVectors(vector, 3);

  if (matches.length === 0) {
    console.log('   (aucun résultat)');
    continue;
  }

  for (const match of matches) {
    const score = match.score?.toFixed(3) ?? '?';
    const preview = (match.metadata?.text ?? '').slice(0, 120);
    console.log(`   [${score}] ${preview}${match.metadata?.text?.length > 120 ? '...' : ''}`);
  }
}

