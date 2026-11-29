#!/usr/bin/env node
/**
 * El índice del pack «musica»: lee `skills-musica/<id>/SKILL.md`, comprueba
 * que cada una cumple las reglas de la casa y escribe
 * `src/lib/bolsillo/oficio/indice.generado.ts` (lo que importan el servidor y
 * el navegador) y `skills-musica/TERCEROS.md` (el crédito de lo adaptado).
 *
 *   npm run skills:indice
 *
 * Es JS a propósito: lo corre `node` sin compilar, y el test
 * (`src/lib/bolsillo/oficio/indice.test.ts`) importa `generar()` y compara lo
 * que saldría con lo que hay en disco. Si alguien cambia una skill y no
 * regenera, el test se cae.
 *
 * El formato es el SKILL.md de aura Studio (`aura-project-2/src/skills/skillMd.ts`):
 * `name`, `description` que empieza por «Cuando…» y lo de aura en `metadata:`.
 * Aquí se leen además dos claves propias de aura Music que el lector de aura
 * Studio ignora sin error: `palabras` (disparadores extra) y `borrador`.
 */

import { createHash } from 'node:crypto';
import { existsSync, readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const RAIZ_REPO = resolve(dirname(fileURLToPath(import.meta.url)), '..');

export const RUTA_PACK = 'skills-musica';
export const RUTA_INDICE = 'src/lib/bolsillo/oficio/indice.generado.ts';
export const RUTA_TERCEROS = 'skills-musica/TERCEROS.md';

const PACK = 'musica';
const LICENCIAS = new Set(['MIT', 'Apache-2.0', 'CC-BY-4.0']);
/** Lo esencial entra en el turno: tres caben en el bloque de 2.500 caracteres con su cabecera. */
const MAX_ESENCIAL = 760;
const MIN_PALABRAS = 300;
const MAX_PALABRAS = 1000;
const CLAVES_METADATA = new Set(['nombre', 'pack', 'etiquetas', 'palabras', 'fuente', 'licencia', 'borrador', 'modelos', 'autor']);

/* ── Leer un SKILL.md ─────────────────────────────────────────────────── */

const sinComillas = (v) => {
  const t = v.trim();
  if (t.length >= 2 && t.startsWith('"') && t.endsWith('"')) return t.slice(1, -1).replace(/\\"/g, '"');
  return t;
};

/** El subconjunto de YAML que usan estas skills: `clave: valor` y un bloque `metadata:` de un nivel. */
function leerCabecera(yaml) {
  const datos = {};
  const metadata = {};
  const avisos = [];
  let enMetadata = false;
  for (const linea of yaml.split('\n')) {
    if (!linea.trim()) continue;
    const sangrada = /^\s+/.test(linea);
    const m = /^\s*([A-Za-z0-9_.-]+)\s*:\s*(.*)$/.exec(linea);
    if (!m) {
      avisos.push(`no se entiende la línea «${linea.trim().slice(0, 60)}» de la cabecera`);
      continue;
    }
    const [, clave, valor] = m;
    if (!sangrada) {
      enMetadata = clave === 'metadata' && valor.trim() === '';
      if (!enMetadata) datos[clave] = sinComillas(valor);
      continue;
    }
    if (!enMetadata) {
      avisos.push(`«${clave}» está sangrada fuera de metadata`);
      continue;
    }
    metadata[clave] = sinComillas(valor);
  }
  return { datos, metadata, avisos };
}

/** Parte el cuerpo por sus `## ` (fuera de los bloques de código). */
function secciones(cuerpo) {
  const trozos = [{ titulo: null, texto: '' }];
  let enCodigo = false;
  for (const l of cuerpo.split('\n')) {
    if (/^\s*```/.test(l)) enCodigo = !enCodigo;
    const m = !enCodigo && /^##\s+(.+?)\s*$/.exec(l);
    if (m) trozos.push({ titulo: m[1], texto: '' });
    else trozos[trozos.length - 1].texto += `${l}\n`;
  }
  return trozos;
}

const vinetas = (texto) =>
  texto
    .split('\n')
    .map((l) => /^\s*[-*]\s+(.*)$/.exec(l)?.[1]?.trim())
    .filter(Boolean);

const lista = (v) =>
  String(v ?? '')
    .split(',')
    .map((x) => x.trim())
    .filter(Boolean);

const huella = (texto) => createHash('sha256').update(texto).digest('hex');

const EMOJI = /\p{Extended_Pictographic}/u;

function leerSkill(carpeta, texto) {
  const problemas = [];
  const de = (msg) => problemas.push(`${carpeta}: ${msg}`);
  const limpio = texto.replace(/^﻿/, '').replace(/\r\n?/g, '\n');
  const m = /^---\n([\s\S]*?)\n---\n([\s\S]*)$/.exec(limpio);
  if (!m) {
    de('falta la cabecera entre --- y ---');
    return { problemas };
  }
  const { datos, metadata, avisos } = leerCabecera(m[1]);
  avisos.forEach(de);
  const cuerpo = m[2].trim();

  const id = datos.name ?? '';
  if (id !== carpeta) de(`el name «${id}» no es igual a la carpeta`);
  if (!/^musica-[a-z0-9-]+$/.test(id) || id.length > 64) de('el name tiene que ser kebab-case, empezar por «musica-» y tener 64 caracteres como mucho');
  for (const k of Object.keys(datos)) if (!['name', 'description'].includes(k)) de(`clave «${k}» fuera de metadata`);
  for (const k of Object.keys(metadata)) if (!CLAVES_METADATA.has(k)) de(`clave «metadata.${k}» desconocida`);

  const cuando = (datos.description ?? '').replace(/\s+/g, ' ').trim();
  if (!cuando.startsWith('Cuando ')) de('la description tiene que empezar por «Cuando »');
  if (!cuando.includes(': ')) de('la description lleva «: » antes de lo que consigue');
  if (cuando.length > 300) de(`la description pasa de 300 caracteres (${cuando.length})`);

  const nombre = (metadata.nombre ?? '').trim();
  const palabrasDelNombre = nombre.split(/\s+/).filter(Boolean).length;
  if (!nombre || nombre.includes(':') || palabrasDelNombre < 1 || palabrasDelNombre > 5) de('metadata.nombre: de 1 a 5 palabras, sin dos puntos');
  if (metadata.pack !== PACK) de(`metadata.pack tiene que ser «${PACK}»`);

  const etiquetas = lista(metadata.etiquetas);
  if (etiquetas.length < 2 || etiquetas.length > 6) de('metadata.etiquetas: de 2 a 6');
  for (const e of etiquetas) if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(e)) de(`etiqueta «${e}»: una palabra en minúscula y sin tildes`);

  const palabras = lista(metadata.palabras);
  for (const p of palabras) if (!/^~?[a-z0-9]+(?: [a-z0-9]+)*\*?$/.test(p)) de(`palabra «${p}»: minúscula, sin tildes ni guiones; «x*» empieza por, «~x» débil`);

  const fuente = metadata.fuente?.trim();
  const licencia = metadata.licencia?.trim();
  if (licencia && !fuente) de('licencia sin fuente');
  if (fuente) {
    const r = /^https:\/\/github\.com\/([^/\s]+)\/([^/\s]+)/.exec(fuente);
    if (!r) de('la fuente tiene que ser un repositorio de github.com');
    if (!licencia || !LICENCIAS.has(licencia)) de(`la licencia tiene que ser ${[...LICENCIAS].join(', ')} y estar escrita`);
    if (r && !existsSync(join(RAIZ_ACTUAL, RUTA_PACK, 'licencias', `${r[1]}__${r[2]}.txt`))) {
      de(`falta el texto de la licencia en ${RUTA_PACK}/licencias/${r[1]}__${r[2]}.txt`);
    }
  }

  const esEstilo = id.startsWith('musica-estilo-');
  const borrador = metadata.borrador?.trim();
  if (esEstilo && !borrador) de('un estilo va marcado «borrador: revisar con Víctor» hasta su sí');

  const trozos = secciones(cuerpo);
  const titulo = /^#\s+(.+)$/m.exec(cuerpo)?.[1]?.trim();
  if (!titulo) de('falta el «# Título»');
  const seccion = (nombreSec) => trozos.find((t) => t.titulo && t.titulo.toLowerCase() === nombreSec.toLowerCase());
  const esencialSec = seccion('Lo esencial');
  const esencial = esencialSec ? vinetas(esencialSec.texto).map((v) => `- ${v}`).join('\n') : '';
  if (!esencial) de('falta «## Lo esencial» con sus viñetas (es lo que entra en el turno)');
  if (esencial.length > MAX_ESENCIAL) de(`«Lo esencial» pasa de ${MAX_ESENCIAL} caracteres (${esencial.length})`);
  const trampas = seccion('Trampas');
  if (!trampas || !vinetas(trampas.texto).length) de('falta «## Trampas» con al menos una');
  const descartado = seccion('Descartado');
  if (!descartado || !vinetas(descartado.texto).length) de('falta «## Descartado» con al menos una');
  const orden = trozos.map((t) => t.titulo).filter(Boolean);
  if (orden.length && (orden[orden.length - 2] !== 'Trampas' || orden[orden.length - 1] !== 'Descartado')) {
    de('«## Trampas» y «## Descartado» van al final, en ese orden');
  }

  const palabrasDelCuerpo = cuerpo.split(/\s+/).filter(Boolean).length;
  if (palabrasDelCuerpo < MIN_PALABRAS || palabrasDelCuerpo > MAX_PALABRAS) {
    de(`el cuerpo tiene ${palabrasDelCuerpo} palabras (de ${MIN_PALABRAS} a ${MAX_PALABRAS})`);
  }
  if (EMOJI.test(limpio)) de('sin emojis');

  return {
    problemas,
    skill: {
      id,
      nombre,
      cuando,
      etiquetas,
      palabras,
      estilo: esEstilo,
      ...(borrador ? { borrador } : {}),
      ...(fuente ? { fuente } : {}),
      ...(licencia ? { licencia } : {}),
      esencial,
      huella: huella(limpio).slice(0, 16),
    },
    cuerpo,
    texto: limpio,
  };
}

/* ── El pack entero ───────────────────────────────────────────────────── */

let RAIZ_ACTUAL = RAIZ_REPO;

export function leerPack(raiz = RAIZ_REPO) {
  RAIZ_ACTUAL = raiz;
  const dir = join(raiz, RUTA_PACK);
  const problemas = [];
  const leidas = [];
  for (const carpeta of readdirSync(dir).sort()) {
    const ruta = join(dir, carpeta);
    if (!statSync(ruta).isDirectory() || carpeta === 'licencias') continue;
    const fichero = join(ruta, 'SKILL.md');
    if (!existsSync(fichero)) {
      problemas.push(`${carpeta}: no tiene SKILL.md`);
      continue;
    }
    const r = leerSkill(carpeta, readFileSync(fichero, 'utf8'));
    problemas.push(...r.problemas);
    if (r.skill) leidas.push(r);
  }
  const ids = new Set();
  for (const r of leidas) {
    if (ids.has(r.skill.id)) problemas.push(`${r.skill.id}: repetida`);
    ids.add(r.skill.id);
  }
  return { leidas, problemas };
}

function textoDelIndice(leidas) {
  const skills = leidas.map((r) => r.skill);
  const cuerpos = Object.fromEntries(leidas.map((r) => [r.skill.id, r.cuerpo]));
  const pack = huella(leidas.map((r) => `${r.skill.id}\n${r.texto}`).join('\n\u0000\n')).slice(0, 16);
  return `/**
 * ⚠️ GENERADO por \`npm run skills:indice\` (scripts/skills-musica-indice.mjs) desde
 * skills-musica/<id>/SKILL.md. No se edita a mano: se cambia la skill y se regenera.
 * El test \`indice.test.ts\` se cae si esto no está al día con las carpetas.
 */

import type { SkillDeMusica } from './tipos';

/** La huella de todo el pack: cambia si cambia cualquier SKILL.md. */
export const HUELLA_DEL_PACK = ${JSON.stringify(pack)};

export const SKILLS_DE_MUSICA: readonly SkillDeMusica[] = ${JSON.stringify(skills, null, 2)};

/** El cuerpo entero de cada una (sin la cabecera), para cuando haga falta leerla completa. */
export const CUERPOS_DE_MUSICA: Readonly<Record<string, string>> = ${JSON.stringify(cuerpos, null, 2)};
`;
}

function textoDeTerceros(leidas) {
  const porRepo = new Map();
  for (const r of leidas) {
    const s = r.skill;
    if (!s.fuente) continue;
    const m = /^https:\/\/github\.com\/([^/\s]+)\/([^/\s]+)(?:\/tree\/[^/\s]+\/(.+))?/.exec(s.fuente);
    if (!m) continue;
    const repo = `${m[1]}/${m[2]}`;
    const entrada = porRepo.get(repo) ?? { licencia: s.licencia, fichero: `${m[1]}__${m[2]}.txt`, skills: [] };
    entrada.skills.push(`- \`${s.id}\` — ${s.nombre}${m[3] ? ` (de \`${m[3].split('/').pop()}\`)` : ''}`);
    porRepo.set(repo, entrada);
  }
  const bloques = [...porRepo.entries()]
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([repo, e]) => `## https://github.com/${repo}\n\nLicencia: ${e.licencia} · texto en \`licencias/${e.fichero}\`\n\n${e.skills.join('\n')}`);
  const deLaCasa = leidas.filter((r) => !r.skill.fuente).map((r) => `- \`${r.skill.id}\` — ${r.skill.nombre}${r.skill.borrador ? ` (borrador: ${r.skill.borrador})` : ''}`);
  return `# Skills adaptadas de fuera

> ⚠️ GENERADO por \`npm run skills:indice\` desde \`metadata.fuente\` y \`metadata.licencia\`.
> Son adaptaciones, no copias: reescritas en castellano y ajustadas a aura Music (quien escucha, no quien
> compone) y a sus motores. Cada una conserva su atribución y la licencia original está en \`licencias/\`.
> No se reproduce ninguna cita de los libros que algunas fuentes citan.

${bloques.join('\n\n')}

## De la casa

Sin skill pública seria de la que partir (el 28-nov-2026 no había ninguna de rumba, flamenco ni bolero, ni de
letra en castellano, con licencia abierta):

${deLaCasa.join('\n')}
`;
}

/** Lo que saldría al regenerar. No escribe nada: lo usa el test. */
export function generar(raiz = RAIZ_REPO) {
  const { leidas, problemas } = leerPack(raiz);
  return {
    indice: textoDelIndice(leidas),
    terceros: textoDeTerceros(leidas),
    problemas,
    ids: leidas.map((r) => r.skill.id),
  };
}

const esPrincipal = process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href;
if (esPrincipal) {
  const r = generar();
  if (r.problemas.length) {
    console.error(`El pack «musica» tiene ${r.problemas.length} problema(s):\n${r.problemas.map((p) => `  · ${p}`).join('\n')}`);
    process.exit(1);
  }
  writeFileSync(join(RAIZ_REPO, RUTA_INDICE), r.indice);
  writeFileSync(join(RAIZ_REPO, RUTA_TERCEROS), r.terceros);
  console.log(`✓ ${r.ids.length} skills de música → ${RUTA_INDICE} y ${RUTA_TERCEROS}`);
}
