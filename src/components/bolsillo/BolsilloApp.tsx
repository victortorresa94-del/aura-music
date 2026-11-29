'use client';

/**
 * aura Music de bolsillo: la app para quien escucha (plan: docs/PLAN-BOLSILLO.md).
 *
 * En el móvil: tres sitios abajo (Inicio · Crear · Biblioteca) y nada más en la
 * barra. Encima de la barra, el mini reproductor, el mismo en todas las
 * pantallas. Lo demás (una canción, una playlist, un artista, un paisaje, la
 * cuenta) se abre encima como una pantalla con «‹», y el gesto de atrás vuelve.
 *
 * En un PC (≥ 1024 px, `useEsPC`), como Spotify: el raíl a la izquierda con los
 * mismos tres sitios y tu biblioteca a un clic, el contenido ancho con su
 * scroll y la barra de reproducción abajo, a lo ancho. Las mismas pantallas,
 * que leen `esPC` del contexto para colocarse; el mismo reproductor.
 *
 * Aquí se monta UNA biblioteca, UN reproductor y UNA cuenta, y se reparten por
 * contexto (`useBolsillo`). Las pantallas no montan los suyos.
 */

import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { THEME_CSS, T, haptic } from '@/components/daw/theme';
import { useTheme } from '@/hooks/useTheme';
import { useEsPC } from '@/hooks/bolsillo/useEsPC';
import { useBiblioteca } from '@/hooks/bolsillo/useBiblioteca';
import { useReproductor } from '@/hooks/bolsillo/useReproductor';
import { useCuentaBolsillo } from '@/hooks/bolsillo/useCuentaBolsillo';
import type { Destino, Navegacion, Pestana } from '@/lib/bolsillo/tipos';
import { ContextoBolsillo, type Bolsillo } from './contexto';
import { MARCA_CSS, Objeto, type NombreObjeto } from './marca';
import { retomarPendientes } from '@/lib/bolsillo/crear/generar';
import { usaMotorFalso } from '@/lib/bolsillo/motor/motores';
import { MiniReproductor } from './reproductor/MiniReproductor';
import { BarraReproduccion } from './reproductor/BarraReproduccion';
import { RailEscritorio } from './escritorio/RailEscritorio';
import { ReproductorGrande } from './reproductor/ReproductorGrande';
import { PantallaInicio } from './pantallas/Inicio';
import { PantallaCrear } from './pantallas/Crear';
import { PantallaBiblioteca } from './pantallas/Biblioteca';
import { PantallaCancion } from './pantallas/Cancion';
import { PantallaPlaylist, PantallaNuevaPlaylist } from './pantallas/Playlist';
import { PantallaArtista, PantallaNuevoArtista } from './pantallas/Artista';
import { PantallaPaisaje } from './pantallas/Paisaje';
import { PantallaCuenta } from './pantallas/Cuenta';

// La barra lleva objeto Y nombre escrito, nunca el objeto solo (aura Mejoras, 11-nov-2026).
const PESTANAS: { id: Pestana; texto: string; objeto: NombreObjeto }[] = [
  { id: 'inicio', texto: 'Inicio', objeto: 'auriculares' },
  { id: 'crear', texto: 'Crear', objeto: 'mesa-de-mezclas' },
  { id: 'biblioteca', texto: 'Biblioteca', objeto: 'vinilo' },
];

/**
 * Cuánto se abre el contenido en el PC: los tres sitios, a lo ancho (hasta
 * 1180 px); una canción, una playlist o un artista, como un álbum (960); lo
 * que es un formulario (la cuenta, un paisaje, uno nuevo), estrecho (720).
 */
function anchoEnPC(destino: Destino | undefined): number {
  if (!destino) return 1180;
  if (destino.tipo === 'cancion' || destino.tipo === 'playlist' || destino.tipo === 'artista') return 960;
  return 720;
}

function pantallaDe(destino: Destino): ReactNode {
  switch (destino.tipo) {
    case 'cancion':
      return <PantallaCancion id={destino.id} />;
    case 'playlist':
      return <PantallaPlaylist id={destino.id} />;
    case 'nueva-playlist':
      return <PantallaNuevaPlaylist />;
    case 'artista':
      return <PantallaArtista id={destino.id} />;
    case 'nuevo-artista':
      return <PantallaNuevoArtista cancionId={destino.cancionId} />;
    case 'paisaje':
      return <PantallaPaisaje cancionId={destino.cancionId} />;
    case 'cuenta':
      return <PantallaCuenta />;
  }
}

