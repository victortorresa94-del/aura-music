"use client";

/**
 * El chat de crear: ocasiones de un toque, como mucho tres preguntas con
 * chips, la receta (o el plan de la playlist) con su precio, y generar.
 * La lógica es `src/lib/bolsillo/crear/conversacion.ts`; esto la conecta con
 * React, el almacén y la cuenta.
 */

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { almacen } from "@/lib/bolsillo/almacen";
import { quedarme } from "@/lib/bolsillo/biblioteca";
import {
  artistaNombrado,
  conversacionVacia,
  cuantasCanciones,
  decir,
  planDe,
  recetaDe,
  responder as responderChip,
  siguientePregunta,
  type EstadoConversacion,
  type PreguntaChat,
  type Quiere,
} from "@/lib/bolsillo/crear/conversacion";
import { generarCancion } from "@/lib/bolsillo/crear/generar";
import { aplicarSalidaDeCharla } from "@/lib/bolsillo/crear/charla";
import { apuntarCharlaEnElCerebro } from "@/lib/bolsillo/cerebro/guardado";
import { pedirCharla } from "@/lib/bolsillo/crear/pedirCharla";
import { tomarPeticion } from "@/lib/bolsillo/crear/pendiente";
import {
  charlaParaGuardar,
  charlasQueSobran,
  hayQueGuardar,
  type CharlaGuardada,
} from "@/lib/bolsillo/crear/historial";
import { porqueDe, resumenDe, tituloDe } from "@/lib/bolsillo/crear/receta";
import { usaMotorFalso } from "@/lib/bolsillo/motor/motores";
import { generarPlaylist } from "@/lib/bolsillo/playlists/generarPlaylist";
import { conCanciones, nuevaPlaylist } from "@/lib/bolsillo/playlists/playlist";
import type { PlanDePlaylist } from "@/lib/bolsillo/playlists/plan";
import { creditosDeBoceto, creditosDeReceta } from "@/lib/bolsillo/precios";
import { respuestaAImitacion } from "@/lib/bolsillo/reglas";
import type { Artista, Receta } from "@/lib/bolsillo/tipos";
import { recetaDeArtista, soloReceta } from "@/lib/bolsillo/artistas/adn";
import type { Biblioteca } from "./useBiblioteca";

export interface MensajeCrear {
  id: string;
  de: "aura" | "tu";
  texto: string;
}

export type FaseCrear = "charla" | "generando" | "error";

export interface Crear {
  mensajes: MensajeCrear[];
  pregunta: PreguntaChat | null;
  quiere: Quiere | undefined;
  receta: Receta | null;
  plan: PlanDePlaylist | null;
  resumen: string | null;
  creditos: number;
  creditosBoceto: number;
  falso: boolean;
  fase: FaseCrear;
  avance: string | null;
  error: string | null;
  /** El artista con el que se crea («Hazle una canción»): su ADN va dentro de la receta. */
  artista: Artista | null;
  /** Las respuestas de un toque que propone aura para lo que has dicho (la charla con el modelo). */
  chips: string[];
  /** aura está pensando la respuesta. */
  pensando: boolean;
  /** Ya se puede hacer algo que te va a gustar (la charla puede seguir). */
  listo: boolean;
  /** Lo que aura aún no sabe para hacerla bien («idioma», «de qué habla»). */
  falta: string[];
  /** Lo que se enseña en la ficha viva: ánimo, instrumentos, tonalidad, estructura. */
  ficha: {
    animo?: string;
    instrumentos?: string[];
    tonalidad?: string;
    estructura?: string;
  } | null;
  /** El encargo técnico para el modelo de música, en inglés. */
  descripcion: string | null;
  /** Cómo se llamará: el que propone aura, o el de siempre. */
  titulo: string | null;
  afinar(campos: {
    resumen?: string;
    descripcion?: string;
    estilo?: string;
    letra?: string;
  }): void;
  /** Ya se ha dicho algo: se enseñan los mensajes y no las ocasiones. */
  empezado: boolean;
  escribir(texto: string, quiere?: Quiere, nombre?: string): void;
  responder(valor: string, etiqueta: string): void;
  /** Hace la pieza. Devuelve a dónde ir: la canción, la playlist o el artista (varias suyas). */
  generar(opciones?: {
    boceto?: boolean;
  }): Promise<{ tipo: "cancion" | "playlist" | "artista"; id: string } | null>;
  reiniciar(): void;
  /** Vuelve a una charla del historial, tal como la dejaste. */
  abrir(charla: CharlaGuardada): Promise<void>;
  /** La canción que salió de esta charla: lo que hagas ahora sale como versión nueva de ella. */
  cancionDeLaCharla: { id: string; titulo: string } | null;
  /** Lo siguiente que hagas sale como canción nueva, no como versión de la de la charla. */
  soltarCancion(): void;
}

