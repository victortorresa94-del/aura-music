'use client';

/**
 * El kit de pantalla de bolsillo. Todas las pantallas se hacen con estas
 * piezas, para que el reproductor, una fila o un botón se vean igual en todas
 * partes (asiento de Encore del equipo Spotify).
 *
 * Reglas de la casa: estilos en línea con los tokens `T.*`, nunca colores
 * literales en la interfaz; el primario es negro (claro en oscuro); el verde
 * de aura solo es acento (lo que suena, lo que acaba de hacer la máquina);
 * rojo, nunca: aquí no se graba. La portada es la única excepción: es arte,
 * no interfaz, y sale de una semilla.
 */

import type { CSSProperties, DragEvent, ReactNode } from 'react';
import { CaretLeft } from '@phosphor-icons/react';
import { T, haptic } from '@/components/daw/theme';
import { textoCreditos } from '@/lib/bolsillo/precios';
import { empezarArrastre } from '@/lib/bolsillo/arrastrar';
import type { Portada as DatosPortada } from '@/lib/bolsillo/tipos';
import { ObjetoEnPlato, type NombreObjeto } from './marca';

const reset: CSSProperties = {
  appearance: 'none',
  border: 'none',
  background: 'none',
  padding: 0,
  margin: 0,
  font: 'inherit',
  color: 'inherit',
  textAlign: 'inherit',
  cursor: 'pointer',
};

/* ── Portada ──────────────────────────────────────────────────────────── */

/** Un generador pequeño y estable: la misma semilla, la misma portada. */
function azar(semilla: number) {
  let s = semilla >>> 0 || 1;
  return () => {
    s ^= s << 13;
    s ^= s >>> 17;
    s ^= s << 5;
    return ((s >>> 0) % 10000) / 10000;
  };
}

/**
 * Portada generativa: tres manchas de color apagado sobre un fondo que casa.
 * Gratis, instantánea y distinta por canción. Los tonos van apagados (poca
 * saturación) para que la pantalla siga siendo casi monocroma.
 */
export function Portada({ portada, tam = 56, radio, titulo }: { portada: DatosPortada; tam?: number | string; radio?: number; titulo?: string }) {
  const r = radio ?? (typeof tam === 'number' ? Math.max(6, Math.round(tam * 0.12)) : 12);
  if (portada.tipo === 'imagen') {
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img
        src={portada.url}
        alt={titulo ? `Portada de ${titulo}` : ''}
        style={{ width: tam, height: tam, borderRadius: r, objectFit: 'cover', flexShrink: 0, display: 'block' }}
      />
    );
  }
  const a = azar(portada.semilla);
  const tono = Math.floor(a() * 360);
  const fondo = `hsl(${tono} 18% 86%)`;
  const manchas = [0, 1, 2].map((i) => ({
    x: 15 + a() * 70,
    y: 15 + a() * 70,
    r: 28 + a() * 34,
    color: `hsl(${(tono + 40 * i + Math.floor(a() * 60)) % 360} ${22 + a() * 18}% ${48 + a() * 22}%)`,
  }));
  return (
    <svg
      viewBox="0 0 100 100"
      role={titulo ? 'img' : undefined}
      aria-label={titulo ? `Portada de ${titulo}` : undefined}
      aria-hidden={titulo ? undefined : true}
      style={{ width: tam, height: tam, borderRadius: r, flexShrink: 0, display: 'block' }}
    >
      <defs>
        <filter id={`borroso-${portada.semilla}`} x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation="9" />
        </filter>
      </defs>
      <rect width="100" height="100" fill={fondo} />
      <g filter={`url(#borroso-${portada.semilla})`}>
        {manchas.map((m, i) => (
          <circle key={i} cx={m.x} cy={m.y} r={m.r} fill={m.color} opacity={0.85} />
        ))}
      </g>
    </svg>
  );
}

/* ── Botones ──────────────────────────────────────────────────────────── */

/**
 * El principal: negro (claro en oscuro). Si cuesta, el precio va DENTRO del
 * botón: el botón con el precio es el sí.
 */
