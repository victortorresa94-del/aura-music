'use client';

/**
 * La marca de aura en bolsillo: los objetos 3D de arcilla, la «a» del logo de
 * verdad, la cabecita de aura y el material (suelo teñido, papel con sombras
 * en capas, cristal con canto de luz). Víctor, 28-nov-2026: «debemos meterle
 * el branding de aura, los iconitos 3D y demás, le falta muchísimo UI UX».
 *
 * Los objetos salen de dos hojas 3×3 hechas con aura Studio (GPT Image 2.5
 * Flare sobre magenta, receta de `aura-project-2/docs/design/iconos-3d/`),
 * recortadas a 256 px sin fondo: lienzo «aura Music de bolsillo · pantallas
 * soñadas». `monedas`, `chat` e `ideas` son copia de los de aura Studio.
 *
 * Reglas que vienen de aura (aura Mejoras, 11-nov-2026): cada objeto sale UNA
 * vez por pantalla y significa UNA cosa; en la barra, objeto y nombre escrito,
 * nunca el objeto solo; un grupo va entero con objetos o entero con glifos.
 * El verde de aura tiñe (halo, foco, punto), nunca rellena un botón: el
 * primario sigue siendo negro (claro en oscuro).
 *
 * Decisión 0031: en bolsillo, que es para quien escucha, la marca de aura
 * manda sobre la regla 3 del estudio («ámbar = la máquina, ni un color más»).
 * El estudio no cambia.
 */

import type { CSSProperties } from 'react';
import type { Momento } from '@/lib/bolsillo/tipos';

export const OBJETOS = [
  'auriculares', 'vinilo', 'sofa', 'recoger', 'domingo', 'saxo', 'diapason', 'dormir', 'correr',
  'microfono', 'corazon', 'casete', 'tocadiscos', 'reloj-de-arena', 'mesa-de-mezclas', 'altavoz', 'paisaje', 'artista',
  'monedas', 'chat', 'ideas',
] as const;

export type NombreObjeto = (typeof OBJETOS)[number];

export const urlDelObjeto = (nombre: NombreObjeto) => `/ilustraciones/music/${nombre}.webp`;

/** Un objeto 3D. Decorativo por defecto: va junto a un texto que ya dice lo mismo. */
export function Objeto({ nombre, tam = 48, alt = '', style, className }: {
  nombre: NombreObjeto;
  tam?: number;
  alt?: string;
  style?: CSSProperties;
  className?: string;
}) {
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={urlDelObjeto(nombre)}
      alt={alt}
      aria-hidden={alt ? undefined : true}
      width={tam}
      height={tam}
      decoding="async"
      draggable={false}
      data-objeto={nombre}
      className={className}
      style={{
        width: tam,
        height: tam,
        objectFit: 'contain',
        flex: 'none',
        userSelect: 'none',
        WebkitUserSelect: 'none',
        filter: 'var(--bm-sombra-objeto)',
        ...style,
      }}
    />
  );
}

/** El objeto sobre su plato: un disco de papel con luz arriba a la izquierda. */
export function ObjetoEnPlato({ nombre, tam = 56, objeto }: { nombre: NombreObjeto; tam?: number; objeto?: number }) {
  return (
    <span
      aria-hidden
      style={{
        width: tam,
        height: tam,
        borderRadius: tam / 2,
        flex: 'none',
        display: 'grid',
        placeItems: 'center',
        background: 'var(--bm-plato)',
        boxShadow: 'var(--bm-plato-sombra)',
      }}
    >
      <Objeto nombre={nombre} tam={objeto ?? Math.round(tam * 0.74)} />
    </span>
  );
}

/* ── Qué objeto va con qué ─────────────────────────────────────────────── */

const POR_OCASION: Record<string, NombreObjeto> = {
  cancion: 'microfono',
  sofa: 'sofa',
  recoger: 'recoger',
  domingo: 'domingo',
  'funky-jazz': 'saxo',
  migrana: 'diapason',
  dormir: 'dormir',
  correr: 'correr',
};

/** El objeto de una ocasión de Crear. */
export function objetoDeOcasion(id: string): NombreObjeto {
  return POR_OCASION[id] ?? 'altavoz';
}

/**
 * Las ocasiones que ya tienen su portada fotográfica (WebP 720×720 en
 * `public/ilustraciones/music/ocasiones/`), como las portadas de las playlists
 * de Spotify. Víctor, 28-nov-2026: «faltan imágenes, no solo iconitos 3D».
 * Una ocasión nueva sin foto enseña su objeto 3D: es el respaldo, no un hueco.
 *
 * Mapa explícito a propósito: así no se pide una foto que no existe (un 404 y
 * un cuadro roto). Las ocho tienen la suya desde el 28-nov-2026; el test de la
 * marca avisa si una foto está en la carpeta y no en el mapa, o al revés.
 */
