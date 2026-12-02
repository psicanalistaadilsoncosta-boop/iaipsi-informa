// scripts/trocar-links-lomadee.mjs
// Troca os links antigos da Lomadee (encurtador lmdee.link/XXXX) pelo deep link oferta.vc,
// usando a página original do produto que o site já guarda (linkOriginal ou urlLoja).
// Só muda o campo "link" de cada produto; vitrines, preços e histórico ficam como estão.
//
//   Simular (não grava nada):   node scripts/trocar-links-lomadee.mjs
//   Trocar de verdade:          node scripts/trocar-links-lomadee.mjs --gravar
//
// Antes de gravar, salva um backup (id + link antigo) em ../_backups/iaipsi-informa/

import fs from 'fs';

const env = Object.fromEntries(
  fs.readFileSync('.env.local', 'utf8').split(/\r?\n/)
    .map(l => l.match(/^\s*([A-Za-z0-9_]+)\s*=\s*(.*)\s*$/))
    .filter(Boolean)
    .map(([, k, v]) => [k, v.replace(/^["']|["']$/g, '')])
);
const URL_KV = env.informa_KV_REST_API_URL || env.KV_REST_API_URL;
const TOKEN = env.informa_KV_REST_API_TOKEN || env.KV_REST_API_TOKEN;
if (!URL_KV || !TOKEN) { console.error('Não achei as chaves do KV no .env.local'); process.exit(1); }

// mesmos valores do lib/lomadee.ts
const CANAL = env.LOMADEE_CANAL || '58eb6c3e-01d7-4cf7-831a-c067824b4e2c';
const DOMINIO = env.LOMADEE_DOMINIO || 'oferta.vc';
const GRAVAR = process.argv.includes('--gravar');

// links de rede de afiliado não servem como "página original"
const AFILIADOS = ['lmdee.link', 'oferta.vc', 'compre.vc', 'lomadee.com', 'lomadee.com.br', 'awin1.com', 'apretailer.com.br', 'linksynergy.com', 'viator.com'];
const host = u => { try { return new URL(u).hostname.toLowerCase(); } catch { return ''; } };
const ehAfiliado = u => { const h = host(u); return !!h && AFILIADOS.some(d => h === d || h.endsWith('.' + d)); };
const ehEncurtadorAntigo = u => { const h = host(u); return (h === 'lmdee.link' || h.endsWith('.lmdee.link')) && !String(u).includes('/deep/'); };

function paginaOriginal(p) {
  for (const c of [p.linkOriginal, p.urlLoja]) {
    try {
      const u = new URL(String(c || '').trim());
      if ((u.protocol === 'https:' || u.protocol === 'http:') && !ehAfiliado(u.toString())) return u.toString();
    } catch {}
  }
  return '';
}

function deepLink(url) {
  const params = new URLSearchParams({ url, mdasc: 'site' });
  return `https://${DOMINIO}/deep/${CANAL}?${params.toString()}`;
}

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

const [todos] = await redis([['HGETALL', 'pin:prod']]);
const trocar = [];
const semOriginal = [];
let total = 0;
for (let i = 0; i < (todos || []).length; i += 2) {
  let p; try { p = JSON.parse(todos[i + 1]); } catch { continue; }
  total++;
  if (!ehEncurtadorAntigo(p.link)) continue;
  const orig = paginaOriginal(p);
  if (!orig) { semOriginal.push(p); continue; }
  trocar.push({ p, novo: deepLink(orig) });
}

console.log(`Produtos no site: ${total}`);
console.log(`Com link antigo lmdee.link: ${trocar.length + semOriginal.length}`);
console.log(`  - podem ser trocados: ${trocar.length}`);
console.log(`  - sem a página original guardada (ficam como estão): ${semOriginal.length}`);
console.log('\nExemplos:');
trocar.slice(0, 5).forEach(({ p, novo }) => console.log(`  ${p.nome}\n    antes:  ${p.link}\n    depois: ${novo}`));
if (semOriginal.length) {
  console.log('\nSem página original (repinar à mão, se quiser):');
  semOriginal.slice(0, 20).forEach(p => console.log(`  - ${p.nome} [${p.loja || p.lojaNome || '?'}]`));
  if (semOriginal.length > 20) console.log(`  ... e mais ${semOriginal.length - 20}`);
}

if (!GRAVAR) {
  console.log('\nSimulação apenas. Para trocar de verdade, rode de novo com --gravar no final.');
  process.exit(0);
}
if (!trocar.length) process.exit(0);

const pasta = '../_backups/iaipsi-informa';
fs.mkdirSync(pasta, { recursive: true });
const arq = `${pasta}/links-lomadee-antes-${new Date().toISOString().replace(/[:.]/g, '-')}.json`;
fs.writeFileSync(arq, JSON.stringify(trocar.map(({ p }) => ({ id: p.id, link: p.link })), null, 2));
console.log(`\nBackup salvo em ${arq}`);

for (let i = 0; i < trocar.length; i += 100) {
  const cmds = trocar.slice(i, i + 100).map(({ p, novo }) => ['HSET', 'pin:prod', String(p.id), JSON.stringify({ ...p, link: novo })]);
  await redis(cmds);
}
console.log(`Trocados: ${trocar.length} link(s) para ${DOMINIO}.`);