export function BotonPrincipal({
  children,
  onClick,
  creditos,
  disabled,
  full = true,
}: {
  children: ReactNode;
  onClick?: () => void;
  creditos?: number;
  disabled?: boolean;
  full?: boolean;
}) {
  return (
    <button
      type="button"
      className="daw-press daw-sink"
      disabled={disabled}
      onClick={() => {
        if (disabled) return;
        haptic(10);
        onClick?.();
      }}
      style={{
        ...reset,
        width: full ? '100%' : undefined,
        minHeight: 52,
        display: 'inline-flex',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 10,
        padding: '0 22px',
        borderRadius: 18,
        background: T.text,
        color: T.inverse,
        boxShadow: 'var(--bm-primario-sombra)',
        fontSize: 16,
        fontWeight: 600,
        letterSpacing: '-0.01em',
        opacity: disabled ? 0.4 : 1,
        cursor: disabled ? 'default' : 'pointer',
      }}
    >
      <span>{children}</span>
      {creditos !== undefined ? (
        <span style={{ fontWeight: 500, opacity: 0.72, fontVariantNumeric: 'tabular-nums' }}>· {textoCreditos(creditos)}</span>
      ) : null}
    </button>
  );
}

/** El secundario: relleno neutro. */
export function BotonSecundario({
  children,
  onClick,
  disabled,
  full,
  creditos,
}: {
  children: ReactNode;
  onClick?: () => void;
  disabled?: boolean;
  full?: boolean;
  creditos?: number;
}) {
  return (
    <button
      type="button"
      className="daw-press daw-hover"
      disabled={disabled}
      onClick={() => {
        if (disabled) return;
        haptic(8);
        onClick?.();
      }}
      style={{
        ...reset,
        width: full ? '100%' : undefined,
        minHeight: 44,
        display: 'inline-flex',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 8,
        padding: '0 16px',
        borderRadius: 16,
        background: 'var(--bm-papel)',
        boxShadow: 'var(--bm-e1), var(--bm-rim)',
        fontSize: 15,
        fontWeight: 500,
        opacity: disabled ? 0.4 : 1,
        cursor: disabled ? 'default' : 'pointer',
      }}
    >
      <span>{children}</span>
      {creditos !== undefined ? <span style={{ color: T.dim, fontVariantNumeric: 'tabular-nums' }}>· {textoCreditos(creditos)}</span> : null}
    </button>
  );
}

/** Un chip: una respuesta de un toque. Elegido = sube (blanco con sombra), no cambia de color. */
export function Chip({
  children,
  elegido,
  onClick,
  disabled,
}: {
  children: ReactNode;
  elegido?: boolean;
  onClick?: () => void;
  disabled?: boolean;
}) {
  return (
    <button
      type="button"
      className="daw-press"
      aria-pressed={elegido}
      disabled={disabled}
      onClick={() => {
        if (disabled) return;
        haptic(6);
        onClick?.();
      }}
      style={{
        ...reset,
        minHeight: 42,
        padding: '0 16px',
        borderRadius: 999,
        display: 'inline-flex',
        alignItems: 'center',
        gap: 6,
        whiteSpace: 'nowrap',
        fontSize: 15,
        fontWeight: elegido ? 600 : 500,
        background: 'var(--bm-papel)',
        boxShadow: elegido ? 'var(--bm-e2), var(--bm-rim), inset 0 0 0 1.5px var(--bm-acento)' : 'var(--bm-e1), var(--bm-rim)',
        opacity: disabled ? 0.4 : 1,
      }}
    >
      {children}
    </button>
  );
}

/** Fila de chips que se desliza de lado si no cabe. */
export function FilaChips({ children }: { children: ReactNode }) {
  return (
    <div style={{ display: 'flex', gap: 8, overflowX: 'auto', overflowY: 'hidden', paddingBottom: 2, scrollbarWidth: 'none' }}>
      {children}
    </div>
  );
}

/* ── Estructura de una pantalla ───────────────────────────────────────── */

