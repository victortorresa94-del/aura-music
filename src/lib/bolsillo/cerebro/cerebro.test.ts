import { describe, expect, it } from 'vitest';
import type { Receta } from '../tipos';
import {
  apuntarCharla,
  apuntarDescarte,
  apuntarEscucha,
  apuntarQuedarme,
  apuntarRetoque,
  borrarApunte,
  cerebroVacio,
  claveDeGusto,
  confirmarApunte,
  estadoDe,
  estadoDeLeccion,
  leerCerebro,
  olvidarCancion,
  olvidarLoQueHaces,
  olvidarTodo,
  rechazarApunte,
  vistaDelCerebro,
} from './cerebro';
import { momentoDe, momentoDelTexto } from './momentos';
import { rasgosDeReceta, reglasDelTexto, type DichoEnLaCharla } from './rasgos';
import type { CerebroMusical } from './tipos';

const DIA = 86_400_000;
const T0 = new Date(2026, 10, 28, 11, 0).getTime(); // sábado 28-nov-2026, 11:00 (hora del móvil)

function charla(c: CerebroMusical, frases: string[], salida: DichoEnLaCharla, o: { conversacion?: string; ahora?: number } = {}) {
  const ahora = o.ahora ?? T0;
  const d = new Date(ahora);
  return apuntarCharla(c, { conversacion: o.conversacion ?? 'c1', frases, salida, ahora, hora: d.getHours(), dia: d.getDay() });
}

const receta = (r: Partial<Receta>): Receta => ({ tipo: 'cancion', frase: '', conVoz: false, duracionSeg: 150, motor: 'lyria3', ...r });

const gusto = (c: CerebroMusical, tipo: Parameters<typeof claveDeGusto>[0], que: string) => c.gustos.find((g) => g.clave === claveDeGusto(tipo, que));

