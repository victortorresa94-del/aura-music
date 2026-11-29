/**
 * Capturas de aura Music de bolsillo en el PC (1440×900) y en el móvil (390×844).
 *
 *   npx next dev -p 3123          (sin .env.local: motor de prueba, nada gasta)
 *   node scripts/bolsillo-capturas.cjs [http://localhost:3123] [docs/bolsillo/capturas-pc]
 *
 * Necesita Playwright (instalado aparte, no es dependencia del repo). Saca dos
 * estados: la cuenta nueva (vacía) y una biblioteca de ejemplo que se mete en
 * IndexedDB a mano (canciones, paisajes, playlists y artistas inventados, con
 * un audio de silencio para que el reproductor tenga algo que tocar). Nada sale
 * del navegador de la prueba.
 */

const { chromium } = require('playwright');
const path = require('node:path');
const fs = require('node:fs');

const BASE = process.argv[2] || 'http://localhost:3123';
const SALIDA = process.argv[3] || 'docs/bolsillo/capturas-pc';

/** La biblioteca de ejemplo, escrita dentro de la página (IndexedDB del navegador de prueba). */
async function sembrar(page) {
  await page.evaluate(async () => {
    const ahora = Date.now();
    const hora = 3600 * 1000;
    const dia = 24 * hora;
    const abrir = () =>
      new Promise((resolve, reject) => {
        const p = indexedDB.open('aura-music-bolsillo', 2); // la versión de almacen.ts (DB_VERSION)
        p.onupgradeneeded = () => {
          for (const s of ['canciones', 'versiones', 'artistas', 'playlists', 'audios', 'cerebro']) {
            if (!p.result.objectStoreNames.contains(s)) p.result.createObjectStore(s, { keyPath: 'id' });
          }
        };
        p.onsuccess = () => resolve(p.result);
        p.onerror = () => reject(p.error);
      });
    // Un minuto de silencio (WAV 8 kHz, 8 bits): basta para que el reproductor suene.
    const silencio = () => {
      const n = 8000 * 60;
      const b = new Uint8Array(44 + n);
      const v = new DataView(b.buffer);
      const t = (o, s) => [...s].forEach((c, i) => (b[o + i] = c.charCodeAt(0)));
      t(0, 'RIFF');
      v.setUint32(4, 36 + n, true);
      t(8, 'WAVE');
      t(12, 'fmt ');
      v.setUint32(16, 16, true);
      v.setUint16(20, 1, true);
      v.setUint16(22, 1, true);
      v.setUint32(24, 8000, true);
      v.setUint32(28, 8000, true);
      v.setUint16(32, 1, true);
      v.setUint16(34, 8, true);
      t(36, 'data');
      v.setUint32(40, n, true);
      b.fill(128, 44);
      return new Blob([b], { type: 'audio/wav' });
    };

    const canciones = [
      { id: 'c1', titulo: 'Tarde tranquila', porque: 'Para desconectar después de trabajar', tipo: 'cancion', momento: 'desconectar', estilo: 'piano y pad cálido', semilla: 11, escucha: 0.2, artistaId: 'a1' },
      { id: 'c2', titulo: 'Correr a mi paso', porque: 'Para correr los domingos, a 165 BPM', tipo: 'cancion', momento: 'correr', estilo: 'electrónica con pulso', semilla: 23, escucha: 1 },
      { id: 'c3', titulo: 'Para Carmen', porque: 'Para su cumpleaños, con su nombre en la letra', tipo: 'cancion', momento: 'para-alguien', estilo: 'rumba suave', semilla: 37, escucha: 3, artistaId: 'a2' },
      { id: 'c4', titulo: 'Domingo de sol', porque: 'Un domingo contento, alegre y luminoso', tipo: 'cancion', momento: 'desconectar', estilo: 'pop luminoso', semilla: 41, escucha: 5 },
      { id: 'c5', titulo: 'Funky en la cocina', porque: 'Funky con un rollo jazz', tipo: 'cancion', momento: 'sorprendeme', estilo: 'funk con saxo', semilla: 53, escucha: 8 },
      { id: 'c6', titulo: 'Bajar el ritmo', porque: 'Lenta, sin voz, con un tono de 142 Hz', tipo: 'paisaje', momento: 'desconectar', estilo: 'ambient', semilla: 67, escucha: 26, hz: 142 },
      { id: 'c7', titulo: 'Noche larga', porque: 'Para dormir, muy lenta y sin voz', tipo: 'paisaje', momento: 'dormir', estilo: 'drone suave', semilla: 71, escucha: 30 },
      { id: 'c8', titulo: 'Lluvia en el cristal', porque: 'Para concentrarme, constante', tipo: 'cancion', momento: 'concentrarme', estilo: 'lo-fi', semilla: 83, guardada: false },
      { id: 'c9', titulo: 'Recoger con ritmo', porque: 'Alegre y con ritmo para recoger la casa', tipo: 'cancion', momento: 'sorprendeme', estilo: 'disco', semilla: 97, escucha: 50 },
    ];

    const db = await abrir();
    const tx = db.transaction(['canciones', 'versiones', 'artistas', 'playlists', 'audios'], 'readwrite');
    const audio = silencio();
    for (const c of canciones) {
      const guardada = c.guardada !== false;
      const largo = c.tipo === 'paisaje' ? 3600 : 150;
      tx.objectStore('audios').put({ id: `au-${c.id}`, audio, tipo: audio.type, guardadoEn: ahora });
      tx.objectStore('versiones').put({
        id: `v-${c.id}`,
        cancionId: c.id,
        n: 1,
        creadaEn: ahora - 3 * dia,
        receta: {
          tipo: c.tipo,
          momento: c.momento,
          frase: c.porque,
          estilo: c.estilo,
          conVoz: c.tipo !== 'paisaje',
          duracionSeg: largo,
          bpm: c.tipo === 'paisaje' ? 60 : 98,
          motor: 'lyria3',
          ...(c.hz ? { capas: { tono: { hz: c.hz, nivel: 0.1 } } } : {}),
        },
        cambio: 'La primera',
        estado: 'lista',
        audioId: `au-${c.id}`,
        duracionSeg: 60,
        bucle: c.tipo === 'paisaje',
        creditos: 36,
        motor: 'lyria3',
      });
      tx.objectStore('canciones').put({
        id: c.id,
        titulo: c.titulo,
        porque: c.porque,
        tipo: c.tipo,
        ...(c.artistaId ? { artistaId: c.artistaId } : {}),
        portada: { tipo: 'generativa', semilla: c.semilla },
        versionElegida: guardada ? `v-${c.id}` : undefined,
        guardada,
        creadaEn: ahora - 4 * dia,
        actualizadaEn: ahora - (c.escucha ?? 2) * hora,
        escuchas: guardada ? 3 : 0,
        ...(guardada && c.escucha !== undefined ? { ultimaEscucha: ahora - c.escucha * hora } : {}),
        origen: 'bolsillo',
      });
    }
    const adn = (estilo, voz) => ({ estilo, instrumentos: ['piano', 'pad'], voz, temas: 'las tardes largas' });
    tx.objectStore('artistas').put({ id: 'a1', nombre: 'Lola Niebla', adn: adn('pop suave con piano', 'voz femenina, cálida y cerca'), portada: { tipo: 'generativa', semilla: 301 }, creadoEn: ahora - 5 * dia, actualizadoEn: ahora - dia });
    tx.objectStore('artistas').put({ id: 'a2', nombre: 'Los del Patio', adn: adn('rumba con guitarras', 'dos voces masculinas'), portada: { tipo: 'generativa', semilla: 302 }, creadoEn: ahora - 5 * dia, actualizadoEn: ahora - 2 * dia });
    tx.objectStore('artistas').put({ id: 'a3', nombre: 'Marea Baja', adn: adn('ambient con olas', ''), portada: { tipo: 'generativa', semilla: 303 }, creadoEn: ahora - 6 * dia, actualizadoEn: ahora - 3 * dia });
    const lista = (id, nombre, porque, ids, semilla, hace) =>
      tx.objectStore('playlists').put({ id, nombre, porque, cancionIds: ids, portada: { tipo: 'generativa', semilla }, creadaEn: ahora - 6 * dia, actualizadaEn: ahora - hace * hora });
    lista('p1', 'Noche de sofá chill', 'Para una noche de sofá, chill y tranquila', ['c1', 'c6', 'c7'], 401, 1);
    lista('p2', 'Para recoger la casa', 'Alegre y con ritmo', ['c9', 'c5', 'c4'], 402, 4);
    lista('p3', 'Domingo contento', 'Luminosa, para empezar el domingo', ['c4', 'c3', 'c1'], 403, 9);
    lista('p4', 'Para correr', 'Con energía, a tu paso', ['c2', 'c9'], 404, 20);
    await new Promise((resolve, reject) => {
      tx.oncomplete = resolve;
      tx.onerror = () => reject(tx.error);
    });
    db.close();
  });
}

