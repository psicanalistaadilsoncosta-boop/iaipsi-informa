// scripts/apagar-produtos-loja.mjs
// Apaga do site TODOS os produtos pinados de uma loja (pelo nome da loja gravado no produto).
// A loja continua no Cadastro de Lojas; o histórico de preços (Neon) não é mexido.
//
//   Simular (não apaga nada):   node scripts/apagar-produtos-loja.mjs "Ouros Jewels"
//   Apagar de verdade:          node scripts/apagar-produtos-loja.mjs "Ouros Jewels" --apagar
//
// Antes de apagar, grava um backup dos produtos em ../_backups/iaipsi-informa/

import fs from 'fs';

// lê as chaves do .env.local (mesmo arquivo que o site usa no seu computador)
const env = Object.fromEntries(
  fs.readFileSync('.env.local', 'utf8').split(/\r?\n/)
    .map(l => l.match(/^\s*([A-Za-z0-9_]+)\s*=\s*(.*)\s*$/))
    .filter(Boolean)
    .map(([, k, v]) => [k, v.replace(/^["']|["']$/g, '')])
);
const URL_KV = env.informa_KV_REST_API_URL || env.KV_REST_API_URL;
const TOKEN = env.informa_KV_REST_API_TOKEN || env.KV_REST_API_TOKEN;
if (!URL_KV || !TOKEN) { console.error('Não achei as chaves do KV no .env.local'); process.exit(1); }

const LOJA = (process.argv[2] || '').trim();
const APAGAR = process.argv.includes('--apagar');
if (!LOJA || LOJA.startsWith('--')) { console.error('Informe o nome da loja. Ex.: node scripts/apagar-produtos-loja.mjs "Ouros Jewels"'); process.exit(1); }

async function redis(cmds) {
  const r = await fetch(`${URL_KV}/pipeline`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${TOKEN}`, 'Content-Type': 'application/json' },
    body: JSON.stringify(cmds.map(c => c.map(String))),
  });
  if (!r.ok) throw new Error(`KV: HTTP ${r.status}`);
  const res = await r.json();
  const erro = res.find(x => x.error);
  if (erro) throw new Error(`KV: ${erro.error}`);
  return res.map(x => x.result);
}

// mesmas gavetas do lib/pinados.ts
function gavetasDo(p) {
  const g = [];
  if (p.ambiente || p.tipoAmbiente) g.push('pin:cat:ambiente');
  if (p.momento || p.tipoMomento) g.push('pin:cat:momento');
  if (p.vistaSe) g.push('pin:cat:vistaSe');
  if (p.beleza) g.push('pin:cat:beleza');
  if (p.mercado) g.push('pin:cat:mercado');
  if (p.praVoce) g.push('pin:cat:praVoce');
  if (p.aCatalogar === true) g.push('pin:cat:aCatalogar');
  for (const d of Array.isArray(p.destinos) ? p.destinos : []) if (d) g.push(`pin:dest:${d}`);
  return g;
}

const norm = s => String(s || '').trim().toLowerCase();

const [todos] = await redis([['HGETALL', 'pin:prod']]);
const achados = [];
for (let i = 0; i < (todos || []).length; i += 2) {
  let p; try { p = JSON.parse(todos[i + 1]); } catch { continue; }
  if (norm(p.loja) === norm(LOJA) || norm(p.lojaNome) === norm(LOJA)) achados.push(p);
}

console.log(`Loja "${LOJA}": ${achados.length} produto(s) no site.`);
achados.slice(0, 15).forEach(p => console.log(`  - ${p.nome}  (R$ ${p.preco})  [${(p.destinos || []).join(', ')}]`));
if (achados.length > 15) console.log(`  ... e mais ${achados.length - 15}`);

if (!APAGAR) {
  console.log('\nSimulação apenas. Para apagar de verdade, rode de novo com --apagar no final.');
  process.exit(0);
}
if (!achados.length) process.exit(0);

const pasta = '../_backups/iaipsi-informa';
fs.mkdirSync(pasta, { recursive: true });
const arq = `${pasta}/produtos-${LOJA.replace(/[^\w-]+/g, '_')}-${new Date().toISOString().replace(/[:.]/g, '-')}.json`;
fs.writeFileSync(arq, JSON.stringify(achados, null, 2));
console.log(`\nBackup salvo em ${arq}`);

for (let i = 0; i < achados.length; i += 50) {
  const cmds = [];
  for (const p of achados.slice(i, i + 50)) {
    const id = String(p.id);
    for (const g of gavetasDo(p)) cmds.push(['SREM', g, id]);
    cmds.push(['HDEL', 'pin:prod', id]);
  }
  await redis(cmds);
}
console.log(`Apagados: ${achados.length} produto(s) da loja "${LOJA}".`);
