#!/usr/bin/env node
/**
 * El índice de la biblioteca de ciencia de la música: lee
 * `ciencia-musica/<id>/FICHA.md`, comprueba que cada ficha cumple las reglas
 * de la casa y escribe `src/lib/bolsillo/ciencia/indice.generado.ts` (lo que
 * importan el servidor y el navegador).
 *
 *   npm run ciencia:indice
 *
 * Es JS a propósito, como `skills-musica-indice.mjs`: lo corre `node` sin
 * compilar, y el test (`src/lib/bolsillo/ciencia/indice.test.ts`) importa
 * `generar()` y compara lo que saldría con lo que hay en disco. Si alguien
 * cambia una ficha y no regenera, el test se cae.
 *
 * Las reglas que se comprueban aquí son las que hacen que una ficha no se
 * pueda inventar: una escala de evidencia cerrada (A-D), cada fuente con su
 * año y su DOI o PMID (o, si es una norma sin DOI, marcada «Documento:»), al
 * menos una fuente con DOI o PMID que no esté «sin comprobar», y las cinco
 * secciones en su orden. Lo que entra en el turno (la primera viñeta de
 * «puede decir», de «NO dice nunca» y de «receta») tiene un tope para que dos
 * fichas quepan en el bloque de 1.500 caracteres.
 */

import { createHash } from 'node:crypto';
import { existsSync, readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const RAIZ_REPO = resolve(dirname(fileURLToPath(import.meta.url)), '..');

export const RUTA_BIBLIOTECA = 'ciencia-musica';
export const RUTA_INDICE = 'src/lib/bolsillo/ciencia/indice.generado.ts';

const CLAVES = new Set(['id', 'titulo', 'evidencia', 'etiquetas', 'palabras', 'actualizado']);
export const SECCIONES = [
  'Qué dice la ciencia',
  'Fuentes',
  'Lo que aura puede decir',
  'Lo que aura NO dice nunca',
  'Cómo se lleva a la receta',
];
export const EVIDENCIAS = {
  A: 'revisiones que coinciden',
  B: 'ensayos con resultados razonables',
  C: 'pocos estudios o contradictorios',
  D: 'sin pruebas o refutado',
};
/** Lo que entra en el turno: dos fichas y la cabecera tienen que caber en 1.500 caracteres. */
export const MAX_ESENCIAL = 630;
const MAX_LINEA = 230;
const MAX_TITULO = 70;

const DOI = /\bDOI:\s*(10\.\d{4,9}\/[^\s·\]]+)/i;
const PMID = /\bPMID:\s*(\d{6,9})\b/;
const DOCUMENTO = /\bDocumento:\s*\S/;
const ANO = /\((?:19|20)\d{2}\)/;
const REVISION = /\[revisi[oó]n:\s*(\d+)\s+estudios\]/i;
const EMOJI = /\p{Extended_Pictographic}/u;

/* ── Leer una FICHA.md ─────────────────────────────────────────────────── */

function leerCabecera(yaml) {
  const datos = {};
  const avisos = [];
  for (const linea of yaml.split('\n')) {
    if (!linea.trim()) continue;
    const m = /^([A-Za-z0-9_.-]+)\s*:\s*(.*)$/.exec(linea);
    if (!m) {
      avisos.push(`no se entiende la línea «${linea.trim().slice(0, 60)}» de la cabecera`);
      continue;
    }
    datos[m[1]] = m[2].trim();
  }
  return { datos, avisos };
}

