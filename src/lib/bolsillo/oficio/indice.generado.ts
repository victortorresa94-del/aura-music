/**
 * ⚠️ GENERADO por `npm run skills:indice` (scripts/skills-musica-indice.mjs) desde
 * skills-musica/<id>/SKILL.md. No se edita a mano: se cambia la skill y se regenera.
 * El test `indice.test.ts` se cae si esto no está al día con las carpetas.
 */

import type { SkillDeMusica } from './tipos';

/** La huella de todo el pack: cambia si cambia cualquier SKILL.md. */
export const HUELLA_DEL_PACK = "1007dc9431b018a2";

export const SKILLS_DE_MUSICA: readonly SkillDeMusica[] = [
  {
    "id": "musica-armonia-para-quien-escucha",
    "nombre": "Armonía para quien escucha",
    "cuando": "Cuando la persona hable de tonalidad, acordes o modo, pida que no sea «el típico bucle», o el ánimo dependa de la armonía (nostalgia, luz, misterio): progresiones por emoción y cómo pedir un puente que salga del bucle.",
    "etiquetas": [
      "armonia",
      "acordes",
      "tonalidad",
      "progresion",
      "modo"
    ],
    "palabras": [
      "acorde*",
      "armoni*",
      "progresion*",
      "en menor",
      "en mayor",
      "modo menor",
      "modo mayor",
      "menor",
      "dorico",
      "frigio",
      "mixolidio",
      "lidio",
      "cadencia",
      "bucle"
    ],
    "estilo": false,
    "fuente": "https://github.com/jtydhr88/music-composition-skills/tree/main/plugins/music-composition/skills/mc-progressions",
    "licencia": "MIT",
    "esencial": "- Por defecto los modelos caen en I–V–vi–IV y sus vueltas. Para que tenga carácter, pide otro color o que los acordes cambien en otro momento (a mitad de compás, o dos compases el mismo): es lo que el modelo controla peor y más se nota.\n- Por emoción: luminosa y firme, I–IV–V; cálida, con séptimas; melancolía dulce, menor con un acorde mayor que entra (dórico); nostalgia, el IV que se vuelve menor; misterio o aire del sur, la cadencia andaluza.\n- Un puente que empieza en un acorde aún no usado saca del bucle.\n- Al modelo, palabras de oído: «minor key with a bittersweet major lift in the chorus», «jazzy seventh chords», «Andalusian cadence», mejor que una lista de acordes.\n- A la persona, nunca grados: «más luminosa».",
    "huella": "89c1e4b091674fca"
  },
  {
    "id": "musica-artista-a-rasgos",
    "nombre": "Del artista a sus rasgos",
    "cuando": "Cuando la persona nombre un artista, un grupo, una canción, una época o una escena («tipo…», «rollo…», «como lo de los 80»): cómo traducirlo a rasgos que un modelo entiende, sin que el nombre llegue nunca al modelo.",
    "etiquetas": [
      "artista",
      "referencia",
      "epoca",
      "parecido"
    ],
    "palabras": [
      "al estilo de",
      "que suene a",
      "que suene como",
      "suena a",
      "parecid*",
      "como lo de",
      "de los 60",
      "de los 70",
      "de los 80",
      "de los 90",
      "de los 2000",
      "anos 80",
      "anos 90",
      "ochenter*",
      "noventer*",
      "setenter*",
      "retro",
      "vintage"
    ],
    "estilo": false,
    "fuente": "https://github.com/vocaler-ai/music-skills/tree/main/skills/genre-translator",
    "licencia": "MIT",
    "esencial": "- Nunca escribas el nombre de un artista, grupo o canción en la receta ni en el encargo en inglés. Dilo en una frase («No copio a nadie, pero pillo el rollo: …») y sigue.\n- Traduce a rasgos por dimensiones: época, ritmo y groove, instrumentos y cómo suenan, tipo de voz (registro, textura, forma de cantar) y producción.\n- Si tiene etapas muy distintas, usa la más conocida y ofrece la otra en un chip.\n- Da el caso común con su margen («suele ir a 100-115 BPM»), no una cifra única.\n- Una época con su escena dice más que un adjetivo: «late-70s disco production» vale más que «retro».\n- Ni títulos, ni apodos, ni versos suyos: también son nombres.",
    "huella": "eb2db0891b1c59c3"
  },
  {
    "id": "musica-del-momento-al-sonido",
    "nombre": "Del momento al sonido",
    "cuando": "Cuando pidan música para un momento, una actividad o un estado de ánimo (dormir, currar, limpiar la casa, estar rayado, un domingo por la mañana) en vez de un género: cómo pasar de eso a tempo, modo, instrumentos y energía sin interrogar a nadie.",
    "etiquetas": [
      "momento",
      "animo",
      "actividad",
      "ambiente"
    ],
    "palabras": [
      "dormir*",
      "currar",
      "curro",
      "trabajar",
      "estudi*",
      "concentr*",
      "limpi*",
      "recoger",
      "cocin*",
      "correr",
      "entren*",
      "gimnasio",
      "gym",
      "cena",
      "fiesta",
      "bailar",
      "rayad*",
      "triste*",
      "nostalgi*",
      "feliz",
      "content*",
      "domingo",
      "lunes",
      "viaje",
      "coche",
      "conducir",
      "lluvia",
      "verano",
      "invierno",
      "desconect*",
      "relaj*",
      "bajar el ritmo",
      "agobi*",
      "ansiedad",
      "sofa"
    ],
    "estilo": false,
    "fuente": "https://github.com/vocaler-ai/music-skills/tree/main/skills/mood-to-music",
    "licencia": "MIT",
    "esencial": "- Nombra la emoción con su mezcla («cansado pero contento», «nostalgia dulce, no tristeza»), su energía y su color, de oscuro a luminoso.\n- Elige una combinación de señales (tempo, densidad, modo, registro, timbre) y huye de lo obvio: triste no siempre es piano lento, con energía no siempre es rápido.\n- Paleta pequeña: de tres a cinco fuentes de sonido, con UNA delante que lleva el sentimiento.\n- Si falta algo, asúmelo con criterio y dilo en una frase; pregunta solo si la respuesta cambia el resultado entero.\n- Si el momento nombra algo de salud, al encargo va solo cómo suena («slow, no vocals, soft piano»), nunca el porqué, y no se promete ningún efecto: se dice para qué está pensada.",
    "huella": "c5cc560efcbff8a7"
  },
  {
    "id": "musica-estilo-bolero-y-latino",
    "nombre": "Bolero y latino",
    "cuando": "Cuando pidan bolero, salsa, son, bachata, cumbia, bossa nova o «algo latino»: elegir primero la familia, porque no se mezclan, y los rasgos de cada una para que no salga un «latin» genérico con congas.",
    "etiquetas": [
      "bolero",
      "salsa",
      "bachata",
      "cumbia",
      "bossa",
      "latino"
    ],
    "palabras": [
      "latin*",
      "son cubano",
      "merengue",
      "mambo",
      "chachacha",
      "guaracha",
      "samba",
      "tango",
      "caribe*",
      "clave",
      "~tropical"
    ],
    "estilo": true,
    "borrador": "revisar con Víctor",
    "fuente": "https://github.com/jtydhr88/music-composition-skills/tree/main/plugins/music-composition/skills/mc-style-latin",
    "licencia": "MIT",
    "esencial": "- Elige la familia antes que nada; una sola por canción.\n- Bolero: 70-85 BPM, guitarras de nailon con requinto, bongó suave y maracas, cuerdas; voz íntima: «romantic bolero, nylon guitars with requinto lead, soft bongos, strings».\n- Salsa y son: manda la clave; piano en montuno, bajo tumbao, congas, timbales y metales; salsa 160-200 BPM: «salsa with piano montuno, tumbao bass, congas, timbales, brass section».\n- Bachata 120-135 BPM, requinto punteado, bongó y güira. Cumbia 85-100, güira o guacharaca, acordeón o teclado y bajo, y sin clave.\n- Bossa nova 120-140 BPM pero suave: nailon a la brasileña, escobillas, voz susurrada.\n- El urbano latino (reguetón, dembow) es otra familia: no lleva nada de esto.",
    "huella": "012945e08129f2e4"
  },
  {
    "id": "musica-estilo-electronica",
    "nombre": "Electrónica",
    "cuando": "Cuando pidan electrónica, house, techno, synthwave, algo para bailar con sintes o de discoteca: qué subgénero es, los rasgos que lo definen y cómo se adapta a escucharlo en casa o con cascos, que no es la pista de baile.",
    "etiquetas": [
      "electronica",
      "house",
      "techno",
      "synthwave",
      "edm"
    ],
    "palabras": [
      "electro*",
      "trance",
      "drum and bass",
      "dnb",
      "garage",
      "dubstep",
      "discoteca",
      "rave",
      "sintetizador*",
      "sintes",
      "~dance"
    ],
    "estilo": true,
    "borrador": "revisar con Víctor",
    "fuente": "https://github.com/jtydhr88/music-composition-skills/tree/main/plugins/music-composition/skills/mc-style-edm",
    "licencia": "MIT",
    "esencial": "- Nombra el subgénero: house (120-126 BPM, bombo en los cuatro tiempos, acordes de piano u órgano, groove); techno (125-135, hipnótico, pocas notas, sintes analógicos); synthwave (90-110, sintes de los 80, batería con reverb); drum and bass (170-175, breaks rápidos, bajo grave); downtempo (90-110, relajado).\n- La forma la hacen las capas: pide quién entra y cuándo.\n- Para casa, no para la pista: intro corta, algo que se recuerde (un acorde, una melodía, una voz cortada) y duración de canción.\n- La subida crea espera, no volumen: antes del momento fuerte, un hueco o un silencio corto.\n- Sonido con nombre: «warm analog synth pads», «punchy drum machine», «deep rolling bass», no «electronic sounds».",
    "huella": "0427a84e97b71f9f"
  },
  {
    "id": "musica-estilo-funk",
    "nombre": "Funk de verdad",
    "cuando": "Cuando pidan funk, algo funky, groove o disco, aunque venga con un matiz («pero chill», «con rollo jazz», «para limpiar»): los rasgos que hacen que suene a funk de verdad y cómo se le escriben al modelo para que no salga una balada con bajo.",
    "etiquetas": [
      "funk",
      "funky",
      "disco",
      "groove"
    ],
    "palabras": [
      "funk*",
      "slap",
      "clavinet",
      "wah",
      "~groov*",
      "~metales"
    ],
    "estilo": true,
    "borrador": "revisar con Víctor",
    "esencial": "- Groove en el uno: «heavy emphasis on the one», todo encaja alrededor del primer tiempo.\n- Bajo sincopado, slap o con dedo y notas muertas: «syncopated slap bass with muted ghost notes».\n- Guitarra limpia rasgada a contratiempo, en semicorcheas y corta: «choppy clean rhythm guitar, sixteenth-note scratches».\n- Batería seca: charles a semicorcheas, notas fantasma en la caja, bombo sincopado: «tight dry drums, sixteenth-note hi-hats, ghost notes on the snare».\n- Metales en golpes cortos y una frase que vuelve: «tight horn stabs, a short horn riff as the hook».\n- 95-115 BPM. «Pero chill» es el mismo engranaje más lento (88-96), más hueco, Rhodes en vez de metales fuertes y voz suave; nunca «calm, gentle, ambient».",
    "huella": "e4933308746cdca2"
  },
  {
    "id": "musica-estilo-jazz",
    "nombre": "Jazz",
    "cuando": "Cuando pidan jazz, algo jazzy, swing, un aire de club de noche o «con rollo jazz» como matiz de otro género: distinguir jazz de verdad de «toque de jazz», y los rasgos de cada uno (swing, acordes extendidos, solos, una banda pequeña que se escucha).",
    "etiquetas": [
      "jazz",
      "jazzy",
      "swing",
      "bebop"
    ],
    "palabras": [
      "jazz*",
      "big band",
      "contrabajo",
      "escobillas",
      "trompeta con sordina",
      "~saxo*"
    ],
    "estilo": true,
    "borrador": "revisar con Víctor",
    "fuente": "https://github.com/jtydhr88/music-composition-skills/tree/main/plugins/music-composition/skills/mc-style-jazz",
    "licencia": "MIT",
    "esencial": "- ¿Jazz o «toque de jazz»? Jazz: swing, banda pequeña y solos. Toque de jazz: el otro género con acordes de séptima y novena y un solo corto, sin cambiar su ritmo.\n- Banda de jazz: contrabajo caminando, batería con escobillas o ride, piano o guitarra con acordes extendidos, saxo o trompeta con sordina: «acoustic jazz quartet, walking upright bass, brushed drums, piano with extended chords, muted trumpet».\n- Swing es el ritmo en tresillo; si se quiere recto (jazz-funk, bossa), decirlo: «straight eighths».\n- Se resta: el piano acompaña a ratos y no rellena todo; cada instrumento entra y sale.\n- Forma: el tema, un solo, el tema. Con voz, estrofas y un solo en medio.\n- Tempo: balada 60-80 BPM, medio 110-140, rápido de 180 para arriba.",
    "huella": "7b8f664d68eb7b1c"
  },
  {
    "id": "musica-estilo-lofi-y-chill",
    "nombre": "Lo-fi y chill",
    "cuando": "Cuando pidan lo-fi, chill, algo tranqui de fondo o beats para estudiar: elegir qué «chill» es (lo-fi, chillhop, downtempo, ambient o bossa suave) y los rasgos que lo hacen cálido en vez de vacío.",
    "etiquetas": [
      "lofi",
      "chillhop",
      "downtempo",
      "ambient"
    ],
    "palabras": [
      "lo fi",
      "beats",
      "~chill*",
      "~relax",
      "~tranqui"
    ],
    "estilo": true,
    "borrador": "revisar con Víctor",
    "esencial": "- «Chill» puede ser lo-fi (70-90 BPM), chillhop (con más groove), downtempo (electrónica lenta, 90-110), ambient (sin pulso) o bossa suave. Por el momento: concentrarse, lo-fi sin voz; el sofá, downtempo o bossa; bajar el ritmo, ambient.\n- Lo-fi cálido: «dusty drums slightly behind the beat, warm Rhodes, round bass, subtle vinyl crackle, tape warmth».\n- Pocas cosas y cada una con su sitio; sin agudos brillantes ni platos que salpiquen.\n- Sin voz, o una voz que es un instrumento más (un «ooh» lejano, una frase suelta).\n- Un detalle propio que lo saque del bucle de siempre: una guitarra con trémolo, un saxo lejano, una grabación de calle.\n- Aunque sea tranquilo, algo cambia cada 30-40 segundos; salvo en un paisaje, que no cambia.",
    "huella": "34b2160e7e80242b"
  },
  {
    "id": "musica-estilo-rumba-y-flamenco",
    "nombre": "Rumba y flamenco",
    "cuando": "Cuando pidan rumba, rumba catalana, flamenco, algo con guitarra española y palmas, o un aire andaluz: los rasgos que lo hacen sonar de verdad (la mano derecha de la guitarra, las palmas, el compás, la voz) y lo que lo convierte en una postal.",
    "etiquetas": [
      "rumba",
      "flamenco",
      "palmas",
      "cajon",
      "andaluz"
    ],
    "palabras": [
      "rumb*",
      "flamen*",
      "buleria*",
      "sevillanas",
      "alegrias",
      "solea",
      "copla",
      "guitarra espanola",
      "ventilador",
      "gitan*",
      "~jaleo"
    ],
    "estilo": true,
    "borrador": "revisar con Víctor",
    "esencial": "- Rumba (la catalana y la de fiesta): guitarra española con rasgueo de rumba y golpe en la tapa, el «ventilador», palmas a contratiempo, cajón y bajo; 100-120 BPM: «Spanish rumba, rumba strumming with percussive guitar slaps, offbeat handclaps, cajón».\n- Flamenco: guitarra flamenca con rasgueos y falsetas, palmas sordas y abiertas, cajón y jaleos; manda el compás: «flamenco guitar with rasgueado and falsetas, palmas, cajón».\n- La voz: rota y con quejío en flamenco; abierta, de corro y con coros en rumba: «raw, expressive Spanish vocal with flamenco melisma».\n- Guitarra de nailon con ataque, nunca una guitarra clásica de concierto.\n- Rumba tranquila: 88-96 BPM, sin jaleos, palmas sordas y una sola guitarra.",
    "huella": "30d5b645296bd56e"
  },
  {
    "id": "musica-letra-en-castellano",
    "nombre": "Letra en castellano",
    "cuando": "Cuando la canción cante en castellano o haya que escribir, corregir o pedir su letra: la prosodia española (el acento del verso en la parte fuerte, la sinalefa, la rima asonante, versos de 6 a 10 sílabas) y cómo se le pide el tema al modelo.",
    "etiquetas": [
      "letra",
      "castellano",
      "prosodia",
      "rima",
      "estribillo"
    ],
    "palabras": [
      "espanol",
      "que diga",
      "que cante",
      "verso*",
      "idioma",
      "cantad*",
      "rimas"
    ],
    "estilo": false,
    "fuente": "https://github.com/ace-step/ACE-Step-1.5/tree/main/.claude/skills/acestep-songwriting",
    "licencia": "MIT",
    "esencial": "- El acento de cada verso cae en la parte fuerte del compás, y la última sílaba tónica del verso en un tiempo fuerte.\n- Las sílabas se cuentan como se cantan: sinalefa entre vocales («la_ilusión» se canta junta), una aguda al final suma una y una esdrújula resta una.\n- Versos de 6 a 10 sílabas, y los que ocupan el mismo sitio en estrofas distintas, con 1 o 2 de diferencia como mucho.\n- Rima asonante en los pares, la natural del castellano cantado; la consonante forzada suena a tarjeta de felicitación.\n- Imágenes concretas y de aquí (la ventana abierta, el metro de las ocho), no adjetivos amontonados («corazón de neón, sueños eternos»).\n- Al modelo: «sung in Spanish from Spain» y el tema en una frase; la letra literal, solo si la quiere tal cual.",
    "huella": "4283e49f3e23ed45"
  },
  {
    "id": "musica-motores",
    "nombre": "Los motores de música",
    "cuando": "Cuando haya que elegir motor, cambiar de motor o escribirle el encargo a uno concreto (Lyria 3.5, Lyria 3 Pro, Lyria 3, MiniMax Music 3, ACE-Step): qué hace cada uno, qué le llega de verdad desde aura y cómo se le habla, solo con lo comprobado.",
    "etiquetas": [
      "motor",
      "lyria",
      "minimax",
      "acestep",
      "modelo"
    ],
    "palabras": [
      "ace step",
      "stable audio",
      "sonilo",
      "diffrhythm",
      "motores",
      "modelos",
      "boceto"
    ],
    "estilo": false,
    "esencial": "- A Lyria, por aura Studio, solo le llega el texto: ni duración, ni semilla, ni negativo, ni la letra en un campo aparte. Lo que importe (duración aproximada, marcas [00:00], idioma de la voz, letra literal tras «Lyrics:») va dentro.\n- Lyria escribe la letra si se le da el tema; para sin voz se escribe «Instrumental.». Lo que no quieres se dice en positivo: describe lo que sí suena.\n- Lyria canta en inglés, alemán, castellano, francés, hindi, japonés, coreano y portugués (guía de Google). Catalán e italiano no están: avisa antes de gastar.\n- MiniMax Music 3 exige letra y la canta tal cual: el de una letra literal, con [Verse] y [Chorus] en líneas propias.\n- ACE-Step, por aura Studio, recibe texto, duración e instrumental: el tempo va en el texto.",
    "huella": "c46dd3b960a99970"
  },
  {
    "id": "musica-playlist-con-hilo",
    "nombre": "Playlist con hilo",
    "cuando": "Cuando pida una playlist de canciones nuevas para un momento o un plan: una sola pregunta, el plan a la vista con el porqué de cada canción, variedad con un hilo común y una curva de energía de principio a fin.",
    "etiquetas": [
      "playlist",
      "lista",
      "plan",
      "variedad"
    ],
    "palabras": [
      "playlist*",
      "lista de",
      "lista para",
      "varias canciones",
      "recopilatorio",
      "mixtape",
      "sesion"
    ],
    "estilo": false,
    "fuente": "https://github.com/minimax-ai/skills/tree/main/skills/minimax-music-playlist",
    "licencia": "MIT",
    "esencial": "- Una sola pregunta: el momento o el plan. Si ya lo ha dicho, ninguna.\n- El hilo es lo que no cambia (el momento, una época, un instrumento que vuelve); la variedad, lo que sí (género, voz, tempo dentro de un margen).\n- Curva de energía: empieza a media altura, sube y se asienta al final; para dormir, solo baja.\n- Cada canción con dos líneas: su título y por qué está ahí. El plan se enseña antes de gastar, con el total en el botón.\n- Por defecto 8 canciones (4, 8 o 12): cada una se paga y se escucha entera.\n- Dos seguidas nunca casi iguales: cambia al menos la voz o la instrumentación.\n- Cada canción, con su propio encargo en inglés; si todas llevan la misma frase, salen la misma canción con ocho títulos.",
    "huella": "0719bf02bc0e9433"
  },
  {
    "id": "musica-preguntar-sin-formulario",
    "nombre": "Preguntar sin formulario",
    "cuando": "Cuando el encargo sea vago o falten cosas para hacerlo bien: llevar por dentro lo que ya se sabe, hacer la única pregunta que más cambia el resultado, saber cuándo dejar de preguntar y seguir si la persona tiene prisa.",
    "etiquetas": [
      "preguntar",
      "conversacion",
      "encargo",
      "prisa"
    ],
    "palabras": [
      "no se",
      "ni idea",
      "me da igual",
      "lo que veas",
      "decide tu",
      "elige tu",
      "como quieras",
      "cualquiera",
      "hazla",
      "dale",
      "rapido"
    ],
    "estilo": false,
    "fuente": "https://github.com/nunaught/suno-songwriting-skill",
    "licencia": "Apache-2.0",
    "esencial": "- Lleva un registro de lo que sabes: dicho por la persona, deducido con criterio o que no hace falta. Nunca vuelvas a preguntar lo dicho.\n- Cada turno: lo que has entendido (acumulado) y UNA pregunta, la que más cambia el resultado.\n- Orden: qué es y para qué; el estilo; con voz o sin ella; si canta, el idioma, la voz y de qué habla.\n- Cada pregunta con 3-5 respuestas de un toque que se oyen («guitarra y palmas», «piano y cuerdas») y siempre «Me da igual».\n- «Me da igual» cuenta como sabido: decides tú y lo dices en una frase.\n- Con prisa («hazla», «dale», «así vale») se acabó preguntar: decide lo que falta, dilo y lánzala.",
    "huella": "2af9977ff293392d"
  },
  {
    "id": "musica-que-no-suene-a-ia",
    "nombre": "Que no suene a IA",
    "cuando": "Cuando haya que escribir o rehacer el encargo en inglés de una canción, o la persona diga que suena a IA, plástica o genérica: los vicios por defecto de los modelos de música y cómo pedir lo contrario en el texto.",
    "etiquetas": [
      "ia",
      "plastico",
      "generico",
      "humano",
      "arreglo"
    ],
    "palabras": [
      "suena a ia",
      "artificial",
      "robotic*",
      "enlatad*",
      "sin alma",
      "de stock",
      "sin gracia"
    ],
    "estilo": false,
    "fuente": "https://github.com/jtydhr88/music-composition-skills/tree/main/plugins/music-composition/skills/mc-ai-tell-audit",
    "licencia": "MIT",
    "esencial": "- Una curva de energía con al menos una BAJADA (un puente o un estribillo que se queda en voz y un instrumento): «the energy drops in the bridge».\n- Que la instrumentación cambie: quién entra y quién sale en cada sección («the horns enter only in the chorus»).\n- Un gancho que no sea la voz: un riff, una frase de metales, un silbido que vuelve.\n- Interpretación con detalles de músico: «slightly behind the beat», «ghost notes», «breaths between lines», «the last chorus sung differently».\n- Instrumentos con nombre y técnica, y un final con forma (vuelve la intro, se quitan capas o un golpe seco), no un fundido.\n- Fuera «generic», «modern mix», «catchy», «epic»: piden la media.",
    "huella": "9808dcced32be5f9"
  },
  {
    "id": "musica-receta-por-secciones",
    "nombre": "La receta por secciones",
    "cuando": "Cuando la canción tenga que cambiar por el camino (una intro larga, que crezca, un puente, un final concreto) o haya que escribir su estructura: la hoja de arreglo ligera (secciones con tiempos, curva de energía, quién entra y sale) y cómo se le escribe a cada motor.",
    "etiquetas": [
      "estructura",
      "secciones",
      "arreglo",
      "intro",
      "puente"
    ],
    "palabras": [
      "estribillo",
      "estrofa",
      "seccion*",
      "outro",
      "subid*",
      "crescendo",
      "de menos a mas",
      "que vaya a mas",
      "que crezca",
      "drop",
      "solo de",
      "que empiece",
      "que acabe",
      "final con",
      "tiempos"
    ],
    "estilo": false,
    "fuente": "https://github.com/jtydhr88/music-composition-skills/tree/main/plugins/music-composition/skills/mc-arrangement-arch",
    "licencia": "MIT",
    "esencial": "- Antes de escribir, la hoja: tramos en orden con su tiempo aproximado, su energía (de 1 a 5) y qué entra o sale en cada cambio.\n- La curva sube Y baja: un tramo más vacío antes del último estribillo.\n- Cada tramo se diferencia del anterior en algo que se oye: entra un instrumento, cambia el ritmo o cambia la voz.\n- A Lyria, marcas de tiempo al principio de cada tramo, como en la guía de Google: «[00:00] …», «[00:20] …», «[01:30] …», y la última dice cómo acaba. Si importa la duración, va escrita en el texto.\n- En ACE-Step y MiniMax la estructura va en la letra, con [Verse], [Chorus], [Bridge] en líneas propias.",
    "huella": "92bc0cf0f87bf599"
  },
  {
    "id": "musica-sorprendeme",
    "nombre": "Sorpréndeme",
    "cuando": "Cuando pida «sorpréndeme», «algo distinto» o «lo que quieras», o la propuesta obvia ya no le sirva: descartar en voz alta lo primero que se le ocurre a todo el mundo y proponer algo menos probable que siga encajando con el momento.",
    "etiquetas": [
      "sorpresa",
      "creatividad",
      "distinto",
      "original"
    ],
    "palabras": [
      "sorprend*",
      "algo distinto",
      "algo diferente",
      "algo nuevo",
      "lo que quieras",
      "lo tipico",
      "inesperad*",
      "fusion*"
    ],
    "estilo": false,
    "fuente": "https://github.com/altshiftstudio/skills/tree/main/skills/creativity",
    "licencia": "MIT",
    "esencial": "- Piensa las tres respuestas obvias para ese momento (para currar, lo-fi; para bailar, reguetón; para dormir, piano) y descártalas.\n- Propón una menos probable que siga sirviendo: cambia UNA dimensión fuerte (el género, la instrumentación o la época) y deja lo demás al servicio del momento.\n- Una fusión con sentido vale más que una rareza: dos géneros que comparten tempo o instrumento (bossa con electrónica suave, rumba con soul).\n- Di en una frase qué has descartado y por qué la tuya, y deja en un chip la vuelta a lo seguro.\n- Si hay gustos conocidos, la sorpresa es un paso al lado de ellos, no el otro extremo.",
    "huella": "e2f3d3716bce8572"
  }
];

