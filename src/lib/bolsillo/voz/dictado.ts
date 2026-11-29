/**
 * Pedirle la canción a aura HABLANDO (fase 5a del plan del siguiente nivel:
 * primero dictar, después la llamada en tiempo real). Víctor, 28-nov-2026:
 * «poder hablarle y pedirle la canción en conversación».
 *
 * Usa el reconocimiento de voz del propio navegador (Web Speech API): gratis,
 * sin servidor y sin enviar el audio a ningún proveedor nuestro. En Safari de
 * iPhone existe con prefijo (`webkitSpeechRecognition`) desde iOS 14.5; en
 * Firefox no existe y el botón no se enseña.
 *
 * PURO salvo `crearDictado`, que recibe el constructor del navegador: así se
 * prueba sin navegador.
 */

/** Lo mínimo que usamos de `SpeechRecognition` (el tipo no viene en todas las libs de TS). */
export interface ReconocedorDeVoz {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  maxAlternatives: number;
  onresult: ((e: { resultIndex: number; results: ArrayLike<ArrayLike<{ transcript: string }> & { isFinal: boolean }> }) => void) | null;
  onerror: ((e: { error?: string }) => void) | null;
  onend: (() => void) | null;
  start(): void;
  stop(): void;
  abort(): void;
}

export type ConstructorDeReconocedor = new () => ReconocedorDeVoz;

/** El constructor del navegador, si lo hay. */
export function reconocedorDelNavegador(w: unknown = typeof window !== 'undefined' ? window : undefined): ConstructorDeReconocedor | null {
  if (!w || typeof w !== 'object') return null;
  const v = w as { SpeechRecognition?: unknown; webkitSpeechRecognition?: unknown };
  const C = v.SpeechRecognition ?? v.webkitSpeechRecognition;
  return typeof C === 'function' ? (C as ConstructorDeReconocedor) : null;
}

/** Lo que el error del navegador significa, dicho para la persona. null = no hace falta decir nada. */
export function motivoDelError(error: string | undefined): string | null {
  switch (error) {
    case 'not-allowed':
    case 'service-not-allowed':
      return 'Sin permiso para el micrófono. Actívalo en los ajustes del navegador.';
    case 'audio-capture':
      return 'No encuentro el micrófono.';
    case 'network':
      return 'El dictado necesita red. Escríbemelo.';
    case 'no-speech':
      return 'No te he oído. Prueba otra vez, más cerca.';
    case 'aborted':
      return null;
    default:
      return error ? 'El dictado ha fallado. Escríbemelo.' : null;
  }
}

/** Junta lo reconocido: lo definitivo más lo que aún se está oyendo. */
export function textoReconocido(
  results: ArrayLike<ArrayLike<{ transcript: string }> & { isFinal: boolean }>,
): { definitivo: string; provisional: string } {
  let definitivo = '';
  let provisional = '';
  for (let i = 0; i < results.length; i++) {
    const r = results[i];
    const t = r[0]?.transcript ?? '';
    if (r.isFinal) definitivo += t;
    else provisional += t;
  }
  return { definitivo: definitivo.replace(/\s+/g, ' ').trim(), provisional: provisional.replace(/\s+/g, ' ').trim() };
}

export interface Dictado {
  empezar(): void;
  /** Deja de escuchar y entrega lo oído (`alTerminar`). */
  parar(): void;
  /** Deja de escuchar SIN entregar nada: lo oído ya se mandó a mano, o la pantalla se va. */
  cancelar(): void;
}

/**
 * Un dictado: va contando lo que oye (`alOir`, con lo provisional para que se
 * vea escribir) y al terminar entrega el texto definitivo (`alTerminar`). Se
 * para solo cuando dejas de hablar (`continuous: false`): pedir una canción es
 * una frase o dos.
 */
export function crearDictado(
  C: ConstructorDeReconocedor,
  o: {
    idioma?: string;
    alOir: (texto: string) => void;
    alTerminar: (texto: string) => void;
    alFallar: (motivo: string) => void;
  },
): Dictado {
  let r: ReconocedorDeVoz | null = null;
  let ultimo = '';
  const cancelar = () => {
    const rec = r;
    r = null;
    if (!rec) return;
    // Fuera los manejadores ANTES de abortar: si no, `onend` entregaba lo oído y la frase se
    // mandaba dos veces (Enter a mitad de dictado) o desde una pantalla ya cerrada.
    rec.onresult = null;
    rec.onerror = null;
    rec.onend = null;
    rec.abort();
  };
  return {
    empezar() {
      cancelar();
      ultimo = '';
      const rec = new C();
      rec.lang = o.idioma ?? 'es-ES';
      rec.continuous = false;
      rec.interimResults = true;
      rec.maxAlternatives = 1;
      rec.onresult = (e) => {
        const { definitivo, provisional } = textoReconocido(e.results);
        ultimo = [definitivo, provisional].filter(Boolean).join(' ');
        o.alOir(ultimo);
      };
      rec.onerror = (e) => {
        const motivo = motivoDelError(e.error);
        if (motivo) o.alFallar(motivo);
      };
      rec.onend = () => {
        if (r === rec) r = null;
        o.alTerminar(ultimo.trim());
      };
      r = rec;
      try {
        rec.start();
      } catch {
        r = null;
        o.alFallar('El dictado ha fallado. Escríbemelo.');
      }
    },
    parar() {
      r?.stop();
    },
    cancelar,
  };
}
