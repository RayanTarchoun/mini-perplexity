// src/rag/pinecone.js â€” client Pinecone via API REST (sans SDK)

import 'dotenv/config';

const API_KEY = process.env.PINECONE_API_KEY;
const INDEX_NAME = process.env.PINECONE_INDEX_NAME;
const INDEX_HOST = process.env.PINECONE_INDEX_HOST;

function requireConfig() {
  if (!API_KEY) throw new Error('PINECONE_API_KEY manquante dans .env');
  if (!INDEX_HOST) throw new Error('PINECONE_INDEX_HOST manquante dans .env');
}

// PHASE 5 — vérifier la connexion à l'index
export async function getIndexInfo() {
  if (!API_KEY) throw new Error('PINECONE_API_KEY manquante dans .env');
  if (!INDEX_NAME) throw new Error('PINECONE_INDEX_NAME manquante dans .env');

  const response = await fetch(`https://api.pinecone.io/indexes/${INDEX_NAME}`, {
    headers: { 'Api-Key': API_KEY }
  });

  if (!response.ok) {
    throw new Error(`Pinecone ${response.status} : ${await response.text()}`);
  }

  return response.json();
}

// PHASE 6 â€” upsert (insertion/update) de vecteurs
export async function upsertVectors(vectors) {
  requireConfig();

  const response = await fetch(`${INDEX_HOST}/vectors/upsert`, {
    method: 'POST',
    headers: {
      'Api-Key': API_KEY,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({ vectors })
  });

  if (!response.ok) {
    throw new Error(`Pinecone upsert ${response.status} : ${await response.text()}`);
  }

  return response.json();
}

// PHASE 7 — recherche par similarité
export async function queryVectors(vector, topK = 3) {
  requireConfig();

  const response = await fetch(`${INDEX_HOST}/query`, {
    method: 'POST',
    headers: {
      'Api-Key': API_KEY,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({
      vector,
      topK,
      includeMetadata: true
    })
  });

  if (!response.ok) {
    throw new Error(`Pinecone query ${response.status} : ${await response.text()}`);
  }

  const data = await response.json();
  return data.matches || [];
}

// Utilitaire : tout vider (pratique en dev pour rÃ©indexer proprement)
export async function deleteAll() {
  requireConfig();

  const response = await fetch(`${INDEX_HOST}/vectors/delete`, {
    method: 'POST',
    headers: {
      'Api-Key': API_KEY,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({ deleteAll: true })
  });

  if (!response.ok) {
    throw new Error(`Pinecone delete ${response.status} : ${await response.text()}`);
  }

  return response.json();
}

