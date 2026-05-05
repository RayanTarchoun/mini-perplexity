// src/rag/embeddings.js â€” Mistral embeddings (1024 dims)

import 'dotenv/config';

export async function getEmbedding(text) {
  const response = await fetch('https://api.mistral.ai/v1/embeddings', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${process.env.MISTRAL_API_KEY}`
    },
    body: JSON.stringify({
      model: 'mistral-embed',
      input: text
    })
  });

  if (!response.ok) {
    throw new Error(`Mistral embeddings ${response.status} : ${await response.text()}`);
  }

  const data = await response.json();
  return data.data[0].embedding;
}

export async function getEmbeddings(texts) {
  const response = await fetch('https://api.mistral.ai/v1/embeddings', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${process.env.MISTRAL_API_KEY}`
    },
    body: JSON.stringify({
      model: 'mistral-embed',
      input: texts
    })
  });

  if (!response.ok) {
    throw new Error(`Mistral embeddings ${response.status} : ${await response.text()}`);
  }

  const data = await response.json();
  return data.data.map(d => d.embedding);
}