const FOTO_DE_OCASION: Record<string, string> = {
  cancion: '/ilustraciones/music/ocasiones/cancion.webp',
  sofa: '/ilustraciones/music/ocasiones/sofa.webp',
  recoger: '/ilustraciones/music/ocasiones/recoger.webp',
  domingo: '/ilustraciones/music/ocasiones/domingo.webp',
  'funky-jazz': '/ilustraciones/music/ocasiones/funky-jazz.webp',
  migrana: '/ilustraciones/music/ocasiones/migrana.webp',
  dormir: '/ilustraciones/music/ocasiones/dormir.webp',
  correr: '/ilustraciones/music/ocasiones/correr.webp',
};

/** La foto de una ocasión de Crear, o `null` si aún no la tiene (entonces va su objeto 3D). */
export function fotoDeOcasion(id: string): string | null {
  return Object.prototype.hasOwnProperty.call(FOTO_DE_OCASION, id) ? FOTO_DE_OCASION[id] : null;
}

const POR_MOMENTO: Record<Momento, NombreObjeto> = {
  concentrarme: 'ideas',
  dormir: 'dormir',
  desconectar: 'sofa',
  correr: 'correr',
  'para-alguien': 'corazon',
  sorprendeme: 'altavoz',
};

/** El objeto de un momento (la portada de una ficha cuando no hay otra). */
export function objetoDeMomento(m: Momento | undefined): NombreObjeto {
  return (m && POR_MOMENTO[m]) || 'altavoz';
}

/* ── El logo ───────────────────────────────────────────────────────────── */

// El wordmark oficial de aura (662×185), el mismo PNG que usa aura Studio
// (`aura-studio/src/assets/aura-wordmark-mask.png`), por máscara CSS para
// teñirlo con el color del texto.
const WORDMARK = { url: '/ilustraciones/music/aura-wordmark-mask.png', w: 662, h: 185 };

/** «aura Music»: la palabra de aura de verdad, y «Music» al lado en la letra de la app. */
export function MarcaAuraMusic({ alto = 22 }: { alto?: number }) {
  const ancho = Math.round((WORDMARK.w / WORDMARK.h) * alto);
  return (
    <span style={{ display: 'inline-flex', alignItems: 'baseline', gap: Math.round(alto * 0.3) }} aria-label="aura Music" role="img">
      <span
        aria-hidden
        style={{
          display: 'inline-block',
          width: ancho,
          height: alto,
          backgroundColor: 'currentColor',
          WebkitMaskImage: `url(${WORDMARK.url})`,
          maskImage: `url(${WORDMARK.url})`,
          WebkitMaskSize: '100% 100%',
          maskSize: '100% 100%',
          WebkitMaskRepeat: 'no-repeat',
          maskRepeat: 'no-repeat',
          transform: `translateY(${Math.round(alto * 0.12)}px)`,
        }}
      />
      <span aria-hidden style={{ fontSize: Math.round(alto * 0.86), fontWeight: 450, letterSpacing: '-0.02em', color: 'var(--bm-tinta-media)' }}>
        Music
      </span>
    </span>
  );
}

/** La cara de aura en el chat de Crear: la cabecita de aura Studio. */
export function AvatarAura({ tam = 32 }: { tam?: number }) {
  return (
    <span
      aria-hidden
      style={{
        width: tam,
        height: tam,
        borderRadius: tam / 2,
        flex: 'none',
        display: 'grid',
        placeItems: 'center',
        background: 'var(--bm-plato)',
        boxShadow: 'var(--bm-plato-sombra)',
        overflow: 'hidden',
      }}
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src="/ilustraciones/music/aura.webp" alt="" width={tam} height={tam} style={{ width: tam * 0.92, height: tam * 0.92, objectFit: 'contain' }} />
    </span>
  );
}

/* ── El material ───────────────────────────────────────────────────────── */

/**
 * Los tokens de material de bolsillo (`--bm-*`), en claro y en oscuro.
 * Luz arriba a la izquierda en toda la app; sombras en capas y teñidas del
 * suelo (uiux-app-premium §2.2); cristal con `saturate` siempre junto al blur.
 */
