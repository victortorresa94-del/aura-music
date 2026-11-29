import { describe, expect, it } from 'vitest';
import { almacenEnMemoria } from './almacen';
import { meterEnPlaylist, nuevaPlaylistCon, playlistAArtista, playlistsDe, ponerArtista, sacarDePlaylist } from './organizar';
import { artistaNombrado, conversacionVacia, cuantasCanciones, planDe } from './crear/conversacion';
import { nuevaPlaylist } from './playlists/playlist';
import { cancionArrastrada, empezarArrastre, llevaCancion, TIPO_CANCION } from './arrastrar';
import type { Artista, Cancion } from './tipos';

const cancion = (id: string, extra: Partial<Cancion> = {}): Cancion =>
  ({ id, titulo: id, tipo: 'cancion', portada: { tipo: 'generativa', semilla: 1 }, guardada: false, creadaEn: 1, actualizadaEn: 1, escuchas: 0, origen: 'creada', ...extra }) as Cancion;

const greta = { id: 'ar_greta', nombre: 'Greta Hantman', adn: { estilo: 'jazz-funk soleado', instrumentos: ['Rhodes'], voz: 'cálida', temas: 'el verano', nunca: '', idioma: 'en' } } as unknown as Artista;

describe('ordenar la biblioteca: playlists y artistas', () => {
  it('meter y sacar de una playlist; al meterla se queda en tu biblioteca', async () => {
    const a = almacenEnMemoria();
    await a.canciones.poner(cancion('c1'));
    await a.playlists.poner(nuevaPlaylist({ nombre: 'Domingo' }, { id: 'pl1' }));
    await meterEnPlaylist(a, 'c1', 'pl1');
    expect((await a.playlists.leer('pl1'))?.cancionIds).toEqual(['c1']);
    expect((await a.canciones.leer('c1'))?.guardada).toBe(true);
    expect(playlistsDe('c1', [(await a.playlists.leer('pl1'))!]).map((p) => p.id)).toEqual(['pl1']);
    await sacarDePlaylist(a, 'c1', 'pl1');
    expect((await a.playlists.leer('pl1'))?.cancionIds).toEqual([]);
    expect(await a.canciones.leer('c1')).toBeTruthy();
  });

  it('una playlist nueva con una canción', async () => {
    const a = almacenEnMemoria();
    await a.canciones.poner(cancion('c1'));
    const id = await nuevaPlaylistCon(a, 'c1', 'Para el coche');
    expect((await a.playlists.leer(id!))?.nombre).toBe('Para el coche');
  });

  it('ponerla en un artista y quitarla', async () => {
    const a = almacenEnMemoria();
    await a.canciones.poner(cancion('c1'));
    await ponerArtista(a, 'c1', 'ar_greta');
    expect((await a.canciones.leer('c1'))?.artistaId).toBe('ar_greta');
    await ponerArtista(a, 'c1', null);
    expect((await a.canciones.leer('c1'))?.artistaId).toBeUndefined();
  });

  it('una playlist entera pasa a un artista y la playlist no se toca', async () => {
    const a = almacenEnMemoria();
    for (const id of ['c1', 'c2', 'c3']) await a.canciones.poner(cancion(id));
    await a.playlists.poner(nuevaPlaylist({ nombre: 'Mediodía sin prisa', cancionIds: ['c1', 'c2', 'c3'] }, { id: 'pl1' }));
    expect(await playlistAArtista(a, 'pl1', 'ar_greta')).toBe(3);
    for (const id of ['c1', 'c2', 'c3']) expect((await a.canciones.leer(id))?.artistaId).toBe('ar_greta');
    expect((await a.playlists.leer('pl1'))?.cancionIds).toHaveLength(3);
  });
});

describe('Crear reconoce a un artista tuyo', () => {
  it('por su nombre entero o por el primero, sin tildes ni mayúsculas', () => {
    expect(artistaNombrado('créame 3 canciones de Greta Hantman', [greta])?.id).toBe('ar_greta');
    expect(artistaNombrado('una de greta para el coche', [greta])?.id).toBe('ar_greta');
    expect(artistaNombrado('una de funk', [greta])).toBeNull();
    expect(artistaNombrado('una para mi gretas', [greta])).toBeNull();
  });

  it('cuenta las canciones que pide', () => {
    expect(cuantasCanciones('3 canciones de Greta')).toBe(3);
    expect(cuantasCanciones('tres temas de Greta')).toBe(3);
    expect(cuantasCanciones('una de Greta')).toBeUndefined();
  });

  it('el plan de varias de un artista son suyas, no una playlist', () => {
    const e = { ...conversacionVacia(), quiere: 'playlist' as const, n: 3, frases: ['3 canciones de Greta'] };
    const plan = planDe(e, { artista: greta });
    expect(plan.entradas).toHaveLength(3);
    expect(plan.nombre).toBe('3 canciones de Greta Hantman');
    expect(plan.entradas.every((x) => x.receta.artistaId === 'ar_greta')).toBe(true);
  });
});

describe('arrastrar canciones', () => {
  it('lo que se arrastra lleva el id de la canción con su propio tipo', () => {
    const datos = new Map<string, string>();
    const dt = { setData: (t: string, v: string) => datos.set(t, v), getData: (t: string) => datos.get(t) ?? '', get types() { return [...datos.keys()]; }, effectAllowed: '' } as unknown as DataTransfer;
    empezarArrastre({ dataTransfer: dt }, 'can_123', 'Pie en el suelo');
    expect(datos.get(TIPO_CANCION)).toBe('can_123');
    expect(llevaCancion({ dataTransfer: dt })).toBe(true);
    expect(cancionArrastrada({ dataTransfer: dt })).toBe('can_123');
  });
});

describe('debajo del título, el artista', () => {
  it('sale su nombre si la canción es de un artista; si no, nada', async () => {
    const { nombreDelArtista } = await import('./organizar');
    expect(nombreDelArtista({ artistaId: 'ar_greta' }, [greta])).toBe('Greta Hantman');
    expect(nombreDelArtista({}, [greta])).toBeUndefined();
    expect(nombreDelArtista({ artistaId: 'ar_borrado' }, [greta])).toBeUndefined();
  });
});
