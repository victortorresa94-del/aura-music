"use client";

/** Las charlas de Crear guardadas en el móvil, de la más reciente a la más vieja. */

import { useCallback, useEffect, useState } from "react";
import { almacen } from "@/lib/bolsillo/almacen";
import { ordenarCharlas, type CharlaGuardada } from "@/lib/bolsillo/crear/historial";

export function useHistorialDeCharlas(): {
  charlas: CharlaGuardada[];
  borrar(id: string): Promise<void>;
} {
  const [charlas, setCharlas] = useState<CharlaGuardada[]>([]);

  useEffect(() => {
    let vivo = true;
    let pendiente: ReturnType<typeof setTimeout> | null = null;
    const a = almacen();
    const recargar = async () => {
      try {
        const todas = await a.charlas.todos();
        if (vivo) setCharlas(ordenarCharlas(todas));
      } catch {
        if (vivo) setCharlas([]);
      }
    };
    void recargar();
    const quitar = a.suscribir((cambio) => {
      if (cambio.coleccion !== "charlas") return;
      if (pendiente) clearTimeout(pendiente);
      pendiente = setTimeout(() => void recargar(), 60);
    });
    return () => {
      vivo = false;
      if (pendiente) clearTimeout(pendiente);
      quitar();
    };
  }, []);

  const borrar = useCallback(async (id: string) => {
    await almacen().charlas.borrar(id);
  }, []);

  return { charlas, borrar };
}
