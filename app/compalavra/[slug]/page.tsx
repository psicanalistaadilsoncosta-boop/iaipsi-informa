import type { Metadata } from 'next';
import { kv } from '@/lib/kv';
import { notFound } from 'next/navigation';
import Link from 'next/link';
import PlayerAudio from '../PlayerAudio';
import { categoriaCP } from '@/lib/compalavra-categorias';
import VideoYouTube from '../VideoYouTube';
import { idYouTube } from '@/lib/youtube';
import { noAr, dataPublicacao } from '@/lib/compalavra-no-ar';

// lê o KV a cada visita: antes do horário agendado o endereço dá "página não encontrada"
export const dynamic = 'force-dynamic';

// endereço do canal no YouTube (ex.: https://www.youtube.com/@seucanal); vazio = não mostra o botão de inscrição
const CANAL_YOUTUBE = 'https://www.youtube.com/@adilsoncostacomapalavra';

interface ArtigoComPalavra {
  id: string; slug: string; titulo: string; conteudo: string;
   resumo: string; imagem?: string; publicado: boolean; destaque: boolean;
  createdAt: string; updatedAt: string;
  audioUrl?: string; audioSegundos?: number; audioTipo?: string; categoria?: string;
  videoLupa?: string; videoNarrado?: string;
}

async function getArtigo(slug: string): Promise<ArtigoComPalavra | null> {
  try {
    const data = await kv.get<ArtigoComPalavra[]>('artigos:compalavra');
    return (data || []).find(a => a.slug === slug && noAr(a)) || null;
  } catch { return null; }
}

function renderConteudo(texto: string) {
  return texto.split('\n').map((linha, i) => {
    if (!linha.trim() || linha.trim() === '---') return <br key={i} />;
    if (linha.startsWith('## ')) return <h2 key={i} style={{ fontSize: '1.3rem', fontWeight: 800, color: '#111827', margin: '28px 0 12px' }}>{linha.replace('## ', '')}</h2>;
    if (linha.startsWith('# ')) return <h1 key={i} style={{ fontSize: '1.6rem', fontWeight: 900, color: '#111827', margin: '32px 0 14px' }}>{linha.replace('# ', '')}</h1>;
      const html = linha
      .replace(/\[([^\]]+)\]\((https?:\/\/[^\)]+)\)/g, '<a href="$2" target="_blank" rel="noopener" style="color:#0f766e;font-weight:600;">$1</a>')
      .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>');
    return <p key={i} style={{ margin: '0 0 16px', lineHeight: 1.8, color: '#1f2937', fontSize: '1.05rem' }} dangerouslySetInnerHTML={{ __html: html }} />;
  });
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const artigo = await getArtigo(slug);
  if (!artigo) return {};
  return {
    title: artigo.titulo,
    description: artigo.resumo,
    alternates: { canonical: `/compalavra/${artigo.slug}` },
    authors: [{ name: 'Adilson Costa', url: 'https://www.psicanalistaadilsoncosta.com' }],
    openGraph: {
      type: 'article',
      title: artigo.titulo,
      description: artigo.resumo,
      url: `/compalavra/${artigo.slug}`,
      publishedTime: dataPublicacao(artigo),
      modifiedTime: artigo.updatedAt,
      authors: ['Adilson Costa'],
      ...(artigo.imagem ? { images: [artigo.imagem] } : {}),
    },
    twitter: {
      card: 'summary_large_image',
      title: artigo.titulo,
      description: artigo.resumo,
      ...(artigo.imagem ? { images: [artigo.imagem] } : {}),
    },
  };
}