describe('aprender: dicho como regla o repetido → activa; una vez → propuesta', () => {
  it('una vez es una propuesta; la misma charla con diez mensajes sigue siendo una vez', () => {
    let c = charla(cerebroVacio(), ['Algo de flamenco'], { quiere: 'cancion', estilo: 'flamenco' });
    c = charla(c, ['Algo de flamenco', 'más lento'], { quiere: 'cancion', estilo: 'flamenco, chill' });
    const g = gusto(c, 'estilo', 'flamenco')!;
    expect(g.pruebas).toHaveLength(1);
    expect(g.origen).toBe('dicho');
    expect(estadoDe(g, T0)).toBe('propuesta');
    // «chill» lo puso la charla, no tú: no es un gusto tuyo (y así el cerebro no se refuerza solo).
    expect(gusto(c, 'estilo', 'chill')).toBeUndefined();
  });

  it('dicho en dos charlas distintas, activo', () => {
    let c = charla(cerebroVacio(), ['flamenco para currar'], { estilo: 'flamenco' }, { conversacion: 'a' });
    c = charla(c, ['otra de flamenco'], { estilo: 'flamenco' }, { conversacion: 'b', ahora: T0 + DIA });
    expect(estadoDe(gusto(c, 'estilo', 'flamenco')!, T0 + DIA)).toBe('activa');
  });

  it('dicho como regla, activo a la primera («me encanta», «nunca», «odio»)', () => {
    const c = charla(cerebroVacio(), ['Me encanta el flamenco, pero nada de trompeta ni autotune. Odio el reguetón'], { estilo: 'flamenco' });
    expect(estadoDe(gusto(c, 'estilo', 'flamenco')!, T0)).toBe('activa');
    for (const x of ['trompeta', 'autotune', 'reguetón']) {
      const g = gusto(c, 'nunca', x);
      expect(g, x).toBeDefined();
      expect(g!.regla).toBe(true);
      expect(estadoDe(g!, T0)).toBe('activa');
    }
  });

  it('«sin trompeta» una vez es una propuesta de «nunca», y lo que dices que no no cuenta como gusto', () => {
    const c = charla(cerebroVacio(), ['Una rumba sin trompeta y sin reguetón'], { estilo: 'rumba' });
    expect(estadoDe(gusto(c, 'nunca', 'trompeta')!, T0)).toBe('propuesta');
    expect(gusto(c, 'instrumento', 'trompeta')).toBeUndefined();
    expect(gusto(c, 'estilo', 'reguetón')).toBeUndefined();
    expect(gusto(c, 'nunca', 'reguetón')).toBeDefined();
  });

  it('decir lo contrario como regla tumba lo de antes', () => {
    let c = charla(cerebroVacio(), ['nunca jazz'], {}, { conversacion: 'a' });
    expect(gusto(c, 'nunca', 'jazz')).toBeDefined();
    c = charla(c, ['me encanta el jazz'], { estilo: 'jazz' }, { conversacion: 'b' });
    expect(gusto(c, 'nunca', 'jazz')).toBeUndefined();
    expect(estadoDe(gusto(c, 'estilo', 'jazz')!, T0)).toBe('activa');
  });

  it('la voz y el idioma solo cuentan en una canción que canta', () => {
    let c = charla(cerebroVacio(), ['una canción con voz femenina en castellano'], { quiere: 'cancion', conVoz: true, voz: 'femenina', idioma: 'es' });
    expect(gusto(c, 'voz', 'femenina')!.origen).toBe('dicho');
    expect(gusto(c, 'idioma', 'es')!.texto).toBe('en castellano');
    c = charla(cerebroVacio(), ['un paisaje para dormir, sin voz'], { quiere: 'paisaje', conVoz: false });
    expect(c.gustos.filter((g) => g.tipo === 'voz')).toEqual([]);
  });

  it('lo que la charla elige por ti no se aprende; un artista que nombras, sí, traducido', () => {
    const c = charla(cerebroVacio(), ['algo para currar'], { quiere: 'cancion', estilo: 'lo-fi', conVoz: true, voz: 'masculina', idioma: 'en' });
    expect(c.gustos).toEqual([]);
    expect(c.momentos.map((m) => m.momento)).toEqual(['concentrarme']);
    const d = charla(cerebroVacio(), ['una para mi chica, algo tipo Bad Bunny'], { quiere: 'cancion', estilo: 'reguetón, urbano latino', conVoz: true, voz: 'masculina' });
    expect(d.gustos.map((g) => [g.texto, g.origen])).toEqual([
      ['reguetón', 'deducido'],
      ['urbano latino', 'deducido'],
    ]);
  });

  it('«nunca me canso del funk» no es un «nunca»', () => {
    expect(reglasDelTexto('nunca me canso del funk').nunca).toEqual([]);
    expect(reglasDelTexto('no me gusta nada el jazz').nunca).toEqual(['jazz']);
    // Las frases de la charla van juntas, una por línea: una negación no se come los turnos siguientes.
    const dos = reglasDelTexto('nada de trompeta\nmejor un jazz con piano');
    expect(dos.nunca).toContain('trompeta');
    expect(dos.nunca).not.toContain('jazz');
    expect(dos.nunca).not.toContain('piano');
    expect(reglasDelTexto('odio el autotune\nquiero flamenco').nunca).not.toContain('flamenco');
    // «Nunca he escuchado jazz, hazme uno» es lo contrario de un «nunca».
    expect(reglasDelTexto('nunca he escuchado jazz, hazme uno').nunca).toEqual([]);
    expect(reglasDelTexto('jamás me había puesto flamenco').nunca).toEqual([]);
  });

  it('el momento y la hora a la que lo pides: una vez por charla', () => {
    let c = charla(cerebroVacio(), ['una playlist para recoger la casa'], { quiere: 'playlist' });
    c = charla(c, ['una playlist para recoger la casa', 'con más ritmo'], { quiere: 'playlist' });
    const m = c.momentos.find((x) => x.momento === 'limpiar')!;
    expect(m.nombre).toBe('limpiar la casa');
    expect(m.origen).toBe('dicho');
    expect(m.horas[11]).toBe(1);
    expect(m.dias[6]).toBe(1);
    expect(c.hechos.filter((h) => h.tipo === 'charla')).toHaveLength(1);
  });
});

