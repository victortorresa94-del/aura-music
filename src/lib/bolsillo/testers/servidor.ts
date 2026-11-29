/**
 * El ensayo con testers simulados, en el SERVIDOR de aura Music (`/api/testers`).
 *
 * Corre aquí porque aquí está la clave de Claude de la charla: así se prueba con lo
 * mismo que usa la app. Solo para admins de aura: lo pregunta a aura Studio
 * (`/api/admin?action=soy-admin`) con la sesión de quien lo pide, sin guardar ningún
 * correo en este repo. Uno a la vez por instancia, y con un tope de tiempo por debajo
 * del de la función: lo que no termine se dice, no se espera.
 */

import { autorizacionValida, urlDeAuraStudioServidor } from '../puente';
import { MODELO_CHARLA_SERVIDOR } from '../charlaServidor';
import { PERSONAS } from './personas';
import { informe, simularTester, type Dependencias, type ResultadoTester } from './simulacion';
import { MODELO_TESTER } from './dependencias';

const json = (status: number, datos: unknown) =>
  new Response(JSON.stringify(datos), { status, headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' } });

/** ¿Es admin de aura? Lo dice aura Studio con la misma sesión. */
export async function esAdminDeAura(autorizacion: string, pedir: typeof fetch = fetch, base = urlDeAuraStudioServidor()): Promise<boolean> {
  try {
    const r = await pedir(`${base}/api/admin?action=soy-admin`, { headers: { Authorization: autorizacion, Accept: 'application/json' }, cache: 'no-store' });
    if (!r.ok) return false;
    const d = (await r.json()) as { esAdmin?: unknown };
    return d.esAdmin === true;
  } catch {
    return false;
  }
}

let enMarcha = false;

export interface OpcionesEnsayo {
  pedir?: typeof fetch;
  dependencias?: (id: string) => Dependencias;
  /** Lo que se deja correr antes de devolver lo que haya (la función muere a los 300 s). */
  topeMs?: number;
}

export interface ResumenTester {
  id: string;
  nombre: string;
  bien: boolean;
  problemas: string[];
  nota: number | null;
}

export function resumenDe(r: ResultadoTester): ResumenTester {
  const problemas = [...r.errores, ...r.fallos, ...(r.juicio?.cumple === false ? r.juicio.fallos.map((f) => `Juez: ${f}`) : [])];
  return { id: r.persona.id, nombre: r.persona.nombre, bien: problemas.length === 0, problemas, nota: r.entrevista?.nota ?? null };
}

/** GET: ¿puede lanzarlo? POST: lo lanza y devuelve el informe. */
export async function ensayoEnElServidor(metodo: 'GET' | 'POST', cabecera: string | null, cuerpo: unknown, o: OpcionesEnsayo = {}): Promise<Response> {
  const autorizacion = autorizacionValida(cabecera);
  if (!autorizacion) return json(401, { error: 'Entra con tu cuenta de aura.' });
  const admin = await esAdminDeAura(autorizacion, o.pedir);
  if (metodo === 'GET') return json(200, { puede: admin });
  if (!admin) return json(403, { error: 'Solo para el equipo de aura.' });
  if (!o.dependencias && !process.env.ANTHROPIC_API_KEY) return json(503, { error: 'Falta la clave de Claude en el servidor.' });
  if (enMarcha) return json(409, { error: 'Ya hay un ensayo en marcha. Espera a que termine.' });

  const pedidos = cuerpo && typeof cuerpo === 'object' ? (cuerpo as { ids?: unknown }).ids : undefined;
  const ids = Array.isArray(pedidos) ? pedidos.filter((x): x is string => typeof x === 'string') : [];
  const personas = ids.length ? PERSONAS.filter((p) => ids.includes(p.id)) : PERSONAS;
  const sinJuicio = !!(cuerpo && typeof cuerpo === 'object' && (cuerpo as { sinJuicio?: unknown }).sinJuicio === true);
  const crear = o.dependencias ?? (await import('./dependencias')).dependenciasDeVerdad;

  enMarcha = true;
  try {
    const hechos: ResultadoTester[] = [];
    const todos = Promise.all(
      personas.map((p) =>
        simularTester(p, crear(p.id), { sinJuicio, maxTurnos: 6 })
          .then((r) => void hechos.push(r))
          .catch((e) => console.warn(`[testers] ${p.id} se rompió:`, e instanceof Error ? e.message : e)),
      ),
    );
    let reloj: ReturnType<typeof setTimeout> | undefined;
    await Promise.race([todos, new Promise((r) => (reloj = setTimeout(r, o.topeMs ?? 270_000)))]);
    clearTimeout(reloj);
    const orden = new Map(personas.map((p, i) => [p.id, i]));
    const resultados = [...hechos].sort((a, b) => (orden.get(a.persona.id) ?? 0) - (orden.get(b.persona.id) ?? 0));
    const sinTerminar = personas.filter((p) => !hechos.some((h) => h.persona.id === p.id)).map((p) => p.id);
    const fecha = new Date().toISOString().slice(0, 16).replace('T', ' ');
    const md = informe(resultados, { fecha, modeloCharla: MODELO_CHARLA_SERVIDOR, modeloPersona: MODELO_TESTER });
    const resumen = resultados.map(resumenDe);
    // En los registros, lo justo para leerlo desde fuera: quién, qué falló y la nota. Nunca datos de nadie real.
    for (const r of resumen) console.log(`[testers] ${r.bien ? 'OK' : 'FALLA'} ${r.id} nota=${r.nota ?? '-'}${r.problemas.length ? ` · ${r.problemas.join(' | ').slice(0, 900)}` : ''}`);
    if (sinTerminar.length) console.log(`[testers] sin terminar: ${sinTerminar.join(', ')}`);
    return json(200, { informe: md, resumen, sinTerminar });
  } finally {
    enMarcha = false;
  }
}