export default function BolsilloApp() {
  const tema = useTheme();
  const biblioteca = useBiblioteca();
  const reproductor = useReproductor(biblioteca);
  const cuenta = useCuentaBolsillo();
  const esPC = useEsPC();
  // Lo que se estaba haciendo al cerrar la app ya está pagado: se recoge al volver, con la cuenta abierta.
  const hayCuenta = !!cuenta.usuario;
  useEffect(() => {
    if (!hayCuenta && !usaMotorFalso()) return;
    const recoger = () => {
      if (document.visibilityState === 'visible') void retomarPendientes().catch(() => undefined);
    };
    recoger();
    document.addEventListener('visibilitychange', recoger);
    return () => document.removeEventListener('visibilitychange', recoger);
  }, [hayCuenta]);
  const [pestana, setPestana] = useState<Pestana>('inicio');
  const [pila, setPila] = useState<Destino[]>([]);
  const [grande, setGrande] = useState(false);

  // El gesto de atrás del móvil (y el botón del navegador) cierra lo de encima:
  // primero el reproductor grande, después la pantalla abierta.
  const grandeRef = useRef(false);
  // Lo que flota abajo (reproductor mini + barra) mide distinto si suena algo: su alto va a
  // `--bm-flotante` para que el final de cada pantalla y la caja de Crear queden por encima.
  const raiz = useRef<HTMLDivElement | null>(null);
  const flotante = useRef<HTMLDivElement | null>(null);
  useEffect(() => {
    const f = flotante.current;
    const r = raiz.current;
    // En el PC no flota nada encima del contenido: la barra va en su fila (y `--bm-flotante` es fijo).
    if (esPC || !f || typeof ResizeObserver === 'undefined') return;
    const medir = () => r?.style.setProperty('--bm-flotante', `${Math.ceil(f.getBoundingClientRect().height)}px`);
    medir();
    const ro = new ResizeObserver(medir);
    ro.observe(f);
    return () => ro.disconnect();
  }, [esPC]);
  grandeRef.current = grande;
  useEffect(() => {
    const alVolver = () => {
      if (grandeRef.current) setGrande(false);
      else setPila((p) => p.slice(0, -1));
    };
    window.addEventListener('popstate', alVolver);
    return () => window.removeEventListener('popstate', alVolver);
  }, []);

  const ir = useCallback((destino: Destino) => {
    window.history.pushState({ bolsillo: true }, '');
    setPila((p) => [...p, destino]);
  }, []);
  const atras = useCallback(() => {
    window.history.back();
  }, []);
  const cambiarPestana = useCallback((p: Pestana) => {
    setPestana(p);
    setPila([]);
  }, []);

  const nav = useMemo<Navegacion>(() => ({ ir, atras, pestana: cambiarPestana }), [ir, atras, cambiarPestana]);
  const valor = useMemo<Bolsillo>(() => ({ biblioteca, reproductor, cuenta, nav, esPC }), [biblioteca, reproductor, cuenta, nav, esPC]);

  const encima = pila[pila.length - 1];
  const abrirGrande = useCallback(() => {
    window.history.pushState({ bolsillo: true }, '');
    setGrande(true);
  }, []);

  const contenido = encima ? (
    <div key={pila.length} className="daw-land">
      {pantallaDe(encima)}
    </div>
  ) : pestana === 'inicio' ? (
    <PantallaInicio />
  ) : pestana === 'crear' ? (
    <PantallaCrear />
  ) : (
    <PantallaBiblioteca />
  );

  return (
    <ContextoBolsillo.Provider value={valor}>
      {/* UN solo árbol para el móvil y el PC, con el contenido SIEMPRE en la misma posición: con dos
          árboles distintos, cruzar los 1024 px (un iPad que gira, una ventana que se estrecha)
          desmontaba la pantalla y se perdía la charla de Crear a medias (revisión del 28-nov). */}
      <div
        ref={raiz}
        className="daw-root bolsillo bm-suelo"
        data-tema={tema.resolved}
        data-escritorio={esPC ? '' : undefined}
        style={
          esPC
            ? {
                position: 'fixed',
                inset: 0,
                color: T.text,
                fontFamily: T.fontBody,
                display: 'grid',
                gridTemplateColumns: '248px minmax(0, 1fr)',
                gridTemplateRows: 'minmax(0, 1fr) auto',
                gap: 12,
                padding: 12,
                ['--bm-flotante' as string]: '8px',
              }
            : { position: 'fixed', inset: 0, color: T.text, fontFamily: T.fontBody, display: 'flex', flexDirection: 'column' }
        }
      >
        {esPC ? <RailEscritorio pestanas={PESTANAS} pestana={pestana} encima={encima} onPestana={cambiarPestana} /> : null}
        <main
          style={
            esPC
              ? { minHeight: 0, minWidth: 0, overflowY: 'auto', overscrollBehavior: 'contain', borderRadius: 24 }
              : { flex: 1, minHeight: 0, overflowY: 'auto', overscrollBehavior: 'contain', paddingTop: 'env(safe-area-inset-top)' }
          }
        >
          <div
            style={
              esPC
                ? { maxWidth: anchoEnPC(encima), margin: '0 auto', padding: '20px 40px 48px', minHeight: '100%', display: 'flex', flexDirection: 'column' }
                : { maxWidth: 640, margin: '0 auto', padding: '8px 16px calc(var(--bm-flotante, 96px) + 24px)', minHeight: '100%', display: 'flex', flexDirection: 'column' }
            }
          >
            {contenido}
          </div>
        </main>
        {esPC ? (
          <div style={{ gridColumn: '1 / -1', minWidth: 0 }}>
            <BarraReproduccion onAbrir={abrirGrande} />
          </div>
        ) : (
          <>
            {/* Lo que flota: el reproductor mini y la barra, en cristal sobre lo que pasa por debajo.
                El contenedor fijo va SIN filtro; el cristal, en los hijos (iOS repinta un fixed con blur). */}
            <div
              ref={flotante}
              style={{
                position: 'absolute',
                left: 0,
                right: 0,
                bottom: 0,
                pointerEvents: 'none',
                padding: '0 12px max(env(safe-area-inset-bottom), 10px)',
              }}
            >
              <div style={{ maxWidth: 560, margin: '0 auto', display: 'flex', flexDirection: 'column', gap: 8, pointerEvents: 'auto' }}>
                <MiniReproductor onAbrir={abrirGrande} />
                <nav
                  aria-label="Secciones"
                  className="bm-cristal"
                  style={{
                    display: 'grid',
                    gridTemplateColumns: 'repeat(3, 1fr)',
                    gap: 4,
                    padding: 5,
                    borderRadius: 26,
                    transform: 'translateZ(0)',
                  }}
                >
                  {PESTANAS.map((p) => {
                    const activa = pestana === p.id && !encima;
                    return (
                      <button
                        key={p.id}
                        type="button"
                        className="daw-press"
                        aria-current={activa ? 'page' : undefined}
                        onClick={() => {
                          haptic(6);
                          cambiarPestana(p.id);
                        }}
                        style={{
                          appearance: 'none',
                          border: 'none',
                          padding: '6px 0 5px',
                          minHeight: 58,
                          borderRadius: 21,
                          display: 'flex',
                          flexDirection: 'column',
                          alignItems: 'center',
                          justifyContent: 'center',
                          gap: 2,
                          background: activa ? 'var(--bm-activo)' : 'transparent',
                          boxShadow: activa ? 'var(--bm-activo-sombra)' : 'none',
                          color: activa ? T.text : T.dim,
                          cursor: 'pointer',
                        }}
                      >
                        <Objeto nombre={p.objeto} tam={30} style={{ opacity: activa ? 1 : 0.72, filter: activa ? 'var(--bm-sombra-objeto)' : 'grayscale(0.35)' }} />
                        <span style={{ fontSize: 11.5, fontWeight: activa ? 650 : 500, letterSpacing: '-0.005em' }}>{p.texto}</span>
                      </button>
                    );
                  })}
                </nav>
              </div>
            </div>
          </>
        )}
        <ReproductorGrande abierto={grande} onCerrar={() => window.history.back()} />
      </div>

      <style>{`
        ${THEME_CSS}
        ${MARCA_CSS}
        html, body { overscroll-behavior: none; height: 100%; background: var(--daw-bg); margin: 0; }
        .daw-root, .daw-root *, .daw-root *::before, .daw-root *::after { box-sizing: border-box; }
        .daw-root h1, .daw-root h2, .daw-root h3, .daw-root p, .daw-root ol, .daw-root ul { margin: 0; }
        .daw-root { -webkit-font-smoothing: antialiased; -moz-osx-font-smoothing: grayscale; text-rendering: optimizeLegibility; }
        .daw-root button, .daw-root input, .daw-root select, .daw-root textarea { font-family: inherit; color: inherit; }
        button, a, input, select, textarea { touch-action: manipulation; -webkit-tap-highlight-color: transparent; }
        .daw-root input, .daw-root textarea { font-size: 16px; }
        .daw-root input::placeholder, .daw-root textarea::placeholder { color: ${T.faint}; }
        .daw-root :focus { outline: none; }
        .daw-root :focus-visible { outline: 2px solid ${T.focus}; outline-offset: 2px; }
        .daw-slider { -webkit-appearance: none; appearance: none; height: 32px; margin: 0; background: transparent; touch-action: none; cursor: pointer; width: 100%; }
        .daw-slider::-webkit-slider-runnable-track { height: 4px; border-radius: 2px; background: linear-gradient(to right, ${T.text} 0 var(--p, 0%), ${T.fillStrong} var(--p, 0%) 100%); }
        .daw-slider::-moz-range-track { height: 4px; border-radius: 2px; background: ${T.fillStrong}; }
        .daw-slider::-moz-range-progress { height: 4px; border-radius: 2px; background: ${T.text}; }
        .daw-slider::-webkit-slider-thumb { -webkit-appearance: none; appearance: none; width: 22px; height: 22px; margin-top: -9px; border-radius: 50%; background: ${T.knob}; border: none; box-shadow: ${T.knobShadow}; }
        .daw-slider::-moz-range-thumb { width: 22px; height: 22px; border-radius: 50%; border: none; background: ${T.knob}; box-shadow: ${T.knobShadow}; }
        .bm-deslizador { height: 20px; }
        .bm-deslizador::-webkit-slider-thumb { width: 12px; height: 12px; margin-top: -4px; opacity: 0; transition: opacity 140ms ${T.easeOut}; }
        .bm-deslizador::-moz-range-thumb { width: 12px; height: 12px; opacity: 0; transition: opacity 140ms ${T.easeOut}; }
        .bm-deslizador:hover::-webkit-slider-thumb, .bm-deslizador:focus-visible::-webkit-slider-thumb { opacity: 1; }
        .bm-deslizador:hover::-moz-range-thumb, .bm-deslizador:focus-visible::-moz-range-thumb { opacity: 1; }
        .bm-deslizador:disabled { cursor: default; opacity: 0.5; }
        .bm-progreso::-webkit-slider-runnable-track { background: linear-gradient(to right, var(--bm-acento) 0 var(--p, 0%), ${T.fillStrong} var(--p, 0%) 100%); }
        .bm-progreso::-moz-range-progress { background: var(--bm-acento); }
        .bm-volumen::-webkit-slider-runnable-track { background: linear-gradient(to right, ${T.dim} 0 var(--p, 0%), ${T.fillStrong} var(--p, 0%) 100%); }
        .bm-volumen::-moz-range-progress { background: ${T.dim}; }
        @keyframes daw-land { from { opacity: 0; transform: translateY(6px); } to { opacity: 1; transform: none; } }
        @keyframes daw-blink { 0%, 100% { opacity: 1 } 50% { opacity: .35 } }
        .daw-land { animation: daw-land 240ms ${T.easeOut}; }
        .daw-blink { animation: daw-blink 1.2s ease-in-out infinite; }
        .daw-press { transition: transform 160ms ${T.easeOut}, background-color 160ms ${T.easeOut}, box-shadow 160ms ${T.easeOut}, opacity 160ms ${T.easeOut}; }
        .daw-press:active:not(:disabled) { transform: scale(0.97); }
        .daw-sink:active:not(:disabled) { transform: translateY(1px) scale(0.965); filter: brightness(0.92); }
        @media (hover: hover) and (pointer: fine) {
          .daw-hover:hover:not(:disabled) { background-image: linear-gradient(${T.fill}, ${T.fill}) !important; }
        }
        @media (prefers-reduced-motion: reduce) {
          .daw-land, .daw-blink { animation: none !important; }
          .daw-press:active:not(:disabled), .daw-sink:active:not(:disabled) { transform: none; }
          .daw-root *, .daw-root *::before, .daw-root *::after { transition-duration: .01ms !important; }
        }
        ::-webkit-scrollbar { width: 0; height: 0; }
      `}</style>
    </ContextoBolsillo.Provider>
  );
}
