// src/agent/tools/rag.js â€” Phase 9 : exposer le RAG comme outil pour l'agent

import { getEmbedding } from '../../rag/embeddings.js';
import { queryVectors } from '../../rag/pinecone.js';

export const ragTool = {
  type: 'function',
  function: {
    name: 'rag_search',
    description: 'Cherche des informations dans la base de documents internes indexée. Utiliser pour des questions sur le contenu du corpus privé, la documentation interne, ou quand web_search ne retourne pas de résultats pertinents.',
    parameters: {
      type: 'object',
      properties: {
        query: {
          type: 'string',
          description: 'La requête de recherche sémantique'
        }
      },
      required: ['query']
    }
  }
};

export async function rag_search({ query }) {
  const vector = await getEmbedding(query);
  const matches = await queryVectors(vector, 3);

  if (matches.length === 0) {
    return { message: 'Aucun document pertinent trouvÃ© dans la base.' };
  }

  return {
    results: matches.map(m => ({
      score: Number(m.score?.toFixed(3)),
      text: m.metadata?.text ?? ''
    }))
  };
}

