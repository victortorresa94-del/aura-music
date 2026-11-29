import { afterEach, describe, expect, it } from 'vitest';
import { almacenEnMemoria, ponerAlmacenParaPruebas, type Almacen } from '../almacen';
import { nuevaCancion, nuevaVersion } from '../biblioteca';
import { conversacionVacia } from '../crear/conversacion';
import { mensajesParaElModelo, SISTEMA_DE_LA_CHARLA } from '../crear/charla';
import { pedirCharla } from '../crear/pedirCharla';
import type { Receta } from '../tipos';
import { apuntarCharla, apuntarQuedarme, apuntarRetoque, cerebroVacio, claveDeGusto } from './cerebro';
import {
  antesDeBorrar,
  apuntarBorradoEnElCerebro,
  apuntarEscuchaEnElCerebro,
  apuntarQuedarmeEnElCerebro,
  cambiarCerebro,
  cerebroAlDia,
  leerCerebroGuardado,
  resumenGuardado,
} from './guardado';
import { rasgosDeReceta } from './rasgos';
import { MAX_CARACTERES, MAX_LINEAS, momentoQueEncaja, resumenParaLaCharla } from './resumen';
import type { CerebroMusical, Gusto } from './tipos';

const DIA = 86_400_000;
// Sábado 28-nov-2026 a las 11:00 de la mañana, hora del móvil.
const SABADO_11 = new Date(2026, 10, 28, 11, 0).getTime();
const receta = (r: Partial<Receta>): Receta => ({ tipo: 'cancion', frase: '', conVoz: false, duracionSeg: 150, motor: 'lyria3', ...r });

/** Lo que pasa en dos sábados: pide para limpiar, se queda un funk, y le gusta el flamenco y nada de trompeta. */
function unCerebroConHistoria(): CerebroMusical {
  let c = cerebroVacio();
  for (const [i, semana] of [0, 7].entries()) {
    const ahora = SABADO_11 - semana * DIA;
    c = apuntarCharla(c, {
      conversacion: `limpiar-${i}`,
      frases: ['Una playlist alegre y con ritmo para recoger la casa', 'me encanta el flamenco, pero nada de trompeta'],
      salida: { quiere: 'playlist', estilo: 'funk, flamenco' },
      ahora,
      hora: 11,
      dia: 6,
    });
    c = apuntarQuedarme(c, {
      cancionId: `can_${i}`,
      rasgos: rasgosDeReceta(receta({ frase: 'Una playlist alegre y con ritmo para recoger la casa', estilo: 'funk', bpm: 118, conVoz: true, voz: 'femenina', idioma: 'es' })),
      ahora,
    });
    c = apuntarRetoque(c, { cancionId: `dor_${i}`, cambio: 'Más lenta', rasgos: rasgosDeReceta(receta({ tipo: 'paisaje', momento: 'dormir' })), ahora });
  }
  return c;
}

describe('el resumen que lee la charla', () => {
  it('vacío si no sabe nada activo (lo propuesto no viaja)', () => {
    expect(resumenParaLaCharla(cerebroVacio(), { ahora: SABADO_11 })).toBe('');
    const una = apuntarCharla(cerebroVacio(), { conversacion: 'a', frases: ['algo de bossa nova'], salida: { estilo: 'bossa nova' }, ahora: SABADO_11, hora: 11, dia: 6 });
    expect(resumenParaLaCharla(una, { ahora: SABADO_11 })).toBe('');
  });

  it('«para limpiar» la segunda vez: lo de siempre, con cuándo lo sueles pedir', () => {
    const c = unCerebroConHistoria();
    const r = resumenParaLaCharla(c, { ahora: SABADO_11, texto: 'ponme algo para limpiar' });
    expect(r).toMatch(/^Te gusta: flamenco y funk\./);
    expect(r).toMatch(/Cuando canta: voz femenina y en castellano\./);
    expect(r).toMatch(/Nunca: trompeta\./);
    expect(r).toMatch(/Para limpiar la casa \(lo sueles pedir los sábados por la mañana\) te quedaste con: funk, 118 BPM, voz femenina en castellano\./);
    expect(r).toMatch(/para limpiar la casa te quedas con funk/);
    // Pides para limpiar: lo de dormir no viene a cuento.
    expect(r).not.toMatch(/dormir/);
  });

  it('sin decir el momento, el que sueles pedir a esta hora', () => {
    const c = unCerebroConHistoria();
    expect(momentoQueEncaja(c, { ahora: SABADO_11 })?.momento).toBe('limpiar');
    expect(momentoQueEncaja(c, { ahora: new Date(2026, 10, 28, 23, 0).getTime() })).toBeUndefined();
    // Lo de los sábados por la mañana no sale un martes a la misma hora.
    expect(momentoQueEncaja(c, { ahora: new Date(2026, 11, 1, 11, 0).getTime() })).toBeUndefined();
    // Si nombras un momento que aún no conoce, no te propone otro.
    expect(momentoQueEncaja(c, { ahora: SABADO_11, texto: 'para correr' })).toBeUndefined();
    expect(resumenParaLaCharla(c, { ahora: SABADO_11, texto: 'una para dormir' })).toMatch(/para dormir la sueles pedir más lenta/);
  });

  it('nunca pasa de 6 líneas ni de 700 caracteres, aunque sepa muchísimo', () => {
    let c = unCerebroConHistoria();
    const larga = (i: number): Gusto => ({
      clave: `gusto:estilo:g${i}`,
      texto: `un estilo inventado y larguísimo número ${i} con muchos matices`,
      tipo: i % 2 ? 'estilo' : 'instrumento',
      origen: 'dicho',
      pruebas: ['a', 'b'],
      regla: true,
      primeraVez: SABADO_11,
      ultimaVez: SABADO_11,
    });
    c = { ...c, gustos: [...c.gustos, ...Array.from({ length: 40 }, (_, i) => larga(i))] };
    const r = resumenParaLaCharla(c, { ahora: SABADO_11, texto: 'para limpiar' });
    expect(r.split('\n').length).toBeLessThanOrEqual(MAX_LINEAS);
    expect(r.length).toBeLessThanOrEqual(MAX_CARACTERES);
    expect(r.length).toBeGreaterThan(0);
  });

  it('lo dormido no viaja', () => {
    const c = unCerebroConHistoria();
    expect(resumenParaLaCharla(c, { ahora: SABADO_11 + 120 * DIA, texto: 'para limpiar' })).toBe('');
  });
});

