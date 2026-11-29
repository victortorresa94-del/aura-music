import { describe, expect, it } from 'vitest';
import { aplicarSalidaDeCharla, hastaUnaFrase, leerSalidaDeCharla, mensajesParaElModelo, SISTEMA_DE_LA_CHARLA } from './charla';
import { conversacionVacia, recetaDe } from './conversacion';
import { descripcionEnIngles } from './receta';
import { pedirCharla, textoDeLaRespuesta } from './pedirCharla';
import { mensajesDeLaCharla } from '../puente';

const buena = JSON.stringify({
  respuesta: 'Suena a tarde de domingo con ventanas abiertas. ¿La quieres con voz o que respire sola?',
  chips: ['Con voz', 'Sin voz', 'Más bailable'],
  quiere: 'cancion',
  resumen: 'Funky con rollo jazz para una tarde de domingo',
  receta: { momento: 'desconectar', estilo: 'funk con jazz, bajo y vientos', energia: 0.7, bpm: 104, idioma: 'es' },
  descripcion: 'Warm funk with jazz harmony, slap bass and a small horn section, sunny Sunday afternoon mood.',
  listo: false,
});

describe('la charla de Crear con el modelo', () => {
  it('lee una respuesta buena y la deja en lo que la app sabe usar', () => {
    const s = leerSalidaDeCharla(buena)!;
    expect(s.respuesta).toMatch(/domingo/);
    expect(s.chips).toEqual(['Con voz', 'Sin voz', 'Más bailable']);
    expect(s.quiere).toBe('cancion');
    expect(s.momento).toBe('desconectar');
    expect(s.bpm).toBe(104);
    expect(s.listo).toBe(false);
  });

  it('aguanta el JSON envuelto en ``` y con texto alrededor', () => {
    expect(leerSalidaDeCharla('Claro:\n```json\n' + buena + '\n```')).not.toBeNull();
  });

  it('sin respuesta o sin JSON no hay salida: Crear sigue con los botones', () => {
    expect(leerSalidaDeCharla('no sé')).toBeNull();
    expect(leerSalidaDeCharla('{"chips":["a"]}')).toBeNull();
  });

  it('no deja pasar lo que no existe ni lo que se sale de rango', () => {
    const s = leerSalidaDeCharla(JSON.stringify({ respuesta: 'Vale', receta: { momento: 'fiesta', idioma: 'xx', bpm: 900, energia: 3 }, quiere: 'disco' }))!;
    expect(s.momento).toBeUndefined();
    expect(s.idioma).toBeUndefined();
    expect(s.bpm).toBe(220);
    expect(s.energia).toBe(1);
    expect(s.quiere).toBeUndefined();
  });

  it('ni artistas reales en la receta ni promesas de salud en lo que dice', () => {
    const s = leerSalidaDeCharla(JSON.stringify({ respuesta: 'Esta música cura la migraña.', receta: { estilo: 'como Rosalía' }, descripcion: 'In the style of Rosalía', chips: ['Como Rosalía', 'Más lenta'] }))!;
    expect(s.respuesta).not.toMatch(/cura/);
    expect(s.estilo).toBeUndefined();
    expect(s.descripcion).toBeUndefined();
    expect(s.chips).toEqual(['Más lenta']);
  });

  it('lo que dice el modelo entra en la receta: resumen como frase y su encargo en inglés al motor', () => {
    const estado = aplicarSalidaDeCharla({ ...conversacionVacia(), frases: ['algo funky'] }, leerSalidaDeCharla(buena)!);
    const r = recetaDe(estado);
    expect(r.frase).toBe('Funky con rollo jazz para una tarde de domingo');
    expect(r.estilo).toMatch(/funk/);
    const d = descripcionEnIngles(r);
    expect(d.startsWith('Warm funk with jazz harmony')).toBe(true);
    // El encargo de la charla manda: no se le pegan el ánimo ni los instrumentos de fábrica encima.
    expect(d).not.toMatch(/Mood:|Instruments:|Texture:/);
  });

  it('un funk «para desconectar» sigue siendo funk: el momento no le pega «calm, gentle» encima', () => {
    const s = leerSalidaDeCharla(JSON.stringify({
      respuesta: 'Vale, funk pero tranquilo.',
      quiere: 'cancion',
      receta: { momento: 'desconectar', estilo: 'funk, relajado', conVoz: false, bpm: 92 },
      descripcion: 'Laid-back funk groove: syncopated slap bass, choppy clean rhythm guitar, tight dry drums with sixteenth-note hi-hats, soft horn stabs.',
      listo: true,
    }))!;
    const d = descripcionEnIngles(recetaDe(aplicarSalidaDeCharla({ ...conversacionVacia(), frases: ['funk para desconectar'] }, s)));
    expect(d).toMatch(/slap bass/);
    expect(d).not.toMatch(/calm, gentle/);
  });

  it('de qué habla la letra, el idioma y la voz llegan al motor', () => {
    const s = leerSalidaDeCharla(JSON.stringify({
      respuesta: 'Rumba de verano a dúo.',
      quiere: 'cancion',
      receta: { estilo: 'rumba', conVoz: true, idioma: 'es', voz: 'duo', tema: 'un verano en Cádiz con los amigos' },
      descripcion: 'Spanish rumba with rumba-strummed guitars, handclaps and cajón.',
      listo: true,
    }))!;
    const d = descripcionEnIngles(recetaDe(aplicarSalidaDeCharla({ ...conversacionVacia(), frases: ['rumba'] }, s)));
    expect(d).toMatch(/duet/);
    expect(d).toMatch(/Spanish from Spain/);
    expect(d).toMatch(/un verano en Cádiz/);
  });

  it('con Lyria, una letra literal va dentro del encargo (no recibe el campo de letra)', () => {
    const base = { tipo: 'cancion' as const, frase: 'para mi madre', conVoz: true, idioma: 'es', duracionSeg: 150, energia: 0.6, letra: 'Mamá, la casa huele a ti\ncuando vuelvo del trabajo' };
    expect(descripcionEnIngles({ ...base, motor: 'lyria3' })).toMatch(/Sing exactly these lyrics[\s\S]*la casa huele a ti/);
    expect(descripcionEnIngles({ ...base, motor: 'minimax-music-3' })).not.toMatch(/Sing exactly/);
  });

  it('lo de salud no sale del móvil: tampoco tinnitus, TDAH ni fibromialgia', () => {
    const m = mensajesParaElModelo(
      [{ de: 'tu', texto: 'algo para mi tinnitus' }, { de: 'aura', texto: 'Vale.' }, { de: 'tu', texto: 'para concentrarme con el TDAH, que tengo fibromialgia' }],
      conversacionVacia(),
    );
    const todo = m.map((x) => x.content).join(' ');
    expect(todo).not.toMatch(/tinnitus|TDAH|fibromialgia/i);
  });

  it('«suave para dormir con toque flamenco» es lenta: el momento manda el tempo, el género pone el color', () => {
    const r = recetaDe({ ...conversacionVacia(), frases: ['una canción suave para dormir con toque flamenco y reverb'], parcial: { momento: 'dormir', estilo: 'flamenco', energia: 0.2 } });
    expect(r.bpm).toBeLessThanOrEqual(72);
    expect(r.energia).toBeLessThanOrEqual(0.3);
    const d = descripcionEnIngles(r);
    expect(d).not.toMatch(/passionate|intense/);
    expect(d).toMatch(/flamenco guitar/);
    expect(d).toMatch(/softly/);
    // Sin calma, el género sigue mandando (el funk que salía balada).
    expect(recetaDe({ ...conversacionVacia(), frases: ['un funk'], parcial: { estilo: 'funk' } }).bpm).toBeGreaterThan(95);
  });

  it('«listo» con cosas que faltan no es listo', () => {
    const s = leerSalidaDeCharla(JSON.stringify({ respuesta: 'Vale.', falta: ['idioma', 'de qué habla'], listo: true }))!;
    expect(s.listo).toBe(false);
    expect(s.falta).toEqual(['idioma', 'de qué habla']);
    expect(leerSalidaDeCharla(JSON.stringify({ respuesta: 'Vale.', falta: [], listo: true }))!.listo).toBe(true);
  });

  it('los mensajes van alternos, empiezan por la persona y llevan lo que ya se sabe', () => {
    const m = mensajesParaElModelo(
      [
        { de: 'aura', texto: 'Hola' },
        { de: 'tu', texto: 'Algo para correr' },
        { de: 'aura', texto: '¿Cuántas?' },
        { de: 'tu', texto: '8' },
      ],
      { ...conversacionVacia(), quiere: 'playlist' },
    );
    expect(m.map((x) => x.role)).toEqual(['user', 'assistant', 'user']);
    expect(m[m.length - 1].content).toMatch(/quiere: playlist/);
  });

  it('el sistema prohíbe imitar artistas y prometer salud', () => {
    expect(SISTEMA_DE_LA_CHARLA).toMatch(/Nunca pones nombres de artistas/);
    expect(SISTEMA_DE_LA_CHARLA).toMatch(/Me da igual/);
    // Un saludo no es un encargo, y antes de «listo» se pregunta por la letra si canta.
    expect(SISTEMA_DE_LA_CHARLA).toMatch(/un saludo no es un encargo/);
    expect(SISTEMA_DE_LA_CHARLA).toMatch(/DE QUÉ HABLA la letra/);
    expect(SISTEMA_DE_LA_CHARLA).toMatch(/NUNCA lo sustituye/);
    expect(SISTEMA_DE_LA_CHARLA).toMatch(/Nunca prometes efectos de salud/);
    // La ciencia del turno se usa para contestar con su nivel de evidencia y elegir la receta.
    expect(SISTEMA_DE_LA_CHARLA).toMatch(/CIENCIA PARA ESTE TURNO.*nivel de evidencia.*sin prometer efectos de salud/);
  });
});