export const MARCA_CSS = `
.bolsillo {
  --bm-suelo: radial-gradient(120% 50% at 20% -8%, rgba(93, 187, 156, 0.18), transparent 62%),
    linear-gradient(180deg, #EEF5F1 0%, #F6F9F7 38%, #FAFBFA 100%);
  --bm-papel: #FFFFFF;
  --bm-rim: inset 0 1px 0 rgba(255, 255, 255, 0.95);
  --bm-e1: 0 1px 1px rgba(20, 40, 33, 0.05), 0 4px 10px -3px rgba(20, 40, 33, 0.08), 0 14px 30px -12px rgba(20, 40, 33, 0.12);
  --bm-e2: 0 1px 2px rgba(20, 40, 33, 0.07), 0 8px 20px -6px rgba(20, 40, 33, 0.12), 0 26px 52px -18px rgba(20, 40, 33, 0.18);
  --bm-e0: 0 1px 1px rgba(20, 40, 33, 0.06);
  --bm-cristal: rgba(255, 255, 255, 0.72);
  --bm-cristal-filtro: blur(22px) saturate(180%);
  --bm-cristal-rim: inset 0 1px 0 rgba(255, 255, 255, 0.9), inset 0 -1px 0 rgba(255, 255, 255, 0.35);
  --bm-activo: rgba(255, 255, 255, 0.94);
  --bm-activo-sombra: 0 1px 2px rgba(20, 40, 33, 0.08), 0 4px 12px -4px rgba(20, 40, 33, 0.14), inset 0 1px 0 #FFFFFF;
  --bm-plato: radial-gradient(circle at 34% 28%, #FFFFFF 0%, #F1F6F3 55%, #E3EDE8 100%);
  --bm-plato-sombra: 0 1px 1px rgba(20, 40, 33, 0.06), 0 6px 14px -6px rgba(20, 40, 33, 0.16), inset 0 1px 0 #FFFFFF;
  --bm-sombra-objeto: drop-shadow(0 6px 9px rgba(20, 40, 33, 0.16));
  --bm-acento: #5DBB9C;
  --bm-acento-suave: rgba(93, 187, 156, 0.16);
  --bm-tinta-media: rgba(17, 17, 20, 0.56);
  --bm-borde: rgba(20, 40, 33, 0.08);
  --bm-primario-sombra: 0 1px 1px rgba(17, 17, 20, 0.2), 0 10px 22px -10px rgba(17, 17, 20, 0.55), inset 0 1px 0 rgba(255, 255, 255, 0.16);
  /* Texto encima de una foto: el velo de abajo y la tinta blanca, igual en claro y en oscuro. */
  --bm-foto-velo: linear-gradient(180deg, rgba(8, 12, 10, 0) 34%, rgba(8, 12, 10, 0.3) 60%, rgba(8, 12, 10, 0.78) 100%);
  --bm-sobre-foto: #FFFFFF;
  --bm-sobre-foto-suave: rgba(255, 255, 255, 0.8);
  --bm-sombra-texto: 0 1px 2px rgba(0, 0, 0, 0.35);
  --bm-foto-sombra: 0 1px 2px rgba(20, 40, 33, 0.08), 0 8px 18px -8px rgba(20, 40, 33, 0.28), 0 22px 40px -22px rgba(20, 40, 33, 0.3);
  /* El escritorio: el panel del raíl y el de la barra de reproducción. */
  --bm-panel: rgba(255, 255, 255, 0.62);
  --bm-panel-rim: inset 0 1px 0 rgba(255, 255, 255, 0.9), inset 0 0 0 1px rgba(20, 40, 33, 0.05);
}
[data-daw-theme='dark'] .bolsillo, .bolsillo [data-daw-theme='dark'] {
  --bm-suelo: radial-gradient(120% 50% at 20% -8%, rgba(93, 187, 156, 0.12), transparent 62%),
    linear-gradient(180deg, #0F1513 0%, #0C0E0D 40%, #0B0B0A 100%);
  --bm-papel: #17191A;
  --bm-rim: inset 0 1px 0 rgba(255, 255, 255, 0.06);
  --bm-e1: 0 1px 1px rgba(0, 0, 0, 0.35), 0 6px 16px -6px rgba(0, 0, 0, 0.45);
  --bm-e2: 0 2px 4px rgba(0, 0, 0, 0.4), 0 14px 34px -10px rgba(0, 0, 0, 0.6);
  --bm-e0: 0 1px 1px rgba(0, 0, 0, 0.4);
  --bm-cristal: rgba(24, 26, 27, 0.74);
  --bm-cristal-rim: inset 0 1px 0 rgba(255, 255, 255, 0.08), inset 0 -1px 0 rgba(255, 255, 255, 0.02);
  --bm-activo: rgba(255, 255, 255, 0.09);
  --bm-activo-sombra: inset 0 1px 0 rgba(255, 255, 255, 0.08);
  --bm-plato: radial-gradient(circle at 34% 28%, #2C3230 0%, #1F2422 60%, #181C1A 100%);
  --bm-plato-sombra: 0 1px 1px rgba(0, 0, 0, 0.4), 0 6px 14px -6px rgba(0, 0, 0, 0.6), inset 0 1px 0 rgba(255, 255, 255, 0.07);
  --bm-sombra-objeto: drop-shadow(0 6px 9px rgba(0, 0, 0, 0.45));
  --bm-acento-suave: rgba(93, 187, 156, 0.14);
  --bm-tinta-media: rgba(245, 244, 242, 0.56);
  --bm-borde: rgba(255, 255, 255, 0.07);
  --bm-primario-sombra: 0 1px 1px rgba(0, 0, 0, 0.4), 0 10px 24px -10px rgba(0, 0, 0, 0.7), inset 0 1px 0 #FFFFFF;
  --bm-foto-sombra: 0 1px 2px rgba(0, 0, 0, 0.4), 0 10px 24px -10px rgba(0, 0, 0, 0.65);
  --bm-panel: rgba(23, 25, 26, 0.66);
  --bm-panel-rim: inset 0 1px 0 rgba(255, 255, 255, 0.06), inset 0 0 0 1px rgba(255, 255, 255, 0.04);
}
.bm-suelo { background: var(--bm-suelo); }
.bm-papel { background: var(--bm-papel); box-shadow: var(--bm-e1), var(--bm-rim); }
.bm-cristal { background: var(--bm-cristal); -webkit-backdrop-filter: var(--bm-cristal-filtro); backdrop-filter: var(--bm-cristal-filtro); box-shadow: var(--bm-e2), var(--bm-cristal-rim); }
@supports not ((backdrop-filter: blur(1px)) or (-webkit-backdrop-filter: blur(1px))) {
  .bm-cristal { background: var(--bm-papel); }
}
@media (prefers-reduced-transparency: reduce) {
  .bm-cristal { background: var(--bm-papel); -webkit-backdrop-filter: none; backdrop-filter: none; }
}
.bm-toque { transition: transform 110ms cubic-bezier(0.23, 1, 0.32, 1), box-shadow 160ms cubic-bezier(0.23, 1, 0.32, 1); }
.bm-toque:active:not(:disabled) { transform: translateY(1px) scale(0.975); box-shadow: var(--bm-e0), var(--bm-rim); }
@media (hover: hover) and (pointer: fine) {
  .bm-toque:hover:not(:disabled) { transform: translateY(-1px); box-shadow: var(--bm-e2), var(--bm-rim); }
}
.bm-panel { background: var(--bm-panel); -webkit-backdrop-filter: var(--bm-cristal-filtro); backdrop-filter: var(--bm-cristal-filtro); box-shadow: var(--bm-e1), var(--bm-panel-rim); }
@media (prefers-reduced-transparency: reduce) {
  .bm-panel { background: var(--bm-papel); -webkit-backdrop-filter: none; backdrop-filter: none; }
}
/* Una foto que se acerca un poco al pasar el ratón: solo con ratón, nunca al tocar. */
.bm-foto img { transition: transform 420ms cubic-bezier(0.23, 1, 0.32, 1); }
@media (hover: hover) and (pointer: fine) {
  .bm-foto:hover img { transform: scale(1.04); }
}
/* El botón de tocar de una tarjeta: con ratón sale al pasar por encima; sin ratón está siempre. */
.bm-tocar-sobre { opacity: 1; transform: none; transition: opacity 160ms cubic-bezier(0.23, 1, 0.32, 1), transform 160ms cubic-bezier(0.23, 1, 0.32, 1); }
@media (hover: hover) and (pointer: fine) {
  .bm-tarjeta .bm-tocar-sobre { opacity: 0; transform: translateY(4px); }
  .bm-tarjeta:hover .bm-tocar-sobre, .bm-tarjeta:focus-within .bm-tocar-sobre, .bm-tocar-sobre[data-suena='si'] { opacity: 1; transform: none; }
}
/* Una fila del raíl del escritorio. */
.bm-fila-rail { transition: background-color 140ms cubic-bezier(0.23, 1, 0.32, 1); }
@media (hover: hover) and (pointer: fine) {
  .bm-fila-rail:hover:not([aria-current='page']) { background-color: var(--daw-fill) !important; }
}
@keyframes bm-respira { 0%, 100% { transform: translateY(0) } 50% { transform: translateY(-3px) } }
@keyframes bm-gira { to { transform: rotate(360deg) } }
.bm-gira { animation: bm-gira 900ms linear infinite; }
.bm-respira { animation: bm-respira 4.5s ease-in-out infinite; }
@media (prefers-reduced-motion: reduce) {
  .bm-toque:active:not(:disabled), .bm-toque:hover:not(:disabled) { transform: none; }
  .bm-respira, .bm-gira { animation: none; }
  .bm-foto:hover img { transform: none; }
}
`;
