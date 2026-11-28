import { reenviarAAuraStudio } from '@/lib/bolsillo/puente';

// El saldo del monedero de aura: el puente a aura Studio (src/lib/bolsillo/puente.ts).
export const dynamic = 'force-dynamic';
export const maxDuration = 30;

export async function GET(request: Request) {
  return reenviarAAuraStudio({ que: 'saldo', autorizacion: request.headers.get('authorization'), esperaMs: 20_000 });
}
