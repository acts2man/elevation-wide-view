'use client';

import { useEffect } from 'react';
import { ArrowRight } from 'lucide-react';
import Link from 'next/link';
import { useElevation } from './provider';
import { PublicHeader, PublicFooter, Eyebrow } from './shared';

export function NotFoundPage() {
  const { tr, setNotFound } = useElevation();
  // Any address can be missing, so the provider can't tell from the route which tab title to use.
  useEffect(() => { setNotFound(true); return () => setNotFound(false); }, [setNotFound]);

  return <>
    <PublicHeader />
    <main>
      <section className="contact-hero not-found-hero">
        <img src="/images/summit.webp" alt="" aria-hidden="true" />
        <div className="site-container contact-hero-content">
          <Eyebrow gold>{tr('Page not found', 'Página no encontrada', 'Seite nicht gefunden')}</Eyebrow>
          <h1>{tr('This path doesn’t', 'Este camino no', 'Dieser Weg führt')}<em>{tr('lead anywhere.', 'lleva a ninguna parte.', 'nirgendwohin.')}</em></h1>
          <p>{tr('The page may have moved, or the address may have a typo. Here’s the way back.', 'Es posible que la página se haya movido o que la dirección tenga un error. Aquí tienes el camino de regreso.', 'Vielleicht wurde die Seite verschoben oder die Adresse enthält einen Tippfehler. Hier geht es zurück.')}</p>
          <div className="hero-actions">
            <Link className="button gold" href="/">{tr('Back to home', 'Volver al inicio', 'Zur Startseite')}<ArrowRight /></Link>
            <Link className="not-found-link" href="/studies">{tr('See the studies', 'Ver los estudios', 'Zu den Studien')}</Link>
          </div>
        </div>
      </section>
    </main>
    <PublicFooter />
  </>;
}
