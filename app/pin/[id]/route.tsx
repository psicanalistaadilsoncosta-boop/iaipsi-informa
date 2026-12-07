// app/pin/[id]/route.tsx — imagem vertical (1000 x 1500) de um produto, para os pins do Pinterest.
// Ex.: https://www.comlupa.com.br/pin/123
// Foto do produto em cima; embaixo, faixa azul-marinho com nome, preço, desconto, loja e a marca Com a Lupa.
// Se a foto da loja estiver num formato que o desenhador não lê (ex.: WebP) ou não abrir,
// devolve a foto original da loja (o pin sai como antes, mas nunca sem imagem).

import { ImageResponse } from 'next/og';
import { lerUm } from '@/lib/pinados';

export const dynamic = 'force-dynamic';

const LARG = 1000;
const ALT = 1500;
const FOTO_ALT = 950; // altura da área da foto

const brl = (v: any) => 'R$ ' + Number(v).toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

// mesma regra do feed: foto em https e grande
function imagemOriginal(u: string) {
  let s = String(u || '').trim().replace(/^http:\/\//i, 'https://');
  s = s.replace(/\/cdn-cgi\/image\/([^/]*?)\bh=\d+/i, (_m, pre) => `/cdn-cgi/image/${pre}h=1000`);
  return s;
}

// quando não dá para desenhar: entrega a própria foto da loja (o Pinterest não segue redirecionamento de imagem)
async function voltarParaOriginal(url: string) {
  if (!url) return new Response('sem imagem', { status: 404 });
  try {
    const r = await fetch(url, {
      headers: { 'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126 Safari/537.36' },
      signal: AbortSignal.timeout(8000),
    });
    const tipo = (r.headers.get('content-type') || '').split(';')[0].trim();
    if (!r.ok || !tipo.startsWith('image/')) return new Response('sem imagem', { status: 404 });
    return new Response(await r.arrayBuffer(), {
      headers: { 'Content-Type': tipo, 'Cache-Control': 'public, s-maxage=86400, stale-while-revalidate=604800' },
    });
  } catch {
    return new Response('sem imagem', { status: 404 });
  }
}

// baixa a foto e devolve como data URL; null se não der (formato não aceito, erro, demora)
async function fotoComoDataURL(url: string): Promise<string | null> {
  try {
    const r = await fetch(url, {
      headers: { 'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126 Safari/537.36', Accept: 'image/jpeg,image/png,image/*;q=0.8' },
      signal: AbortSignal.timeout(8000),
    });
    if (!r.ok) return null;
    const tipo = (r.headers.get('content-type') || '').split(';')[0].trim().toLowerCase();
    if (!['image/jpeg', 'image/jpg', 'image/png', 'image/gif'].includes(tipo)) return null; // WebP/AVIF/SVG: não
    const buf = Buffer.from(await r.arrayBuffer());
    if (buf.length < 500 || buf.length > 6_000_000) return null;
    return `data:${tipo === 'image/jpg' ? 'image/jpeg' : tipo};base64,${buf.toString('base64')}`;
  } catch {
    return null;
  }
}

export async function GET(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  let p: any = null;
  try { p = await lerUm(decodeURIComponent(String(id))); } catch {}
  if (!p || !p.imagem) return voltarParaOriginal('');

  const original = imagemOriginal(p.imagem);
  const foto = await fotoComoDataURL(original);
  if (!foto) return voltarParaOriginal(original);

  const preco = Number(p.preco) || 0;
  const de = Number(p.precoOriginal) > preco ? Number(p.precoOriginal) : 0;
  const desconto = de && preco ? Math.round((1 - preco / de) * 100) : 0;
  const loja = String(p.lojaNome || p.loja || '').trim();
  let nome = String(p.nome || '').replace(/\s+/g, ' ').trim();
  if (nome.length > 70) nome = nome.slice(0, 68).trim() + '…';

  try {
    return new ImageResponse(
      (
        <div style={{ width: LARG, height: ALT, display: 'flex', flexDirection: 'column', background: '#ffffff', fontFamily: 'sans-serif' }}>
          {/* Foto */}
          <div style={{ width: LARG, height: FOTO_ALT, display: 'flex', alignItems: 'center', justifyContent: 'center', position: 'relative', background: '#ffffff' }}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={foto} alt="" width={880} height={860} style={{ width: 880, height: 860, objectFit: 'contain' }} />
            {desconto >= 5 && (
              <div style={{ position: 'absolute', top: 40, left: 40, display: 'flex', background: '#dc2626', color: '#ffffff', fontSize: 56, fontWeight: 800, padding: '12px 28px', borderRadius: 999 }}>
                -{desconto}%
              </div>
            )}
          </div>

          {/* Faixa de informações */}
          <div style={{ flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'space-between', background: '#0F172A', padding: '44px 56px 40px' }}>
            <div style={{ display: 'flex', flexDirection: 'column' }}>
              {loja && (
                <div style={{ display: 'flex', fontSize: 30, fontWeight: 700, color: '#94A3B8', letterSpacing: 2, textTransform: 'uppercase', marginBottom: 14 }}>{loja}</div>
              )}
              <div style={{ display: 'flex', fontSize: 50, fontWeight: 800, color: '#ffffff', lineHeight: 1.18 }}>{nome}</div>
            </div>

            {/* Preço */}
            <div style={{ display: 'flex', flexDirection: 'column' }}>
              {de > 0 && (
                <div style={{ display: 'flex', fontSize: 36, color: '#94A3B8', textDecoration: 'line-through', marginBottom: 4 }}>de {brl(de)}</div>
              )}
              {preco > 0 && (
                <div style={{ display: 'flex', alignItems: 'baseline' }}>
                  <span style={{ fontSize: 40, color: '#FBBF24', fontWeight: 700, marginRight: 14 }}>por</span>
                  <span style={{ fontSize: 92, color: '#FBBF24', fontWeight: 800, lineHeight: 1 }}>{brl(preco)}</span>
                </div>
              )}
            </div>

            {/* Marca */}
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', borderTop: '2px solid #1E293B', paddingTop: 22 }}>
              <div style={{ display: 'flex', alignItems: 'center' }}>
                <div style={{ width: 56, height: 56, borderRadius: 16, background: '#F59E0B', display: 'flex', alignItems: 'center', justifyContent: 'center', marginRight: 14 }}>
                  <svg width="34" height="34" viewBox="0 0 24 24" fill="none" stroke="#0F172A" strokeWidth="2.8" strokeLinecap="round">
                    <circle cx="10.5" cy="10.5" r="6.5" />
                    <line x1="15.5" y1="15.5" x2="21" y2="21" />
                  </svg>
                </div>
                <div style={{ display: 'flex', fontSize: 36, fontWeight: 800, color: '#ffffff' }}>
                  Com a <span style={{ color: '#FBBF24', marginLeft: 10 }}>Lupa</span>
                </div>
              </div>
              <div style={{ display: 'flex', fontSize: 26, color: '#94A3B8' }}>comlupa.com.br</div>
            </div>
          </div>
        </div>
      ),
      {
        width: LARG,
        height: ALT,
        headers: { 'Cache-Control': 'public, s-maxage=86400, stale-while-revalidate=604800' },
      }
    );
  } catch {
    return voltarParaOriginal(original);
  }
}
