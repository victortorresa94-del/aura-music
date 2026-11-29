import { describe, expect, it } from 'vitest';
import { leerSalidaDeCharla } from '../crear/charla';
import { artistaDesdeSalida, pedidoDeArtista } from './conAura';

const salida = (o: object) => leerSalidaDeCharla(JSON.stringify({ respuesta: 'Te propongo esto.', chips: [], falta: [], listo: true, ...o }))!;

describe('inventar un artista con aura', () => {
  it('el pedido dice que es un artista (no una canción) y, si lo hay, de qué tema nace', () => {
    const p = pedidoDeArtista('algo de rumba nocturna', 'Noche tranquila a 184 Hz');
    expect(p).toMatch(/ARTISTA, no una canción/);
    expect(p).toMatch(/«Noche tranquila a 184 Hz»/);
    expect(p).toMatch(/rumba nocturna/);
    expect(p).toMatch(/playlist\.nombre/);
    expect(pedidoDeArtista('')).not.toMatch(/Lo que quiero/);
  });

  it('lo que propone aura se traduce a la ficha: estilo, voz, idioma, instrumentos, tempo y temas', () => {
    const a = artistaDesdeSalida(
      salida({
        receta: { estilo: 'flamenco ambiental', conVoz: true, voz: 'femenina', idioma: 'es', bpm: 72, tema: 'las noches de verano en el sur', animo: 'cálida y rota', instrumentos: ['guitarra flamenca', 'palmas', 'cajón'] },
        playlist: { nombre: 'Luna de Cal' },
      }),
    );
    expect(a).toMatchObject({ nombre: 'Luna de Cal', estilo: 'flamenco ambiental', voz: 'Voz femenina, cálida y rota', idioma: 'es', temas: 'las noches de verano en el sur' });
    expect(a.instrumentos).toEqual(['guitarra flamenca', 'palmas', 'cajón']);
    expect(a.tempo).toBeDefined();
  });

  it('sin voz es «Sin voz», y lo que no dice no se toca', () => {
    const a = artistaDesdeSalida(salida({ receta: { conVoz: false, estilo: 'piano de noche' } }));
    expect(a.voz).toBe('Sin voz');
    expect(a.nombre).toBeUndefined();
    expect(a.tempo).toBeUndefined();
    expect(a.instrumentos).toEqual([]);
  });
});
