import type { Viewport } from 'next';
import type { ReactNode } from 'react';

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