let contador = 0;
// El id lleva la hora: una charla reabierta trae ids guardados en otra visita y
// no pueden chocar con los nuevos (las claves de React).
const mensaje = (de: "aura" | "tu", texto: string): MensajeCrear => ({
  id: `m${Date.now().toString(36)}-${++contador}`,
  de,
  texto,
});

const idDeCharla = () =>
  `ch_${Date.now().toString(36)}${Math.random().toString(36).slice(2, 7)}`;

/** Lo que cambió, en pocas palabras: lo último que dijiste (la etiqueta de la versión). */
function cambioDeLaCharla(mensajes: readonly MensajeCrear[]): string {
  const ultima = [...mensajes].reverse().find((m) => m.de === "tu")?.texto ?? "";
  const limpia = ultima.replace(/\s+/g, " ").trim();
  if (!limpia) return "Desde la charla con aura";
  return limpia.length > 60 ? `${limpia.slice(0, 58).replace(/\s+\S*$/, "")}…` : limpia;
}

export function useCrear(
  biblioteca: Biblioteca,
  opciones: { hayCuenta: boolean },
): Crear {
  // Los artistas tuyos, para reconocerlos cuando los nombras («3 canciones de Greta»).
  const artistasRef = useRef(biblioteca.artistas);
  artistasRef.current = biblioteca.artistas;
  const falso = usaMotorFalso();
  const [estado, setEstadoReal] =
    useState<EstadoConversacion>(conversacionVacia);
  // El estado también en una ref: escribir y responder leen el último sin
  // efectos dentro de un actualizador (en StrictMode se ejecutan dos veces).
  const estadoRef = useRef(estado);
  const setEstado = useCallback((nuevo: EstadoConversacion) => {
    estadoRef.current = nuevo;
    setEstadoReal(nuevo);
  }, []);
  const [mensajes, setMensajes] = useState<MensajeCrear[]>([]);
  const [fase, setFase] = useState<FaseCrear>("charla");
  const [avance, setAvance] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const playlistDestino = useRef<string | null>(null);
  const [artista, setArtista] = useState<Artista | null>(null);
  // La charla con el modelo (`charla.ts`): con cuenta y fuera del modo de prueba. Un fallo no la
  // apaga: se dice y la siguiente frase vuelve a preguntar al modelo.
  const charlando = !falso && opciones.hayCuenta;
  const [chips, setChips] = useState<string[]>([]);
  const [listoCharla, setListoCharla] = useState(false);
  const [pensando, setPensando] = useState(false);
  const mensajesRef = useRef<MensajeCrear[]>([]);
  useEffect(() => {
    mensajesRef.current = mensajes;
  }, [mensajes]);
  const turno = useRef(0);

  // El historial (`crear/historial.ts`): cada charla se guarda en el móvil mientras hablas.
  const charlaId = useRef<string>(idDeCharla());
  const [cancionDeLaCharla, setCancionDeLaCharla] = useState<{ id: string; titulo: string } | null>(null);
  const cancionDeLaCharlaRef = useRef<{ id: string; titulo: string } | null>(null);
  cancionDeLaCharlaRef.current = cancionDeLaCharla;
  const artistaRef = useRef<Artista | null>(null);
  artistaRef.current = artista;
  const guardadoPendiente = useRef<ReturnType<typeof setTimeout> | null>(null);

  /** Escribe la charla de ahora (y quita las más viejas). Nunca rompe Crear si el almacén falla. */
  const guardarCharla = useCallback(
    async (extra: { cancionId?: string; playlistId?: string } = {}) => {
      // Todo se lee YA: tras el primer `await` puede haber empezado otra charla (reiniciar).
      const lista = mensajesRef.current;
      if (!hayQueGuardar(lista)) return;
      const id = charlaId.current;
      const estadoAhora = estadoRef.current;
      const art = artistaRef.current;
      try {
        const a = almacen();
        const previa = await a.charlas.leer(id);
        await a.charlas.poner(
          charlaParaGuardar(previa, {
            id,
            mensajes: lista,
            estado: estadoAhora,
            ahora: Date.now(),
            ...extra,
            ...(art ? { artistaId: art.id } : {}),
          }),
        );
        for (const id of charlasQueSobran(await a.charlas.todos())) await a.charlas.borrar(id);
      } catch {
        /* sin almacén (privado del navegador) se sigue hablando, solo que no queda en el historial */
      }
    },
    [],
  );

  // Se guarda un momento después de cada cambio (varias escrituras seguidas, una sola).
  useEffect(() => {
    if (!hayQueGuardar(mensajes)) return;
    if (guardadoPendiente.current) clearTimeout(guardadoPendiente.current);
    guardadoPendiente.current = setTimeout(() => {
      guardadoPendiente.current = null;
      void guardarCharla();
    }, 500);
  }, [mensajes, estado, guardarCharla]);

  /** Lo que estaba por guardarse, ya (al irse o al empezar otra). */
  const guardarYa = useCallback(
    (extra: { cancionId?: string; playlistId?: string } = {}) => {
      if (guardadoPendiente.current) {
        clearTimeout(guardadoPendiente.current);
        guardadoPendiente.current = null;
      }
      return guardarCharla(extra);
    },
    [guardarCharla],
  );
  // Al salir de Crear con una frase recién dicha, no se pierde.
  useEffect(() => () => void guardarYa(), [guardarYa]);

  const pregunta = charlando ? null : siguientePregunta(estado);
  // Con la charla, la receta se ve desde la primera frase y se va construyendo turno a turno
  // («ok, he entendido que quieres algo así, con este ritmito»): no es un paso final. `listo` solo
  // cambia cómo se presenta. Sin la charla, sale cuando no queda nada que preguntar.
  // Lista solo cuando aura lo dice (no le falta nada o tienes prisa): antes se daba por lista al
  // tercer mensaje y proponía hacerla sin haber entendido nada (28-nov-2026).
  const listo = charlando
    ? listoCharla && !pensando && !estado.imitacion
    : estado.frases.length > 0 && !pregunta && !estado.imitacion;
  // Con la charla, la ficha sale cuando hay algo que entender (un «hola» no es una receta).
  const hayAlgo = !!(
    estado.resumen ||
    estado.parcial.estilo ||
    estado.parcial.momento ||
    estado.parcial.letra ||
    estado.parcial.capas ||
    estado.descripcion
  );
  const visible = charlando
    ? estado.frases.length > 0 && !estado.imitacion && hayAlgo
    : listo;
  const receta = useMemo(
    () =>
      visible && estado.quiere !== "playlist"
        ? recetaDe(estado, { falso, ...(artista ? { artista } : {}) })
        : null,
    [visible, estado, falso, artista],
  );
  const plan = useMemo(
    () =>
      visible && estado.quiere === "playlist"
        ? planDe(estado, { falso, ...(artista ? { artista } : {}) })
        : null,
    [visible, estado, falso, artista],
  );
  const creditos = receta ? creditosDeReceta(receta) : (plan?.total ?? 0);
  const resumen = receta
    ? resumenDe(receta)
    : plan
      ? `${plan.nombre} · ${plan.entradas.length} canciones`
      : null;

  const anadirPregunta = useCallback((siguiente: EstadoConversacion) => {
    const p = siguientePregunta(siguiente);
    if (siguiente.imitacion)
      setMensajes((m) => [
        ...m,
        mensaje("aura", respuestaAImitacion(siguiente.imitacion!)),
      ]);
    else if (p) setMensajes((m) => [...m, mensaje("aura", p.texto)]);
    else
      setMensajes((m) => [
        ...m,
        mensaje(
          "aura",
          siguiente.quiere === "playlist"
            ? "Este es el plan. Si te vale, la hago."
            : "Así la haría. Si te vale, dale.",
        ),
      ]);
  }, []);

  const escribir = useCallback(
    (texto: string, quiere?: Quiere, nombre?: string) => {
      const limpio = texto.trim();
      if (!limpio) return;
      setError(null);
      const mio = mensaje("tu", limpio);
      const historial = [...mensajesRef.current, mio];
      mensajesRef.current = historial;
      setMensajes(historial);
      // Lo que se entiende sin modelo (y lo que no se hace: imitar a alguien real) va siempre primero.
      let siguiente = decir(estadoRef.current, limpio, quiere, nombre);
      // Un artista TUYO nombrado («3 canciones de Greta Hantman»): se crea con su ADN y lo que sale es
      // suyo. Antes se tomaba por una petición de playlist cualquiera (29-nov-2026).
      const nombrado = artistaRef.current ? null : artistaNombrado(limpio, artistasRef.current);
      if (nombrado) {
        artistaRef.current = nombrado;
        setArtista(nombrado);
        const r = soloReceta(recetaDeArtista(nombrado, { frase: limpio }));
        const n = cuantasCanciones(limpio);
        siguiente = {
          ...siguiente,
          imitacion: null,
          artista: `${nombrado.nombre} (${nombrado.adn.estilo})`,
          parcial: {
            ...siguiente.parcial,
            estilo: r.estilo,
            conVoz: r.conVoz,
            ...(r.idioma ? { idioma: r.idioma } : {}),
            ...(r.bpm ? { bpm: r.bpm } : {}),
          },
          ...(n && n > 1 ? { quiere: "playlist" as const, n } : { quiere: siguiente.quiere === "playlist" ? siguiente.quiere : "cancion" as const }),
        };
      }
      setEstado(siguiente);
      // Con la charla, una referencia a un artista la entiende el modelo y la traduce a estilo
      // (el nombre nunca llega al modelo de música). Sin ella, se pide que lo describa.
      if (!charlando) {
        setChips([]);
        anadirPregunta(siguiente);
        return;
      }
      const yo = ++turno.current;
      setPensando(true);
      setChips([]);
      void pedirCharla(
        historial.map((m) => ({ de: m.de, texto: m.texto })),
        siguiente,
      )
        .catch(() => null)
        .then((salida) => {
          if (yo !== turno.current) return; // Llegó otra frase mientras pensaba: manda la última.
          setPensando(false);
          if (!salida) {
            // Sin modelo ESTA vez: se dice y la siguiente frase se vuelve a intentar con el modelo
            // (antes se quedaba en botones toda la charla y proponía la canción sin entender nada).
            setMensajes((m) => [...m, mensaje('aura', 'Se me ha ido el hilo un segundo. ¿Me lo repites? Si ya lo tienes claro, dale a «Hazla» con lo que hay.')]);
            return;
          }
          const antes = estadoRef.current;
          let despues = aplicarSalidaDeCharla(antes, salida);
          // «3 canciones de Greta» son tres: aunque el modelo diga «una canción», manda lo que dijiste.
          if (antes.artista && antes.quiere === "playlist" && (antes.n ?? 0) > 1) despues = { ...despues, quiere: "playlist", n: antes.n };
          setEstado(despues);
          // Lo que dices le enseña al cerebro de música (gustos, momento y hora). No espera ni falla.
          void apuntarCharlaEnElCerebro({ frases: historial.filter((m) => m.de === "tu").map((m) => m.texto), salida });
          setMensajes((m) => [...m, mensaje("aura", salida.respuesta)]);
          setChips(salida.chips);
          setListoCharla(salida.listo);
        });
    },
    [anadirPregunta, setEstado, charlando],
  );

  const responder = useCallback(
    (valor: string, etiqueta: string) => {
      if (!pregunta) return;
      setMensajes((m) => [...m, mensaje("tu", etiqueta)]);
      const siguiente = responderChip(estadoRef.current, pregunta.id, valor);
      setEstado(siguiente);
      anadirPregunta(siguiente);
    },
    [pregunta, anadirPregunta, setEstado],
  );

  // Lo que llega pedido desde otra pantalla (un artista, una playlist, un paisaje).
  useEffect(() => {
    const p = tomarPeticion();
    if (!p) return;
    playlistDestino.current = p.playlistId ?? null;
    if (p.artistaId) {
      // Un artista ya contesta el estilo y si canta: solo queda lo que tú quieras añadir.
      void almacen()
        .artistas.leer(p.artistaId)
        .then((ar) => {
          if (!ar) return;
          setArtista(ar);
          const r = soloReceta(recetaDeArtista(ar, { frase: p.frase }));
          setMensajes([mensaje("tu", r.frase)]);
          const base = decir(estadoRef.current, r.frase, "cancion");
          const siguiente = {
            ...base,
            parcial: {
              ...base.parcial,
              estilo: r.estilo,
              conVoz: r.conVoz,
              ...(r.idioma ? { idioma: r.idioma } : {}),
              ...(r.bpm ? { bpm: r.bpm } : {}),
            },
          };
          setEstado(siguiente);
          // El artista ya contesta lo que se preguntaría: la receta, lista.
          setListoCharla(true);
          anadirPregunta(siguiente);
        });
      return;
    }
    if (p.frase || p.tipo)
      escribir(
        p.frase ??
          (p.tipo === "paisaje" ? "Un paisaje largo" : "Créame una canción"),
        p.tipo,
      );
  }, [escribir, anadirPregunta, setEstado]);

  const generar = useCallback(
    async (o: { boceto?: boolean } = {}) => {
      if (!falso && !opciones.hayCuenta) {
        setError(
          "Entra con tu cuenta de aura para crear: lo que haces se paga con tus créditos.",
        );
        return null;
      }
      setFase("generando");
      setError(null);
      try {
        if (receta) {
          // Con IA de verdad tarda uno o dos minutos: se va a la canción en cuanto está apuntada
          // y allí se ve cómo se hace. Si falla después, la versión queda «No salió» con su motivo.
          // Una charla reabierta que ya hizo una canción: sale como versión nueva de esa canción.
          const deLaCharla = cancionDeLaCharlaRef.current;
          const existe = deLaCharla
            ? await almacen().canciones.leer(deLaCharla.id)
            : null;
          const destino = await new Promise<string>((resolver, fallar) => {
            let empezada = false;
            generarCancion(receta, {
              // El título que propuso aura en la charla (con gancho y en el idioma de la letra); si no, el de siempre.
              titulo: estadoRef.current.titulo ?? tituloDe(receta, artista ? { artista } : {}),
              porque: porqueDe(receta),
              boceto: o.boceto,
              ...(existe
                ? { cancionId: existe.id, cambio: cambioDeLaCharla(mensajesRef.current) }
                : {}),
              ...(artista ? { artista } : {}),
              alAvanzar: setAvance,
              alEmpezar: ({ cancionId }) => {
                empezada = true;
                resolver(cancionId);
              },
            }).catch((e) => {
              if (!empezada) fallar(e);
            });
          });
          if (playlistDestino.current) {
            const pl = await almacen().playlists.leer(playlistDestino.current);
            if (pl)
              await almacen().playlists.poner(conCanciones(pl, [destino]));
          }
          await guardarYa({ cancionId: destino });
          setFase("charla");
          return { tipo: "cancion" as const, id: destino };
        }
        if (plan && artista) {
          // Varias canciones de un artista tuyo: van a SU página, no a una playlist. Se hacen una tras
          // otra y cada una aparece en el artista en cuanto está pedida.
          const yo = artista;
          const entradas = plan.entradas;
          void (async () => {
            for (const e of entradas) {
              try {
                const hecho = await generarCancion(e.receta, { titulo: e.titulo, porque: e.porque, artista: yo });
                const c = await almacen().canciones.leer(hecho.cancionId);
                if (c) await almacen().canciones.poner(quedarme(c, hecho.versionId));
              } catch {
                /* la versión queda «No salió» con su motivo (o en «generando» si sigue en la nube) */
              }
            }
          })();
          await guardarYa();
          setFase("charla");
          return { tipo: "artista" as const, id: yo.id };
        }
        if (plan) {
          const playlist = nuevaPlaylist({
            nombre: plan.nombre,
            porque: plan.porque,
          });
          await almacen().playlists.poner(playlist);
          // Se llena mientras escuchas: la pantalla de la playlist enseña el avance.
          // Lo que entra en una playlist está en tu biblioteca: se queda guardado.
          const generarYQuedar: typeof generarCancion = async (r, d) => {
            const hecho = await generarCancion(r, d);
            const c = await almacen().canciones.leer(hecho.cancionId);
            if (c)
              await almacen().canciones.poner(quedarme(c, hecho.versionId));
            return hecho;
          };
          void generarPlaylist({
            almacen: almacen(),
            playlistId: playlist.id,
            plan,
            generar: generarYQuedar,
          }).catch(() => undefined);
          await guardarYa({ playlistId: playlist.id });
          setFase("charla");
          return { tipo: "playlist" as const, id: playlist.id };
        }
        setFase("charla");
        return null;
      } catch (e) {
        setFase("error");
        setError(
          e instanceof Error ? e.message : "No ha salido. Prueba otra vez.",
        );
        return null;
      } finally {
        setAvance(null);
      }
    },
    [falso, opciones.hayCuenta, receta, plan, artista, guardarYa],
  );

  /** Tocar a mano lo que se le pedirá a la IA: la frase, el encargo técnico, el estilo o la letra. */
  const afinar = useCallback(
    (campos: {
      resumen?: string;
      descripcion?: string;
      estilo?: string;
      letra?: string;
    }) => {
      const e = estadoRef.current;
      const p = { ...e.parcial };
      if (campos.estilo !== undefined)
        p.estilo = campos.estilo.trim() || undefined;
      if (campos.letra !== undefined)
        p.letra = campos.letra.trim() || undefined;
      setEstado({
        ...e,
        parcial: p,
        ...(campos.resumen !== undefined
          ? { resumen: campos.resumen.trim() || undefined }
          : {}),
        ...(campos.descripcion !== undefined
          ? { descripcion: campos.descripcion.trim() || undefined }
          : {}),
      });
    },
    [setEstado],
  );

  const reiniciar = useCallback(() => {
    void guardarYa();
    charlaId.current = idDeCharla();
    setCancionDeLaCharla(null);
    setEstado(conversacionVacia());
    setMensajes([]);
    setFase("charla");
    setError(null);
    setArtista(null);
    setChips([]);
    setListoCharla(false);
    setPensando(false);
    turno.current += 1;
    mensajesRef.current = [];
    playlistDestino.current = null;
  }, [setEstado, guardarYa]);

  const abrir = useCallback(
    async (charla: CharlaGuardada) => {
      await guardarYa();
      turno.current += 1;
      charlaId.current = charla.id;
      const a = almacen();
      const [cancion, art] = await Promise.all([
        charla.cancionId ? a.canciones.leer(charla.cancionId).catch(() => null) : null,
        charla.artistaId ? a.artistas.leer(charla.artistaId).catch(() => null) : null,
      ]);
      setEstado(charla.estado);
      mensajesRef.current = charla.mensajes;
      setMensajes(charla.mensajes);
      setArtista(art ?? null);
      setCancionDeLaCharla(cancion ? { id: cancion.id, titulo: cancion.titulo } : null);
      setFase("charla");
      setError(null);
      setChips([]);
      setPensando(false);
      // Lo que ya se había entendido se puede hacer tal cual; lo que digas ahora lo afina.
      setListoCharla(!!(charla.estado.resumen || charla.estado.descripcion || cancion));
      playlistDestino.current = null;
    },
    [setEstado, guardarYa],
  );

  const soltarCancion = useCallback(() => setCancionDeLaCharla(null), []);

  return {
    mensajes,
    pregunta,
    quiere: estado.quiere,
    receta,
    plan,
    resumen,
    creditos: falso ? 0 : creditos,
    creditosBoceto: falso ? 0 : creditosDeBoceto(),
    falso,
    fase,
    avance,
    error,
    artista,
    chips,
    pensando,
    listo,
    falta: charlando && !listo ? (estado.falta ?? []) : [],
    ficha: estado.ficha ?? null,
    descripcion: estado.descripcion ?? null,
    titulo: receta ? (estado.titulo ?? tituloDe(receta, artista ? { artista } : {})) : null,
    afinar,
    empezado: estado.frases.length > 0,
    escribir,
    responder,
    generar,
    reiniciar,
    abrir,
    cancionDeLaCharla,
    soltarCancion,
  };
}
