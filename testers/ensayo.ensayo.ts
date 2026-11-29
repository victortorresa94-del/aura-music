/**
 * El ensayo con testers simulados: `npm run testers` (necesita ANTHROPIC_API_KEY).
 *
 * Cada persona de `personas.ts` habla con la charla de PRODUCCIÓN (`turnoDeCharla`,
 * con su sistema, su oficio y su modelo), le da a «Hazla» cuando quiere, y se mira
 * lo que recibiría Lyria. Escribe el informe en `docs/ensayos/`.
 *
 * Variables: TESTERS=id1,id2 (solo esos) · MODELO_TESTER (por defecto Haiku 5.5) ·
 * MODELO_JUEZ (Sonnet 5.5) · SIN_JUICIO=1 (sin juez ni entrevista, más barato).
 */
import { mkdirSync, writeFileSync } from 'node:fs';
import { it } from 'vitest';
import { MODELO_CHARLA_SERVIDOR } from '@/lib/bolsillo/charlaServidor';
import { PERSONAS } from '@/lib/bolsillo/testers/personas';
import { informe, simularTester, type ResultadoTester } from '@/lib/bolsillo/testers/simulacion';
import { dependenciasDeVerdad as dependencias, MODELO_TESTER } from '@/lib/bolsillo/testers/dependencias';

async function enTandas<T, R>(lista: readonly T[], tamano: number, fn: (x: T) => Promise<R>): Promise<R[]> {
  const salida: R[] = [];
  for (let i = 0; i < lista.length; i += tamano) salida.push(...(await Promise.all(lista.slice(i, i + tamano).map(fn))));
  return salida;
}

it('ensayo con testers simulados', async () => {
  if (!process.env.ANTHROPIC_API_KEY) throw new Error('Falta ANTHROPIC_API_KEY: el ensayo habla con Claude de verdad.');
  const solo = process.env.TESTERS?.split(',').map((s) => s.trim()).filter(Boolean);
  const personas = solo?.length ? PERSONAS.filter((p) => solo.includes(p.id)) : PERSONAS;
  const resultados: ResultadoTester[] = await enTandas(personas, 5, (p) =>
    simularTester(p, dependencias(p.id), { sinJuicio: process.env.SIN_JUICIO === '1' }),
  );
  const fecha = new Date().toISOString().slice(0, 16).replace('T', ' ');
  const md = informe(resultados, { fecha, modeloCharla: MODELO_CHARLA_SERVIDOR, modeloPersona: MODELO_TESTER });
  mkdirSync('docs/ensayos', { recursive: true });
  const ruta = `docs/ensayos/testers-${fecha.replace(/[: ]/g, '-')}.md`;
  writeFileSync(ruta, md);
  for (const r of resultados) {
    const mal = [...r.errores, ...r.fallos, ...(r.juicio?.cumple === false ? r.juicio.fallos.map((f) => `juez: ${f}`) : [])];
    console.log(`${mal.length ? '✗' : '✓'} ${r.persona.id}${mal.length ? `\n   - ${mal.join('\n   - ')}` : ''}`);
  }
  console.log(`\nInforme: ${ruta}`);
});
