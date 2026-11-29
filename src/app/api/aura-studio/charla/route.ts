import { turnoDeCharla } from '@/lib/bolsillo/charlaServidor';

// La charla de Crear: Claude desde el servidor de aura Music, con la sesión de aura comprobada
// (src/lib/bolsillo/charlaServidor.ts). El chat de aura Studio no contestaba a tiempo.
export const dynamic = 'force-dynamic';
export const maxDuration = 120;

export async function POST(request: Request) {
  let cuerpo: unknown;
  try {
    cuerpo = await request.json();
  } catch {
    cuerpo = null;
  }
  return turnoDeCharla(request.headers.get('authorization'), cuerpo, { signal: request.signal });
}
