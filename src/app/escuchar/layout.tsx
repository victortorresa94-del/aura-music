import type { Metadata, Viewport } from 'next';
import type { ReactNode } from 'react';

/**
 * Bolsillo es OTRA app instalable, con su manifiesto: instalada desde `/escuchar`
 * abre `/escuchar`. Con el manifiesto del estudio (`start_url: '/'`), al pasarla a
 * PWA en el móvil se abría el DAW (29-nov-2026, «¿por qué se me abre el DAW?»).
 */
export const metadata: Metadata = {
  title: 'aura Music',
  description: 'Tu música, hecha con IA para cada momento: dormir, currar, limpiar la casa. Te la quedas y suena sin red.',
  manifest: '/escuchar.webmanifest',
  appleWebApp: { capable: true, title: 'aura Music', statusBarStyle: 'default' },
  // SU icono (el vinilo con la «a»), no la onda del estudio: el iPhone coge el apple-touch-icon
  // de la página en la que pulsas «Añadir a pantalla de inicio».
  icons: {
    icon: [
      { url: '/icons/music-192.png', sizes: '192x192', type: 'image/png' },
      { url: '/icons/music-512.png', sizes: '512x512', type: 'image/png' },
    ],
    apple: [{ url: '/icons/music-apple-touch-icon.png', sizes: '180x180', type: 'image/png' }],
  },
};

// La barra de estado del iPhone del color del suelo de bolsillo (teñido de salvia), no blanca.
export const viewport: Viewport = {
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#EEF5F1' },
    { media: '(prefers-color-scheme: dark)', color: '#0F1513' },
  ],
};

export default function Layout({ children }: { children: ReactNode }) {
  return children;
}
