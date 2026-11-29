import { describe, expect, it } from 'vitest';
import { aplicarSalidaDeCharla, leerSalidaDeCharla, mensajesParaElModelo } from './charla';
import { cambioDe, estadoDesdeReceta, pedidoDeCambio, recetaEditada } from './editarConAura';
import type { Receta } from '../tipos';

const flamenco: Receta = {
  tipo: 'paisaje',
  momento: 'desconectar',
  frase: 'Música para meditar a 184 Hz con toque flamenco',
  descripcion: 'Slow ambient flamenco with soft nylon guitar and muted palmas.',
  estilo: 'flamenco ambiental',
  conVoz: false,
  duracionSeg: 1200,
  bpm: 70,
  energia: 0.2,
  capas: { tono: { hz: 184, nivel: 0.15 } },
  motor: 'lyria-3.5',
};

const salida = (o: object) => leerSalidaDeCharla(JSON.stringify({ chips: [], falta: [], listo: true, ...o }))!;

describe('cambiar una canción ya hecha hablándole a aura', () => {
  it('aura empieza sabiendo lo que ya hay: la receta y el encargo actual van en el mensaje', () => {
    const estado = estadoDesdeReceta(flamenco);
    const mensajes = mensajesParaElModelo([{ de: 'tu', texto: pedidoDeCambio('ponle cajón') }], estado);
    const texto = mensajes.map((m) => m.content).join('\n');
    expect(texto).toMatch(/ya está hecha/);
    expect(texto).toMatch(/ponle cajón/);
    expect(texto).toMatch(/Slow ambient flamenco/);
    expect(estado.falta).toEqual([]);
  });

  it('solo cambia lo que se pide: el resto de la receta se queda (motor, capas, duración)', () => {
    const estado = aplicarSalidaDeCharla(estadoDesdeReceta(flamenco), salida({ respuesta: 'Le bajo el tempo.', receta: { bpm: 58 }, descripcion: 'Slower ambient flamenco, 58 bpm.' }));
    const nueva = recetaEditada(flamenco, estado);
    expect(nueva.bpm).toBe(58);
    expect(nueva.descripcion).toMatch(/Slower/);
    expect(nueva.motor).toBe('lyria-3.5');
    expect(nueva.capas).toEqual(flamenco.capas);
    expect(nueva.duracionSeg).toBe(1200);
    expect(nueva.tipo).toBe('paisaje');
    expect(nueva.frase).toBe(flamenco.frase);
  });

  it('si ahora canta y el motor no sabe cantar, se elige uno que sí; sin voz, fuera la letra', () => {
    const instrumental: Receta = { ...flamenco, tipo: 'cancion', motor: 'stable-audio' };
    const conVoz = recetaEditada(instrumental, aplicarSalidaDeCharla(estadoDesdeReceta(instrumental), salida({ respuesta: 'Con voz.', receta: { conVoz: true, idioma: 'es' } })));
    expect(conVoz.conVoz).toBe(true);
    expect(conVoz.motor).not.toBe('stable-audio');
    const cantada: Receta = { ...flamenco, tipo: 'cancion', conVoz: true, letra: 'Lucía', motor: 'minimax-music-3' };
    const sinVoz = recetaEditada(cantada, aplicarSalidaDeCharla(estadoDesdeReceta(cantada), salida({ respuesta: 'Sin voz.', receta: { conVoz: false } })));
    expect(sinVoz.conVoz).toBe(false);
    expect(sinVoz.letra).toBeUndefined();
  });

  it('en modo de prueba no se gasta: el motor es el falso', () => {
    expect(recetaEditada(flamenco, estadoDesdeReceta(flamenco), { falso: true }).motor).toBe('falso');
  });

  it('la versión dice lo que pediste, corto y con mayúscula', () => {
    expect(cambioDe(['con cajón y más lenta'])).toBe('Con cajón y más lenta');
    expect(cambioDe(['más lenta', 'y con voz de mujer'])).toBe('Más lenta · y con voz de mujer');
    expect(cambioDe([''])).toBe('Cambiada con aura');
    const largo = cambioDe(['quiero que la guitarra suene mucho más lejana y con muchísimo reverb y que entren palmas al final']);
    expect(largo.length).toBeLessThanOrEqual(60);
    expect(largo.endsWith('…')).toBe(true);
  });
});
