// app/api/cron/atualiza-lojas/route.ts
//
// Roda diariamente via Vercel Cron (vercel.json).
// Para cada loja com cron.ativo = true, verifica se é hora de atualizar
// (baseado em frequencia + ultimaAtualizacao), faz o scrape, remove os
// produtos pinados antigos dessa loja e pina os novos.
//
// Tempo: para perto do limite da Vercel; as lojas que faltarem ficam para o dia seguinte.
// Cada loja é gravada assim que termina (o que já foi feito não se perde) e
// as lojas há mais tempo sem atualizar vão primeiro (rodízio).
//
// Proteção: header Authorization: Bearer <CRON_SECRET>

import { NextRequest, NextResponse } from 'next/server';
import { avisarMudanca } from '@/lib/revalidar';
import { kv } from '@/lib/kv';
import { lerTodos, lerUm, salvarVarios, remover } from '@/lib/pinados';

export const dynamic = 'force-dynamic';
export const maxDuration = 60;
const LIMITE_TEMPO_MS = 45_000; // para antes do limite; o que faltar fica para amanhã

interface LojaCron {
  ativo: boolean;
  frequencia: 'diario' | '2dias' | 'semanal';
  destino: string;
  limite?: number;
  ultimaAtualizacao: string | null;
}

interface LojaLomadee {
  tipo: 'lomadee';
  nome: string;
  url: string;
  moedaUSD?: boolean;
  cron?: LojaCron;
  ambiente?: string;
  tipoAmbiente?: string;
  momento?: string;
  tipoMomento?: string;
  vistaSe?: boolean;
  tipoVistaSe?: string;
  beleza?: boolean;
  tipoBeleza?: string;
  modaDestaque?: boolean;
 }

interface LojaAwin {
  tipo: 'awin';
  nome: string;
  url: string;
  anuncianteId: string;
  moedaUSD?: boolean;
  cron?: LojaCron;
  ambiente?: string;
  tipoAmbiente?: string;
  momento?: string;
  tipoMomento?: string;
  vistaSe?: boolean;
  tipoVistaSe?: string;
  beleza?: boolean;
  tipoBeleza?: string;
  modaDestaque?: boolean;
 }

type Loja = LojaLomadee | LojaAwin;

interface ProdutoPinado {
  id: string;
  nome: string;
  imagem: string;
  link: string;
  linkOriginal?: string;
  preco: number;
  precoOriginal: number;
  desconto: number;
  organizationId: string;
  estoque: number;
  loja?: string;
  pinedAt: string;
  destinos: string[];
  parcelas?: string;
  valorParcela?: string;
  ativo?: boolean;
  aCatalogar?: boolean;
  lojaNome?: string;
}

const LOJAS_KEY = 'lojas:cadastradas';
const BASE_URL = process.env.NEXT_PUBLIC_BASE_URL || 'https://comlupa.com.br';

function diasDesdeUltima(ultimaAtualizacao: string | null): number {
  if (!ultimaAtualizacao) return 999;
  const diff = Date.now() - new Date(ultimaAtualizacao).getTime();
  return diff / (1000 * 60 * 60 * 24);
}

function precisaAtualizar(cron: LojaCron): boolean {
  const dias = diasDesdeUltima(cron.ultimaAtualizacao);
  const folga = 2 / 24; // 2 horas: o cron roda ~3h e a loja termina ~3h30; sem folga, a "diária" pulava um dia
  if (cron.frequencia === 'diario') return dias >= 1 - folga;
  if (cron.frequencia === '2dias') return dias >= 2 - folga;
  if (cron.frequencia === 'semanal') return dias >= 7 - folga;
  return false;
}

async function scrapeLojaLomadee(loja: LojaLomadee, limite = 20): Promise<any[]> {
  try {
    // Tenta identificar orgId da loja via brands-categoria
    let orgId = '';
    try {
      const brandsRes = await fetch(`${BASE_URL}/api/lomadee?tipo=brands-categoria`);
      const brandsJson = await brandsRes.json();
      const dominio = new URL(loja.url).hostname.replace('www.', '');
      const marca = (brandsJson.data || []).find((m: any) =>
        m.site && m.site.replace('www.', '').replace('https://', '').includes(dominio)
      );
      orgId = marca?.id || '';
    } catch {}

    const params = new URLSearchParams({ url: loja.url, limit: String(limite) });
    if (orgId) params.set('orgId', orgId);
    if (loja.moedaUSD) params.set('moedaUSD', 'true'); // converte dólar para real, igual à tela de busca
    const res = await fetch(`${BASE_URL}/api/scrape?${params}`);
    const json = await res.json();
    return json.data || [];
  } catch {
    return [];
  }
}

async function scrapeLojaAwin(loja: LojaAwin, limite = 20): Promise<any[]> {
  try {
    const params = new URLSearchParams({ url: loja.url, limit: String(limite), orgId: loja.anuncianteId });
    if (loja.moedaUSD) params.set('moedaUSD', 'true'); // converte dólar para real, igual à tela de busca
    const res = await fetch(`${BASE_URL}/api/scrape?${params}`);
    const json = await res.json();
    return json.data || [];
  } catch {
    return [];
  }
}

