import { describe, expect, it } from 'vitest';
import { pareceImitacion, PROMESAS_DE_SALUD } from '../reglas';
import { SKILLS_DE_MUSICA } from './indice.generado';
import {
  bloqueDeOficio,
  estiloDelTexto,
  ID_ANTI_IA,
  ID_ARTISTA,
  ID_LETRA,
  ID_MOMENTO,
  ID_PLAYLIST,
  ID_PREGUNTAR,
  MAX_SKILLS_POR_TURNO,
  normalizarParaOficio,
  oficioParaElTurno,
  TOPE_DEL_BLOQUE,
} from './oficio';

const estilosDe = (ids: string[]) => ids.filter((id) => id.startsWith('musica-estilo-'));

describe('oficioParaElTurno', () => {
  it('«funk pero chill» trae la de funk, y no la de lo-fi', () => {
    const { ids } = oficioParaElTurno('funk pero chill');
    expect(ids).toContain('musica-estilo-funk');
    expect(ids).not.toContain('musica-estilo-lofi-y-chill');
  });

  it('un matiz débil delante no le quita el sitio al género: «algo chill con rollo funk» sigue siendo funk', () => {
    expect(oficioParaElTurno('algo chill con rollo funk').ids).toContain('musica-estilo-funk');
    expect(oficioParaElTurno('algo chill para el sofá').ids).toContain('musica-estilo-lofi-y-chill');
  });

  it('el género que se nombra primero manda, y nunca entran dos estilos', () => {
    expect(estilosDe(oficioParaElTurno('una rumba con toque de jazz').ids)).toEqual(['musica-estilo-rumba-y-flamenco']);
    expect(estilosDe(oficioParaElTurno('jazz con algo de rumba').ids)).toEqual(['musica-estilo-jazz']);
    expect(estilosDe(oficioParaElTurno('funky con rollo jazz y un poco de salsa').ids)).toEqual(['musica-estilo-funk']);
  });

  it('«para dormir» trae la del momento (y, siendo un paisaje, no la de que cambie)', () => {
    const { ids } = oficioParaElTurno('algo para dormir');
    expect(ids).toContain(ID_MOMENTO);
    expect(ids).not.toContain(ID_ANTI_IA);
  });

  it('un saludo no trae nada', () => {
    for (const t of ['hola', 'Hola!', 'buenas', 'Buenas, ¿qué tal?', 'hey', 'qué tal estás', '']) {
      expect(oficioParaElTurno(t)).toEqual({ ids: [], bloque: '' });
    }
  });

  it('el ejemplo de Víctor: funky pero chill con voz femenina en castellano', () => {
    const r = oficioParaElTurno('quiero algo funky pero chill con voz femenina en castellano');
    expect(r.ids).toEqual(['musica-estilo-funk', ID_ANTI_IA, ID_LETRA]);
    expect(r.bloque.length).toBeLessThanOrEqual(TOPE_DEL_BLOQUE);
    expect(r.bloque).toContain('heavy emphasis on the one');
    expect(r.bloque).toContain('the energy drops in the bridge');
  });

  it('con encargo, la de que no suene a IA casi siempre', () => {
    expect(oficioParaElTurno('hazme un bolero').ids).toContain(ID_ANTI_IA);
    expect(oficioParaElTurno('una canción para currar').ids).toContain(ID_ANTI_IA);
    // Pedida a las claras, entra aunque sea un paisaje.
    expect(oficioParaElTurno('para dormir, pero que no suene a ia').ids).toContain(ID_ANTI_IA);
  });

  it('un encargo vago trae la de preguntar sin formulario', () => {
    expect(oficioParaElTurno('Créame una canción').ids).toEqual([ID_ANTI_IA, ID_PREGUNTAR]);
  });

  it('una referencia con nombre trae la de traducirla a rasgos, y el bloque no lleva el nombre', () => {
    const r = oficioParaElTurno('quiero algo tipo Rosalía pero más flamenco');
    expect(r.ids).toContain('musica-estilo-rumba-y-flamenco');
    expect(r.ids).toContain(ID_ARTISTA);
    expect(r.bloque).not.toMatch(/Rosal[ií]a/);
    expect(oficioParaElTurno('rollo Daft Punk').ids).toContain(ID_ARTISTA);
    expect(oficioParaElTurno('como lo de los 80').ids).toContain(ID_ARTISTA);
  });

  it('el estado cuenta: el estilo de la receta, la playlist, el paisaje', () => {
    expect(oficioParaElTurno('más oscuro', { estilo: 'funk, jazz' }).ids).toContain('musica-estilo-funk');
    // Lo que se dice ahora manda sobre lo que llevaba la receta.
    expect(estilosDe(oficioParaElTurno('mejor una rumba', { estilo: 'funk' }).ids)).toEqual(['musica-estilo-rumba-y-flamenco']);
    expect(oficioParaElTurno('para la cena del sábado', { quiere: 'playlist' }).ids).toContain(ID_PLAYLIST);
    expect(oficioParaElTurno('una de una hora', { quiere: 'paisaje' }).ids).not.toContain(ID_ANTI_IA);
  });

  it('nunca más de tres, y siempre lo mismo para lo mismo', () => {
    const largo = 'una playlist de funk para limpiar con estribillo, acordes en menor, letra en castellano, tipo Rosalía, sorpréndeme, con Lyria';
    const a = oficioParaElTurno(largo, { quiere: 'playlist', conVoz: true });
    expect(a.ids.length).toBeLessThanOrEqual(MAX_SKILLS_POR_TURNO);
    expect(oficioParaElTurno(largo, { quiere: 'playlist', conVoz: true })).toEqual(a);
  });

  it('el bloque respeta el tope con lo que sea', () => {
    const todo = SKILLS_DE_MUSICA.flatMap((s) => [...s.etiquetas, ...s.palabras.map((p) => p.replace(/[~*]/g, ''))]).join(', ');
    for (const t of [todo, `${todo} ${todo}`, 'funk', 'para dormir', 'una playlist de bolero para la cena']) {
      const r = oficioParaElTurno(t, { quiere: 'cancion', conVoz: true, estilo: 'funk' });
      expect(r.bloque.length).toBeLessThanOrEqual(TOPE_DEL_BLOQUE);
      expect(r.ids.length).toBeLessThanOrEqual(MAX_SKILLS_POR_TURNO);
    }
  });

  it('si no cabe entera, entra lo que quepa de sus viñetas; si no cabe nada, no entra', () => {
    const ids = ['musica-estilo-funk', ID_ANTI_IA, ID_LETRA];
    const corto = bloqueDeOficio(ids, 900);
    expect(corto.bloque.length).toBeLessThanOrEqual(900);
    expect(corto.ids[0]).toBe('musica-estilo-funk');
    expect(bloqueDeOficio(ids, 50)).toEqual({ ids: [], bloque: '' });
    // Un id que no existe se ignora.
    expect(bloqueDeOficio(['no-existe']).ids).toEqual([]);
  });

  it('lo que entra en la charla no promete salud ni nombra a nadie', () => {
    const textos = ['funk', 'para dormir', 'una rumba', 'jazz', 'electrónica', 'lo-fi', 'bolero', 'una playlist', 'sorpréndeme', 'tipo Rosalía'];
    for (const t of textos) {
      const { bloque } = oficioParaElTurno(t);
      expect(bloque).not.toMatch(PROMESAS_DE_SALUD);
      expect(pareceImitacion(bloque)).toBeNull();
    }
  });
});

describe('normalizarParaOficio y los disparadores', () => {
  it('quita tildes y trata los guiones como espacios', () => {
    expect(normalizarParaOficio('Lo-Fi para Estudiar, ¡Ya!')).toBe('lo fi para estudiar, ¡ya!');
  });

  it('«lo-fi», «electrónica» y «flamenquito» encuentran su estilo', () => {
    expect(estiloDelTexto(normalizarParaOficio('un lo-fi suave'))?.id).toBe('musica-estilo-lofi-y-chill');
    expect(estiloDelTexto(normalizarParaOficio('electrónica para currar'))?.id).toBe('musica-estilo-electronica');
    expect(estiloDelTexto(normalizarParaOficio('algo flamenquito'))?.id).toBe('musica-estilo-rumba-y-flamenco');
  });

  it('una palabra corta no dispara dentro de otra', () => {
    // «son» (de son cubano) no salta con «sonido»; «tango» no salta con «tangente».
    expect(estiloDelTexto(normalizarParaOficio('un sonido cálido'))).toBeUndefined();
    expect(estiloDelTexto(normalizarParaOficio('por la tangente'))).toBeUndefined();
  });
});