describe('la charla por el puente', () => {
  const token = `Bearer ${'b'.repeat(40)}`;

  it('mensajes raros no salen', () => {
    expect(mensajesDeLaCharla({ mensajes: [] })).toBeNull();
    expect(mensajesDeLaCharla({ mensajes: [{ role: 'system', content: 'x' }] })).toBeNull();
    expect(mensajesDeLaCharla({ mensajes: [{ role: 'assistant', content: 'x' }] })).toBeNull();
  });

  it('el cliente lee el texto de la respuesta y, si algo falla, devuelve null', async () => {
    expect(textoDeLaRespuesta({ content: [{ type: 'text', text: 'ab' }, { type: 'text', text: 'c' }] })).toBe('abc');
    const pedirMal = (async () => new Response('{}', { status: 402 })) as unknown as typeof fetch;
    expect(await pedirCharla([{ de: 'tu', texto: 'hola' }], conversacionVacia(), { pedir: pedirMal, token: async () => 'tok' })).toBeNull();
    const pedirBien = (async () => new Response(JSON.stringify({ content: [{ type: 'text', text: buena }] }), { status: 200 })) as unknown as typeof fetch;
    const s = await pedirCharla([{ de: 'tu', texto: 'algo funky' }], conversacionVacia(), { pedir: pedirBien, token: async () => 'tok' });
    expect(s?.quiere).toBe('cancion');
  });
});

