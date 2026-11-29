import { describe, expect, it } from 'vitest';
import { sinDatosDeSalud } from '../crear/interpretar';
import { bloqueDeCiencia, CABECERA_DE_CIENCIA, cienciaParaElTurno, fichasDelTurno, MAX_FICHAS_POR_TURNO, PRIORIDAD_DE_CIENCIA, TOPE_DEL_BLOQUE_DE_CIENCIA } from './ciencia';
import { FICHAS_DE_CIENCIA } from './indice.generado';

describe('qué fichas de ciencia entran en el turno', () => {
  it.each(['hola', 'buenas', 'qué tal', 'buenas noches', 'hazla más lenta', 'una rumba para el sábado', 'Me da igual', 'Hazla así', ''])(
    '«%s» no trae ninguna',
    (texto) => {
      expect(cienciaParaElTurno(texto)).toEqual({ ids: [], bloque: '' });
    },
  );

  it('«frecuencias para dormir, tipo 432 Hz» trae la de las frecuencias y la del sueño', () => {
    const { ids, bloque } = cienciaParaElTurno('ponme algo con frecuencias para dormir, tipo 432 Hz');
    expect(ids).toEqual(['ciencia-432-hz-y-solfeggio', 'ciencia-musica-y-sueno']);
    expect(bloque.startsWith(CABECERA_DE_CIENCIA)).toBe(true);
    expect(bloque).toMatch(/evidencia D: sin pruebas o refutado/);
    expect(bloque).toMatch(/evidencia A: revisiones que coinciden/);
    expect(bloque.match(/- Nunca: /g)).toHaveLength(2);
    expect(bloque.match(/- Receta: /g)).toHaveLength(2);
    expect(bloque.length).toBeLessThanOrEqual(TOPE_DEL_BLOQUE_DE_CIENCIA);
  });

  it.each([
    ['¿los binaurales sirven de algo?', ['ciencia-pulsos-binaurales']],
    ['¿el efecto Mozart es real?', ['ciencia-efecto-mozart']],
    ['una nana para mi bebé', ['ciencia-bebes-y-nanas']],
    ['quiero algo para salir a correr', ['ciencia-correr-y-ejercicio']],
    ['algo para concentrarme', ['ciencia-musica-de-fondo-para-concentrarse', 'ciencia-modulacion-beta-y-atencion']],
    ['ruido marrón para dormir', ['ciencia-ruido-blanco-rosa-marron', 'ciencia-musica-y-sueno']],
    ['¿por qué me dan escalofríos con algunas canciones?', ['ciencia-escalofrios-y-dopamina']],
    ['¿40 Hz sirve para algo?', ['ciencia-40-hz-y-gamma', 'ciencia-432-hz-y-solfeggio']],
    ['me apetece bailar', ['ciencia-groove-y-sincopa']],
    ['algo triste para un día de bajón', ['ciencia-musica-triste']],
    ['una que me recuerde a mi infancia', ['ciencia-memoria-y-nostalgia']],
    ['para leer sin que me distraiga la letra', ['ciencia-letra-y-tarea']],
  ])('«%s» → %j', (texto, esperado) => {
    expect(fichasDelTurno(texto)).toEqual(esperado);
  });

  it('con la frase como llega al servidor (sin palabras de salud) sigue entrando lo que toca', () => {
    // «ansiedad» llega como «desconectar»: entra la de estrés, y la del 528 por la cifra.
    const llega = sinDatosDeSalud('¿sirve el 528 para la ansiedad?');
    expect(llega).not.toMatch(/ansiedad/);
    expect(fichasDelTurno(llega)).toEqual(['ciencia-432-hz-y-solfeggio', 'ciencia-estres-y-ansiedad']);
    // «migraña» no llega: entra la de frecuencias, que tampoco promete nada.
    expect(fichasDelTurno(sinDatosDeSalud('una frecuencia para la migraña'))).toEqual(['ciencia-432-hz-y-solfeggio', 'ciencia-estres-y-ansiedad']);
  });

  it('un disparador débil solo no basta', () => {
    expect(fichasDelTurno('de noche')).toEqual([]);
    expect(fichasDelTurno('a 90 bpm')).toEqual([]);
    expect(fichasDelTurno('con auriculares')).toEqual([]);
  });

  it('como mucho dos, y siempre las mismas para la misma frase', () => {
    const frase = 'binaurales theta con ruido rosa y 432 Hz para dormir y concentrarme';
    const una = fichasDelTurno(frase);
    expect(una.length).toBe(MAX_FICHAS_POR_TURNO);
    expect(fichasDelTurno(frase)).toEqual(una);
  });

  it('cada ficha entra con su primer disparador fuerte', () => {
    for (const f of FICHAS_DE_CIENCIA) {
      const fuerte = f.palabras.find((p) => !p.startsWith('~'))!.replace(/\*$/, '');
      expect(fichasDelTurno(fuerte), `${f.id} con «${fuerte}»`).toContain(f.id);
    }
  });

  it('el bloque respeta el tope: una segunda ficha que no cabe entera entra sin su receta o no entra', () => {
    const [a, b] = ['ciencia-pulsos-binaurales', 'ciencia-modulacion-beta-y-atencion'];
    const entero = bloqueDeCiencia([a, b]);
    expect(entero.ids).toEqual([a, b]);
    const justo = entero.bloque.length - 40;
    const recortado = bloqueDeCiencia([a, b], justo);
    expect(recortado.ids).toEqual([a, b]);
    expect(recortado.bloque.length).toBeLessThanOrEqual(justo);
    expect(recortado.bloque.match(/- Nunca: /g)).toHaveLength(2);
    expect(recortado.bloque.match(/- Receta: /g)).toHaveLength(1);
    // Sin sitio para el «Nunca» de la segunda, la segunda no entra.
    const sinSitio = bloqueDeCiencia([a, b], entero.bloque.length - 400);
    expect(sinSitio.ids).toEqual([a]);
  });

  it('el orden de desempate solo nombra fichas que existen (un id renombrado no se olvida en silencio)', () => {
    const ids = new Set(FICHAS_DE_CIENCIA.map((f) => f.id));
    for (const id of PRIORIDAD_DE_CIENCIA) expect(ids.has(id), id).toBe(true);
    expect(new Set(PRIORIDAD_DE_CIENCIA).size).toBe(PRIORIDAD_DE_CIENCIA.length);
  });

  it('un id que no existe no entra ni cuenta', () => {
    expect(bloqueDeCiencia(['ciencia-no-existe'])).toEqual({ ids: [], bloque: '' });
  });
});
