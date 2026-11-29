/**
 * El cerebro de música: lo que aura va sabiendo de tus gustos, en datos.
 *
 * Víctor, 28-nov-2026: «que esté conectado al Brain para que sepa sobre mí y
 * sobre mis gustos; que tenga su propio Brain de música… aura debe ir
 * aprendiendo sobre mis gustos e ir añadiendo aprendizajes». Plan:
 * docs/PLAN-AURA-MUSIC-SIGUIENTE-NIVEL.md §4.a (F1, primera versión LOCAL).
 *
 * Cuatro cajones de los cinco del plan (el quinto, tus artistas, ya vive en
 * `artistas/`): gustos, lo que haces, momentos y lecciones. Todo con su origen
 * escrito (lo dijiste tú o lo dedujo aura) y con sus PRUEBAS: cada cosa que lo
 * sostiene cuenta una vez, así soñar dos veces lo mismo no suma dos veces y
 * borrar una canción borra lo que se sacó de ella.
 *
 * Datos planos: se guardan tal cual en IndexedDB (y, si un día se decide, en
 * `users/{uid}/auraMusic/cerebro`). Sin funciones ni clases.
 */

import type { TipoDeVoz } from '../tipos';

/** De dónde sale: lo dijiste tú (en la charla) o lo dedujo aura (de lo que haces). */
export type Origen = 'dicho' | 'deducido';

/**
 * La regla de aprender (simplificada de `aura-studio/api/_aprendeRegla.ts`):
 * dicho como regla o repetido (2 pruebas) → activa; una vez → propuesta; 90
 * días sin uso → dormida. Lo que se borra no vuelve (`vetadas`). El estado no
 * se guarda: se calcula (`estadoDe`), así dormirse no necesita ningún cron.
 */
export type EstadoApunte = 'activa' | 'propuesta' | 'dormida';

export type TipoGusto = 'estilo' | 'epoca' | 'instrumento' | 'voz' | 'idioma' | 'nunca';

/**
 * De qué sale una lección: cómo la retocas («la pides más lenta»), con qué te
 * quedas en un momento, qué te saltas y qué descartas.
 */
export type TipoLeccion = 'retoque' | 'queda' | 'salta' | 'descarta';

export interface Apunte {
  /** Estable: lo que identifica la cosa aprendida. Es lo que se veta al borrar. */
  clave: string;
  /** Cómo se enseña y cómo viaja a la charla, en castellano. */
  texto: string;
  origen: Origen;
  /**
   * Las pruebas distintas que lo sostienen: `charla:<conversación>`, `can:<id>`
   * (te la quedaste), `ret:<id>` (la retocaste), `esc:<id>` (la repites),
   * `salto:<id>`, `des:<id>`. Cada una cuenta una vez.
   */
  pruebas: string[];
  /** Lo dijiste como regla («nunca», «siempre», «odio», «me encanta»): basta una vez. */
  regla?: boolean;
  /** «Sí, es así»: lo confirmaste tú. */
  confirmada?: boolean;
  primeraVez: number;
  /** La última vez que algo lo tocó (una prueba nueva o la misma otra vez). Sin tocarse 90 días, duerme. */
  ultimaVez: number;
}

export interface Gusto extends Apunte {
  tipo: TipoGusto;
}

export interface Leccion extends Apunte {
  tipo: TipoLeccion;
  /** El momento al que se refiere, si es de uno («para dormir la pides más lenta»). */
  momento?: string;
  /** De qué habla: el género («lo-fi») o el retoque («lenta»). Para ver si choca con un gusto. */
  sobre?: string;
}

/** La receta que te funcionó en un momento: la última que te quedaste para él. Solo rasgos, nunca el título ni tu frase. */
export interface RecetaQueFunciono {
  cancionId: string;
  estilo?: string;
  bpm?: number;
  conVoz?: boolean;
  voz?: TipoDeVoz;
  idioma?: string;
  energia?: number;
  en: number;
}

/** Un momento tuyo: dormir, currar, limpiar la casa… con cuándo lo sueles pedir y lo que te funcionó. */
export interface MomentoMusical {
  /** `momento:limpiar`: lo que se veta al borrarlo. */
  clave: string;
  /** `limpiar`, `dormir`, `concentrarme`… (ver `momentos.ts`). */
  momento: string;
  /** Cómo se dice: «limpiar la casa». */
  nombre: string;
  origen: Origen;
  pruebas: string[];
  /** Cuántas veces lo has pedido a cada hora del día (24 casillas, hora del móvil). */
  horas: number[];
  /** Y cada día de la semana (7 casillas, 0 = domingo). */
  dias: number[];
  receta?: RecetaQueFunciono;
  primeraVez: number;
  ultimaVez: number;
}

export type TipoHecho = 'charla' | 'quedarme' | 'retoque' | 'descarte';

/** Una cosa que hiciste (el cajón «lo que haces»). Sin títulos ni frases: rasgos y el motivo del retoque. */
export interface Hecho {
  tipo: TipoHecho;
  en: number;
  cancionId?: string;
  /** La conversación de la charla, para no apuntar un turno por mensaje. */
  conversacion?: string;
  momento?: string;
  estilo?: string;
  /** El motivo de un retoque: «Más lenta», «Sin voz». */
  cambio?: string;
}

/** Lo que has escuchado de una canción: cuántas veces, cuántas entera, cuántas la saltaste. */
export interface Escuchas {
  veces: number;
  enteras: number;
  saltos: number;
  ultima: number;
  estilo?: string;
  momento?: string;
}

export interface CerebroMusical {
  /** Un solo registro en el almacén. */
  id: 'cerebro';
  version: 1;
  gustos: Gusto[];
  /** Lo que haces: lo último primero. */
  hechos: Hecho[];
  /** Lo que escuchas, por canción. */
  escuchas: Record<string, Escuchas>;
  momentos: MomentoMusical[];
  lecciones: Leccion[];
  /** Las claves de lo que borraste o dijiste que no: no vuelven solas. */
  vetadas: string[];
  actualizadoEn: number;
}

/** Los rasgos de una receta que puede usar el cerebro. Ya limpios: ni salud, ni artistas, ni tu frase. */
export interface Rasgos {
  /** Los géneros que nombra, en castellano («flamenco», «bossa nova»). */
  generos: string[];
  epocas: string[];
  instrumentos: string[];
  /** El estilo en una línea, para «la receta que funcionó». */
  estilo?: string;
  momento?: string;
  conVoz?: boolean;
  voz?: TipoDeVoz;
  idioma?: string;
  bpm?: number;
  energia?: number;
  /** Canción o paisaje: la voz y el idioma solo cuentan en una canción. */
  tipo?: 'cancion' | 'paisaje';
}
