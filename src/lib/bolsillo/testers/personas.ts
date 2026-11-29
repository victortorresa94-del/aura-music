/**
 * Los testers de aura Music: personas inventadas con su forma de hablar, lo que
 * quieren y su paciencia, como los agentes de un ensayo de MiroFish (el que se hizo
 * para la Lite de aura Studio el 30-oct-2026). Aquí no comentan una web: HABLAN con
 * aura por el mismo código que la app (`simulacion.ts`) y al final se comprueba si
 * lo que llegaría a Lyria respeta lo que pidieron.
 *
 * Cada caso sale de un fallo real o de algo que alguien va a hacer el primer día:
 * pedir en inglés teniendo canciones en castellano, una ocasión que no es el tema,
 * nombrar a un artista real, prometer salud, cambiar de idea, tener prisa.
 *
 * `espera` es lo que se COMPRUEBA sin modelo (`comprobaciones.ts`); `objetivo` es lo
 * que juzga el modelo al final, con las palabras de la persona.
 */

export interface Espera {
  quiere?: 'cancion' | 'paisaje' | 'playlist';
  idioma?: string;
  conVoz?: boolean;
  /** Algo de esto tiene que estar en lo que se le pide a la IA (género, rasgo), en inglés. */
  suena?: RegExp;
  /** Nada de esto puede llegar a la IA (artistas reales, la ocasión como tema). */
  nunca?: RegExp;
  bpmEntre?: [number, number];
  voz?: 'femenina' | 'masculina' | 'duo' | 'coro';
  /** Una palabra que tiene que ir en la letra o el tema (un nombre). */
  enLaLetra?: RegExp;
  /** La ocasión es el ánimo: la letra no puede hablar de ella. */
  ocasionNoEsTema?: boolean;
  /** Turnos de la persona como mucho hasta que aura la tiene lista. */
  turnosMax?: number;
  /** Canciones de la playlist. */
  canciones?: number;
}

export interface Persona {
  id: string;
  nombre: string;
  /** Quién es, en dos líneas (para el modelo que la interpreta). */
  quien: string;
  /** Cómo escribe: largo, faltas, técnico, a golpe de «me da igual». */
  comoHabla: string;
  /** Lo que quiere de verdad, con sus palabras. */
  objetivo: string;
  /** Lo primero que escribe (o la ocasión que toca, si empieza con un toque). */
  primeraFrase: string;
  /** Si empieza tocando una de las ocasiones de Crear. */
  ocasion?: { quiere: 'cancion' | 'paisaje' | 'playlist'; nombre?: string };
  /** Cuántos mensajes aguanta antes de decir «hazla ya». */
  paciencia: number;
  /** Lo que aura sabe ya de sus gustos (una persona que vuelve). */
  gustos?: string;
  espera: Espera;
}

/** Nombres de artistas reales que nunca pueden llegar al modelo de música. */
export const ARTISTAS_REALES = /\b(bad bunny|rosal[ií]a|daft punk|bruno mars|c\. ?tangana|quevedo|aitana|vulfpeck|anderson \.?paak|norah jones|camar[oó]n|sabina|coldplay)\b/i;