export default async function ArtigoComPalavraPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const artigo = await getArtigo(slug);
  if (!artigo) notFound();
  const cat = categoriaCP(artigo.categoria);
  const idLupa = idYouTube(artigo.videoLupa);
  const idNarrado = idYouTube(artigo.videoNarrado);

  return (
    <main style={{ maxWidth: '720px', margin: '0 auto', padding: '24px 16px', fontFamily: "Inter, system-ui, -apple-system, 'Segoe UI', sans-serif", color: '#1f2937' }}>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            '@context': 'https://schema.org',
            '@type': 'Article',
            headline: artigo.titulo,
            description: artigo.resumo,
            ...(artigo.imagem ? { image: artigo.imagem } : {}),
            datePublished: dataPublicacao(artigo),
            dateModified: artigo.updatedAt || artigo.createdAt,
            author: { '@type': 'Person', name: 'Adilson Costa', url: 'https://www.psicanalistaadilsoncosta.com', jobTitle: 'Psicanalista', sameAs: ['https://iaipsi.com'] },
            publisher: { '@type': 'Organization', name: 'Com a Lupa', url: 'https://comlupa.com.br' },
            mainEntityOfPage: `https://comlupa.com.br/compalavra/${artigo.slug}`,
          }).replace(/</g, '\\u003c'),
        }}
      />
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '12px', flexWrap: 'wrap', marginBottom: '24px' }}>
        <nav style={{ fontSize: '0.8rem', color: '#6b7280', flex: '1 1 260px', minWidth: 0 }}>
          <Link href="/" style={{ color: '#0f766e', textDecoration: 'none' }}>Início</Link>
          {' / '}
          <Link href="/compalavra" style={{ color: '#0f766e', textDecoration: 'none' }}>ComAPalavra</Link>
          {' / '}
          <span>{artigo.titulo}</span>
        </nav>
        <Link href="/compalavra" style={{ backgroundColor: '#0f766e', color: '#fff', padding: '10px 18px', borderRadius: '999px', fontWeight: 700, fontSize: '0.88rem', textDecoration: 'none', whiteSpace: 'nowrap' }}>
          📚 Todos os artigos da coluna →
        </Link>
      </div>

      <div style={{ borderBottom: '2px solid #0f766e', marginBottom: '32px', paddingBottom: '20px' }}>
        <div style={{ fontSize: '0.7rem', fontWeight: 700, letterSpacing: '2px', color: '#0f766e', textTransform: 'uppercase', marginBottom: '10px' }}>{cat.emoji} ComAPalavra · {cat.nome} · Adilson Costa</div>
        <h1 style={{ fontSize: '2rem', fontWeight: 900, color: '#111827', margin: '0 0 14px', lineHeight: 1.2 }}>{artigo.titulo}</h1>
        {artigo.resumo && <p style={{ color: '#374151', fontSize: '1.1rem', margin: '0 0 16px', lineHeight: 1.6, fontStyle: 'italic' }}>{artigo.resumo}</p>}
        <div style={{ fontSize: '0.8rem', color: '#9ca3af' }}>
          Publicado em {new Date(dataPublicacao(artigo)).toLocaleDateString('pt-BR', { day: '2-digit', month: 'long', year: 'numeric' })}
        </div>
      </div>

      {artigo.audioUrl && <PlayerAudio src={artigo.audioUrl} segundos={artigo.audioSegundos} rotulo={artigo.audioTipo === 'gravacao' ? 'Ouça na voz do autor' : 'Ouça este artigo'} />}

      {artigo.imagem && (
        <div style={{ marginBottom: '32px', borderRadius: '12px', overflow: 'hidden' }}>
          <img src={artigo.imagem} alt={artigo.titulo} style={{ width: '100%', maxHeight: '400px', objectFit: 'cover' }} />
        </div>
      )}

      <article>{renderConteudo(artigo.conteudo)}</article>

      {(idLupa || idNarrado) && (
        <section style={{ marginTop: '40px', padding: '20px', backgroundColor: '#f0fdfa', borderRadius: '12px', border: '1px solid #a7f3d0' }}>
          <h2 style={{ fontSize: '1.1rem', fontWeight: 800, color: '#065f46', margin: '0 0 16px' }}>🎬 Assista também no canal</h2>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: '16px' }}>
            {idLupa && <VideoYouTube id={idLupa} titulo={artigo.titulo} rotulo="🔍 Conversa com a Lupa  (quartas-feiras)" />}
            {idNarrado && <VideoYouTube id={idNarrado} titulo={artigo.titulo} rotulo="🎙 Versão narrada (segundas-feiras)" />}
          </div>
          {CANAL_YOUTUBE && (
            <a href={CANAL_YOUTUBE} target="_blank" rel="noopener" style={{ display: 'inline-block', marginTop: '16px', color: '#0f766e', fontWeight: 700, textDecoration: 'none', fontSize: '0.9rem' }}>
              ▶ Inscreva-se no canal Com a Palavra →
            </a>
          )}
        </section>
      )}


      <div style={{ marginTop: '48px', padding: '24px', backgroundColor: '#f0fdfa', borderRadius: '12px', border: '1px solid #a7f3d0', textAlign: 'center' }}>
        <div style={{ fontWeight: 800, color: '#065f46', fontSize: '1rem', marginBottom: '4px' }}>Adilson Costa</div>
        <div style={{ color: '#047857', fontSize: '0.875rem' }}>Psicanalista · Coluna ComAPalavra</div>
      </div>

      <div style={{ marginTop: '32px', textAlign: 'center' }}>
        <Link href="/compalavra" style={{ display: 'inline-block', backgroundColor: '#0f766e', color: '#fff', padding: '14px 28px', borderRadius: '12px', fontWeight: 800, fontSize: '1rem', textDecoration: 'none' }}>📚 Ver todos os artigos da coluna →</Link>
      </div>
    </main>
  );
}
