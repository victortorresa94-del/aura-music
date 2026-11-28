import { reenviarAAuraStudio } from '@/lib/bolsillo/puente';

// Crear y mirar cómo va: el puente a aura Studio (src/lib/bolsillo/puente.ts).
// Lyria por Google contesta con el audio en la misma petición: puede tardar minutos.
export const dynamic = 'force-dynamic';
export const maxDuration = 300;

export async function POST(request: Request) {
  let cuerpo: unknown;
  try {
    cuerpo = await request.json();
  } catch {
    cuerpo = null;
  }
  return reenviarAAuraStudio({ que: 'fal', autorizacion: request.headers.get('authorization'), cuerpo });
}
