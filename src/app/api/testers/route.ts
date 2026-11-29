import { ensayoEnElServidor } from '@/lib/bolsillo/testers/servidor';

// El ensayo con testers simulados (solo admins de aura): src/lib/bolsillo/testers/.
export const dynamic = 'force-dynamic';
export const maxDuration = 300;

export async function GET(request: Request) {
  return ensayoEnElServidor('GET', request.headers.get('authorization'), null);
}

export async function POST(request: Request) {
  let cuerpo: unknown = null;
  try {
    cuerpo = await request.json();
  } catch {
    cuerpo = null;
  }
  return ensayoEnElServidor('POST', request.headers.get('authorization'), cuerpo);
}