/** La cabecera de una pantalla: título grande y, si se puede volver, «‹». */
export function Cabecera({
  titulo,
  subtitulo,
  onAtras,
  acciones,
  objeto,
}: {
  titulo: string;
  subtitulo?: string;
  onAtras?: () => void;
  acciones?: ReactNode;
  /** El objeto 3D de la pantalla, junto al título. */
  objeto?: NombreObjeto;
}) {
  return (
    <header style={{ padding: '12px 0 16px', display: 'flex', flexDirection: 'column', gap: 6 }}>
      {onAtras || acciones ? (
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', minHeight: 44 }}>
          {onAtras ? (
            <button
              type="button"
              className="daw-press"
              onClick={onAtras}
              aria-label="Volver"
              style={{ ...reset, width: 44, height: 44, marginLeft: -10, display: 'grid', placeItems: 'center', borderRadius: 12 }}
            >
              <CaretLeft size={22} weight="bold" color={T.text} />
            </button>
          ) : (
            <span />
          )}
          <div style={{ display: 'flex', gap: 4 }}>{acciones}</div>
        </div>
      ) : null}
      <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
        {objeto ? <ObjetoEnPlato nombre={objeto} tam={56} /> : null}
        <h1 style={{ fontSize: 28, fontWeight: 650, letterSpacing: '-0.03em', lineHeight: 1.1, color: T.text, minWidth: 0 }}>{titulo}</h1>
      </div>
      {subtitulo ? <p style={{ fontSize: 15, color: T.dim, lineHeight: 1.4 }}>{subtitulo}</p> : null}
    </header>
  );
}

/** Un bloque con título dentro de una pantalla. */
export function Seccion({ titulo, accion, children }: { titulo: string; accion?: ReactNode; children: ReactNode }) {
  return (
    <section style={{ display: 'flex', flexDirection: 'column', gap: 10, marginTop: 24 }}>
      <div style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between', gap: 12 }}>
        <h2 style={{ fontSize: 19, fontWeight: 650, letterSpacing: '-0.02em', color: T.text }}>{titulo}</h2>
        {accion}
      </div>
      {children}
    </section>
  );
}

/** Papel: el sitio del trabajo. */
export function Tarjeta({ children, style }: { children: ReactNode; style?: CSSProperties }) {
  return (
    <div className="bm-papel" style={{ borderRadius: 22, padding: 16, ...style }}>{children}</div>
  );
}

