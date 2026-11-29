/**
 * Lo que TÚ tienes en aura Brain (tus skills, tus fichas), en el SERVIDOR de aura
 * Music, para la charla de Crear. Víctor, 29-nov-2026: «en teoría tiene mi brain y mis
 * skills, y hasta creé una skill de Salistre» (y aura dijo que no sabía qué grupo era).
 *
 * Se lee con TU sesión (el token de Firebase) por la API de Firestore: las reglas
 * dejan a cada uno leer su `users/{uid}/auraStorage` y nada más. Aquí no hay ninguna
 * clave. Se mira qué fichas nombran algo raro de lo que acabas de decir («Salistre»)
 * por su título, su slug o sus etiquetas, y se pasa a la charla su texto, recortado.
 * Si algo falla (sin red, sin permisos), la charla sigue sin ello.
 */

import { uidDelToken } from './encargos';

interface Ficha {
  id: string;
  kind: string;
  title: string;
  slug: string;
  tags: string[];
  summary: string;
}

/** Lo que no se pasa: sesiones, conversaciones y repos no son saber sobre música. */
const TIPOS_FUERA = new Set(['report', 'conversation', 'repo', 'mcp', 'tool']);

/** Palabras que no dicen nada (en una frase de Crear salen en todas). */
const VACIAS = new Set(
  'algo alguna alguno canción cancion canciones como para pero porque quiero hazme créame creame grupo banda artista estilo rollo tipo suave fuerte ritmo música musica conoces sabes entre sobre desde hasta donde cuando quien esta este esto también tambien más mas muy poco mucho tengo tiene hacer haga sea una unos unas otro otra todo toda nada solo voz letra'.split(
    ' ',
  ),
);

const normal = (s: string) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();

/** Las palabras de lo que dices que pueden nombrar algo tuyo (4 letras o más, no vacías). */
export function palabrasClave(texto: string): string[] {
  return [...new Set(normal(texto).split(/[^\p{L}\p{N}]+/u))].filter((p) => p.length >= 4 && !VACIAS.has(p));
}

/** Las fichas que nombran algo de lo que dices: por título, slug o etiqueta, la más clara primero. */
export function fichasQueEncajan(fichas: readonly Ficha[], texto: string, max = 2): Ficha[] {
  const claves = palabrasClave(texto);
  if (!claves.length) return [];
  const puntos = (f: Ficha) => {
    const titulo = normal(`${f.title} ${f.slug}`);
    const etiquetas = f.tags.map(normal);
    let p = 0;
    for (const c of claves) {
      if (new RegExp(`(^|[^\\p{L}\\p{N}])${c}([^\\p{L}\\p{N}]|$)`, 'u').test(titulo)) p += 3;
      if (etiquetas.some((e) => e === c)) p += 2;
    }
    return p + (f.kind === 'skill' ? 0.5 : 0);
  };
  return fichas
    .filter((f) => !TIPOS_FUERA.has(f.kind))
    .map((f) => ({ f, p: puntos(f) }))
    .filter((x) => x.p >= 3)
    .sort((a, b) => b.p - a.p)
    .slice(0, max)
    .map((x) => x.f);
}

function proyecto(): string | null {
  const p = process.env.FIREBASE_PROJECT_ID?.trim() || process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID?.trim();
  return p && /^[a-z0-9-]{4,40}$/.test(p) ? p : null;
}

type Valor = { stringValue?: string; arrayValue?: { values?: { stringValue?: string }[] } };
const texto = (v: Valor | undefined) => (typeof v?.stringValue === 'string' ? v.stringValue : '');

/** Las fichas de una persona (solo lo que hace falta para elegir), cinco minutos en memoria. */
const cache = new Map<string, { hasta: number; fichas: Ficha[] }>();