describe('cómo llega a la charla', () => {
  const historial = [
    { de: 'tu' as const, texto: 'Para mi migraña, algo lento' },
    { de: 'aura' as const, texto: '¿Con voz?' },
    { de: 'tu' as const, texto: 'sin voz, para limpiar' },
  ];

  it('va como un bloque al final del último mensaje, después de lo que ya se sabe', () => {
    const m = mensajesParaElModelo(historial, { ...conversacionVacia(), quiere: 'cancion' }, { gustos: 'Te gusta: funk.\nNunca: trompeta.' });
    const ultimo = m[m.length - 1].content;
    expect(ultimo).toMatch(/\(Lo que ya sabes: quiere: cancion\.\)\n\(Lo que sé de tus gustos:\nTe gusta: funk\.\nNunca: trompeta\.\)$/);
    expect(SISTEMA_DE_LA_CHARLA).toMatch(/Lo que sé de tus gustos.*nunca lo recites/);
  });

  it('tus frases salen sin datos de salud', () => {
    const m = mensajesParaElModelo(historial, conversacionVacia());
    expect(JSON.stringify(m)).not.toMatch(/migra/i);
    expect(m[0].content).toMatch(/Para desconectar, algo lento/);
  });

  it('si no cabe en el mensaje, se caen las últimas líneas, nunca lo que ya se sabe', () => {
    const largo = [{ de: 'tu' as const, texto: 'x'.repeat(1300) }];
    const gustos = Array.from({ length: 6 }, (_, i) => `Línea ${i} ${'y'.repeat(60)}`).join('\n');
    const m = mensajesParaElModelo(largo, conversacionVacia(), { gustos });
    expect(m[0].content.length).toBeLessThanOrEqual(1500);
    expect(m[0].content).toMatch(/Lo que ya sabes|Aún no sabes nada/);
    expect(m[0].content).toMatch(/Línea 0/);
    expect(m[0].content).not.toMatch(/Línea 5/);
  });

  it('pedirCharla pide el resumen con lo que has dicho y lo manda', async () => {
    let pedidoCon = '';
    let cuerpo = '';
    await pedirCharla(historial, conversacionVacia(), {
      token: async () => 't',
      gustos: async (t) => {
        pedidoCon = t;
        return 'Te gusta: funk.';
      },
      pedir: (async (_url: string, init?: RequestInit) => {
        cuerpo = String(init?.body ?? '');
        return new Response(JSON.stringify({ content: [{ type: 'text', text: '{"respuesta":"Vale."}' }] }), { status: 200 });
      }) as typeof fetch,
    });
    expect(pedidoCon).toMatch(/sin voz, para limpiar/);
    expect(cuerpo).toMatch(/Lo que sé de tus gustos/);
    expect(cuerpo).toMatch(/Te gusta: funk/);
  });

  it('si el cerebro falla, la charla sigue sin él', async () => {
    let cuerpo = '';
    const salida = await pedirCharla(historial, conversacionVacia(), {
      token: async () => 't',
      gustos: async () => {
        throw new Error('roto');
      },
      pedir: (async (_url: string, init?: RequestInit) => {
        cuerpo = String(init?.body ?? '');
        return new Response(JSON.stringify({ content: [{ type: 'text', text: '{"respuesta":"Vale."}' }] }), { status: 200 });
      }) as typeof fetch,
    });
    expect(salida?.respuesta).toBe('Vale.');
    expect(cuerpo).not.toMatch(/Lo que sé de tus gustos/);
  });
});