describe('un funk suena a funk aunque sea para desconectar', () => {
  it('el género manda sobre el momento: tempo, energía, ánimo e instrumentos del funk', () => {
    const estado = { ...conversacionVacia(), quiere: 'cancion' as const, frases: ['Una canción funky pero con un rollo jazz'], parcial: { momento: 'desconectar' as const, estilo: 'funk y jazz', conVoz: true } };
    const r = recetaDe(estado);
    expect(r.bpm).toBe(104);
    expect(r.energia).toBeGreaterThanOrEqual(0.7);
    const d = descripcionEnIngles(r);
    expect(d).toMatch(/groovy, tight/);
    expect(d).toMatch(/slap and syncopated electric bass/);
    expect(d).not.toMatch(/calm, gentle, unhurried/);
    expect(d).toMatch(/human-performed/);
  });

  it('la voz que se pide llega al modelo', () => {
    const r = { ...recetaDe({ ...conversacionVacia(), quiere: 'cancion' as const, frases: ['algo'], parcial: { estilo: 'pop', conVoz: true, voz: 'femenina' as const } }) };
    expect(descripcionEnIngles(r)).toMatch(/female lead vocal/);
  });
});

describe('referencias a artistas: se entienden, el nombre no llega a la música', () => {
  it('quita el nombre del encargo y deja el estilo', () => {
    const s = leerSalidaDeCharla(JSON.stringify({ respuesta: 'Pillo el rollo', descripcion: 'Afro latin pop with airy female vocals, in the style of Aria Vega, warm bass.' }))!;
    expect(s.descripcion).toMatch(/Afro latin pop with airy female vocals/);
    expect(s.descripcion).not.toMatch(/Aria Vega/);
  });

  it('con encargo de la charla, la frase cruda de la persona no va al modelo', () => {
    const estado = aplicarSalidaDeCharla({ ...conversacionVacia(), quiere: 'cancion', frases: ['latino urbano tipo afro, rollo aria vega'] }, leerSalidaDeCharla(JSON.stringify({ respuesta: 'Vale', resumen: 'Afro latino urbano, suave', descripcion: 'Soft afro latin urban song, airy female vocals.' }))!);
    const d = descripcionEnIngles(recetaDe(estado));
    expect(d).not.toMatch(/aria vega/i);
  });
});

describe('la respuesta de aura no se corta a media frase (29-nov-2026)', () => {
  // La de producción: 430 caracteres, cortada en «¿Prefieres que la guitarra vaya con falsetas lentas».
  const larga =
    'Vale, un paisaje para meditar con un tono grave a 184 Hz por debajo y un toque flamenco: guitarra de nailon con rasgueos muy suaves, palmas sordas, sin prisa y sin voz. Sobre el tono: lo pongo como capa suave, pero no hay evidencia sólida de que una frecuencia concreta tenga efectos propios; funciona como un fondo constante que ayuda a centrarse. ¿Prefieres que la guitarra vaya con falsetas lentas o con un pulso pausado de rumba?';

  it('una respuesta de 430 caracteres sale ENTERA, con su pregunta', () => {
    const s = leerSalidaDeCharla(JSON.stringify({ respuesta: larga, chips: [], listo: false }))!;
    expect(s.respuesta).toBe(larga);
    expect(s.respuesta.endsWith('rumba?')).toBe(true);
  });

  it('si hay que recortar, se corta en el final de una frase o con «…», nunca a media palabra', () => {
    const recorte = hastaUnaFrase(larga, 200)!;
    expect(recorte.length).toBeLessThanOrEqual(200);
    expect(recorte.endsWith('voz.')).toBe(true);
    const sinPunto = hastaUnaFrase('palabra '.repeat(80).trim(), 100)!;
    expect(sinPunto.endsWith('palabra…')).toBe(true);
  });
});