async function leerFichas(uid: string, token: string, pedir: typeof fetch): Promise<Ficha[]> {
  const guardadas = cache.get(uid);
  if (guardadas && guardadas.hasta > Date.now()) return guardadas.fichas;
  const p = proyecto();
  if (!p) return [];
  const r = await pedir(`https://firestore.googleapis.com/v1/projects/${p}/databases/(default)/documents/users/${uid}:runQuery`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({
      structuredQuery: {
        from: [{ collectionId: 'auraStorage' }],
        select: { fields: ['kind', 'title', 'slug', 'tags', 'summary'].map((fieldPath) => ({ fieldPath })) },
        limit: 1000,
      },
    }),
    cache: 'no-store',
  });
  if (!r.ok) return [];
  const filas = (await r.json()) as { document?: { name?: string; fields?: Record<string, Valor> } }[];
  const fichas: Ficha[] = [];
  for (const fila of filas) {
    const d = fila.document;
    if (!d?.name || !d.fields) continue;
    fichas.push({
      id: d.name.split('/').pop() ?? '',
      kind: texto(d.fields.kind),
      title: texto(d.fields.title),
      slug: texto(d.fields.slug),
      tags: (d.fields.tags?.arrayValue?.values ?? []).map((v) => v.stringValue ?? '').filter(Boolean),
      summary: texto(d.fields.summary),
    });
  }
  if (cache.size > 200) cache.clear();
  cache.set(uid, { hasta: Date.now() + 5 * 60_000, fichas });
  return fichas;
}

/** El texto de una ficha: su SKILL.md (o su primer fichero), recortado. */
async function contenidoDe(uid: string, token: string, f: Ficha, pedir: typeof fetch, max: number): Promise<string> {
  const p = proyecto();
  if (!p) return f.summary;
  const r = await pedir(`https://firestore.googleapis.com/v1/projects/${p}/databases/(default)/documents/users/${uid}/auraStorage/${encodeURIComponent(f.id)}/files?pageSize=10`, {
    headers: { Authorization: `Bearer ${token}` },
    cache: 'no-store',
  });
  if (!r.ok) return f.summary;
  const d = (await r.json()) as { documents?: { fields?: Record<string, Valor> }[] };
  const ficheros = (d.documents ?? []).map((x) => ({ ruta: texto(x.fields?.path), contenido: texto(x.fields?.content) })).filter((x) => x.contenido);
  const principal = ficheros.find((x) => /skill\.md|nota\.md|contexto\.md/i.test(x.ruta)) ?? ficheros[0];
  const cuerpo = (principal?.contenido ?? f.summary).replace(/^---[\s\S]*?---\s*/, '').replace(/\s+\n/g, '\n').trim();
  return cuerpo.length > max ? `${cuerpo.slice(0, max).replace(/\s+\S*$/, '')}…` : cuerpo;
}

/**
 * El bloque «De tu aura Brain» para lo que acabas de decir, o '' si no hay nada tuyo que
 * encaje. Con un tope de tiempo: la charla no espera por esto.
 */
export async function bloqueDeTuBrain(token: string, loQueDices: string, pedir: typeof fetch = fetch, esperaMs = 3500): Promise<string> {
  const uid = uidDelToken(token);
  if (!uid) return '';
  const trabajo = (async () => {
    const elegidas = fichasQueEncajan(await leerFichas(uid, token, pedir), loQueDices);
    if (!elegidas.length) return '';
    const partes = await Promise.all(elegidas.map(async (f) => `«${f.title}»: ${await contenidoDe(uid, token, f, pedir, 1800)}`));
    return `(De tu aura Brain, lo que tienes guardado sobre esto:\n${partes.join('\n\n')})`;
  })().catch(() => '');
  let reloj: ReturnType<typeof setTimeout> | undefined;
  const tope = new Promise<string>((r) => (reloj = setTimeout(() => r(''), esperaMs)));
  const bloque = await Promise.race([trabajo, tope]);
  clearTimeout(reloj);
  return bloque;
}
