/**
 * Los testers con Claude de verdad: la charla es la de PRODUCCIÓN entera (lo que hace el
 * navegador, `pedirCharla`, y lo que hace el servidor, `turnoDeCharla`), y la persona, el
 * juez y la entrevista son otro modelo. Solo en el servidor: usa ANTHROPIC_API_KEY.
 */

import Anthropic from '@anthropic-ai/sdk';
import { turnoDeCharla } from '../charlaServidor';
import { pedirCharla } from '../crear/pedirCharla';
import type { Dependencias } from './simulacion';

export const MODELO_TESTER = process.env.MODELO_TESTER || 'claude-haiku-5-5';
export const MODELO_JUEZ = process.env.MODELO_JUEZ || 'claude-sonnet-5-5';

const TOKEN_DE_ENSAYO = 'tester-de-ensayo-sin-sesion-real';

export function dependenciasDeVerdad(id: string): Dependencias {
  const cliente = new Anthropic({ maxRetries: 1, timeout: 45_000 });
  return {
    charla: (historial, estado, gustos) =>
      pedirCharla(historial, estado, {
        token: async () => TOKEN_DE_ENSAYO,
        gustos: async () => gustos,
        esperaMs: 45_000,
        // El puente de la app no hace falta: se llama directo a lo que hay detrás, con un uid de ensayo.
        pedir: async (_url, init) => turnoDeCharla(`Bearer ${TOKEN_DE_ENSAYO}`, JSON.parse(String(init?.body)), { uid: async () => `tester-${id}` }),
      }),
    modelo: async (p) => {
      const r = await cliente.messages.create({
        model: p.papel === 'juez' ? MODELO_JUEZ : MODELO_TESTER,
        max_tokens: p.maxTokens ?? 600,
        system: p.sistema,
        messages: [{ role: 'user', content: p.mensaje }],
      });
      return r.content.map((b) => (b.type === 'text' ? b.text : '')).join('');
    },
  };
}