describe('guardado en el móvil', () => {
  let a: Almacen;
  afterEach(() => ponerAlmacenParaPruebas(null));

  async function conCancion(r: Partial<Receta>, guardada = false) {
    a = almacenEnMemoria();
    ponerAlmacenParaPruebas(a);
    const rec = receta(r);
    const cancion = { ...nuevaCancion(rec, { titulo: 'Funk de sábado' }), guardada };
    const version = { ...nuevaVersion(cancion, [], rec, { cambio: 'La primera', creditos: 0 }), estado: 'lista' as const };
    await a.canciones.poner(cancion);
    await a.versiones.poner(version);
    return { cancion, version };
  }

  it('«Me la quedo», escuchas y el resumen, de punta a punta en el almacén', async () => {
    const { cancion, version } = await conCancion({ frase: 'para recoger la casa', estilo: 'funk', bpm: 118, conVoz: true, voz: 'femenina', idioma: 'es' });
    await apuntarQuedarmeEnElCerebro(cancion.id, version.id, a);
    await apuntarEscuchaEnElCerebro(cancion.id, 'escucha', a);
    await cerebroAlDia();
    const c = await leerCerebroGuardado(a);
    expect(c.momentos[0]).toMatchObject({ momento: 'limpiar', receta: { cancionId: cancion.id, estilo: 'funk', bpm: 118 } });
    expect(c.escuchas[cancion.id].veces).toBe(1);
    // Una sola canción: el gusto es una propuesta y no viaja todavía; el momento sí.
    expect(await resumenGuardado('para limpiar', a)).toMatch(/Para limpiar la casa te quedaste con: funk, 118 BPM/);
  });

  it('borrar un borrador que sonó lo deja en «descartas las de X» y olvida el resto', async () => {
    const { cancion, version } = await conCancion({ estilo: 'trap' });
    await apuntarEscuchaEnElCerebro(cancion.id, 'escucha', a);
    const antes = await antesDeBorrar(cancion.id, a);
    expect(antes.descarte).toBe(true);
    await a.versiones.borrar(version.id);
    await a.canciones.borrar(cancion.id);
    await apuntarBorradoEnElCerebro(cancion.id, antes, a);
    const c = await leerCerebroGuardado(a);
    expect(c.escuchas).toEqual({});
    expect(c.lecciones.map((l) => l.texto)).toEqual(['Descartas las de trap']);
  });

  it('una canción que te quedaste no es un descarte', async () => {
    const { cancion } = await conCancion({ estilo: 'trap' }, true);
    expect((await antesDeBorrar(cancion.id, a)).descarte).toBe(false);
  });

  it('si el almacén falla, apuntar no lanza (nunca rompe escuchar ni crear)', async () => {
    const roto = almacenEnMemoria();
    roto.cerebro.leer = async () => {
      throw new Error('sin espacio');
    };
    await expect(cambiarCerebro((c) => c, roto)).resolves.toBeUndefined();
    await expect(apuntarEscuchaEnElCerebro('nada', 'salto', roto)).resolves.toBeUndefined();
    expect(await resumenGuardado('hola', roto)).toBe('');
  });

  it('un almacén atascado no deja a aura «pensando»: la charla sigue sin el cerebro', async () => {
    const atascado = almacenEnMemoria();
    atascado.cerebro.leer = () => new Promise(() => undefined);
    const empezo = Date.now();
    expect(await resumenGuardado('para limpiar', atascado)).toBe('');
    expect(Date.now() - empezo).toBeLessThan(3000);
  });

  it('las escrituras van en fila: dos señales seguidas no se pisan', async () => {
    a = almacenEnMemoria();
    await Promise.all([
      cambiarCerebro((c, ahora) => ({ ...c, vetadas: [...c.vetadas, 'uno'], actualizadoEn: ahora }), a),
      cambiarCerebro((c, ahora) => ({ ...c, vetadas: [...c.vetadas, claveDeGusto('estilo', 'dos')], actualizadoEn: ahora }), a),
    ]);
    expect((await leerCerebroGuardado(a)).vetadas).toEqual(['uno', claveDeGusto('estilo', 'dos')]);
  });
});