describe('lo que haces', () => {
  const funk = receta({ frase: 'Una playlist alegre y con ritmo para recoger la casa', estilo: 'funk, disco', bpm: 118, conVoz: true, voz: 'femenina', idioma: 'es' });

  it('«Me la quedo» deja gustos deducidos, la receta que funcionó y una lección propuesta', () => {
    const c = apuntarQuedarme(cerebroVacio(), { cancionId: 'can_1', rasgos: rasgosDeReceta(funk), ahora: T0 });
    expect(gusto(c, 'estilo', 'funk')!.origen).toBe('deducido');
    const m = c.momentos.find((x) => x.momento === 'limpiar')!;
    expect(m.receta).toMatchObject({ cancionId: 'can_1', estilo: 'funk, disco', bpm: 118, conVoz: true });
    const l = c.lecciones.find((x) => x.tipo === 'queda')!;
    expect(l.texto).toBe('Para limpiar la casa te quedas con funk');
    expect(estadoDeLeccion(l, c, T0)).toBe('propuesta');
  });

  it('quedarte otra versión de la misma canción no suma; otra canción sí', () => {
    let c = apuntarQuedarme(cerebroVacio(), { cancionId: 'can_1', rasgos: rasgosDeReceta(funk), ahora: T0 });
    c = apuntarQuedarme(c, { cancionId: 'can_1', rasgos: rasgosDeReceta(funk), ahora: T0 + 1000 });
    expect(c.lecciones[0].pruebas).toEqual(['can:can_1']);
    expect(c.hechos.filter((h) => h.tipo === 'quedarme')).toHaveLength(1);
    c = apuntarQuedarme(c, { cancionId: 'can_2', rasgos: rasgosDeReceta(funk), ahora: T0 + DIA });
    expect(estadoDeLeccion(c.lecciones[0], c, T0 + DIA)).toBe('activa');
    expect(c.momentos[0].receta!.cancionId).toBe('can_2');
  });

  it('un retoque con su motivo: repetido en dos canciones del mismo momento, lección activa', () => {
    const dormir = receta({ tipo: 'paisaje', momento: 'dormir', frase: 'Para dormir' });
    let c = apuntarRetoque(cerebroVacio(), { cancionId: 'can_1', cambio: 'Más lenta', rasgos: rasgosDeReceta(dormir), ahora: T0 });
    c = apuntarRetoque(c, { cancionId: 'can_1', cambio: 'Más lenta', rasgos: rasgosDeReceta(dormir), ahora: T0 + 1000 });
    const l = c.lecciones[0];
    expect(l.texto).toBe('Para dormir la sueles pedir más lenta');
    expect(estadoDe(l, T0)).toBe('propuesta');
    c = apuntarRetoque(c, { cancionId: 'can_2', cambio: 'Más lenta', rasgos: rasgosDeReceta(dormir), ahora: T0 + DIA });
    expect(estadoDe(c.lecciones[0], T0 + DIA)).toBe('activa');
    expect(c.hechos.filter((h) => h.tipo === 'retoque').map((h) => h.cambio)).toEqual(['Más lenta', 'Más lenta', 'Más lenta']);
  });

  it('«Otra parecida» o «con otro motor» no enseñan nada de tu gusto, pero se apuntan', () => {
    let c = apuntarRetoque(cerebroVacio(), { cancionId: 'can_1', cambio: 'Otra parecida', rasgos: rasgosDeReceta(funk), ahora: T0 });
    c = apuntarRetoque(c, { cancionId: 'can_1', cambio: 'Hecha con MiniMax', rasgos: rasgosDeReceta(funk), ahora: T0 });
    expect(c.lecciones).toEqual([]);
    expect(c.hechos).toHaveLength(2);
  });

  it('lo que repites deja gusto; lo que saltas más de lo que escuchas, «te saltas las de X», y se corrige solo', () => {
    const lofi = rasgosDeReceta(receta({ estilo: 'lo-fi' }));
    let c = cerebroVacio();
    c = apuntarEscucha(c, { cancionId: 'can_1', como: 'salto', rasgos: lofi, ahora: T0 });
    expect(c.lecciones[0].texto).toBe('Te saltas las de lo-fi');
    for (let i = 0; i < 3; i++) c = apuntarEscucha(c, { cancionId: 'can_1', como: 'escucha', rasgos: lofi, ahora: T0 + i });
    expect(c.lecciones).toEqual([]);
    expect(gusto(c, 'estilo', 'lo-fi')!.pruebas).toEqual(['esc:can_1']);
    expect(c.escuchas.can_1).toMatchObject({ veces: 3, saltos: 1 });
  });

  it('una lección que choca con un gusto con más pruebas se propone, no se da por buena', () => {
    const jazz = rasgosDeReceta(receta({ estilo: 'jazz' }));
    let c = cerebroVacio();
    for (const id of ['a', 'b', 'c']) c = apuntarQuedarme(c, { cancionId: id, rasgos: jazz, ahora: T0 });
    c = apuntarEscucha(c, { cancionId: 'x', como: 'salto', rasgos: jazz, ahora: T0 });
    c = apuntarEscucha(c, { cancionId: 'y', como: 'salto', rasgos: jazz, ahora: T0 });
    const l = c.lecciones.find((x) => x.tipo === 'salta')!;
    expect(estadoDe(l, T0)).toBe('activa');
    expect(estadoDeLeccion(l, c, T0)).toBe('propuesta');
  });

  it('borrar una canción borra lo que el cerebro sacó de ella', () => {
    let c = apuntarQuedarme(cerebroVacio(), { cancionId: 'can_1', rasgos: rasgosDeReceta(funk), ahora: T0 });
    c = apuntarEscucha(c, { cancionId: 'can_1', como: 'escucha', rasgos: rasgosDeReceta(funk), ahora: T0 });
    c = olvidarCancion(c, 'can_1', T0);
    expect(c.gustos).toEqual([]);
    expect(c.lecciones).toEqual([]);
    expect(c.momentos).toEqual([]);
    expect(c.escuchas).toEqual({});
    expect(c.hechos).toEqual([]);
  });

  it('un borrador descartado queda como «descartas las de X», sin título ni frase', () => {
    const c = apuntarDescarte(cerebroVacio(), { cancionId: 'can_9', rasgos: rasgosDeReceta(receta({ estilo: 'trap', frase: 'Para Lucía, mi novia' })), ahora: T0 });
    expect(c.lecciones[0].texto).toBe('Descartas las de trap');
    expect(JSON.stringify(c)).not.toMatch(/Luc[ií]a|novia/);
  });
});

