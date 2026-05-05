// scripts/test-pinecone.js — Phase 5 : test de connexion à Pinecone

import { getIndexInfo } from '../src/rag/pinecone.js';

try {
  const info = await getIndexInfo();
  console.log('✅ Index connecté :');
  console.log(`   Nom        : ${info.name}`);
  console.log(`   Dimension  : ${info.dimension}`);
  console.log(`   Métrique   : ${info.metric}`);
  console.log(`   Statut     : ${info.status?.state ?? 'inconnu'}`);
  console.log(`   Host       : ${info.host}`);
} catch (e) {
  console.error('❌ Erreur :', e.message);
  process.exit(1);
}

