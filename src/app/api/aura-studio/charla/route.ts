import { reenviarAAuraStudio } from '@/lib/bolsillo/puente';

// La charla de Crear con aura: el puente a su chat (src/lib/bolsillo/puente.ts).
// El texto del sistema y el modelo se ponen en el servidor; el navegador solo manda los mensajes.
export const dynamic = 'force-dynamic';
export const maxDuration = 60;

export async function POST(request: Request) {
  let cuerpo: unknown;
  try {
    cuerpo = await request.json();
  } catch {
    cuerpo = null;
  }
  return reenviarAAuraStudio({ que: 'charla', autorizacion: request.headers.get('authorization'), cuerpo, esperaMs: 45_000 });
}