// Devolve null quando não consegue o link de afiliado: nunca grava link sem comissão
async function gerarLinkAfiliado(produto: any): Promise<string | null> {
  try {
    const res = await fetch(`${BASE_URL}/api/produtos/shorten`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ url: produto.link, organizationId: produto.organizationId, origem: 'cron' }),
      signal: AbortSignal.timeout(15000),
    });
    const data = await res.json();
    return data.shortUrl || null;
  } catch {
    return null;
  }
}

// Grava só o que mudou desta loja, relendo cada produto na hora
// (assim não desfaz o que foi mudado no admin enquanto o cron rodava)
async function gravarLoja(paraRemover: Set<string>, paraAtualizar: Map<string, Record<string, any>>, novos: ProdutoPinado[]) {
  for (const id of paraRemover) {
    const atual = await lerUm(id);
    if (atual && !(atual.ambiente || atual.momento || atual.vistaSe || atual.beleza || atual.mercado || atual.praVoce)) {
      await remover(id);
    }
  }
  const atualizados: any[] = [];
  for (const [id, campos] of paraAtualizar) {
    const atual = await lerUm(id);
    if (atual) atualizados.push({ ...atual, ...campos });
  }
  if (atualizados.length || novos.length) await salvarVarios([...atualizados, ...novos]);
}