function secciones(cuerpo) {
  const trozos = [{ titulo: null, texto: '' }];
  for (const l of cuerpo.split('\n')) {
    const m = /^##\s+(.+?)\s*$/.exec(l);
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

/** La línea con la que una ficha entra en el bloque del turno. */
export function esencialDe({ titulo, evidencia, puede, nunca, receta }) {
  return [
    `[${titulo} · evidencia ${evidencia}: ${EVIDENCIAS[evidencia] ?? '?'}]`,
    `- Puede decir: ${puede}`,
    `- Nunca: ${nunca}`,
    `- Receta: ${receta}`,
  ].join('\n');
}

function leerFicha(carpeta, texto) {
  const problemas = [];
  const de = (msg) => problemas.push(`${carpeta}: ${msg}`);
  const limpio = texto.replace(/^﻿/, '').replace(/\r\n?/g, '\n');
  const m = /^---\n([\s\S]*?)\n---\n([\s\S]*)$/.exec(limpio);
  if (!m) {
    de('falta la cabecera entre --- y ---');
    return { problemas };
  }
  const { datos, avisos } = leerCabecera(m[1]);
  avisos.forEach(de);
  const cuerpo = m[2].trim();
  for (const k of Object.keys(datos)) if (!CLAVES.has(k)) de(`clave «${k}» desconocida`);

  const id = datos.id ?? '';
  if (id !== carpeta) de(`el id «${id}» no es igual a la carpeta`);
  if (!/^ciencia-[a-z0-9-]+$/.test(id) || id.length > 64) de('el id tiene que ser kebab-case, empezar por «ciencia-» y tener 64 caracteres como mucho');

  const titulo = (datos.titulo ?? '').trim();
  if (!titulo || titulo.length > MAX_TITULO || titulo.includes('[') || titulo.includes(']')) de(`titulo: de 1 a ${MAX_TITULO} caracteres, sin corchetes`);

  const evidencia = (datos.evidencia ?? '').trim();
  if (!Object.hasOwn(EVIDENCIAS, evidencia)) de('evidencia: A, B, C o D');

  const actualizado = (datos.actualizado ?? '').trim();
  if (!/^\d{4}-\d{2}-\d{2}$/.test(actualizado)) de('actualizado: AAAA-MM-DD');

  const etiquetas = lista(datos.etiquetas);
  if (etiquetas.length < 1 || etiquetas.length > 6) de('etiquetas: de 1 a 6');
  for (const e of etiquetas) if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(e)) de(`etiqueta «${e}»: una palabra en minúscula y sin tildes`);

  const palabras = lista(datos.palabras);
  for (const p of palabras) if (!/^~?[a-z0-9]+(?: [a-z0-9]+)*\*?$/.test(p)) de(`palabra «${p}»: minúscula, sin tildes ni guiones; «x*» empieza por, «~x» débil`);
  if (!palabras.some((p) => !p.startsWith('~'))) de('palabras: al menos un disparador fuerte (sin «~»), o la ficha no entra nunca');

  if (!/^#\s+.+$/m.test(cuerpo)) de('falta el «# Título»');
  const trozos = secciones(cuerpo).filter((t) => t.titulo);
  const orden = trozos.map((t) => t.titulo);
  if (orden.join('|') !== SECCIONES.join('|')) de(`las secciones son, en este orden: ${SECCIONES.map((s) => `«## ${s}»`).join(', ')}`);
  const sec = (nombre) => vinetas(trozos.find((t) => t.titulo === nombre)?.texto ?? '');

  const dice = sec('Qué dice la ciencia');
  if (dice.length < 3 || dice.length > 6) de(`«Qué dice la ciencia»: de 3 a 6 viñetas (hay ${dice.length})`);

  const fuentes = sec('Fuentes').map((f) => f.replace(/[.,;]+$/, ''));
  if (!fuentes.length) de('«Fuentes»: al menos una');
  const comprobadas = [];
  for (const f of fuentes) {
    const corta = f.slice(0, 50);
    if (!ANO.test(f)) de(`la fuente «${corta}…» no lleva el año entre paréntesis`);
    const doi = DOI.exec(f)?.[1];
    const pmid = PMID.exec(f)?.[1];
    if (!doi && !pmid && !DOCUMENTO.test(f)) de(`la fuente «${corta}…» no lleva DOI ni PMID (ni «Documento:» si es una norma)`);
    if (/sin comprobar/i.test(f)) continue;
    if (doi || pmid) {
      const revision = REVISION.exec(f);
      comprobadas.push({
        clave: doi ? `doi:${doi.toLowerCase()}` : `pmid:${pmid}`,
        ...(doi ? { doi } : {}),
        ...(pmid ? { pmid } : {}),
        ...(revision ? { estudios: Number(revision[1]) } : {}),
      });
    }
  }
  if (!comprobadas.length) de('hace falta al menos una fuente comprobada con DOI o PMID');

  const [puede] = sec('Lo que aura puede decir');
  const [nunca] = sec('Lo que aura NO dice nunca');
  const [receta] = sec('Cómo se lleva a la receta');
  if (!puede) de('«Lo que aura puede decir»: al menos una viñeta');
  if (!nunca) de('«Lo que aura NO dice nunca»: al menos una viñeta');
  if (!receta) de('«Cómo se lleva a la receta»: al menos una viñeta');
  for (const [nombre, linea] of [['puede decir', puede], ['NO dice nunca', nunca], ['receta', receta]]) {
    if (linea && linea.length > MAX_LINEA) de(`la primera viñeta de «${nombre}» pasa de ${MAX_LINEA} caracteres (${linea.length}): es la que entra en el turno`);
  }
  const esencial = esencialDe({ titulo, evidencia, puede: puede ?? '', nunca: nunca ?? '', receta: receta ?? '' });
  if (esencial.length > MAX_ESENCIAL) de(`lo que entra en el turno pasa de ${MAX_ESENCIAL} caracteres (${esencial.length})`);

  if (EMOJI.test(limpio)) de('sin emojis');
  if (limpio.includes('—')) de('sin rayas largas (—): coma, punto o dos puntos');

  return {
    problemas,
    ficha: {
      id,
      titulo,
      evidencia,
      etiquetas,
      palabras,
      actualizado,
      puede: puede ?? '',
      nunca: nunca ?? '',
      receta: receta ?? '',
      esencial,
      fuentes: comprobadas,
      huella: huella(limpio).slice(0, 16),
    },
    cuerpo,
    texto: limpio,
  };
}

/* ── La biblioteca entera ──────────────────────────────────────────────── */

export function leerBiblioteca(raiz = RAIZ_REPO) {
  const dir = join(raiz, RUTA_BIBLIOTECA);
  const problemas = [];
  const leidas = [];
  for (const carpeta of readdirSync(dir).sort()) {
    const ruta = join(dir, carpeta);
    if (!statSync(ruta).isDirectory()) continue;
    const fichero = join(ruta, 'FICHA.md');
    if (!existsSync(fichero)) {
      problemas.push(`${carpeta}: no tiene FICHA.md`);
      continue;
    }
    const r = leerFicha(carpeta, readFileSync(fichero, 'utf8'));
    problemas.push(...r.problemas);
    if (r.ficha) leidas.push(r);
  }
  return { leidas, problemas };
}

/** Las fuentes distintas de toda la biblioteca y los estudios que dicen cubrir sus revisiones. */
export function recuento(fichas) {
  const porClave = new Map();
  for (const f of fichas) for (const fu of f.fuentes) if (!porClave.has(fu.clave)) porClave.set(fu.clave, fu);
  const unicas = [...porClave.values()];
  return {
    fuentes: unicas.length,
    revisiones: unicas.filter((f) => f.estudios).length,
    estudios: unicas.reduce((s, f) => s + (f.estudios ?? 0), 0),
  };
}

function textoDelIndice(leidas) {
  const fichas = leidas.map((r) => r.ficha);
  const cuerpos = Object.fromEntries(leidas.map((r) => [r.ficha.id, r.cuerpo]));
  const total = huella(leidas.map((r) => `${r.ficha.id}\n${r.texto}`).join('\n\u0000\n')).slice(0, 16);
  const cuenta = recuento(fichas);
  return `/**
 * ⚠️ GENERADO por \`npm run ciencia:indice\` (scripts/ciencia-musica-indice.mjs) desde
 * ciencia-musica/<id>/FICHA.md. No se edita a mano: se cambia la ficha y se regenera.
 * El test \`indice.test.ts\` se cae si esto no está al día con las carpetas.
 */

import type { FichaDeCiencia } from './tipos';

/** La huella de toda la biblioteca: cambia si cambia cualquier FICHA.md. */
export const HUELLA_DE_LA_CIENCIA = ${JSON.stringify(total)};

/** Fuentes distintas con DOI o PMID comprobado, y cuántas son revisiones. */
export const FUENTES_COMPROBADAS = ${cuenta.fuentes};
export const REVISIONES_CITADAS = ${cuenta.revisiones};
/** Estudios primarios que dicen cubrir las revisiones citadas, sumados (puede haber repetidos entre revisiones). */
export const ESTUDIOS_EN_LAS_REVISIONES = ${cuenta.estudios};

export const FICHAS_DE_CIENCIA: readonly FichaDeCiencia[] = ${JSON.stringify(fichas, null, 2)};

/** El cuerpo entero de cada una (sin la cabecera), para cuando haga falta leerla completa. */
export const CUERPOS_DE_CIENCIA: Readonly<Record<string, string>> = ${JSON.stringify(cuerpos, null, 2)};
`;
}

/** Lo que saldría al regenerar. No escribe nada: lo usa el test. */
export function generar(raiz = RAIZ_REPO) {
  const { leidas, problemas } = leerBiblioteca(raiz);
  return {
    indice: textoDelIndice(leidas),
    problemas,
    ids: leidas.map((r) => r.ficha.id),
    ...recuento(leidas.map((r) => r.ficha)),
  };
}

const esPrincipal = process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href;
if (esPrincipal) {
  const r = generar();
  if (r.problemas.length) {
    console.error(`La biblioteca de ciencia tiene ${r.problemas.length} problema(s):\n${r.problemas.map((p) => `  · ${p}`).join('\n')}`);
    process.exit(1);
  }
  writeFileSync(join(RAIZ_REPO, RUTA_INDICE), r.indice);
  console.log(`✓ ${r.ids.length} fichas de ciencia · ${r.fuentes} fuentes · ${r.revisiones} revisiones que cubren ${r.estudios} estudios → ${RUTA_INDICE}`);
}
