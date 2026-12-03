import type { Metadata } from 'next';
import { Analytics } from '@vercel/analytics/next';

export const metadata: Metadata = {
  metadataBase: new URL('https://comlupa.com.br'),
  title: {
    default: 'Com a Lupa — notícias e ofertas vistas de perto',
    template: '%s | Com a Lupa',
  },
  description: 'Notícias de política, economia, saúde mental e psicanálise com análises editoriais de Adilson Costa — psicanalista e consultor organizacional.',
  keywords: ['Com a Lupa', 'ofertas', 'cupons', 'notícias', 'análise editorial', 'psicanálise', 'saúde mental', 'liderança', 'Adilson Costa', 'IAIPSI'],
   openGraph: {
    type: 'website',
    locale: 'pt_BR',
    url: 'https://comlupa.com.br',
    siteName: 'Com a Lupa',
    title: 'Com a Lupa — notícias e ofertas vistas de perto',
    description: 'Notícias com análises editoriais de Adilson Costa e ofertas selecionadas a dedo.',
    images: [{ url: '/og-image.jpg', width: 1200, height: 630, alt: 'Com a Lupa' }],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Com a Lupa — notícias e ofertas vistas de perto',
    description: 'Notícias com análises editoriais de Adilson Costa e ofertas selecionadas a dedo.',
    images: ['/og-image.jpg'],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: { index: true, follow: true },
  },
  verification: {
    google: [
      '1cHg7n-AwRyL02QBJbB24LjNz-GuZCMHsxsjYKC1U0Y',
      'OXdN9to7m306Es3y8zOYiNKNYcRotHuuL-BhknAovmU',
    ],
    other: {
      'mitgo-verification': '184e98de-443a-47c6-8afa-e3317f0c1980',
      'lomadee': '2324685',
      'p:domain_verify': '81475f01e5ee4d7a18c350960c9f7eb1',
    },
  },
};





export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="pt-BR">
           <body>
        {/* Faixa do topo (todas as páginas) — azul-marinho e âmbar, no estilo novo do site */}
        <div
          style={{
            background: '#0F172A',
            color: '#CBD5E1',
            padding: '7px 16px',
            fontSize: '13px',
            fontFamily: 'system-ui, -apple-system, sans-serif',
            letterSpacing: '0.2px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '8px 18px',
            flexWrap: 'wrap',
          }}
        >
          <span>🔍 <strong style={{ color: '#FFFFFF' }}>Com a <span style={{ color: '#FBBF24' }}>Lupa</span></strong> · Tem coisa que só aparece quando você olha de perto.</span>
          <form action="/busca" method="get" style={{ display: 'flex', gap: '6px', margin: 0 }}>
            <input
              type="search"
              name="q"
              placeholder="Buscar ofertas..."
              aria-label="Buscar ofertas"
              style={{
                padding: '6px 14px',
                borderRadius: '999px',
                border: '1px solid #334155',
                background: '#1E293B',
                color: '#FFFFFF',
                fontSize: '13px',
                width: '190px',
                outline: 'none',
              }}
            />
            <button
              type="submit"
              style={{
                background: '#D97706',
                color: '#FFFFFF',
                border: 'none',
                borderRadius: '999px',
                padding: '6px 16px',
                fontWeight: 700,
                fontSize: '13px',
                cursor: 'pointer',
              }}
            >
              Buscar
            </button>
          </form>
        </div>
        {children}
        <Analytics />
      </body>
    </html>
  );
}