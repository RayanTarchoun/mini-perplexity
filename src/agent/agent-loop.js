// src/agent/agent-loop.js — boucle agentique réutilisable

import 'dotenv/config';

export async function runAgent(tools, toolFunctions, messages, options = {}) {
  const { maxIterations = 10, model = 'mistral-small-latest', temperature = 0 } = options;
  let iterations = 0;

  while (iterations < maxIterations) {
    iterations++;
    const callStart = Date.now();

    const response = await fetch('https://api.mistral.ai/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${process.env.MISTRAL_API_KEY}`
      },
      body: JSON.stringify({
        model,
        messages,
        tools,
        tool_choice: 'auto',
        temperature
      })
    });

    if (!response.ok) {
      throw new Error(`API ${response.status} : ${await response.text()}`);
    }

    const data = await response.json();
    const choice = data.choices[0];

    console.log(`[Agent] Tour ${iterations} — ${data.usage?.total_tokens ?? '?'} tokens, ${Date.now() - callStart}ms`);

    messages.push(choice.message);

    if (choice.finish_reason === 'stop') {
      return choice.message.content;
    }

    if (choice.finish_reason === 'tool_calls') {
      const toolResults = await Promise.all(
        choice.message.tool_calls.map(async (toolCall) => {
          const fn = toolFunctions[toolCall.function.name];
          const args = JSON.parse(toolCall.function.arguments);

          console.log(`   → ${toolCall.function.name}(${JSON.stringify(args).slice(0, 100)})`);

          const result = fn
            ? await fn(args)
            : { error: `Fonction inconnue : ${toolCall.function.name}` };

          const preview = JSON.stringify(result);
          console.log(`   â† ${preview.slice(0, 120)}${preview.length > 120 ? '...' : ''}`);

          return {
            role: 'tool',
            tool_call_id: toolCall.id,
            content: JSON.stringify(result)
          };
        })
      );

      messages.push(...toolResults);
    }
  }

  throw new Error(`Limite de ${maxIterations} itÃ©rations atteinte sans rÃ©ponse finale.`);
}

