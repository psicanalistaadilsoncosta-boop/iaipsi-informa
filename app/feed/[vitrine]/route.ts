// app/feed/[vitrine]/route.ts — feed RSS de cada vitrine, para o Pinterest criar os pins sozinho.
// Ex.: https://www.comlupa.com.br/feed/vista-se
// Cada item leva para a página do produto no site (/p/<id>), não direto para a loja.
// Vitrines: vista-se, beleza, ambiente, momento, mercado, pra-voce, oferta-do-dia

import { lerGaveta, lerDestino } from '@/lib/pinados';

export const dynamic = 'force-dynamic';

// o Pinterest registrou o site com www: os links do feed usam o mesmo endereço
const BASE = 'https://www.comlupa.com.br';
const MAX_ITENS = 50;

const FEEDS: Record<string, { titulo: string; pagina: string; ler: () => Promise<any[]> }> = {
  'vista-se': { titulo: 'Vista-se', pagina: '/vista-se', ler: () => lerGaveta('vistaSe') },
  'beleza': { titulo: 'Beleza', pagina: '/beleza', ler: () => lerGaveta('beleza') },
  'ambiente': { titulo: 'Monte seu Ambiente', pagina: '/monte-seu-ambiente', ler: () => lerGaveta('ambiente') },
  'momento': { titulo: 'Monte seu Momento', pagina: '/monte-seu-momento', ler: () => lerGaveta('momento') },
  'mercado': { titulo: 'Mercado', pagina: '/mercado', ler: () => lerGaveta('mercado') },
  'pra-voce': { titulo: 'Lupa pra você', pagina: '/pra-voce', ler: () => lerGaveta('praVoce') },
  'oferta-do-dia': { titulo: 'Ofertas do Dia', pagina: '/oferta-do-dia', ler: () => lerDestino('oferta-do-dia') },
};

const xml = (s: any) => String(s ?? '')
  .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&apos;');
const brl = (v: any) => 'R$ ' + Number(v).toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const quando = (p: any) => new Date(p.atualizadoEm || p.pinedAt || p.importadoEm || 0).getTime() || 0;
const tipoImagem = (u: string) => /\.png(\?|$)/i.test(u) ? 'image/png' : /\.webp(\?|$)/i.test(u) ? 'image/webp' : 'image/jpeg';

// Pinterest: foto em https e grande o bastante (foto em http ou pequena pode ser recusada sem aviso)
function imagemPin(u: string) {
  let s = String(u || '').trim().replace(/^http:\/\//i, 'https://');
  s = s.replace(/\/cdn-cgi\/image\/([^/]*?)\bh=\d+/i, (_m, pre) => `/cdn-cgi/image/${pre}h=1000`); // ex.: Wine
  return s;
}

function servivel(p: any) {
  if (!p || p.cartaoLoja || !p.link) return false;
  if (!(Number(p.preco) > 0)) return false;
  try { const u = new URL(String(p.imagem || '')); return u.protocol === 'https:' || u.protocol === 'http:'; } catch { return false; }
}

export async function GET(_req: Request, { params }: { params: Promise<{ vitrine: string }> }) {
  const { vitrine } = await params;
  const feed = FEEDS[vitrine];
  if (!feed) return new Response('Feed não encontrado', { status: 404 });

  let produtos: any[] = [];
  try { produtos = await feed.ler(); } catch {}
  const itens = produtos.filter(servivel).sort((a, b) => quando(b) - quando(a)).slice(0, MAX_ITENS);

  const corpo = itens.map(p => {
    const link = `${BASE}/p/${encodeURIComponent(String(p.id))}`;
    const de = Number(p.precoOriginal) > Number(p.preco) ? Number(p.precoOriginal) : 0;
    const desconto = de ? Math.round((1 - Number(p.preco) / de) * 100) : 0;
    const loja = p.lojaNome || p.loja || '';
    const descricao = [
      de ? `De ${brl(de)} por ${brl(p.preco)} (-${desconto}%)` : `Por ${brl(p.preco)}`,
      loja ? `na ${loja}` : '',
      '· Oferta lupada pelo Com a Lupa',
    ].filter(Boolean).join(' ');
    const data = new Date(quando(p) || Date.now()).toUTCString();
    return `
    <item>
      <title>${xml(p.nome)}</title>
      <link>${xml(link)}</link>
      <guid isPermaLink="true">${xml(link)}</guid>
      <pubDate>${data}</pubDate>
      <description>${xml(descricao)}</description>
      <enclosure url="${xml(imagemPin(p.imagem))}" type="${tipoImagem(String(p.imagem))}" length="0"/>
      <media:content url="${xml(imagemPin(p.imagem))}" medium="image"/>
    </item>`;
  }).join('');

  const rss = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:media="http://search.yahoo.com/mrss/">
  <channel>
    <title>${xml(feed.titulo)} · Com a Lupa</title>
    <link>${BASE}${feed.pagina}</link>
    <description>${xml(`Ofertas de ${feed.titulo} lupadas pelo Com a Lupa. Tem coisa que só aparece quando você olha de perto.`)}</description>
    <language>pt-BR</language>${corpo}
  </channel>
</rss>`;

  return new Response(rss, {
    headers: {
      'Content-Type': 'application/rss+xml; charset=utf-8',
      'Cache-Control': 'public, s-maxage=3600, stale-while-revalidate=86400',
    },
  });
}
