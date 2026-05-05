// src/rag/ingest.js â€” pipeline d'indexation complÃ¨te

import { readFile } from 'node:fs/promises';
import { simpleChunk } from './chunk.js';
import { getEmbeddings } from './embeddings.js';
import { upsertVectors, deleteAll } from './pinecone.js';

const BATCH_SIZE = 32;

export async function ingestFile(filepath, { reset = false } = {}) {
  console.log(`📄 Lecture de ${filepath}...`);
  const text = await readFile(filepath, 'utf-8');

  console.log(`✅ Découpage en chunks...`);
  const chunks = simpleChunk(text, 50);
  console.log(`   → ${chunks.length} chunks`);

  if (reset) {
    console.log(`🗑️ Suppression des anciens vecteurs...`);
    try {
      await deleteAll();
    } catch (e) {
      console.warn(`   (avertissement : ${e.message})`);
    }
  }

  console.log(`🧠 Génération des embeddings (par lots de ${BATCH_SIZE})...`);
  let allUpserted = 0;

  for (let i = 0; i < chunks.length; i += BATCH_SIZE) {
    const batch = chunks.slice(i, i + BATCH_SIZE);
    const embeddings = await getEmbeddings(batch);

    const vectors = batch.map((text, idx) => ({
      id: `chunk-${i + idx}`,
      values: embeddings[idx],
      metadata: { text, source: filepath }
    }));

    const result = await upsertVectors(vectors);
    allUpserted += result.upsertedCount || vectors.length;
    console.log(`   → batch ${Math.floor(i / BATCH_SIZE) + 1} : ${vectors.length} vecteurs`);
  }

  console.log(`✅ Indexation terminée : ${allUpserted} vecteurs dans Pinecone.\n`);
  return { upsertedCount: allUpserted };
}

// Lancement direct depuis la ligne de commande : node src/rag/ingest.js [chemin]
import { pathToFileURL } from 'node:url';
if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  const filepath = process.argv[2] || 'data/corpus.txt';
  const reset = process.argv.includes('--reset');
  ingestFile(filepath, { reset }).catch(e => {
    console.error('âŒ Erreur d\'indexation :', e.message);
    process.exit(1);
  });
}