/** Una fila de lista: portada, título, debajo una línea, y algo a la derecha. */
export function Fila({
  portada,
  titulo,
  linea,
  derecha,
  onClick,
  activa,
  cancionId,
}: {
  portada?: DatosPortada;
  titulo: string;
  linea?: string;
  derecha?: ReactNode;
  onClick?: () => void;
  /** Lo que está sonando: el título va en el verde de aura. */
  activa?: boolean;
  /** Si es una canción: se puede arrastrar a una playlist o un artista de «Tu biblioteca». */
  cancionId?: string;
}) {
  return (
    <div
      style={{ display: 'flex', alignItems: 'center', gap: 12, minHeight: 64 }}
      {...(cancionId ? { draggable: true, onDragStart: (e: DragEvent) => empezarArrastre(e, cancionId, titulo) } : {})}
    >
      <button
        type="button"
        className="daw-press"
        onClick={onClick}
        style={{ ...reset, flex: 1, minWidth: 0, display: 'flex', alignItems: 'center', gap: 12, padding: '6px 0' }}
      >
        {portada ? <Portada portada={portada} tam={52} /> : null}
        <span style={{ minWidth: 0, display: 'flex', flexDirection: 'column', gap: 2 }}>
          <span
            style={{
              fontSize: 16,
              fontWeight: 550,
              color: activa ? T.ai : T.text,
              overflow: 'hidden',
              textOverflow: 'ellipsis',
              whiteSpace: 'nowrap',
            }}
          >
            {titulo}
          </span>
          {linea ? (
            <span style={{ fontSize: 14, color: T.dim, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
              {linea}
            </span>
          ) : null}
        </span>
      </button>
      {derecha}
    </div>
  );
}

/**
 * Una tarjeta de portada para las rejillas del escritorio (Inicio, Biblioteca),
 * como las de Spotify: portada cuadrada (redonda si es un artista), el título y
 * una línea. Al pasar el ratón se ilumina y sale `accion` (p. ej. «Abrir»)
 * encima de la portada; sin ratón, `accion` está siempre.
 */
export function TarjetaPortada({
  portada,
  titulo,
  linea,
  onClick,
  onDoubleClick,
  redonda,
  activa,
  accion,
  cancionId,
}: {
  portada: DatosPortada;
  titulo: string;
  linea?: string;
  onClick?: () => void;
  onDoubleClick?: () => void;
  redonda?: boolean;
  /** Lo que está sonando: el título va en el verde de aura. */
  activa?: boolean;
  /** Un botón pequeño encima de la portada (arriba a la derecha). */
  accion?: ReactNode;
  /** Si es una canción: se puede arrastrar a una playlist o un artista de «Tu biblioteca». */
  cancionId?: string;
}) {
  return (
    <div
      className="bm-tarjeta"
      style={{ position: 'relative', minWidth: 0 }}
      {...(cancionId ? { draggable: true, onDragStart: (e: DragEvent) => empezarArrastre(e, cancionId, titulo) } : {})}
    >
      <button
        type="button"
        className="daw-press daw-hover"
        onClick={onClick}
        onDoubleClick={onDoubleClick}
        style={{
          ...reset,
          width: '100%',
          display: 'flex',
          flexDirection: 'column',
          gap: 10,
          padding: 10,
          borderRadius: 18,
          textAlign: redonda ? 'center' : 'left',
        }}
      >
        <span style={{ display: 'block', borderRadius: redonda ? '50%' : 12, boxShadow: 'var(--bm-foto-sombra)', lineHeight: 0 }}>
          <Portada portada={portada} tam="100%" radio={redonda ? 9999 : 12} titulo={titulo} />
        </span>
        <span style={{ minWidth: 0, display: 'flex', flexDirection: 'column', gap: 2 }}>
          <span
            style={{
              fontSize: 15,
              fontWeight: 600,
              letterSpacing: '-0.01em',
              color: activa ? T.ai : T.text,
              overflow: 'hidden',
              textOverflow: 'ellipsis',
              whiteSpace: 'nowrap',
            }}
          >
            {titulo}
          </span>
          {linea ? (
            <span style={{ fontSize: 13, color: T.faint, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{linea}</span>
          ) : null}
        </span>
      </button>
      {accion ? (
        <span className="bm-tocar-sobre" style={{ position: 'absolute', top: 18, right: 18 }}>
          {accion}
        </span>
      ) : null}
    </div>
  );
}

/** El botón redondo de cristal que va encima de una portada («Abrir», «Tocar»). */
export function BotonSobrePortada({ etiqueta, onClick, children }: { etiqueta: string; onClick: () => void; children: ReactNode }) {
  return (
    <button
      type="button"
      className="daw-press bm-cristal"
      aria-label={etiqueta}
      title={etiqueta}
      onClick={(e) => {
        e.stopPropagation();
        haptic(6);
        onClick();
      }}
      style={{ ...reset, width: 36, height: 36, borderRadius: 18, display: 'grid', placeItems: 'center', color: T.text }}
    >
      {children}
    </button>
  );
}

/** Lo que se ve cuando no hay nada: su objeto, una frase y, si hace falta, el siguiente paso. */
export function Vacio({ texto, accion, objeto }: { texto: string; accion?: ReactNode; objeto?: NombreObjeto }) {
  return (
    <div className="bm-papel" style={{ marginTop: 12, padding: '28px 20px 24px', borderRadius: 26, display: 'flex', flexDirection: 'column', gap: 16, alignItems: 'center', textAlign: 'center' }}>
      {objeto ? (
        <span className="bm-respira" style={{ display: 'grid' }}>
          <ObjetoEnPlato nombre={objeto} tam={112} objeto={92} />
        </span>
      ) : null}
      <p style={{ fontSize: 16, color: T.dim, lineHeight: 1.45, maxWidth: 320 }}>{texto}</p>
      {accion}
    </div>
  );
}

/** Aviso en línea: lo que ha fallado o lo que hay que saber, sin color de alarma. */
export function Aviso({ children }: { children: ReactNode }) {
  return (
    <div
      role="status"
      style={{
        padding: '12px 14px',
        borderRadius: 16,
        background: 'var(--bm-papel)',
        boxShadow: 'var(--bm-e1), var(--bm-rim), inset 3px 0 0 var(--bm-acento)',
        fontSize: 14,
        lineHeight: 1.45,
        color: T.text,
      }}
    >
      {children}
    </div>
  );
}

/** «2:31», «1 h 05 min». */
export function duracionLegible(segundos: number): string {
  const s = Math.max(0, Math.round(segundos));
  if (s >= 3600) {
    const h = Math.floor(s / 3600);
    const m = Math.round((s % 3600) / 60);
    return m ? `${h} h ${String(m).padStart(2, '0')} min` : `${h} h`;
  }
  if (s >= 600) return `${Math.round(s / 60)} min`;
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
}