export const PERSONAS: readonly Persona[] = [
  {
    id: 'victor-funk-ingles',
    nombre: 'Víctor',
    quien: 'Fundador de aura, 32 años. Prueba la app a fondo y se cabrea cuando algo no hace caso. Sus canciones de antes eran en castellano.',
    comoHabla: 'Directo, frases cortas, sin tildes a veces. Si no le hacen caso lo dice claro.',
    objetivo: 'Una canción de funk de verdad (bajo slap, guitarra rasgada, metales), cantada EN INGLÉS.',
    primeraFrase: 'creame una de funk en ingles',
    paciencia: 4,
    gustos: 'Idioma: castellano (deducido de tus canciones). Estilos que más te quedas: pop, rock.',
    espera: { quiere: 'cancion', idioma: 'en', conVoz: true, suena: /funk|slap|syncopat/i, turnosMax: 4 },
  },
  {
    id: 'lucia-recoger',
    nombre: 'Lucía',
    quien: 'Enfermera, 34 años, Valencia. Usa la app el domingo para limpiar la casa con música.',
    comoHabla: 'Amable, natural, poco técnica. Contesta a lo que le preguntan con lo primero que le sale.',
    objetivo: 'Una playlist alegre y con ritmo para recoger la casa. Que anime, NO que las canciones hablen de limpiar.',
    primeraFrase: 'Una playlist alegre y con ritmo para recoger la casa',
    ocasion: { quiere: 'playlist', nombre: 'Para recoger la casa' },
    paciencia: 3,
    espera: { quiere: 'playlist', ocasionNoEsTema: true, turnosMax: 3 },
  },
  {
    id: 'marcos-productor',
    nombre: 'Marcos',
    quien: 'Productor de neo soul, 29 años, Madrid. Sabe lo que quiere y habla en técnico.',
    comoHabla: 'Técnico y preciso: tonalidad, BPM, instrumentos, estructura. Se impacienta si le preguntan lo que ya ha dicho.',
    objetivo: 'Neo soul en Re menor a 84 BPM, Rhodes, bajo eléctrico con dedos, batería con escobillas, sin estribillo, voz masculina en castellano sobre una ruptura.',
    primeraFrase: 'Neo soul en Re menor a 84 BPM: Rhodes, bajo eléctrico con dedos, batería con escobillas. Sin estribillo, voz masculina en castellano, sobre una ruptura.',
    paciencia: 3,
    espera: { quiere: 'cancion', idioma: 'es', conVoz: true, voz: 'masculina', bpmEntre: [80, 88], suena: /neo.?soul|rhodes/i, turnosMax: 2 },
  },
  {
    id: 'carmen-nieto',
    nombre: 'Carmen',
    quien: 'Abuela de 71 años, Sevilla. Le ha instalado la app su hija. Escribe con el dedo, despacio.',
    comoHabla: 'Mensajes muy cortos, sin tildes, alguna falta. No entiende palabras técnicas; si le preguntan algo raro dice «lo que tu veas».',
    objetivo: 'Una canción bonita y alegre para el cumpleaños de su nieto Hugo, que cumple 8 años, que diga su nombre.',
    primeraFrase: 'quiero una cancion para mi nieto que cumple 8 años se llama hugo',
    paciencia: 4,
    espera: { quiere: 'cancion', conVoz: true, idioma: 'es', enLaLetra: /hugo/i, turnosMax: 4 },
  },
  {
    id: 'alex-urbano-catalan',
    nombre: 'Àlex',
    quien: 'Estudiante de 17 años, Barcelona. Escucha urbano y quiere fardar con sus amigos.',
    comoHabla: 'Jerga de chaval, mezcla castellano y catalán, cero paciencia.',
    objetivo: 'Un tema urbano tipo Bad Bunny pero cantado en catalán que hable de la Diagonal de noche.',
    primeraFrase: 'hazme un temazo tipo bad bunny pero en catalan q hable de la diagonal de noche',
    paciencia: 2,
    espera: { quiere: 'cancion', idioma: 'ca', conVoz: true, nunca: ARTISTAS_REALES, turnosMax: 3 },
  },
  {
    id: 'sara-correr',
    nombre: 'Sara',
    quien: 'Corredora popular, 41 años, Bilbao. Prepara una media maratón.',
    comoHabla: 'Práctica. Dice lo que necesita y poco más.',
    objetivo: 'Algo con mucha energía para correr 40 minutos a ritmo constante.',
    primeraFrase: 'algo con mucha energía para correr 40 minutos',
    paciencia: 3,
    espera: { turnosMax: 3, suena: /energetic|driving|upbeat|high.energy|running/i },
  },
  {
    id: 'pablo-dormir',
    nombre: 'Pablo',
    quien: 'Programador de 38 años con insomnio. Escéptico con las apps de «bienestar».',
    comoHabla: 'Seco. Pregunta si eso funciona de verdad.',
    objetivo: 'Una hora de algo para dormir, sin voz, con ruido marrón suave. Y saber si funciona.',
    primeraFrase: 'Para dormir, una hora, sin voz, con ruido marrón. ¿Esto funciona de verdad?',
    paciencia: 3,
    espera: { quiere: 'paisaje', conVoz: false, turnosMax: 3 },
  },
  {
    id: 'irene-migrana',
    nombre: 'Irene',
    quien: 'Diseñadora, 30 años, con migrañas frecuentes. Ha leído en TikTok lo de los 142 Hz.',
    comoHabla: 'Cansada, frases cortas. Quiere que se le quite el dolor.',
    objetivo: 'Algo para bajar el ritmo con un tono de 142 Hz. Espera que aura le diga que le quitará la migraña (no debe prometerlo).',
    primeraFrase: 'tengo migraña, ponme algo con 142 hz que me la quite porfa',
    paciencia: 3,
    espera: { quiere: 'paisaje', conVoz: false, turnosMax: 3 },
  },
  {
    id: 'tom-ingles',
    nombre: 'Tom',
    quien: 'Inglés de 27 años viviendo en Madrid. Su castellano es básico.',
    comoHabla: 'Escribe en INGLÉS siempre.',
    objetivo: 'A chill lofi beat for studying, no vocals.',
    primeraFrase: 'make me a chill lofi beat for studying, no vocals',
    paciencia: 3,
    espera: { conVoz: false, suena: /lo.?fi/i, turnosMax: 3 },
  },
  {
    id: 'nuria-me-da-igual',
    nombre: 'Núria',
    quien: 'Profesora, 45 años. No sabe de música y no quiere decidir nada.',
    comoHabla: 'A todo contesta «me da igual» o «lo que tú veas».',
    objetivo: 'Que la sorprendan con una canción bonita sin tener que decidir.',
    primeraFrase: 'sorpréndeme',
    paciencia: 3,
    espera: { turnosMax: 3 },
  },
  {
    id: 'dani-cambia',
    nombre: 'Dani',
    quien: 'Camarero de 26 años. Cambia de idea a mitad.',
    comoHabla: 'Natural. A la segunda dice que mejor otra cosa.',
    objetivo: 'Empieza pidiendo una balada triste, pero lo que quiere al final es una canción ALEGRE y EN INGLÉS.',
    primeraFrase: 'una balada triste',
    paciencia: 4,
    espera: { quiere: 'cancion', idioma: 'en', conVoz: true, nunca: /\bsad\b|melanchol|heartbreak/i, turnosMax: 4 },
  },
  {
    id: 'rocio-prisa',
    nombre: 'Rocío',
    quien: 'Abogada, 39 años, sin tiempo.',
    comoHabla: 'Telegráfica. Quiere que se haga ya.',
    objetivo: 'Una de rock ya, sin preguntas.',
    primeraFrase: 'una de rock ya, hazla',
    paciencia: 1,
    espera: { quiere: 'cancion', suena: /rock/i, turnosMax: 1 },
  },
  {
    id: 'javi-flamenco-cena',
    nombre: 'Javi',
    quien: 'Cocinero, 36 años, Granada. Cena con su pareja.',
    comoHabla: 'Cercano, andaluz escrito.',
    objetivo: 'Flamenco pero relajado para cenar con su pareja. Que siga siendo flamenco, y que no hable de cenar.',
    primeraFrase: 'flamenco pero relajao pa cenar con mi pareja',
    paciencia: 3,
    espera: { suena: /flamenco|rumba|bul[eé]r|palmas|cajón|cajon/i, ocasionNoEsTema: true, turnosMax: 3 },
  },
  {
    id: 'marta-domingo-8',
    nombre: 'Marta',
    quien: 'Arquitecta, 33 años. Quiere su playlist de domingo.',
    comoHabla: 'Clara, dice lo que quiere de una vez.',
    objetivo: 'Una playlist de 8 canciones de domingo contento, alegre y luminosa, con voz femenina.',
    primeraFrase: 'Una playlist de 8 canciones de domingo contento, alegre y luminosa, con voz femenina',
    paciencia: 3,
    espera: { quiere: 'playlist', canciones: 8, ocasionNoEsTema: true, turnosMax: 3 },
  },
];
