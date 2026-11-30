// app/p/[id]/page.tsx — página de um produto do Com a Lupa.
// É para onde os pins do Pinterest (e o Google) levam: a pessoa vê o produto aqui,
// clica em "Ver oferta" (passa pela /ir, que conta o clique) e pode seguir vendo outras ofertas da vitrine.
// (A /o/<id> continua igual: é o link curto do WhatsApp, que pula direto para a loja.)

import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import { lerUm, lerGaveta, lerDestino } from '@/lib/pinados';
import SeloLoja from '../../SeloLoja';
import BotaoWhatsApp from '../../BotaoWhatsApp';
import { TagsLupa } from '../../VitrineOfertaDia';

export const dynamic = 'force-dynamic';

type Cat = 'ambiente' | 'momento' | 'vistaSe' | 'beleza' | 'mercado' | 'praVoce';
const VITRINES: Record<Cat, { nome: string; href: string }> = {
  vistaSe: { nome: 'Vista-se', href: '/vista-se' },
  beleza: { nome: 'Beleza', href: '/beleza' },
  ambiente: { nome: 'Monte seu Ambiente', href: '/monte-seu-ambiente' },
  momento: { nome: 'Monte seu Momento', href: '/monte-seu-momento' },
  mercado: { nome: 'Mercado', href: '/mercado' },
  praVoce: { nome: 'Lupa pra você', href: '/pra-voce' },
};

function vitrineDo(p: any): Cat | null {
  if (p.vistaSe) return 'vistaSe';
  if (p.beleza) return 'beleza';
  if (p.ambiente || p.tipoAmbiente) return 'ambiente';
  if (p.momento || p.tipoMomento) return 'momento';
  if (p.mercado) return 'mercado';
  if (p.praVoce) return 'praVoce';
  return null;
}

const brl = (v: any) => 'R$ ' + Number(v).toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const descontoReal = (p: any) => (Number(p.precoOriginal) > Number(p.preco) && Number(p.preco) > 0
  ? Math.round((1 - Number(p.preco) / Number(p.precoOriginal)) * 100) : 0);
const temPreco = (p: any) => Number(p?.preco) > 0;
const vitrinavel = (p: any) => p && !p.cartaoLoja && p.imagem && temPreco(p) && p.link;

function linkIr(p: any) {
  return `/ir?url=${encodeURIComponent(p.link)}&nome=${encodeURIComponent(p.nome || '')}&imagem=${encodeURIComponent(p.imagem || '')}&loja=${encodeURIComponent(p.lojaNome || p.loja || '')}&de=${encodeURIComponent('/p/' + p.id)}`;
}

function falaDaLupa(p: any) {
  const caiu = p.caiuEm && Number(p.caiuDe) > Number(p.preco) && Date.now() - new Date(p.caiuEm).getTime() < 7 * 86400000;
  if (caiu) return `Estava ${brl(p.caiuDe)} e agora está ${brl(p.preco)}. O preço de referência não mudou: a queda é de verdade.`;
  if (descontoReal(p) > 0) return `Está ${brl(Number(p.precoOriginal) - Number(p.preco))} abaixo do preço de antes. Vale olhar de perto.`;
  return 'A gente lupou. Você escolhe.';
}

async function ler(id: string) {
  try { return await lerUm(String(id)); } catch { return null; }
}

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const { id } = await params;
  const p = await ler(decodeURIComponent(id));
  if (!p) return { title: 'Oferta', robots: { index: false } };
  const loja = p.lojaNome || p.loja || '';
  const titulo = temPreco(p) ? `${p.nome} por ${brl(p.preco)}` : String(p.nome || 'Oferta');
  const descricao = `${descontoReal(p) ? `${descontoReal(p)}% de desconto. ` : ''}Oferta lupada pelo Com a Lupa${loja ? ` na ${loja}` : ''}. Confira preço e condições no site da loja.`;
  return {
    title: titulo,
    description: descricao,
    alternates: { canonical: `/p/${encodeURIComponent(String(p.id))}` },
    robots: { index: true, follow: true },
    openGraph: {
      type: 'website', siteName: 'Com a Lupa', title: titulo, description: descricao,
      images: p.imagem ? [{ url: p.imagem, alt: String(p.nome || '') }] : ['/og-image.jpg'],
    },
    twitter: { card: 'summary_large_image', title: titulo, description: descricao, images: p.imagem ? [p.imagem] : ['/og-image.jpg'] },
  };
}

