'use client';

/**
 * Lo que aura sabe de tu música, vivo: se repinta cuando cualquier parte de la
 * app le enseña algo (la charla, «Me la quedo», un retoque, una escucha). La
 * lógica es `src/lib/bolsillo/cerebro/`; esto la conecta con React.
 */

import { useCallback, useEffect, useMemo, useState } from 'react';
import { almacen } from '@/lib/bolsillo/almacen';
import {
  borrarApunte,
  confirmarApunte,
  olvidarLoQueHaces,
  olvidarTodo,
  rechazarApunte,
  vistaDelCerebro,
  type VistaDelCerebro,
} from '@/lib/bolsillo/cerebro/cerebro';
import { cambiarCerebro, leerCerebroGuardado } from '@/lib/bolsillo/cerebro/guardado';
import type { CerebroMusical } from '@/lib/bolsillo/cerebro/tipos';

export interface CerebroMusicalVivo {
  cargando: boolean;
  vista: VistaDelCerebro | null;
  /** Borrar algo: sale y no vuelve solo. */
  borrar(clave: string): Promise<void>;
  /** «Sí, es así». */
  confirmar(clave: string): Promise<void>;
  /** «No». */
  rechazar(clave: string): Promise<void>;
  olvidarLoQueHaces(): Promise<void>;
  olvidarTodo(): Promise<void>;
}

export function useCerebroMusical(): CerebroMusicalVivo {
  const [cerebro, setCerebro] = useState<CerebroMusical | null>(null);

  useEffect(() => {
    const a = almacen();
    let vivo = true;
    const recargar = () =>
      leerCerebroGuardado(a)
        .then((c) => {
          if (vivo) setCerebro(c);
        })
        .catch(() => undefined);
    void recargar();
    const quitar = a.suscribir((cambio) => {
      if (cambio.coleccion === 'cerebro') void recargar();
    });
    return () => {
      vivo = false;
      quitar();
    };
  }, []);

  const vista = useMemo(() => (cerebro ? vistaDelCerebro(cerebro, Date.now()) : null), [cerebro]);

  const borrar = useCallback((clave: string) => cambiarCerebro((c, ahora) => borrarApunte(c, clave, ahora)), []);
  const confirmar = useCallback((clave: string) => cambiarCerebro((c, ahora) => confirmarApunte(c, clave, ahora)), []);
  const rechazar = useCallback((clave: string) => cambiarCerebro((c, ahora) => rechazarApunte(c, clave, ahora)), []);
  const haces = useCallback(() => cambiarCerebro((c, ahora) => olvidarLoQueHaces(c, ahora)), []);
  const todo = useCallback(() => cambiarCerebro((c, ahora) => olvidarTodo(c, ahora)), []);

  return { cargando: !cerebro, vista, borrar, confirmar, rechazar, olvidarLoQueHaces: haces, olvidarTodo: todo };
}