describe('dormir a los 90 días', () => {
  it('lo que nadie toca en 90 días duerme, no se borra, y se despierta si vuelve', () => {
    const c = charla(cerebroVacio(), ['me encanta el funk'], { estilo: 'funk' });
    const g = gusto(c, 'estilo', 'funk')!;
    expect(estadoDe(g, T0 + 89 * DIA)).toBe('activa');
    expect(estadoDe(g, T0 + 91 * DIA)).toBe('dormida');
    expect(vistaDelCerebro(c, T0 + 91 * DIA).dormidas.map((x) => x.texto)).toContain('funk');
    const despierta = charla(c, ['algo de funk'], { estilo: 'funk' }, { conversacion: 'otra', ahora: T0 + 91 * DIA });
    expect(estadoDe(gusto(despierta, 'estilo', 'funk')!, T0 + 91 * DIA)).toBe('activa');
  });
});

describe('vetadas: lo que borras no vuelve', () => {
  it('un gusto borrado no lo devuelve ni la charla ni lo que haces', () => {
    let c = charla(cerebroVacio(), ['algo de bossa nova'], { estilo: 'bossa nova' });
    c = borrarApunte(c, claveDeGusto('estilo', 'bossa nova'), T0);
    c = charla(c, ['otra de bossa nova'], { estilo: 'bossa nova' }, { conversacion: 'b' });
    c = apuntarQuedarme(c, { cancionId: 'can_1', rasgos: rasgosDeReceta(receta({ estilo: 'bossa nova' })), ahora: T0 });
    for (let i = 0; i < 4; i++) c = apuntarEscucha(c, { cancionId: 'can_1', como: 'escucha', rasgos: rasgosDeReceta(receta({ estilo: 'bossa nova' })), ahora: T0 });
    expect(gusto(c, 'estilo', 'bossa nova')).toBeUndefined();
    expect(c.vetadas).toContain(claveDeGusto('estilo', 'bossa nova'));
  });

  it('una propuesta rechazada («No») no vuelve; una confirmada («Sí, es así») es activa', () => {
    const dormir = rasgosDeReceta(receta({ tipo: 'paisaje', momento: 'dormir' }));
    let c = apuntarRetoque(cerebroVacio(), { cancionId: 'a', cambio: 'Más lenta', rasgos: dormir, ahora: T0 });
    const clave = c.lecciones[0].clave;
    c = rechazarApunte(c, clave, T0);
    c = apuntarRetoque(c, { cancionId: 'b', cambio: 'Más lenta', rasgos: dormir, ahora: T0 });
    c = apuntarRetoque(c, { cancionId: 'c', cambio: 'Más lenta', rasgos: dormir, ahora: T0 });
    expect(c.lecciones).toEqual([]);

    let d = apuntarRetoque(cerebroVacio(), { cancionId: 'a', cambio: 'Sin voz', rasgos: dormir, ahora: T0 });
    d = confirmarApunte(d, d.lecciones[0].clave, T0);
    expect(estadoDe(d.lecciones[0], T0)).toBe('activa');
  });

  it('un momento borrado no vuelve', () => {
    let c = charla(cerebroVacio(), ['para currar'], {});
    c = borrarApunte(c, 'momento:concentrarme', T0);
    c = charla(c, ['para currar otra vez'], {}, { conversacion: 'b' });
    expect(c.momentos).toEqual([]);
  });

  it('la única puerta de vuelta: que lo digas tú otra vez como regla', () => {
    let c = charla(cerebroVacio(), ['algo de jazz'], { estilo: 'jazz' });
    c = borrarApunte(c, claveDeGusto('estilo', 'jazz'), T0);
    c = charla(c, ['me encanta el jazz'], { estilo: 'jazz' }, { conversacion: 'b' });
    expect(estadoDe(gusto(c, 'estilo', 'jazz')!, T0)).toBe('activa');
    expect(c.vetadas).not.toContain(claveDeGusto('estilo', 'jazz'));
  });

  it('olvidarlo todo deja lo vetado vetado; olvidar lo que haces deja lo que dijiste', () => {
    let c = charla(cerebroVacio(), ['me encanta el funk'], { estilo: 'funk' });
    c = apuntarQuedarme(c, { cancionId: 'can_1', rasgos: rasgosDeReceta(receta({ estilo: 'soul' })), ahora: T0 });
    c = borrarApunte(c, claveDeGusto('estilo', 'jazz'), T0);
    const haces = olvidarLoQueHaces(c, T0);
    expect(gusto(haces, 'estilo', 'funk')).toBeDefined();
    expect(gusto(haces, 'estilo', 'soul')).toBeUndefined();
    const todo = olvidarTodo(c, T0);
    expect(todo.gustos).toEqual([]);
    expect(todo.vetadas).toEqual([claveDeGusto('estilo', 'jazz')]);
  });
});