/** El cuerpo entero de cada una (sin la cabecera), para cuando haga falta leerla completa. */
export const CUERPOS_DE_MUSICA: Readonly<Record<string, string>> = {
  "musica-armonia-para-quien-escucha": "# Armonía para quien escucha\n\nQuien escucha no habla de acordes, pero los oye: la diferencia entre «alegre», «nostálgica» y «misteriosa» suele estar en la armonía. Y los modelos tienen una progresión por defecto, la más gastada del pop (I–V–vi–IV y sus vueltas), que es parte de lo que hace que todo suene igual. La fuente lo resume bien: lo que más diferencia no es qué acordes, sino cuándo cambian.\n\n## Lo esencial\n\n- Por defecto los modelos caen en I–V–vi–IV y sus vueltas. Para que tenga carácter, pide otro color o que los acordes cambien en otro momento (a mitad de compás, o dos compases el mismo): es lo que el modelo controla peor y más se nota.\n- Por emoción: luminosa y firme, I–IV–V; cálida, con séptimas; melancolía dulce, menor con un acorde mayor que entra (dórico); nostalgia, el IV que se vuelve menor; misterio o aire del sur, la cadencia andaluza.\n- Un puente que empieza en un acorde aún no usado saca del bucle.\n- Al modelo, palabras de oído: «minor key with a bittersweet major lift in the chorus», «jazzy seventh chords», «Andalusian cadence», mejor que una lista de acordes.\n- A la persona, nunca grados: «más luminosa».\n\n## Progresiones por emoción\n\n| Lo que quiere sentir | Qué pasa en la armonía | Cómo se escribe en inglés |\n|---|---|---|\n| Luminosa, con fuerza | Acordes mayores básicos que vuelven a casa | «bright major key, strong resolving chords» |\n| Cálida, cercana | Mayor con séptimas y novenas | «warm major seventh chords» |\n| Melancolía dulce | Menor, con un acorde mayor que asoma | «minor key, Dorian colour, bittersweet» |\n| Nostalgia | Un acorde mayor que se vuelve menor antes de volver | «the major chord turns minor before resolving, nostalgic» |\n| Misterio, aire del sur | Bajada de cuatro acordes hasta uno mayor tenso | «Andalusian cadence, descending, tense» |\n| Urbana, sofisticada | Séptimas encadenadas, acordes que no terminan de cerrar | «jazzy extended chords, unresolved, smooth» |\n\n## Cómo se hace\n\n1. Saca la emoción de lo que pide (o de `musica-del-momento-al-sonido`) y elige el color de la tabla.\n2. Decide si el estribillo cambia de color respecto a la estrofa: una estrofa en menor y un estribillo que se abre es el contraste más fácil de oír.\n3. Si la canción va a durar, pide un puente que empiece en otro sitio.\n4. Escríbelo en palabras de oído, una frase.\n\n## Prompt de ejemplo\n\n```\nBittersweet indie-folk song in a minor key with a Dorian colour.\nThe chorus opens into a major lift; the bridge starts on a chord the song has not used yet.\nWarm nylon guitar, soft upright bass, brushed drums.\n```\n\n## Cómo se comprueba\n\n- La emoción que se oye es la pedida, también sin letra.\n- El puente suena a otro sitio y la vuelta al estribillo se siente como llegar.\n- No es el mismo bucle de cuatro acordes de principio a fin.\n\n## Trampas\n\n- Pedir los acordes exactos (C–G–Am–F) a Lyria: no hay garantía de que los toque; lo fiable es pedir el carácter.\n- Subir un tono en el último estribillo porque sí: es el truco más reconocible del pop de los 80 y hoy suena a parodia, salvo que se quiera ese efecto.\n- La cadencia andaluza sola no es flamenco: sin el ritmo y la guitarra suena a banda sonora de película.\n- Rellenar todo de acordes complejos: la fuente lo avisa, el último paso es preguntarse si se ha hecho demasiado.\n\n## Descartado\n\n- El catálogo de progresiones con nombre de la fuente: está hecho sobre pop japonés, y los nombres y la mitad de los giros no son los de la música que se escucha aquí.",
  "musica-artista-a-rasgos": "# Del artista a sus rasgos\n\nUna referencia es la forma más rápida que tiene alguien que no sabe música de decir lo que le gusta, y hay que aprovecharla. Pero el nombre no puede viajar: aura no imita a nadie, y un motor que recibe un nombre lo bloquea o lo ignora en silencio y devuelve otra cosa. Lo que viaja es lo que hace reconocible a ese artista, traducido a rasgos.\n\n## Lo esencial\n\n- Nunca escribas el nombre de un artista, grupo o canción en la receta ni en el encargo en inglés. Dilo en una frase («No copio a nadie, pero pillo el rollo: …») y sigue.\n- Traduce a rasgos por dimensiones: época, ritmo y groove, instrumentos y cómo suenan, tipo de voz (registro, textura, forma de cantar) y producción.\n- Si tiene etapas muy distintas, usa la más conocida y ofrece la otra en un chip.\n- Da el caso común con su margen («suele ir a 100-115 BPM»), no una cifra única.\n- Una época con su escena dice más que un adjetivo: «late-70s disco production» vale más que «retro».\n- Ni títulos, ni apodos, ni versos suyos: también son nombres.\n\n## Cómo se hace\n\n1. Pregúntate qué le gusta de esa referencia. Si no lo dice, lo más reconocible: casi siempre es el ritmo, la voz o un instrumento.\n2. Escribe los rasgos por dimensiones, de lo que más pesa a lo que menos. Cada género pesa en una dimensión distinta: en el reguetón manda el ritmo; en el neo-soul, los acordes y la voz.\n3. Comprueba que el texto no deja pistas: ni el nombre, ni el título de una canción suya, ni su ciudad cuando es lo que la identifica.\n4. Devuélveselo en una frase con lo que has entendido. Si se ha equivocado de etapa, lo corrige él.\n\n## Ejemplos de traducción\n\n| Lo que dice | Lo que viaja al modelo |\n|---|---|\n| «tipo [la cantante de flamenco pop que le gusta]» | «Modern flamenco-pop: palmas and cajón over a trap-influenced beat, nylon guitar falsetas, intimate female vocal with flamenco melisma, close and dry production» |\n| «como lo de los 80 de discoteca» | «Early-80s boogie and synth-funk: drum machine with a real-sounding snare, synth bass, bright electric piano, glossy backing vocals» |\n| «rollo [el grupo de rumba que escuchaba su padre]» | «Festive Spanish rumba from the 70s: rumba strumming, offbeat handclaps, raw male vocal, small live group in a room» |\n\n## Prompt de ejemplo\n\n```\nModern flamenco-pop song around 96 BPM.\nPalmas and cajón over a soft trap-influenced beat, nylon guitar falsetas answering the vocal.\nIntimate female vocal sung in Spanish from Spain, with flamenco melisma in the chorus.\nClose, dry production with a deep sub bass.\n```\n\n## Cómo se comprueba\n\n- Si se lee el encargo sin saber la referencia, se reconoce el estilo y no a la persona.\n- Ningún nombre propio de músico ni de canción en el texto.\n- La persona, al oírla, dice «sí, ese rollo», no «suena a fulano».\n\n## Trampas\n\n- La voz: «que cante como fulana» no se traduce a la voz de fulana ni a un timbre que la clone; se describe registro y forma de cantar, y basta.\n- Rasgos tan precisos que reconstruyen una canción concreta (su riff, su melodía, su letra): eso ya no es un estilo, es una copia, y además es lo que los motores filtran.\n- Aplanar un género regional en un tópico (todo lo andaluz con castañuelas, todo lo latino con congas): se describe lo que de verdad lo define.\n- Afirmar de dónde viene un sonido sin estar seguro: mejor dejarlo fuera que inventar una historia.\n\n## Descartado\n\n- El perfil largo de la fuente (historia del género, variantes, el error típico): para quien escucha basta una frase de vuelta, y el resto lo oye en la canción.",
  "musica-del-momento-al-sonido": "# Del momento al sonido\n\nQuien escucha no dice «funk a 112 BPM»: dice «para limpiar la casa el sábado». Ese momento ya trae casi todo (cuánta energía, si estorba una voz, cuánto tiene que durar), y el trabajo es traducirlo a señales musicales concretas, porque una emoción no sale de un adjetivo sino de varias señales juntas: tempo, densidad, modo, registro, dinámica y timbre.\n\n## Lo esencial\n\n- Nombra la emoción con su mezcla («cansado pero contento», «nostalgia dulce, no tristeza»), su energía y su color, de oscuro a luminoso.\n- Elige una combinación de señales (tempo, densidad, modo, registro, timbre) y huye de lo obvio: triste no siempre es piano lento, con energía no siempre es rápido.\n- Paleta pequeña: de tres a cinco fuentes de sonido, con UNA delante que lleva el sentimiento.\n- Si falta algo, asúmelo con criterio y dilo en una frase; pregunta solo si la respuesta cambia el resultado entero.\n- Si el momento nombra algo de salud, al encargo va solo cómo suena («slow, no vocals, soft piano»), nunca el porqué, y no se promete ningún efecto: se dice para qué está pensada.\n\n## Puntos de partida\n\nNo son reglas: son el sitio desde el que se empieza a decidir.\n\n| Momento | Tempo | Energía | Por dónde empezar |\n|---|---|---|---|\n| Dormir | 55-65 BPM | muy baja | Piano de fieltro, pad cálido, sin percusión ni voz; un paisaje, no una canción |\n| Concentrarse, estudiar | 70-90 | baja y estable | Lo-fi o piano eléctrico, sin voz, sin cambios bruscos |\n| Limpiar la casa, recoger | 105-120 | alta | Funk, disco o pop con groove; una voz que se pueda cantar |\n| Cocinar, cenar con gente | 90-110 | media | Bossa, soul o jazz suave; que no tape la conversación |\n| Correr | 150-170 | muy alta | Pulso firme y bombo claro; el tempo cerca del paso |\n| Gimnasio | 120-130 | alta | Electrónica o hip hop con golpe |\n| Rayado, de bajón | 70-90 | baja | Algo cálido que acompañe y se abra un poco al final; no hundirlo más |\n| Domingo por la mañana | 85-100 | media baja | Acústica y luminosa, sin prisa |\n\n## Cómo se hace\n\n1. Lee lo que hay detrás de la frase: «para cuando estoy rayado» pide compañía, no una marcha fúnebre.\n2. Decide si el sentimiento cambia por el camino. Si cambia, dibuja el viaje en cuatro pasos (cómo empieza, el giro, el pico, cómo acaba) y pásalo a la estructura.\n3. Elige la combinación de señales y una paleta pequeña, con qué va delante y qué sostiene.\n4. Contraste a propósito cuando sirve: música luminosa debajo de una letra triste, calma con un hilo de tensión.\n5. Devuélvele en una frase lo que has entendido y el estilo que propones.\n\n## Prompt de ejemplo\n\n```\nUpbeat funk-pop song for cleaning the house on a Saturday morning, around 112 BPM.\nBright and playful: slap bass, choppy guitar, tight drums, short horn stabs.\nA singable chorus, the energy dips in the bridge and comes back bigger.\n```\n\n## Cómo se comprueba\n\n- Puesta en ese momento, no estorba y no se queda corta.\n- Se distingue lo que lleva el sentimiento del resto.\n- Si alguien la oye sin saber para qué es, adivina más o menos el momento.\n\n## Trampas\n\n- «Chill» o «tranqui» no es un género: puede ser lo-fi, bossa, soul lento o ambient. Se elige por el momento o se ofrecen dos opciones que se oyen.\n- Para dormir, nada de subidas ni finales: es un paisaje, y cualquier crescendo despierta.\n- Traducir el ánimo a un adjetivo sin rasgos («happy music»): vale para mil canciones y sale la media.\n- Dejar que el momento borre el género que la persona nombró: un funk «para desconectar» sigue siendo funk, solo que más lento.\n\n## Descartado\n\n- La respuesta de la fuente con la tabla de señales a la vista: quien escucha no quiere una tabla, quiere la canción y una frase de por qué.",
  "musica-estilo-bolero-y-latino": "# Bolero y latino\n\n«Latino» no es un estilo: son familias que no se mezclan. La fuente lo dice sin rodeos para el afrocubano, el brasileño y el caribeño, y aquí se añaden el bolero y la cumbia. Si el encargo dice «latin», el modelo hace una mezcla de todas con congas y no suena a ninguna; si dice la familia y sus rasgos, suena a ella.\n\n## Lo esencial\n\n- Elige la familia antes que nada; una sola por canción.\n- Bolero: 70-85 BPM, guitarras de nailon con requinto, bongó suave y maracas, cuerdas; voz íntima: «romantic bolero, nylon guitars with requinto lead, soft bongos, strings».\n- Salsa y son: manda la clave; piano en montuno, bajo tumbao, congas, timbales y metales; salsa 160-200 BPM: «salsa with piano montuno, tumbao bass, congas, timbales, brass section».\n- Bachata 120-135 BPM, requinto punteado, bongó y güira. Cumbia 85-100, güira o guacharaca, acordeón o teclado y bajo, y sin clave.\n- Bossa nova 120-140 BPM pero suave: nailon a la brasileña, escobillas, voz susurrada.\n- El urbano latino (reguetón, dembow) es otra familia: no lleva nada de esto.\n\n## Las familias\n\n| Familia | Qué la define | Qué no lleva |\n|---|---|---|\n| Bolero | La voz y las guitarras, tempo lento, romántico | Metales de salsa, percusión fuerte |\n| Afrocubana (son, salsa, mambo, chachachá) | La clave como gramática: todo encaja con ella | Bombo en los cuatro tiempos |\n| Bachata y merengue | El requinto y la güira | Clave |\n| Cumbia | El vaivén de la güira o la guacharaca, el acordeón | Clave |\n| Brasileña (bossa, samba) | La guitarra de nailon y la ligereza, o la batucada en la samba | Congas y timbales |\n\nLa ligereza de la bossa tiene una causa concreta, según la fuente: los acordes cambian a veces medio tiempo antes de lo esperado, y eso la hace flotar.\n\n## Cómo se escribe\n\n1. La familia, con su nombre.\n2. Sus instrumentos con su papel (el requinto puntea, el piano hace montuno).\n3. La voz y el idioma: el bolero y la salsa, en castellano; la bossa suena a lo suyo en portugués, pero en castellano también vale, y se le dice al modelo.\n4. Encima, la capa de `musica-que-no-suene-a-ia`: en la salsa, un tramo en que se quedan la percusión y el coro.\n\n## Prompt de ejemplo\n\n```\nRomantic bolero at 78 BPM, small live group.\nTwo nylon guitars with a requinto playing short melodic lines, soft bongos and maracas, a light string section.\nIntimate male vocal sung in Spanish from Spain, close to the microphone.\nThe strings drop out in the second verse and come back for the last chorus.\n```\n\n## Cómo se comprueba\n\n- Se reconoce la familia en los primeros diez segundos.\n- No hay instrumentos de otra familia colándose.\n- En la salsa, la percusión y el piano encajan: no hay dos ritmos peleándose.\n\n## Trampas\n\n- Poner una clave en lo que no la lleva (cumbia, bachata, bolero): la fuente lo avisa, se pega una fórmula de dos compases que tuerce el ritmo.\n- Congas, timbales y metales encima de un bolero: deja de ser bolero.\n- La bossa con batería de pop: pierde la ligereza; escobillas o nada.\n\n## Descartado\n\n- Mezclar dos familias «para que sea más latino»: no suena más latino, suena a ninguna, porque cada una tiene su propia gramática de ritmo.",
  "musica-estilo-electronica": "# Electrónica\n\nEn la electrónica de baile la forma no la hacen la estrofa y el estribillo sino las capas que entran y salen, y esa forma está pensada para una pista: intros largas de solo batería para que el DJ mezcle, subidas de un minuto. La fuente lo resume en una frase: el propósito decide la forma. Para quien escucha en casa o con cascos, la misma estructura aburre, así que se adapta.\n\n## Lo esencial\n\n- Nombra el subgénero: house (120-126 BPM, bombo en los cuatro tiempos, acordes de piano u órgano, groove); techno (125-135, hipnótico, pocas notas, sintes analógicos); synthwave (90-110, sintes de los 80, batería con reverb); drum and bass (170-175, breaks rápidos, bajo grave); downtempo (90-110, relajado).\n- La forma la hacen las capas: pide quién entra y cuándo.\n- Para casa, no para la pista: intro corta, algo que se recuerde (un acorde, una melodía, una voz cortada) y duración de canción.\n- La subida crea espera, no volumen: antes del momento fuerte, un hueco o un silencio corto.\n- Sonido con nombre: «warm analog synth pads», «punchy drum machine», «deep rolling bass», no «electronic sounds».\n\n## Qué electrónica es\n\n| Si dice | Qué es | Rasgos |\n|---|---|---|\n| «Para bailar en casa» | House | Bombo en los cuatro tiempos, acordes de piano, bajo con groove, una voz cortada |\n| «Hipnótica, para currar con cascos» | Techno suave o minimal | Pocas notas que cambian despacio, sin melodía protagonista |\n| «De los 80, de coche de noche» | Synthwave | Arpegios, pads, batería con reverb, melodía de sinte |\n| «Rápida, para correr» | Drum and bass | Breaks a 172, bajo grave, pads por encima |\n| «Electrónica tranquila» | Downtempo | Ritmo lento, texturas cálidas, bajo profundo |\n\n## Cómo se escribe\n\n1. El subgénero con su tempo.\n2. Las capas en orden de entrada; la fuente recuerda que el orden en que entran ya es la estructura.\n3. El momento fuerte, con el hueco antes.\n4. La capa de `musica-que-no-suene-a-ia`: aunque el bombo vaya clavado a la rejilla, algo se mueve (la percusión, un arpegio que varía).\n\n## Prompt de ejemplo\n\n```\nWarm deep house track at 122 BPM for dancing at home, about three minutes.\nFour-on-the-floor kick, soft organ chords, a round bassline with groove, crisp shakers.\nA chopped vocal phrase becomes the hook; short intro.\nBefore the last section the drums drop out for two bars, then everything returns.\n```\n\n## Cómo se comprueba\n\n- A los veinte segundos ya está pasando algo.\n- Hay un elemento que se recuerda fuera del ritmo.\n- En el altavoz del móvil el bajo se sigue oyendo.\n\n## Trampas\n\n- La estructura de pista en una canción para casa: dos minutos de bombo solo antes de que pase nada; en el sofá aburre, porque ese formato existe para el DJ.\n- Todo cuantizado y todo a la vez: aunque el bombo vaya clavado, algo tiene que moverse o suena a demo.\n- El bombeo de compresión lateral en todo: es un sello muy marcado; solo si se quiere ese sonido.\n- Graves que solo existen en el sub: en el altavoz del móvil desaparecen. Un bajo con algo de medios se oye en todas partes.\n\n## Descartado\n\n- Pedir «EDM» a secas: es una etiqueta de mercado, no un sonido, y devuelve la subida festivalera de siempre.",
  "musica-estilo-funk": "# Funk de verdad\n\nEl funk es un ritmo antes que un sonido: todo gira alrededor del primer tiempo del compás, «el uno», y cada instrumento toca una frase corta y sincopada que encaja con las demás como un engranaje, con huecos entre medias. Si el encargo solo dice «funk» y un ánimo, el modelo hace pop con bajo eléctrico; hay que pedir el engranaje pieza a pieza.\n\n## Lo esencial\n\n- Groove en el uno: «heavy emphasis on the one», todo encaja alrededor del primer tiempo.\n- Bajo sincopado, slap o con dedo y notas muertas: «syncopated slap bass with muted ghost notes».\n- Guitarra limpia rasgada a contratiempo, en semicorcheas y corta: «choppy clean rhythm guitar, sixteenth-note scratches».\n- Batería seca: charles a semicorcheas, notas fantasma en la caja, bombo sincopado: «tight dry drums, sixteenth-note hi-hats, ghost notes on the snare».\n- Metales en golpes cortos y una frase que vuelve: «tight horn stabs, a short horn riff as the hook».\n- 95-115 BPM. «Pero chill» es el mismo engranaje más lento (88-96), más hueco, Rhodes en vez de metales fuertes y voz suave; nunca «calm, gentle, ambient».\n\n## Los matices sin perder el funk\n\n| Matiz | Lo que cambia | Lo que no se toca |\n|---|---|---|\n| Chill, para desconectar | 88-96 BPM, piano eléctrico Rhodes, menos notas, voz susurrada | El uno, el bajo sincopado, la guitarra a contratiempo |\n| Con rollo jazz | Acordes de séptima y novena, un solo corto de saxo o de Rhodes | El groove recto en semicorcheas |\n| Para limpiar o bailar | 108-118 BPM, metales arriba, coros que responden | Nada: es el funk de fiesta |\n| Disco | Bombo en los cuatro tiempos, bajo en octavas, cuerdas; 115-125 BPM | La guitarra funky |\n| Más oscuro | Tonalidad menor, clavinet, menos brillo en los metales | El uno |\n\n## Cómo se escribe\n\n1. Primero el engranaje: bajo, guitarra, batería y metales, cada uno con su papel.\n2. Luego el matiz, cambiando solo lo de la tabla.\n3. Huecos: pide que algo se calle a ratos («the horns drop out in the verses»), porque el funk respira entre golpes.\n4. Encima, la capa de `musica-que-no-suene-a-ia`: una bajada en el puente y un gancho que no sea la voz.\n\n## Prompt de ejemplo\n\n```\nLaid-back funk song at 92 BPM, live band, heavy emphasis on the one.\nSyncopated finger bass with ghost notes, choppy clean guitar on the offbeats, tight dry drums with sixteenth-note hi-hats.\nWarm Rhodes chords instead of loud horns; one short muted-trumpet riff as the hook.\nRelaxed female vocal sung in Spanish from Spain, breathy verses, a fuller chorus with backing vocals.\nThe energy drops to bass and voice in the bridge.\n```\n\n## Cómo se comprueba\n\n- Sin la voz, sigue dando ganas de mover la cabeza.\n- Se distingue el bajo, y la guitarra hace golpes cortos, no acordes largos.\n- Hay huecos: no todo suena a la vez todo el rato.\n- Si suena a balada o a pop con bajo, faltaba el engranaje.\n\n## Trampas\n\n- Dejar que el momento mande sobre el género: un funk «para desconectar» descrito como «calm, gentle» sale balada (pasó en aura Music el 28-nov-2026, y por eso el género manda).\n- Pedir solo «funky»: el modelo lo lee como un adjetivo alegre, no como un ritmo.\n- Todos rellenando a la vez: el funk es de huecos; si todo el mundo toca todo el rato se pierde el engranaje.\n- Guitarra distorsionada: lo convierte en funk rock; solo si se pide.\n\n## Descartado\n\n- Pedir el funk por bandas o discos concretos: nunca. Se pide la época y la formación («70s funk band with a horn section», «modern neo-soul funk trio»).",
  "musica-estilo-jazz": "# Jazz\n\nLa primera decisión no es qué jazz, sino si es jazz o es otro género con un toque de jazz. Jazz es swing, una banda pequeña que se escucha y solos; «con rollo jazz» casi siempre es funk, pop o lo-fi con acordes de séptima y un solo corto. Y el jazz se resta: según la fuente, que midió arreglos reales, lleva bastantes menos pistas que el pop y más instrumentos que entran y salen.\n\n## Lo esencial\n\n- ¿Jazz o «toque de jazz»? Jazz: swing, banda pequeña y solos. Toque de jazz: el otro género con acordes de séptima y novena y un solo corto, sin cambiar su ritmo.\n- Banda de jazz: contrabajo caminando, batería con escobillas o ride, piano o guitarra con acordes extendidos, saxo o trompeta con sordina: «acoustic jazz quartet, walking upright bass, brushed drums, piano with extended chords, muted trumpet».\n- Swing es el ritmo en tresillo; si se quiere recto (jazz-funk, bossa), decirlo: «straight eighths».\n- Se resta: el piano acompaña a ratos y no rellena todo; cada instrumento entra y sale.\n- Forma: el tema, un solo, el tema. Con voz, estrofas y un solo en medio.\n- Tempo: balada 60-80 BPM, medio 110-140, rápido de 180 para arriba.\n\n## Qué jazz es\n\n| Si dice | Qué es | Rasgos |\n|---|---|---|\n| «Jazz de club, de noche» | Cuarteto acústico, medio tempo | Contrabajo, escobillas, piano, saxo; grabado en una sala |\n| «Una balada de jazz con voz» | Balada vocal | Piano y contrabajo, voz cercana y respirada, cuerdas solo si se piden |\n| «Swing para bailar» | Swing con banda grande | Metales en secciones, batería con ride, ritmo en tresillo |\n| «Funk con rollo jazz» | Funk (ver `musica-estilo-funk`) | Acordes extendidos y un solo, el groove recto |\n| «Jazz chill para currar» | Lo-fi o jazz suave | Rhodes, escobillas, sin voz |\n\n## Cómo se escribe\n\n1. Decide jazz o toque de jazz.\n2. Si es jazz, la formación con el papel de cada uno, y si es swing o recto.\n3. Pide la sensación de banda tocando: «live recording in a small room, the band listening to each other».\n4. Un solo con nombre de instrumento y dónde va.\n\n## Prompt de ejemplo\n\n```\nLate-night acoustic jazz quartet at 120 BPM, swing feel, live recording in a small room.\nWalking upright bass, brushed drums, piano comping with extended chords, muted trumpet.\nHead, then a short trumpet solo, then the head again; the piano drops out during the solo.\nInstrumental.\n```\n\n## Cómo se comprueba\n\n- Se oye una banda que se escucha, no un fondo de ascensor.\n- El piano no está en todas partes.\n- Si era «toque de jazz», el género de base sigue mandando.\n\n## Trampas\n\n- Jazz de ascensor: falta la banda tocando y respirando; hay que pedir la grabación en directo y la formación.\n- Saxo melódico y relamido en todas partes: es lo que más suena a música de espera.\n- Meter swing en un matiz de funk: el funk va recto en semicorcheas; «con rollo jazz» es la armonía, no el swing.\n\n## Descartado\n\n- Pedir el jazz por un músico concreto: se pide la época y la formación («late-50s cool jazz quintet», «modern piano trio»).\n- Las tablas de escalas de la fuente para cada acorde: sirven para componer nota a nota, no para un encargo en texto.",
  "musica-estilo-lofi-y-chill": "# Lo-fi y chill\n\n«Chill» es la palabra que más se pide y la que menos dice: puede ser cinco músicas distintas. Y el lo-fi es el género donde más se nota la máquina, porque su versión por defecto (cuatro acordes en bucle con crujido de vinilo encima) es justo lo que suena en mil listas iguales. Lo que lo hace bueno es la textura y un detalle propio.\n\n## Lo esencial\n\n- «Chill» puede ser lo-fi (70-90 BPM), chillhop (con más groove), downtempo (electrónica lenta, 90-110), ambient (sin pulso) o bossa suave. Por el momento: concentrarse, lo-fi sin voz; el sofá, downtempo o bossa; bajar el ritmo, ambient.\n- Lo-fi cálido: «dusty drums slightly behind the beat, warm Rhodes, round bass, subtle vinyl crackle, tape warmth».\n- Pocas cosas y cada una con su sitio; sin agudos brillantes ni platos que salpiquen.\n- Sin voz, o una voz que es un instrumento más (un «ooh» lejano, una frase suelta).\n- Un detalle propio que lo saque del bucle de siempre: una guitarra con trémolo, un saxo lejano, una grabación de calle.\n- Aunque sea tranquilo, algo cambia cada 30-40 segundos; salvo en un paisaje, que no cambia.\n\n## Qué chill es\n\n| Si dice | Probablemente | Rasgos |\n|---|---|---|\n| «Para estudiar», «para currar» | Lo-fi instrumental | Batería suave detrás del tiempo, Rhodes, bajo redondo, 75-85 BPM |\n| «Chill con buen rollo» | Chillhop | Igual con más groove, una guitarra o un saxo, 85-95 |\n| «Chill de noche» | Downtempo | Electrónica lenta, pads cálidos, bajo profundo, 90-105 |\n| «Algo muy tranqui para bajar el ritmo» | Ambient | Sin pulso, pads y piano, nada que despierte |\n| «Chill de terraza» | Bossa suave | Nailon, escobillas, voz susurrada |\n\n## Cómo se escribe\n\n1. Decide qué chill es por el momento o pregunta con dos opciones que se oyen.\n2. Nombra la textura: es lo que da calidez.\n3. Añade un detalle propio y una pequeña evolución (entra una guitarra en el segundo minuto).\n4. Si es un paisaje (dormir, concentrarse mucho rato), estable y sin cambios.\n\n## Prompt de ejemplo\n\n```\nWarm lo-fi hip hop instrumental at 80 BPM for focused work.\nDusty drums slightly behind the beat, mellow Rhodes chords, round bass, subtle vinyl crackle.\nA soft tremolo guitar enters after the first minute; no vocals.\n```\n\n## Cómo se comprueba\n\n- Se puede trabajar encima sin que nada tire de la atención.\n- Tiene un detalle que se recuerda y no es el crujido del vinilo.\n- En el altavoz del móvil no parece que el audio esté roto.\n\n## Trampas\n\n- Lo-fi de bucle: los mismos cuatro acordes con crujido encima. Sale si el encargo solo dice «lo-fi beats».\n- El crujido de vinilo y el ruido de cinta muy altos: en el móvil parece que el fichero está estropeado.\n- Confundir chill con lento: un chillhop a 90 BPM con groove es chill; un piano a 60 sin pulso es otra cosa, y para concentrarse puede dormir.\n- Que «chill» se coma el género que dijo antes: si pidió «funk pero chill», es funk (ver `musica-estilo-funk`), no lo-fi.\n\n## Descartado\n\n- Pedir «study beats» a secas: es la etiqueta de las listas, no un sonido, y devuelve la media de miles de pistas iguales.",
  "musica-estilo-rumba-y-flamenco": "# Rumba y flamenco\n\nLa rumba y el flamenco se reconocen por la mano derecha de la guitarra y por las palmas, no por la «guitarra española» a secas. Sin el rasgueo y el compás, el modelo pone una guitarra clásica bonita encima de un pop y sale una postal para turistas. Y son dos cosas: la rumba es fiesta de calle y de corro; el flamenco es el compás y la voz desgarrada.\n\n## Lo esencial\n\n- Rumba (la catalana y la de fiesta): guitarra española con rasgueo de rumba y golpe en la tapa, el «ventilador», palmas a contratiempo, cajón y bajo; 100-120 BPM: «Spanish rumba, rumba strumming with percussive guitar slaps, offbeat handclaps, cajón».\n- Flamenco: guitarra flamenca con rasgueos y falsetas, palmas sordas y abiertas, cajón y jaleos; manda el compás: «flamenco guitar with rasgueado and falsetas, palmas, cajón».\n- La voz: rota y con quejío en flamenco; abierta, de corro y con coros en rumba: «raw, expressive Spanish vocal with flamenco melisma».\n- Guitarra de nailon con ataque, nunca una guitarra clásica de concierto.\n- Rumba tranquila: 88-96 BPM, sin jaleos, palmas sordas y una sola guitarra.\n\n## Qué es cada cosa\n\n| Lo que pide | Qué lleva | Tempo |\n|---|---|---|\n| Rumba de fiesta | Dos guitarras (rasgueo y punteo), palmas a contratiempo, cajón, bajo, coros | 105-120 |\n| Rumba catalana | El ventilador en la guitarra, bongó o cajón, órgano o teclado a veces, mucho de fiesta | 100-115 |\n| Rumba lenta, de sobremesa | Una guitarra, palmas sordas, voz cercana | 88-96 |\n| Flamenco puro | Guitarra flamenca, palmas, cajón, voz con quejío; compás de bulería, tangos o soleá | según el palo |\n| Flamenco con pop o electrónica | Palmas y falsetas sobre una base moderna; voz con melisma | 90-100 |\n\n## Cómo se escribe\n\n1. Decide rumba o flamenco; si duda, pregunta con dos opciones que se oyen: «¿de fiesta, con palmas y coros, o más flamenca, con quejío?».\n2. Nombra la técnica de la guitarra, no solo el instrumento.\n3. Coloca las palmas: a contratiempo en la rumba, sordas cuando baja.\n4. La voz, con su forma de cantar y «sung in Spanish from Spain».\n5. Encima, la capa de `musica-que-no-suene-a-ia`: un tramo en que se quedan guitarra y voz.\n\n## Prompt de ejemplo\n\n```\nFestive Spanish rumba at 112 BPM, played by a small live group in a room.\nTwo nylon-string Spanish guitars: rumba strumming with percussive slaps on the body, and a lead guitar answering with short flamenco runs.\nOffbeat handclaps, cajón and a round electric bass.\nRaw, warm male vocal sung in Spanish from Spain, group backing vocals in the chorus.\nIn the bridge only one guitar and the voice remain.\n```\n\n## Cómo se comprueba\n\n- Se oye la mano derecha de la guitarra: golpe, rasgueo, aire.\n- Las palmas no van en los tiempos fuertes como en un cumpleaños.\n- No hay congas, timbales ni metales de salsa colándose.\n\n## Trampas\n\n- «Guitarra española» a secas: sale guitarra clásica y música de restaurante.\n- Mezclarlo con latino genérico (congas, timbales, metales): es otra familia y suena a postal.\n- Palmas en todos los tiempos: las de rumba van a contratiempo; en los fuertes suenan a otra cosa.\n- Pedir «flamenco» sin decir cómo canta la voz: el modelo tiende a una voz pulida de musical; hay que pedir cercana, rota y sin pulir.\n\n## Descartado\n\n- Pedir un palo con su compás exacto (los doce tiempos de la bulería) a un modelo de texto: no hay forma de comprobar que lo respeta. Se pide el carácter y se escucha; si no cuadra, se retoca.",
  "musica-letra-en-castellano": "# Letra en castellano\n\nEn castellano una letra se canta bien cuando las sílabas tónicas caen en las partes fuertes de la música. Si caen en la débil, la palabra suena mal acentuada («cOrazon» en vez de «corazÓn»), y eso es lo primero que delata una letra hecha por máquina o traducida del inglés. No hay ninguna guía pública de prosodia española para modelos de música: esta es de la casa, con la regla de longitud de verso de la guía de letras de ACE-Step.\n\n## Lo esencial\n\n- El acento de cada verso cae en la parte fuerte del compás, y la última sílaba tónica del verso en un tiempo fuerte.\n- Las sílabas se cuentan como se cantan: sinalefa entre vocales («la_ilusión» se canta junta), una aguda al final suma una y una esdrújula resta una.\n- Versos de 6 a 10 sílabas, y los que ocupan el mismo sitio en estrofas distintas, con 1 o 2 de diferencia como mucho.\n- Rima asonante en los pares, la natural del castellano cantado; la consonante forzada suena a tarjeta de felicitación.\n- Imágenes concretas y de aquí (la ventana abierta, el metro de las ocho), no adjetivos amontonados («corazón de neón, sueños eternos»).\n- Al modelo: «sung in Spanish from Spain» y el tema en una frase; la letra literal, solo si la quiere tal cual.\n\n## Cómo se cuenta un verso\n\n- «Me dejo la ventana» → me-de-jo-la-ven-ta-na: 7 sílabas, llana. «abierta por si vuelves» → a-bier-ta-por-si-vuel-ves: 7. Dos heptasílabos que se cantan igual.\n- «Esperando que llegues» → 7, y «vuelves» con «llegues» riman en asonante (e-e). Ese es el par que hace estribillo.\n- «Mi corazón está lleno de un amor infinito»: 15 sílabas, abstracto y sin escena. Se parte en dos y se cambia la idea por algo que se ve.\n\n## Cómo se le pide al modelo\n\n1. Si no hay letra literal, el modelo la escribe: dale el tema en una frase concreta («una canción para mi hermana, que se va a vivir a Lisboa») y el tono («con humor, sin drama»).\n2. Si hay una frase o un nombre que tiene que salir, va literal y entre comillas; si es la letra entera, la canta tal cual un motor que la exige (ver `musica-motores`).\n3. Un nombre propio se comprueba antes: dónde cae su acento («Lucía» es lu-CÍ-a, llana) y que encaje en el verso.\n4. Para el estribillo, versos cortos y que se repiten; para las estrofas, la historia.\n\n## Prompt de ejemplo\n\n```\nWarm acoustic pop song with a female vocal sung in Spanish from Spain.\nThe lyrics are about a sister moving to Lisbon: light-hearted, tender, a little funny.\nConcrete everyday images, short repeated lines in the chorus.\n```\n\n## Cómo se comprueba\n\n- Al cantar el estribillo no hay ninguna palabra con el acento cambiado.\n- Los versos paralelos duran lo mismo y caen igual.\n- Se ve una escena; no es una lista de sentimientos.\n\n## Trampas\n\n- Traducir una letra del inglés palabra por palabra: los acentos caen donde no toca y la frase sale larga; se reescribe la idea, no las palabras.\n- Pedir al modelo que «rime mucho»: sale rima consonante a martillazos. Mejor el tema y el tono, y dejar que la rima sea asonante.\n- Castellano de otro sitio sin quererlo: si no se dice «from Spain», el modelo elige acento y vocabulario por su cuenta.\n- Catalán o italiano con Lyria: la guía de Google no los da entre las lenguas que canta; se avisa antes de gastar.\n\n## Descartado\n\n- Exigir una rima perfecta de dos en dos en todas las estrofas: suena a villancico. La canción española que funciona rima en los pares y en asonante.\n- Escribir en mayúsculas los versos que se quieren más fuertes (truco de ACE-Step): no está comprobado en Lyria y en una letra para quien escucha se lee como un grito.",
  "musica-motores": "# Los motores de música\n\nCada motor recibe cosas distintas y entiende cosas distintas, y lo que importa no es lo que dice su página sino lo que le llega de verdad desde aura Studio. Aquí solo va lo comprobado: la guía de Google para Lyria, la entrada de cada modelo leída en su ficha de fal y en el código de aura Studio (lo que se manda), y la guía de letras del propio ACE-Step. Lo que circula sin comprobar no se usa.\n\n## Lo esencial\n\n- A Lyria, por aura Studio, solo le llega el texto: ni duración, ni semilla, ni negativo, ni la letra en un campo aparte. Lo que importe (duración aproximada, marcas [00:00], idioma de la voz, letra literal tras «Lyrics:») va dentro.\n- Lyria escribe la letra si se le da el tema; para sin voz se escribe «Instrumental.». Lo que no quieres se dice en positivo: describe lo que sí suena.\n- Lyria canta en inglés, alemán, castellano, francés, hindi, japonés, coreano y portugués (guía de Google). Catalán e italiano no están: avisa antes de gastar.\n- MiniMax Music 3 exige letra y la canta tal cual: el de una letra literal, con [Verse] y [Chorus] en líneas propias.\n- ACE-Step, por aura Studio, recibe texto, duración e instrumental: el tempo va en el texto.\n\n## Qué motor para qué\n\n| Motor | Para qué | Lo que hay que saber |\n|---|---|---|\n| Lyria 3.5 | El de por defecto: canciones enteras, con voz o sin ella | Lo último de Google; hasta unos 3 minutos |\n| Lyria 3 Pro | Canciones enteras, sigue bien lo que se pide | Hasta unos 3 minutos |\n| Lyria 3 | El boceto: 30 segundos a mitad de precio | Siempre 30 s, para ver si va por ahí |\n| MiniMax Music 3 | Cantar una letra palabra por palabra | Sin letra no arranca |\n| MiniMax 2.6 | Canción con letra; si no se le da, la escribe | |\n| Stable Audio 3, Sonilo | Instrumental estable; Sonilo con licencia comercial | No cantan |\n| ACE-Step | Barato y rápido, para probar ideas | Más flojo siguiendo matices |\n| DiffRhythm | Una letra con estrofa y estribillo | Exige las dos secciones |\n| Eleven Music | Apagado | Sus condiciones piden el plan Enterprise para dárselo a usuarios |\n\n## Cómo se le habla a cada uno\n\n- **Lyria** (guía de Google para Lyria 3 Pro): una frase o un párrafo en prosa, en este orden: género y época, ánimo, instrumentos, tempo y ritmo, voz e idioma, y la letra. Las marcas de tiempo `[00:00]` al principio de cada tramo ordenan la estructura. El tempo se describe con palabras («a slow, swaying tempo»); un número de BPM se puede añadir, pero la guía no lo documenta.\n- **MiniMax Music 3**: el estilo en el texto y la letra entera en su campo, con las etiquetas de sección cada una en su línea.\n- **ACE-Step** (su propia guía de letras): el texto con género, ánimo, instrumentos, timbre y producción, sin estilos que se contradigan; si hay contradicción, conviértela en evolución («starts with soft strings, becomes heavy rock»). Las secciones, como etiquetas en la letra.\n\n## Prompt de ejemplo (Lyria, con letra literal)\n\n```\nWarm acoustic pop song, about two minutes, gentle mid tempo.\nFingerpicked nylon guitar, soft piano, light percussion.\nFemale vocal sung in Spanish from Spain, close and tender.\nLyrics: \"Me dejo la ventana abierta por si vuelves\"\n```\n\n## Cómo se comprueba\n\n- Si el motor no canta y la receta lleva voz, no se lanza.\n- Para comparar dos motores, el mismo encargo en los dos: con textos distintos no se sabe qué cambió.\n- Lo que pedía el encargo (idioma, estructura) está en lo que vuelve.\n\n## Trampas\n\n- Mandar la letra en su campo a Lyria creyendo que la canta: por aura Studio ese campo no le llega. O va dentro del texto tras «Lyrics:», o se usa MiniMax Music 3.\n- Escribir «no drums, no vocals» a un motor sin campo negativo: nombrar algo lo mete en la escena. Se describe lo que suena («beatless, only piano and pad») y, para la voz, «Instrumental.».\n- Usar trucos que circulan sin comprobar (como poner «##» antes de cada subida en MiniMax): no se usan hasta probarlos con una tirada.\n- Pedir una duración en un campo que el motor no lee: la canción sale del largo que el motor decide.\n\n## Descartado\n\n- Eleven Music para usuarios: sus condiciones piden el plan Enterprise; queda apagado hasta su sí.\n- Lyria 2 para canciones: es instrumental de 30 segundos.\n- Cambiar de motor para arreglar un encargo flojo: con el mismo texto malo, otro motor devuelve otra canción floja. Primero se mejora el encargo; el cambio de motor es un retoque para comparar.",
  "musica-playlist-con-hilo": "# Playlist con hilo\n\nUna playlist buena no es un montón de canciones del mismo estilo ni un muestrario de ocho géneros: es una variación sobre algo que no cambia. La mecánica de la fuente funciona porque pregunta una sola cosa (el momento) y enseña el plan antes de gastar, con una línea de por qué está cada canción; así la persona ve que hay criterio y puede cambiar una sin rehacer la lista.\n\n## Lo esencial\n\n- Una sola pregunta: el momento o el plan. Si ya lo ha dicho, ninguna.\n- El hilo es lo que no cambia (el momento, una época, un instrumento que vuelve); la variedad, lo que sí (género, voz, tempo dentro de un margen).\n- Curva de energía: empieza a media altura, sube y se asienta al final; para dormir, solo baja.\n- Cada canción con dos líneas: su título y por qué está ahí. El plan se enseña antes de gastar, con el total en el botón.\n- Por defecto 8 canciones (4, 8 o 12): cada una se paga y se escucha entera.\n- Dos seguidas nunca casi iguales: cambia al menos la voz o la instrumentación.\n- Cada canción, con su propio encargo en inglés; si todas llevan la misma frase, salen la misma canción con ocho títulos.\n\n## Cómo se hace\n\n1. El momento decide el hilo y el margen de tempo (ver `musica-del-momento-al-sonido`).\n2. Reparte la variedad: géneros vecinos, voces distintas (con y sin voz, femenina y masculina), alguna sorpresa en el medio y nunca al principio.\n3. Dibuja la curva: posición 1 a media energía, el pico hacia los dos tercios, el final más tranquilo. Para dormir, de menos a nada.\n4. Escribe el plan: título corto que suene a canción, y una línea de por qué está ahí.\n5. Cada canción con su encargo propio, con los rasgos de su estilo y la capa de `musica-que-no-suene-a-ia`.\n\n## Ejemplo de plan (noche de sofá, 4 canciones)\n\n| # | Título | Por qué está |\n|---|---|---|\n| 1 | Luz de la tele | Soul lento con piano eléctrico para entrar en la noche |\n| 2 | Manta y media | Bossa con voz susurrada: el punto más cálido |\n| 3 | Nadie llama | Lo-fi instrumental con un saxo lejano, para hablar encima |\n| 4 | Ya mañana | Folk de guitarra sola y voz baja, para apagar |\n\n## Prompt de ejemplo (la canción 2 del plan)\n\n```\nIntimate bossa nova song, around 125 BPM but soft, for a quiet night on the sofa.\nNylon guitar with Brazilian strumming, brushed drums, upright bass.\nWhispered female vocal sung in Spanish from Spain, about staying in on a rainy night.\n```\n\n## Cómo se comprueba\n\n- Leyendo solo los títulos y los porqués, se entiende el plan.\n- Puesta seguida, ninguna canción salta ni se repite.\n- La primera y la última no son intercambiables.\n\n## Trampas\n\n- Variedad sin hilo: ocho géneros sueltos no son una playlist, son un muestrario, y se nota en la tercera canción.\n- Hilo sin variedad: pasa cuando el encargo de todas es la misma frase con otro número.\n- El idioma de cada canción: si la persona escucha en castellano, en castellano salvo que el género pida otro y le parezca bien.\n\n## Descartado\n\n- Leer el historial de otras apps para sacar el perfil de gusto, como hace la fuente: aquí el gusto sale de lo que la persona guarda y descarta en aura, y lo que no cuenta no se adivina.\n- Ofrecer «otras diez» al acabar: cada canción cuesta; se renueva la lista con una petición nueva, sin automatismos.",
  "musica-preguntar-sin-formulario": "# Preguntar sin formulario\n\nQuien escucha sabe lo que siente, no cómo se llama, y a la segunda pregunta técnica se cansa y se va. La mecánica que funciona es la de un registro interno: lo que ya está dicho, lo que se deduce con seguridad y lo que falta, y de lo que falta solo se pregunta lo que más cambia la canción, una cosa por turno, con respuestas que se tocan. El registro, la puerta de «ya hay bastante» y el atajo del boceto están adaptados, y cambiados, de la skill `suno-songwriting` de NuNaught (Apache-2.0).\n\n## Lo esencial\n\n- Lleva un registro de lo que sabes: dicho por la persona, deducido con criterio o que no hace falta. Nunca vuelvas a preguntar lo dicho.\n- Cada turno: lo que has entendido (acumulado) y UNA pregunta, la que más cambia el resultado.\n- Orden: qué es y para qué; el estilo; con voz o sin ella; si canta, el idioma, la voz y de qué habla.\n- Cada pregunta con 3-5 respuestas de un toque que se oyen («guitarra y palmas», «piano y cuerdas») y siempre «Me da igual».\n- «Me da igual» cuenta como sabido: decides tú y lo dices en una frase.\n- Con prisa («hazla», «dale», «así vale») se acabó preguntar: decide lo que falta, dilo y lánzala.\n\n## Qué se deduce y qué no\n\n| Si dice | Ya sabes | Aún no |\n|---|---|---|\n| «Para dormir» | Sin voz, lento, largo y estable (un paisaje) | Casi nada: si acaso el sonido base |\n| «Para el cumple de mi hermana» | Canción con voz, para alguien | El estilo y de qué habla |\n| «Algo chill» | Energía baja | Qué chill: lo-fi, bossa, soul lento o ambient |\n| «Una rumba» | El género y que lleva energía | Con voz o sin ella |\n| «Créame una canción» | Que es una canción | Todo: empieza por para qué o cómo se siente |\n\n## Cómo se hace\n\n1. Lee lo dicho y rellena el registro. Deduce lo de poco riesgo (tempo, duración, instrumentos de apoyo); pregunta lo que cambia la canción entera (el estilo, si canta y de qué).\n2. Devuelve lo entendido con sus palabras, sumando lo de antes: «Vale, rumba pero tranquila: guitarra y palmas suaves, sin prisa».\n3. Haz la pregunta que más pesa, con opciones concretas.\n4. Cuando lo que falta ya no cambia el resultado, para y propón: «Con esto la hago. ¿La lanzo?».\n5. Si quiere probar antes de decidir, ofrece un boceto corto en vez de otra pregunta: oír algo resuelve dudas que ninguna pregunta resuelve.\n\n## Cómo se comprueba\n\n- Ninguna pregunta repite algo ya dicho.\n- En cinco turnos como mucho está lista, y con prisa en uno.\n- Cada respuesta posible se entiende sin saber música.\n\n## Trampas\n\n- Dos preguntas en el mismo turno: contesta una y la otra se pierde, o mezcla las dos respuestas.\n- Preguntar lo que se deduce con seguridad: «para dormir» ya dice sin voz y lento, y preguntarlo suena a formulario.\n- Preguntas abiertas de examen («¿qué instrumentación prefieres?»): quien no sabe música no sabe contestarlas y se bloquea.\n- Seguir preguntando cuando ya ha dicho «me da igual»: lo vive como no haber sido escuchado.\n\n## Descartado\n\n- El interrogatorio de la fuente (hasta cinco preguntas por turno, una lista de 36 cosas y una revisión obligatoria antes de generar): está pensado para quien compone y quiere controlar cada detalle; quien escucha se va antes de llegar a la mitad.\n- Una revisión de todo lo decidido antes de lanzar: la receta ya se ve construyéndose a cada turno, y el precio va en el botón.",
  "musica-que-no-suene-a-ia": "# Que no suene a IA\n\nUn modelo de música al que no se le da una decisión toma la de por defecto, y esas decisiones son pocas y siempre las mismas: secciones iguales, una energía que solo sube, la misma instrumentación de principio a fin, un solo bucle de acordes y todo clavado a la rejilla. Por eso «suena a IA» no es un misterio: es la lista de lo que nadie decidió, y se arregla pidiendo en el texto lo contrario de cada vicio, uno por uno.\n\n## Lo esencial\n\n- Una curva de energía con al menos una BAJADA (un puente o un estribillo que se queda en voz y un instrumento): «the energy drops in the bridge».\n- Que la instrumentación cambie: quién entra y quién sale en cada sección («the horns enter only in the chorus»).\n- Un gancho que no sea la voz: un riff, una frase de metales, un silbido que vuelve.\n- Interpretación con detalles de músico: «slightly behind the beat», «ghost notes», «breaths between lines», «the last chorus sung differently».\n- Instrumentos con nombre y técnica, y un final con forma (vuelve la intro, se quitan capas o un golpe seco), no un fundido.\n- Fuera «generic», «modern mix», «catchy», «epic»: piden la media.\n\n## Los vicios, uno por uno\n\nAdaptado de la auditoría de catorce vicios de Terry Jia; aquí van los que se corrigen desde el texto, antes de gastar.\n\n| Vicio por defecto | Lo que se pide en su lugar |\n|---|---|\n| La energía solo sube | Una bajada antes del último estribillo |\n| La misma instrumentación de principio a fin | Quién entra y quién sale, por secciones |\n| Un solo bucle de acordes | Un puente que empieza en otro acorde |\n| Rellenos de batería siempre en el mismo sitio | «drum fills only into the chorus» |\n| Ningún gancho fuera de la voz | Un riff o una frase instrumental que vuelve |\n| Dinámica aplastada | «quiet verses, a full chorus» |\n| Todo clavado a la rejilla | «played by a live band, a little loose» |\n| La voz igual en cada frase | «breathy in the verse, open and strong in the chorus» |\n| El segundo estribillo calcado del primero | «the last chorus adds harmonies» |\n\nEl autor de la fuente midió 62 canciones a partir de sus multipistas y en las 62 la energía bajaba en algún momento. Es la regla con más evidencia de la lista y la que más delata a una canción hecha por máquina.\n\n## Cómo se escribe\n\n1. Primero el género con sus rasgos (la skill de estilo que toque, por ejemplo `musica-estilo-funk`); después esta capa.\n2. Elige como mucho tres vicios para corregir en esa canción: la curva, quién entra y sale, y un gancho. Diez correcciones a la vez se contradicen y el modelo obedece a la mitad.\n3. Escribe cada corrección como algo que pasa, en positivo: «the bass drops out for four bars», no «no boring bass».\n4. Relee el texto buscando palabras de relleno y quítalas.\n\n## Prompt de ejemplo\n\n```\nLaid-back funk song, live band feel, slightly behind the beat.\nVerse: bass, clean rhythm guitar and drums with ghost notes; horns enter only in the chorus.\nThe energy drops in the bridge to bass and voice alone, then the last chorus adds harmonies.\nA short horn riff opens the song and comes back at the very end.\n```\n\n## Cómo se comprueba\n\n- Hay un momento en que la canción baja y se nota.\n- Entre la primera estrofa y el último estribillo ha cambiado lo que suena.\n- Se recuerda algo que no es la letra.\n- La segunda vez que suena el estribillo no es una copia de la primera.\n\n## Trampas\n\n- Corregir los vicios con números raros porque sí (secciones de siete compases sin motivo): la fuente lo avisa, una regla aplicada como casilla vuelve a sonar a máquina, porque sigue sin haber una decisión detrás.\n- Aplicarla a un paisaje para dormir o concentrarse: ahí lo que tiene que pasar es justo que nada cambie, y una bajada o un gancho despiertan.\n- Pedir «human» u «organic» a secas: el modelo lo lee como un adjetivo de ambiente y no cambia la interpretación. Hay que decir QUÉ hace el músico.\n\n## Descartado\n\n- La auditoría completa de la fuente después de generar (separar pistas y medir dinámica, afinación y respiraciones): en bolsillo no se separan pistas y quien escucha no va a medir nada. Se queda lo que se puede pedir antes.",
  "musica-receta-por-secciones": "# La receta por secciones\n\nUna canción es una sucesión de cambios: lo que entra, lo que sale y cuándo sube o baja la energía. Si el encargo solo describe cómo suena, el modelo decide los cambios por su cuenta y elige los de siempre; si lleva una hoja ligera con los tramos, cada cambio es una decisión y la canción tiene forma.\n\n## Lo esencial\n\n- Antes de escribir, la hoja: tramos en orden con su tiempo aproximado, su energía (de 1 a 5) y qué entra o sale en cada cambio.\n- La curva sube Y baja: un tramo más vacío antes del último estribillo.\n- Cada tramo se diferencia del anterior en algo que se oye: entra un instrumento, cambia el ritmo o cambia la voz.\n- A Lyria, marcas de tiempo al principio de cada tramo, como en la guía de Google: «[00:00] …», «[00:20] …», «[01:30] …», y la última dice cómo acaba. Si importa la duración, va escrita en el texto.\n- En ACE-Step y MiniMax la estructura va en la letra, con [Verse], [Chorus], [Bridge] en líneas propias.\n\n## La hoja\n\n| Tramo | Tiempo | Energía | Qué pasa |\n|---|---|---|---|\n| Intro | 0:00-0:12 | 2 | La guitarra sola con el riff |\n| Estrofa 1 | 0:12-0:40 | 3 | Entran bajo y batería; voz cercana |\n| Estribillo | 0:40-1:05 | 4 | Entran metales y coros |\n| Estrofa 2 | 1:05-1:30 | 3 | Como la primera, más percusión |\n| Puente | 1:30-1:50 | 2 | Se quedan el bajo y la voz |\n| Último estribillo | 1:50-2:20 | 5 | Todo, con armonías nuevas |\n| Final | 2:20-2:30 | 2 | Vuelve el riff de la intro y un golpe seco |\n\nTres finales con forma, de la fuente: el espejo (vuelve la intro), quitar capas hasta dejar una, o un corte seco en el primer tiempo. El fundido es lo que sale cuando nadie decidió el final.\n\n## Cómo se hace\n\n1. Fija la duración y reparte los tramos para que sumen eso.\n2. Pon la energía de cada tramo y comprueba que la curva baja al menos una vez.\n3. Escribe en cada cambio quién entra o quién sale. Si no sabes cuándo sale un instrumento, ese es el que aplana la canción.\n4. Pásalo al motor: con marcas de tiempo en prosa para Lyria; con etiquetas de sección en la letra para los que cantan una letra dada.\n5. En una canción corta para escuchar, cuatro a siete tramos bastan.\n\n## Prompt de ejemplo\n\n```\nWarm acoustic soul song, about two and a half minutes, live band feel.\n[00:00] Clean guitar plays the main riff alone.\n[00:12] Bass and brushed drums enter; close, intimate vocal.\n[00:40] Chorus: horns and backing vocals join, fuller.\n[01:30] Bridge: only bass and voice, very quiet.\n[01:50] Last chorus with new harmonies, the fullest moment.\n[02:20] The opening riff returns and the song ends on one hit.\n```\n\n## Cómo se comprueba\n\n- Los cambios caen más o menos donde se pidieron.\n- Hay una bajada que se nota y el último estribillo suena más grande que el primero.\n- El final tiene la forma pedida y no se corta a mitad de frase.\n\n## Trampas\n\n- Tiempos que no suman la duración: el modelo comprime o estira y los cambios caen donde no tocaba.\n- Una marca cada cinco segundos: se pierde la canción y sale un collage de trozos.\n- Un paisaje no lleva hoja: se pide estable, sin principio ni final, porque lo alarga el móvil.\n- Contradecir la hoja con el resto del texto (pedir «builds up throughout» y luego un puente vacío): el modelo no resuelve contradicciones, elige una al azar.\n\n## Descartado\n\n- La hoja completa de la fuente (compases exactos por sección, entradas y salidas al compás, política de rellenos): un modelo que hace la canción entera de una vez no obedece a esa precisión, y escribirla cuesta más de lo que mejora el resultado.",
  "musica-sorprendeme": "# Sorpréndeme\n\nUn modelo al que se le pide algo sin más devuelve lo más probable, y lo más probable para un momento es lo que todo el mundo ya ha oído. La forma de sorprender es la de la fuente: pensar primero las respuestas obvias, tirarlas en voz alta, y elegir una de la cola, poco probable pero que siga sirviendo para lo que se pidió.\n\n## Lo esencial\n\n- Piensa las tres respuestas obvias para ese momento (para currar, lo-fi; para bailar, reguetón; para dormir, piano) y descártalas.\n- Propón una menos probable que siga sirviendo: cambia UNA dimensión fuerte (el género, la instrumentación o la época) y deja lo demás al servicio del momento.\n- Una fusión con sentido vale más que una rareza: dos géneros que comparten tempo o instrumento (bossa con electrónica suave, rumba con soul).\n- Di en una frase qué has descartado y por qué la tuya, y deja en un chip la vuelta a lo seguro.\n- Si hay gustos conocidos, la sorpresa es un paso al lado de ellos, no el otro extremo.\n\n## Cómo se hace\n\n1. Escribe para ti el momento y las tres respuestas obvias.\n2. Elige la palanca: otra época («funk, pero de un baile de los 60»), otro país con el mismo pulso («highlife en vez de bossa para cocinar»), otra instrumentación («cuarteto de cuerda tocando pop»), o un contraste a propósito (música luminosa con letra triste).\n3. Comprueba que el resultado sigue sirviendo: si era para concentrarse, no puede llevar una voz que distraiga.\n4. Díselo corto: «Para cocinar todo el mundo pone bossa; te propongo highlife: guitarras limpias entrelazadas, alegre y sin prisa». Chips: «Hazla así», «Mejor algo más clásico».\n\n## Palancas que funcionan\n\n| Palanca | Ejemplo |\n|---|---|\n| Cambiar la época | Lo-fi para currar, pero con la textura de una radio de los 50 |\n| Cambiar el país, no el pulso | Highlife ghanés en vez de bossa para una cena |\n| Cambiar la instrumentación | Una canción de pop tocada por una banda de metales |\n| Contraste a propósito | Una melodía alegre de guitarra con una letra de despedida |\n| Fusión con un punto en común | Rumba con soul: palmas y guitarra española con órgano y coros |\n\n## Prompt de ejemplo\n\n```\nJoyful West African highlife song for cooking with friends, around 100 BPM.\nInterlocking clean electric guitars, warm bass, light percussion, a short horn line.\nRelaxed and sunny, live band in a room, instrumental.\n```\n\n## Cómo se comprueba\n\n- La primera reacción es «anda», no «¿y esto qué es?».\n- Sigue sirviendo para el momento que pidió.\n- Se puede explicar en una frase por qué es así.\n\n## Trampas\n\n- Sorprender en todo a la vez (género raro, voz rara, estructura rara): no hay nada de donde agarrarse y no se escucha entera.\n- Repetir la sorpresa de la última vez: lo que sorprendió ayer hoy es lo obvio; mira lo que ya tiene en la biblioteca antes de proponer.\n- Fusionar familias que se pisan el ritmo (una clave cubana encima de un bombo electrónico en los cuatro tiempos): no es fusión, es un choque, y el modelo lo resuelve tirando una de las dos.\n\n## Descartado\n\n- Las diez ideas con su probabilidad estimada que devuelve la fuente: aquí se propone una y la alternativa va en un chip. Quien escucha quiere oír algo, no elegir de una tabla."
};
