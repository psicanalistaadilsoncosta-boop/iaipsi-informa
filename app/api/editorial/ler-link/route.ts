// app/api/editorial/ler-link/route.ts
// Painel editorial: lê uma notícia a partir do link colado (título, resumo, foto, site, data).
// Usa as etiquetas de compartilhamento da página (og:title, og:description...), as mesmas da prévia do WhatsApp.
// Site com paywall ou bloqueio contra robôs pode recusar: aí o painel deixa preencher à mão.

import { NextRequest, NextResponse } from 'next/server';
import { isAdmin } from '@/lib/adminAuth';

export const dynamic = 'force-dynamic';

// acentos que alguns sites mandam por nome (&aacute; etc.)
const NOMES: Record<string, string> = {
  aacute: 'á', eacute: 'é', iacute: 'í', oacute: 'ó', uacute: 'ú', Aacute: 'Á', Eacute: 'É', Iacute: 'Í', Oacute: 'Ó', Uacute: 'Ú',
  atilde: 'ã', otilde: 'õ', Atilde: 'Ã', Otilde: 'Õ', ccedil: 'ç', Ccedil: 'Ç', acirc: 'â', ecirc: 'ê', ocirc: 'ô',
  Acirc: 'Â', Ecirc: 'Ê', Ocirc: 'Ô', agrave: 'à', Agrave: 'À', uuml: 'ü', ordf: 'ª', ordm: 'º',
  ldquo: '“', rdquo: '”', lsquo: '‘', rsquo: '’', ndash: '–', mdash: '—', hellip: '…', laquo: '«', raquo: '»',
};

function decodificar(s: string) {
  return String(s || '')
    .replace(/&([a-zA-Z]+);/g, (m, n) => NOMES[n] ?? m)
    .replace(/&#x([0-9a-f]+);/gi, (_m, h) => String.fromCodePoint(parseInt(h, 16)))
    .replace(/&#(\d+);/g, (_m, d) => String.fromCodePoint(parseInt(d, 10)))
    .replace(/&quot;/g, '"').replace(/&apos;|&#39;/g, "'")
    .replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&')
    .replace(/\s+/g, ' ').trim();
}

// acha <meta property="og:title" content="..."> (ou name=), em qualquer ordem de atributos
function meta(html: string, chave: string): string {
  const tags = html.match(/<meta\b[^>]*>/gi) || [];
  for (const t of tags) {
    const nome = t.match(/\b(?:property|name|itemprop)\s*=\s*["']([^"']+)["']/i)?.[1];
    if (nome && nome.toLowerCase() === chave.toLowerCase()) {
      const c = t.match(/\bcontent\s*=\s*"([^"]*)"/i)?.[1] ?? t.match(/\bcontent\s*=\s*'([^']*)'/i)?.[1];
      if (c) return decodificar(c);
    }
  }
  return '';
}

export async function POST(req: NextRequest) {
  if (!isAdmin(req)) return NextResponse.json({ error: 'não autorizado' }, { status: 401 });

  let url = '';
  try {
    const corpo = await req.json();
    const u = new URL(String(corpo?.url || '').trim());
    if (u.protocol !== 'https:' && u.protocol !== 'http:') throw new Error();
    url = u.toString();
  } catch {
    return NextResponse.json({ ok: false, error: 'Link inválido.' });
  }

  try {
    const r = await fetch(url, {
      redirect: 'follow',
      signal: AbortSignal.timeout(12000),
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0 Safari/537.36',
        'Accept': 'text/html,application/xhtml+xml',
        'Accept-Language': 'pt-BR,pt;q=0.9',
      },
      cache: 'no-store',
    });
    if (!r.ok) {
      return NextResponse.json({ ok: false, error: `O site não deixou ler a página (código ${r.status}). Preencha título e resumo à mão.`, link: url });
    }
    const html = (await r.text()).slice(0, 1_500_000);

    const titulo = meta(html, 'og:title') || meta(html, 'twitter:title')
      || decodificar(html.match(/<title[^>]*>([\s\S]*?)<\/title>/i)?.[1] || '');
    const resumo = meta(html, 'og:description') || meta(html, 'twitter:description') || meta(html, 'description');
    const site = meta(html, 'og:site_name') || new URL(r.url || url).hostname.replace(/^www\./, '');
    const imagem = meta(html, 'og:image') || meta(html, 'twitter:image');
    const data = meta(html, 'article:published_time') || meta(html, 'datePublished') || '';
    const link = meta(html, 'og:url') || r.url || url;

    if (!titulo) {
      return NextResponse.json({ ok: false, error: 'Não achei o título nessa página. Preencha à mão.', link: url });
    }
    return NextResponse.json({ ok: true, titulo, resumo, site, imagem, data, link });
  } catch {
    return NextResponse.json({ ok: false, error: 'Não consegui abrir a página agora (o site pode estar bloqueando). Preencha título e resumo à mão.', link: url });
  }
}