describe('guardado sin fiarse', () => {
  it('una versión desconocida o basura empieza de cero; lo que no tiene forma se tira', () => {
    expect(leerCerebro(null)).toEqual(cerebroVacio());
    expect(leerCerebro({ version: 7 })).toEqual(cerebroVacio());
    const c = leerCerebro({ version: 1, gustos: [{ clave: 'x' }, 'basura'], momentos: [{ momento: 'inventado' }] });
    expect(c.gustos).toEqual([]);
    expect(c.momentos).toEqual([]);
  });

  it('los momentos salen de lo que dices y, si no, de la receta', () => {
    expect(momentoDelTexto('Una playlist alegre para recoger la casa')).toBe('limpiar');
    expect(momentoDe('algo para mi migraña', 'desconectar')).toBe('desconectar');
    expect(momentoDe('una canción tranquila')).toBeUndefined();
    expect(momentoDe('para alguien', 'para-alguien')).toBeUndefined();
  });

  it('la vista agrupa y dice de dónde sale cada cosa', () => {
    let c = charla(cerebroVacio(), ['me encanta el flamenco y nunca reguetón'], { estilo: 'flamenco' });
    c = apuntarQuedarme(c, { cancionId: 'a', rasgos: rasgosDeReceta(receta({ estilo: 'bossa nova', momento: 'desconectar' })), ahora: T0 });
    const v = vistaDelCerebro(c, T0);
    expect(v.gustos.map((x) => [x.texto, x.detalle])).toContainEqual(['flamenco', 'Lo dijiste tú como regla']);
    expect(v.nunca.map((x) => x.texto)).toEqual(['reguetón']);
    expect(v.propuestas.map((x) => x.pregunta)).toContain('¿Te va la bossa nova?');
    expect(v.propuestas.map((x) => x.pregunta)).toContain('¿Para desconectar te quedas con bossa nova?');
    expect(v.momentos[0].detalle).toBe('Te quedaste con bossa nova');
    expect(v.haces.quedadas).toBe(1);
  });
});