export default async function PaginaProduto({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const p = await ler(decodeURIComponent(id));

  // Produto saiu do site (pin antigo no Pinterest): leva para as ofertas
  if (!p || !p.link || p.cartaoLoja) redirect('/ofertas-selecionadas');

  const cat = vitrineDo(p);
  const vitrine = cat ? VITRINES[cat] : { nome: 'Ofertas do Dia', href: '/oferta-do-dia' };
  let vizinhos: any[] = [];
  try {
    vizinhos = cat ? await lerGaveta(cat) : await lerDestino('oferta-do-dia');
  } catch {}
  const mais = vizinhos
    .filter(x => vitrinavel(x) && String(x.id) !== String(p.id))
    .sort((a, b) => descontoReal(b) - descontoReal(a))
    .slice(0, 8);

  const desconto = descontoReal(p);
  const loja = p.lojaNome || p.loja || '';
  const emUSD = p.moedaUSD || p.moedaOriginal === 'USD';

  // Dados estruturados (o Google entende que é um produto com preço)
  const ld = {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: p.nome,
    image: p.imagem ? [p.imagem] : undefined,
    ...(p.ean ? { gtin13: String(p.ean) } : {}),
    ...(loja ? { brand: { '@type': 'Brand', name: loja } } : {}),
    offers: temPreco(p) ? {
      '@type': 'Offer', priceCurrency: 'BRL', price: Number(p.preco).toFixed(2),
      availability: 'https://schema.org/InStock', url: `https://comlupa.com.br/p/${encodeURIComponent(String(p.id))}`,
    } : undefined,
  };

  return (
    <main style={{ maxWidth: 1000, margin: '0 auto', padding: '24px 16px 48px', fontFamily: 'system-ui, -apple-system, sans-serif', background: '#f9fafb', minHeight: '100vh' }}>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld) }} />
      <style>{`
        .pp-grid { display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 1fr); gap: 24px; }
        .pp-mais { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 12px; }
        @media (max-width: 760px) {
          .pp-grid { grid-template-columns: minmax(0, 1fr); }
          .pp-mais { grid-template-columns: repeat(2, minmax(0, 1fr)); }
        }
      `}</style>

      <nav style={{ fontSize: 13, color: '#6b7280', marginBottom: 14 }}>
        <a href="/" style={{ color: '#5B3E96', textDecoration: 'none', fontWeight: 600 }}>Com a Lupa</a>
        {' › '}
        <a href={vitrine.href} style={{ color: '#5B3E96', textDecoration: 'none', fontWeight: 600 }}>{vitrine.nome}</a>
      </nav>

      <section className="pp-grid" style={{ background: '#fff', border: '1px solid #e5e7eb', borderRadius: 16, padding: 20 }}>
        <div style={{ position: 'relative', background: '#fff', borderRadius: 12, border: '1px solid #f3f4f6', display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: 320, padding: 16 }}>
          {desconto > 0 && (
            <span style={{ position: 'absolute', top: 12, left: 12, background: '#dc2626', color: '#fff', fontWeight: 800, padding: '6px 12px', borderRadius: 8 }}>-{desconto}%</span>
          )}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={p.imagem} alt={p.nome} style={{ maxWidth: '100%', maxHeight: 460, objectFit: 'contain' }} />
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
            {loja && <span style={{ fontSize: 14, color: '#6b7280', fontWeight: 500 }}>🏪 {loja}</span>}
            <SeloLoja loja={p.loja} />
          </div>
          <TagsLupa p={p} />
          <h1 style={{ fontSize: '1.45rem', fontWeight: 800, color: '#111827', margin: 0, lineHeight: 1.3 }}>{p.nome}</h1>

          <div style={{ background: '#F8EEDE', borderRadius: 12, padding: '10px 14px', fontSize: '0.92rem', fontStyle: 'italic', color: '#374151' }}>
            🔍 <b style={{ fontStyle: 'normal' }}>Lupa:</b> {falaDaLupa(p)}
          </div>

          {temPreco(p) && (
            <div>
              {desconto > 0 && <div style={{ color: '#9ca3af', textDecoration: 'line-through' }}>{brl(p.precoOriginal)}</div>}
              <div style={{ fontSize: '2.2rem', fontWeight: 800, color: '#dc2626' }}>{brl(p.preco)}</div>
              {p.parcelas && Number(p.valorParcela) > 0 && (
                <div style={{ fontSize: 14, color: '#6b7280' }}>ou <b>{p.parcelas}x</b> de <b>{brl(p.valorParcela)}</b> sem juros</div>
              )}
              {emUSD && (
                <div style={{ fontSize: 12, color: '#92400e', background: '#fef3c7', padding: '4px 8px', borderRadius: 6, display: 'inline-block', marginTop: 6 }}>
                  💱 Preço convertido de dólar para real. A compra pode ter imposto de importação. Confira o valor final na loja.
                </div>
              )}
            </div>
          )}

          <a href={linkIr(p)} style={{ display: 'block', background: '#dc2626', color: '#fff', padding: '14px 24px', borderRadius: 12, fontWeight: 800, fontSize: '1.1rem', textAlign: 'center', textDecoration: 'none', boxShadow: '0 4px 12px rgba(220,38,38,0.3)' }}>
            Ver oferta na loja →
          </a>
          <BotaoWhatsApp id={p.id} nome={p.nome} link={p.link} imagem={p.imagem} preco={p.preco} destaque />
          <p style={{ fontSize: 12, color: '#9ca3af', margin: 0, lineHeight: 1.5 }}>
            ⚠️ Preço e condições podem mudar. Confira no site da loja antes de comprar. Link de afiliado: ao comprar, você apoia o Com a Lupa sem pagar nada a mais.
          </p>
        </div>
      </section>

      {mais.length > 0 && (
        <section style={{ marginTop: 28 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 12 }}>
            <h2 style={{ fontSize: '1.15rem', fontWeight: 800, color: '#111827', margin: 0 }}>Mais ofertas de {vitrine.nome}</h2>
            <a href={vitrine.href} style={{ marginLeft: 'auto', fontSize: 13, color: '#5B3E96', fontWeight: 700, textDecoration: 'none' }}>Ver todas →</a>
          </div>
          <div className="pp-mais">
            {mais.map(x => (
              <a key={x.id} href={`/p/${encodeURIComponent(String(x.id))}`} style={{ background: '#fff', border: '1px solid #e5e7eb', borderRadius: 12, padding: 10, textDecoration: 'none', color: '#111827', display: 'flex', flexDirection: 'column', gap: 6 }}>
                <div style={{ height: 140, display: 'flex', alignItems: 'center', justifyContent: 'center', position: 'relative' }}>
                  {descontoReal(x) > 0 && <span style={{ position: 'absolute', top: 0, left: 0, background: '#dc2626', color: '#fff', fontSize: 11, fontWeight: 800, padding: '2px 6px', borderRadius: 6 }}>-{descontoReal(x)}%</span>}
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={x.imagem} alt="" style={{ maxWidth: '100%', maxHeight: 140, objectFit: 'contain' }} />
                </div>
                <div style={{ fontSize: 13, fontWeight: 600, lineHeight: 1.3, display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>{x.nome}</div>
                <div style={{ color: '#dc2626', fontWeight: 800 }}>{brl(x.preco)}</div>
              </a>
            ))}
          </div>
        </section>
      )}
    </main>
  );
}
