// src/rag/chunk.js — découpage simple par mots

export function simpleChunk(text, maxWords = 50) {
  const words = text.split(/\s+/).filter(Boolean);
  const chunks = [];
  for (let i = 0; i < words.length; i += maxWords) {
    chunks.push(words.slice(i, i + maxWords).join(' '));
  }
  return chunks;
}

// Variante : chunk par phrases avec recouvrement (meilleure qualité)
export function smartChunk(text, maxChars = 500, overlap = 100) {
  const sentences = text.split(/(?<=[.!?])\s+/).filter(Boolean);
  const chunks = [];
  let current = '';

  for (const sentence of sentences) {
    if ((current + ' ' + sentence).length > maxChars && current) {
      chunks.push(current.trim());
      const tail = current.slice(-overlap);
      current = tail + ' ' + sentence;
    } else {
      current = current ? current + ' ' + sentence : sentence;
    }
  }
  if (current.trim()) chunks.push(current.trim());

  return chunks;
}

