// lib/lomadee.ts — link de afiliado da Lomadee, um por produto.
// Desde 30/11/2026 usa o DEEP LINK da Lomadee (https://docs.lomadee.com.br/api-reference/redirect/deep-link):
//   https://oferta.vc/deep/<canal>?url=<página do produto>&mdasc=<origem>
// O link é montado aqui mesmo, sem chamar a API: não há limite de pedidos nem 502,
// e o domínio oferta.vc não tem o aviso do Norton que o encurtador lmdee.link recebeu.
// O canal e o domínio podem ser trocados nas variáveis LOMADEE_CANAL e LOMADEE_DOMINIO.

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

// Canal "Com A Lupa" no painel da Lomadee (pelo ID: continua valendo se o nome do canal mudar)
const CANAL = process.env.LOMADEE_CANAL || '58eb6c3e-01d7-4cf7-831a-c067824b4e2c';
// lmdee.link, oferta.vc e compre.vc aceitam o mesmo endereço
const DOMINIO = process.env.LOMADEE_DOMINIO || 'oferta.vc';

// No campo de deeplink da tela de importar: "lomadee:<ID da loja>" (ou só o ID) = loja da Lomadee
export function orgLomadee(valor: string): string {
  const v = String(valor || '').trim();
  const m = v.match(/^lomadee:\s*(\S+)$/i);
  if (m) return m[1];
  return UUID.test(v) ? v : '';
}

// Monta o deep link. Sem o código da loja (organizationId) não monta: produto de loja que a
// Lomadee não reconhece continua sendo "recusado", como antes.
// subId (mdasc) marca de onde veio o link: pin, cron, importador... e volta no relatório de vendas.
export async function encurtarLomadee(organizationId: string, url: string, subId = 'importador'): Promise<string | null> {
  if (!organizationId) return null;
  let destino: URL;
  try { destino = new URL(String(url || '').trim()); } catch { return null; }
  if (destino.protocol !== 'https:' && destino.protocol !== 'http:') return null;
  const params = new URLSearchParams({ url: destino.toString() });
  if (subId) params.set('mdasc', subId.slice(0, 40));
  return `https://${DOMINIO}/deep/${CANAL}?${params.toString()}`;
}

// Vários de uma vez (tela de importar). Com o deep link não há pedido à Lomadee: é imediato.
// Devolve url da loja -> link de afiliado.
export async function encurtarVarios(organizationId: string, urls: string[], _simultaneos = 2, _limiteMs = 240_000): Promise<Map<string, string>> {
  const saida = new Map<string, string>();
  for (const u of new Set(urls.filter(Boolean))) {
    const l = await encurtarLomadee(organizationId, u, 'importador');
    if (l) saida.set(u, l);
  }
  return saida;
}
