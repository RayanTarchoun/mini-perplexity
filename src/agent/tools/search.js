// src/agent/tools/search.js

export const searchTool = {
  type: 'function',
  function: {
    name: 'web_search',
    description: 'Recherche des informations récentes sur le web. Utiliser pour des faits actuels, des événements récents, des prix, des données en temps réel, ou quand on n\'est pas certain d\'une information.',
    parameters: {
      type: 'object',
      properties: {
        query: {
          type: 'string',
          description: 'La requÃªte de recherche, en anglais pour de meilleurs rÃ©sultats'
        }
      },
      required: ['query']
    }
  }
};

export async function web_search({ query }) {
  const url = `https://api.duckduckgo.com/?q=${encodeURIComponent(query)}&format=json&no_html=1&skip_disambig=1`;
  const response = await fetch(url, {
    headers: { 'User-Agent': 'Mozilla/5.0 (educational project)' }
  });

  if (!response.ok) {
    return { error: `Erreur DuckDuckGo : ${response.status}` };
  }

  const data = await response.json();

  const topics = (data.RelatedTopics || [])
    .filter(t => t.Text)
    .slice(0, 5)
    .map(t => ({ text: t.Text, url: t.FirstURL }));

  if (topics.length > 0) {
    return { results: topics };
  }

  if (data.AbstractText) {
    return { results: [{ text: data.AbstractText, url: data.AbstractURL }] };
  }

  return { message: 'Aucun résultat trouvé.' };
}

