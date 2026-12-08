// app/feed/[vitrine]/route.ts — feed RSS de cada vitrine, para o Pinterest criar os pins sozinho.
// Ex.: https://www.comlupa.com.br/feed/vista-se
// Cada item leva para a página do produto no site (/p/<id>), não direto para a loja.
// Vitrines: vista-se, beleza, ambiente, momento, mercado, pra-voce, oferta-do-dia

import { lerGaveta, lerDestino } from '@/lib/pinados';

export const dynamic = 'force-dynamic';

// o Pinterest registrou o site com www: os links do feed usam o mesmo endereço
const BASE = 'https://www.comlupa.com.br';
const MAX_ITENS = 50;

// palavras: termos de busca do Pinterest que entram na descrição de cada pin (as mesmas ideias das pastas)
const FEEDS: Record<string, { titulo: string; pagina: string; palavras: string; ler: () => Promise<any[]> }> = {
  'vista-se': { titulo: 'Vista-se', pagina: '/vista-se', palavras: 'Moda em oferta: looks em roxo e vermelho, estampa xadrez, moda trilha urbana, pijamas, vestidos, calças e blusas com desconto.', ler: () => lerGaveta('vistaSe') },
  'beleza': { titulo: 'Beleza', pagina: '/beleza', palavras: 'Beleza em oferta: maquiagem com brilho, unhas xadrez e com cristais, batons roxo e vermelho, perfumes e skincare. Ideia de presente.', ler: () => lerGaveta('beleza') },
  'ambiente': { titulo: 'Monte seu Ambiente', pagina: '/monte-seu-ambiente', palavras: 'Casa e decoração em oferta: toalhas e roupa de cama estilo hotel, copos coloridos, luminárias, vitrola e estante para discos, móveis com desconto.', ler: () => lerGaveta('ambiente') },
  'momento': { titulo: 'Monte seu Momento', pagina: '/monte-seu-momento', palavras: 'Ideia de presente: festa do pijama de adulto, noite de jogos de tabuleiro e quebra-cabeça, kits de crochê e pintura, drinks e forminhas de gelo. Para aniversário, Natal e datas especiais, com desconto.', ler: () => lerGaveta('momento') },
  'mercado': { titulo: 'Mercado', pagina: '/mercado', palavras: 'Ofertas de mercado: alimentos, bebidas, café e itens do dia a dia com desconto.', ler: () => lerGaveta('mercado') },
  'pra-voce': { titulo: 'Lupa pra você', pagina: '/pra-voce', palavras: 'Tecnologia, livros, esporte e bem-estar em oferta, com desconto.', ler: () => lerGaveta('praVoce') },
  'oferta-do-dia': { titulo: 'Ofertas do Dia', pagina: '/oferta-do-dia', palavras: 'Oferta do dia: os melhores descontos de hoje, com preço conferido.', ler: () => lerDestino('oferta-do-dia') },
};

const xml = (s: any) => String(s ?? '')
  .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&apos;');
const brl = (v: any) => 'R$ ' + Number(v).toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const quando = (p: any) => new Date(p.atualizadoEm || p.pinedAt || p.importadoEm || 0).getTime() || 0;
// (a foto do pin agora vem de app/pin/[id]: vertical, com preço; ela mesma cuida de https e tamanho)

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
    const categoria = String(p.categoria || '').trim();
    // título (até 100 caracteres no Pinterest): nome do produto + desconto, quando houver
    const nome = String(p.nome || '').replace(/\s+/g, ' ').trim();
    const selo = desconto >= 5 ? ` | ${desconto}% OFF` : '';
    const titulo = (nome.length + selo.length > 100 ? nome.slice(0, 99 - selo.length).trim() + '…' : nome) + selo;
    // descrição (até 500): preço e loja, categoria, termos de busca da vitrine e o convite
    const descricao = [
      (de ? `${nome}: de ${brl(de)} por ${brl(p.preco)} (-${desconto}%)` : `${nome}: por ${brl(p.preco)}`) + (loja ? ` na ${loja}.` : '.'),
      categoria ? `Categoria: ${categoria}.` : '',
      feed.palavras,
      'Oferta selecionada e vista de perto pelo Com a Lupa: confira o preço atualizado antes de comprar.',
    ].filter(Boolean).join(' ').slice(0, 500);
    const data = new Date(quando(p) || Date.now()).toUTCString();
    // imagem vertical 1000x1500 com preço e marca (app/pin/[id]); se não der para desenhar, ela devolve a foto original
    const imagemVertical = `${BASE}/pin/${encodeURIComponent(String(p.id))}`;
    return `
    <item>
      <title>${xml(titulo)}</title>
      <link>${xml(link)}</link>
      <guid isPermaLink="true">${xml(link)}</guid>
      <pubDate>${data}</pubDate>
      <description>${xml(descricao)}</description>
      <enclosure url="${xml(imagemVertical)}" type="image/png" length="0"/>
      <media:content url="${xml(imagemVertical)}" medium="image"/>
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
