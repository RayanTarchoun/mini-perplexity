// src/agent/tools/calculate.js

import { evaluate } from 'mathjs';

export const calculateTool = {
  type: 'function',
  function: {
    name: 'calculate',
    description: 'Évalue une expression mathématique et retourne le résultat. Utiliser pour tout calcul arithmétique.',
    parameters: {
      type: 'object',
      properties: {
        expression: {
          type: 'string',
          description: "L'expression en syntaxe mathjs. Utilise '^' pour les puissances (PAS '**'). Ex: '2^32', 'sqrt(144) + 7*12', '(15*9/5)+32'"
        }
      },
      required: ['expression']
    }
  }
};

export function calculate({ expression }) {
  try {
    return { result: String(evaluate(expression)) };
  } catch (e) {
    return { error: `Expression invalide : ${e.message}` };
  }
}