export async function GET(req: NextRequest) {
  // Verifica autorização do cron
  const authHeader = req.headers.get('authorization');
  if (authHeader !== `Bearer ${process.env.CRON_SECRET}`) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const inicio = Date.now();
  let lojas = (await kv.get<Loja[]>(LOJAS_KEY)) || [];
  const pinados = (await lerTodos()) as ProdutoPinado[];

  // as que estão há mais tempo sem atualizar vão primeiro
  const lojasParaAtualizar = lojas
    .filter(l => l.cron?.ativo && precisaAtualizar(l.cron))
    .sort((a, b) => (a.cron?.ultimaAtualizacao || '').localeCompare(b.cron?.ultimaAtualizacao || ''));

  if (lojasParaAtualizar.length === 0) {
    return NextResponse.json({ ok: true, mensagem: 'Nenhuma loja para atualizar agora.' });
  }

  const resultados: Record<string, { removidos?: number; pinados: number; erro?: string }> = {};
  let pinadosAtualizados = [...pinados];
  let feitas = 0;

  for (const loja of lojasParaAtualizar) {
    if (Date.now() - inicio > LIMITE_TEMPO_MS) {
      resultados[loja.nome] = { pinados: 0, erro: 'ficou para amanhã (tempo)' };
      continue;
    }
    // o que mudar nesta loja é gravado quando ela termina, produto por produto
    const paraRemover = new Set<string>();
    const paraAtualizar = new Map<string, Record<string, any>>();
    let interrompida = false;
    try {
      const cron = loja.cron!;

      // 1. Scrape produtos
      const limiteConfigured = cron.limite || 20;
      let produtos: any[] = [];
      if (loja.tipo === 'lomadee') {
        produtos = await scrapeLojaLomadee(loja as LojaLomadee, limiteConfigured);
      } else {
        produtos = await scrapeLojaAwin(loja as LojaAwin, limiteConfigured);
      }

      if (produtos.length === 0) {
        resultados[loja.nome] = { removidos: 0, pinados: 0, erro: 'Sem produtos retornados pelo scrape' };
        continue;
      }

      // ⭐ Moda destaque indo para a Oferta do Dia: só produtos com desconto real, maior desconto primeiro
      const modaNaOferta = !!loja.modaDestaque && cron.destino === 'oferta-do-dia';
      if (modaNaOferta) {
        const real = (p: any) => (Number(p.precoOriginal) > Number(p.preco) && Number(p.preco) > 0
          ? 1 - Number(p.preco) / Number(p.precoOriginal) : 0);
        produtos = produtos.filter(p => real(p) > 0).sort((a, b) => real(b) - real(a));
        if (produtos.length === 0) {
          resultados[loja.nome] = { removidos: 0, pinados: 0, erro: 'Moda destaque: nenhum produto com desconto real hoje' };
          continue;
        }
      }

        // 2. Separa: catalogados (têm categoria) vs a_catalogar desta loja
      const dominioLoja = new URL(loja.url).hostname.replace('www.', '');

      const temCategoria = (p: any) =>
        p.ambiente || p.momento || p.vistaSe || p.beleza || p.mercado;

      const isDaLoja = (p: any) => {
        const link = p.linkOriginal || p.link || '';
        try { return new URL(link).hostname.replace('www.', '') === dominioLoja; }
        catch { return false; }
      };

      // Remove apenas os "a_catalogar" desta loja (catalogados ficam intactos)
      const daMesmaBusca = (p: any) => isDaLoja(p) && !temCategoria(p) && (!p.origemUrl || p.origemUrl === loja.url);
      const removidos = pinadosAtualizados.filter(daMesmaBusca);
      removidos.forEach(p => paraRemover.add(String(p.id)));
      pinadosAtualizados = pinadosAtualizados.filter(p => !daMesmaBusca(p));

      // Catalogados desta loja (para match automático)
      const catalogadosDaLoja = pinadosAtualizados.filter(p => isDaLoja(p) && temCategoria(p));

      // Função de similaridade simples por palavras do título
      function similaridade(a: string, b: string): number {
        const palavras = (s: string) => s.toLowerCase().replace(/[^a-z0-9 ]/g, '').split(/\s+/).filter(w => w.length > 3);
        const pa = new Set(palavras(a));
        const pb = palavras(b);
        if (pa.size === 0 || pb.length === 0) return 0;
        const comuns = pb.filter(w => pa.has(w)).length;
        return comuns / Math.max(pa.size, pb.length);
      }

      // 3. Pina novos produtos
      const novos: ProdutoPinado[] = [];
      let falhasLink = 0;
      const limite = Math.min(produtos.length, limiteConfigured);
      for (let i = 0; i < limite; i++) {
        if (Date.now() - inicio > LIMITE_TEMPO_MS) { interrompida = true; break; }
        const produto = produtos[i];
        const linkAfiliado = await gerarLinkAfiliado(produto);
        if (!linkAfiliado) { falhasLink++; continue; }

        // Tenta match com catalogado existente (similaridade > 0.5)
        let matchIdx = -1;
        let melhorScore = 0.5;
        for (let j = 0; j < catalogadosDaLoja.length; j++) {
          const score = similaridade(produto.nome || '', catalogadosDaLoja[j].nome || '');
          if (score > melhorScore) { melhorScore = score; matchIdx = j; }
        }

        if (matchIdx >= 0) {
          // Match encontrado: substitui o catalogado preservando a categoria
          const antigo = catalogadosDaLoja[matchIdx];
          const campos = {
            nome: produto.nome,
            imagem: produto.imagem,
            preco: produto.preco,
            precoOriginal: produto.precoOriginal,
            desconto: produto.desconto,
            parcelas: produto.parcelas,
            valorParcela: produto.valorParcela,
            link: linkAfiliado,
            linkOriginal: produto.link,
            pinedAt: new Date().toISOString(),
            loja: loja.nome,
            lojaNome: loja.nome,
            ...(loja.moedaUSD ? { moedaUSD: true } : {}),
          };
          const atualizado = { ...antigo, ...campos };
          paraAtualizar.set(String(antigo.id), campos);
          // Substitui no array principal
          const idxPrincipal = pinadosAtualizados.findIndex(p => p.id === antigo.id);
          if (idxPrincipal >= 0) pinadosAtualizados[idxPrincipal] = atualizado as any;
          // Remove do array de catalogados para não dar match duplo
          catalogadosDaLoja.splice(matchIdx, 1);
        } else {
          // Sem match: vai para "a catalogar"
          novos.push({
            ...produto,
            link: linkAfiliado,
            linkOriginal: produto.link,
            destinos: [cron.destino],
            pinedAt: new Date().toISOString(),
            aCatalogar: true,
            lojaNome: loja.nome,
            loja: loja.nome,
            origemUrl: loja.url,
            ...(loja.moedaUSD ? { moedaUSD: true } : {}),
            ...(loja.modaDestaque ? { modaDestaque: true } : {}),
          } as any);
        }
      }

      pinadosAtualizados = [...pinadosAtualizados, ...novos];

      // 4. Grava esta loja agora. Se o tempo acabou no meio, não remove os antigos
      //    (a loja fica incompleta) e ela é refeita no próximo dia.
      if (interrompida) paraRemover.clear();
      // serviço de links fora (ex.: 502): só tira os antigos se pelo menos metade dos novos ganhou link
      if (novos.length + paraAtualizar.size < Math.ceil(limite / 2)) paraRemover.clear();
      await gravarLoja(paraRemover, paraAtualizar, novos);
      feitas++;

      // 5. Atualiza ultimaAtualizacao da loja no KV (só se terminou)
        if (!interrompida && falhasLink < limite) lojas = lojas.map(l => {
        if (l.url === loja.url && l.tipo === loja.tipo && l.cron) {
          return { ...l, cron: { ...l.cron, ultimaAtualizacao: new Date().toISOString() } };
        }
        return l;
      });
      await kv.set(LOJAS_KEY, lojas);

        resultados[loja.nome] = {
        pinados: novos.length,
        ...(interrompida ? { erro: 'parcial: o tempo acabou, termina no próximo dia' }
          : falhasLink ? { erro: `${falhasLink} produto(s) sem link de afiliado (Lomadee fora?)` } : {}),
      };
    } catch (err: any) {
      resultados[loja.nome] = { removidos: 0, pinados: 0, erro: err?.message || 'Erro desconhecido' };
    }
  }

  if (feitas) avisarMudanca();
  return NextResponse.json({
    ok: true,
    timestamp: new Date().toISOString(),
    lojasNoPrazo: lojasParaAtualizar.length,
    lojasProcessadas: feitas,
    resultados,
  });
}