async function vaciar(page) {
  await page.evaluate(
    () =>
      new Promise((resolve) => {
        const p = indexedDB.deleteDatabase('aura-music-bolsillo');
        p.onsuccess = p.onerror = p.onblocked = () => resolve();
      }),
  );
}

const pestana = (page, nombre, esPC) =>
  esPC
    ? page.locator('nav[aria-label="aura Music"] button', { hasText: nombre }).first().click()
    : page.locator('nav[aria-label="Secciones"] button', { hasText: nombre }).first().click();

async function esperar(page, ms = 700) {
  await page.waitForTimeout(ms);
  // El indicador de `next dev` no es de la app.
  await page.addStyleTag({ content: 'nextjs-portal { display: none !important; }' }).catch(() => undefined);
  // Que las fotos de las ocasiones hayan llegado antes de la foto.
  await page.evaluate(() => Promise.all([...document.images].filter((i) => !i.complete).map((i) => new Promise((r) => (i.onload = i.onerror = r)))));
}

/** Si algo se sale por la derecha, la captura miente: se mide. */
async function seSale(page) {
  return page.evaluate(() => {
    const ancho = document.documentElement.clientWidth;
    const fuera = [];
    for (const el of document.querySelectorAll('.daw-root *')) {
      const r = el.getBoundingClientRect();
      if (r.width && r.right > ancho + 1 && getComputedStyle(el).position !== 'fixed') {
        let p = el.parentElement;
        let enScroll = false;
        while (p) {
          const o = getComputedStyle(p).overflowX;
          if (o === 'auto' || o === 'scroll' || o === 'hidden') {
            enScroll = true;
            break;
          }
          p = p.parentElement;
        }
        if (!enScroll) fuera.push(`${el.tagName.toLowerCase()}.${el.className}`.slice(0, 80));
      }
    }
    return fuera.slice(0, 5);
  });
}

async function main() {
  fs.mkdirSync(SALIDA, { recursive: true });
  const navegador = await chromium.launch({ args: ['--autoplay-policy=no-user-gesture-required'] });
  const tamanos = [
    { nombre: 'pc', viewport: { width: 1440, height: 900 }, esPC: true },
    { nombre: 'movil', viewport: { width: 390, height: 844 }, esPC: false, isMobile: true, hasTouch: true },
  ];
  const problemas = [];
  for (const t of tamanos) {
    const ctx = await navegador.newContext({ viewport: t.viewport, deviceScaleFactor: 1, isMobile: t.isMobile, hasTouch: t.hasTouch, locale: 'es-ES', timezoneId: 'Europe/Madrid' });
    const page = await ctx.newPage();
    page.on('pageerror', (e) => problemas.push(`${t.nombre}: ${e.message}`));
    const foto = async (nombre) => {
      await esperar(page);
      const fuera = await seSale(page);
      if (fuera.length) problemas.push(`${t.nombre}-${nombre} se sale: ${fuera.join(', ')}`);
      await page.screenshot({ path: path.join(SALIDA, `${t.nombre}-${nombre}.jpg`), type: 'jpeg', quality: 84 });
      console.log('✓', `${t.nombre}-${nombre}.jpg`);
    };

    // 1. Cuenta nueva.
    await page.goto(`${BASE}/escuchar`, { waitUntil: 'networkidle' });
    await vaciar(page);
    await page.reload({ waitUntil: 'networkidle' });
    await foto('inicio-vacio');
    await pestana(page, 'Crear', t.esPC);
    await foto('crear');

    // 2. Con una biblioteca de ejemplo.
    await sembrar(page);
    await page.reload({ waitUntil: 'networkidle' });
    await foto('inicio');
    // Que suene algo: la barra (o el mini) con una canción de verdad.
    await page.getByRole('button', { name: /Tarde tranquila/ }).first().click();
    await page.waitForTimeout(900);
    await foto('inicio-sonando');
    await pestana(page, 'Biblioteca', t.esPC);
    await foto('biblioteca');
    await page.getByRole('tab', { name: /Playlists/ }).click();
    await foto('biblioteca-playlists');
    await page.getByRole('tab', { name: /Canciones/ }).click();
    if (t.esPC) {
      const tarjeta = page.locator('.bm-tarjeta', { hasText: 'Para Carmen' }).first();
      await tarjeta.hover();
      await foto('biblioteca-raton-encima');
      await tarjeta.getByRole('button', { name: 'Ver versiones' }).click();
    } else {
      await page.locator('div', { has: page.getByText('Para Carmen', { exact: true }) }).getByRole('button', { name: 'Abrir' }).last().click();
    }
    await foto('cancion');
    if (t.esPC) {
      await page.locator('nav[aria-label="aura Music"] button', { hasText: 'Noche de sofá chill' }).click();
      await foto('playlist');
    }
    await pestana(page, 'Crear', t.esPC);
    await page.getByRole('button', { name: /Funky con rollo jazz/ }).click();
    await page.waitForTimeout(1500);
    await foto('crear-charla');
    // Contestar con un toque: la ficha que se va construyendo (en el PC, a la derecha).
    const chip = page.getByRole('button', { name: 'Sin voz', exact: true });
    if (await chip.count()) {
      await chip.first().click();
      await page.waitForTimeout(1500);
      await foto('crear-ficha');
    }
    await ctx.close();
  }
  // 3. El PC en oscuro, con la biblioteca de ejemplo.
  {
    const ctx = await navegador.newContext({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1, locale: 'es-ES', timezoneId: 'Europe/Madrid' });
    // El tema de la app se elige en la app (por defecto, claro): se pone a mano.
    await ctx.addInitScript(() => window.localStorage.setItem('aura-music:tema', 'dark'));
    const page = await ctx.newPage();
    page.on('pageerror', (e) => problemas.push(`pc-oscuro: ${e.message}`));
    // Contexto nuevo: la base está vacía. (Borrarla con la app abierta dejaría el borrado
    // esperando a que la app suelte la base, y `sembrar` esperaría detrás para siempre.)
    await page.goto(`${BASE}/escuchar`, { waitUntil: 'networkidle' });
    await sembrar(page);
    await page.reload({ waitUntil: 'networkidle' });
    await page.getByRole('button', { name: /Tarde tranquila/ }).first().click();
    await esperar(page, 900);
    await page.screenshot({ path: path.join(SALIDA, 'pc-oscuro-inicio.jpg'), type: 'jpeg', quality: 84 });
    console.log('✓ pc-oscuro-inicio.jpg');
    await ctx.close();
  }
  await navegador.close();
  if (problemas.length) {
    console.log('\nProblemas:\n' + problemas.map((p) => ` - ${p}`).join('\n'));
    process.exitCode = 1;
  }
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
