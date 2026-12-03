'use client';

import { useState, useEffect, Fragment } from 'react';
import { FeedItem, AdItem, EditorialItem, SaboresItem } from './page';
import FooterSite from './FooterSite';
import OfertaDestaque from './OfertaDestaque';
import BannerDestaque from './banners/BannerDestaque';
import { TEMAS } from './temas/temas';
import OfertasLupadas from './temas/OfertasLupadas';
import Carrossel from './Carrossel';

// ─── VISUAL DA HOME ───────────────────────────────────────────────────────
// Paleta: azul-marinho (texto e fundos escuros), âmbar (botões e destaques),
// verde (lista no e-mail) e creme (coluna Com a Palavra).
const COR = {
  navy: '#0F172A', slate: '#1E293B', amber: '#D97706', orange: '#EA580C',
  emerald: '#059669', cream: '#FDFBF7', bg: '#F8F9FA', linha: '#e2e8f0', cinza: '#64748b',
};

const CSS_HOME = `
@import url('https://fonts.googleapis.com/css2?family=Playfair+Display:ital,wght@0,600;0,700;1,500&display=swap');
.hx{background:${COR.bg};min-height:100vh;color:${COR.navy};font-family:Inter,system-ui,-apple-system,'Segoe UI',sans-serif}
.hx-wrap{max-width:1160px;margin:0 auto;padding:0 20px;box-sizing:border-box}
.hx-serif{font-family:'Playfair Display',Georgia,serif}

/* Cabeçalho */
.hx-head{position:sticky;top:0;z-index:40;background:rgba(255,255,255,.95);backdrop-filter:blur(10px);border-bottom:1px solid ${COR.linha}}
.hx-head-in{height:70px;display:flex;align-items:center;gap:20px}
.hx-logo{display:flex;align-items:center;gap:10px;text-decoration:none;color:${COR.navy};flex-shrink:0}
.hx-logo-box{width:40px;height:40px;border-radius:12px;background:${COR.navy};display:grid;place-items:center}
.hx-logo h1{margin:0;font-size:1.3rem;font-weight:800;letter-spacing:-.03em;line-height:1}
.hx-logo h1 b{color:${COR.amber}}
.hx-logo small{display:block;font-size:.6rem;font-weight:600;letter-spacing:.14em;text-transform:uppercase;color:#94a3b8;margin-top:4px}
.hx-nav{display:flex;gap:22px;margin-left:auto;font-size:.88rem;font-weight:600}
.hx-nav a{color:#475569;text-decoration:none;transition:color .2s}
.hx-nav a:hover{color:${COR.navy}}
.hx-cta{background:${COR.amber};color:#fff;padding:10px 18px;border-radius:999px;font-size:.85rem;font-weight:800;text-decoration:none;white-space:nowrap;transition:background .2s}
.hx-cta:hover{background:${COR.orange}}

/* Primeira dobra */
.hx-hero{display:grid;grid-template-columns:2fr 1fr;gap:20px;margin:24px 0 18px;align-items:stretch}
.hx-hero-main{border-radius:18px;overflow:hidden;min-width:0;background:${COR.navy}}
.hx-hero-main > section{margin:0 !important}
.hx-cp-hero{position:relative;display:flex;flex-direction:column;justify-content:flex-end;min-height:380px;height:100%;color:#fff;text-decoration:none}
.hx-cp-hero img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;opacity:.55}
.hx-cp-hero:after{content:'';position:absolute;inset:0;background:linear-gradient(to top,${COR.navy} 5%,rgba(15,23,42,.7) 50%,transparent)}
.hx-cp-hero > div{position:relative;z-index:1;padding:30px;max-width:640px}
.hx-chip{display:inline-flex;gap:6px;align-items:center;padding:4px 12px;border-radius:999px;background:rgba(245,158,11,.18);border:1px solid rgba(251,191,36,.4);color:#FCD34D;font-size:.7rem;font-weight:800;letter-spacing:.08em;text-transform:uppercase}
.hx-cp-hero h2{font-size:2rem;font-weight:800;line-height:1.15;margin:14px 0 10px;letter-spacing:-.02em}
.hx-cp-hero p{color:#e2e8f0;font-size:.95rem;line-height:1.55;margin:0 0 18px;display:-webkit-box;-webkit-line-clamp:3;-webkit-box-orient:vertical;overflow:hidden}
.hx-btn-amber{display:inline-flex;align-items:center;gap:8px;background:${COR.amber};color:#fff;padding:12px 20px;border-radius:12px;font-weight:800;font-size:.88rem;text-decoration:none;border:none;cursor:pointer;transition:background .2s}
.hx-btn-amber:hover{background:${COR.orange}}

.hx-lista{position:relative;overflow:hidden;border-radius:18px;padding:26px;background:linear-gradient(135deg,#ecfdf5,#fff 55%,#fffbeb);border:1px solid #a7f3d0;display:flex;flex-direction:column;justify-content:space-between;gap:18px}
.hx-lista:before{content:'';position:absolute;right:-30px;top:-30px;width:130px;height:130px;border-radius:50%;background:rgba(16,185,129,.1)}
.hx-lista-top{display:flex;align-items:center;gap:12px;position:relative}
.hx-lista-ico{width:52px;height:52px;border-radius:15px;background:${COR.navy};border:2px solid #34d399;display:grid;place-items:center;font-size:1.5rem;flex-shrink:0}
.hx-tag-verde{display:inline-block;background:#d1fae5;color:#065f46;font-size:.66rem;font-weight:800;letter-spacing:.08em;text-transform:uppercase;padding:3px 8px;border-radius:6px}
.hx-lista h2{font-size:1.45rem;font-weight:800;line-height:1.2;margin:0;color:${COR.navy};position:relative}
.hx-lista p{font-size:.88rem;color:#475569;line-height:1.55;margin:0;position:relative}
.hx-lista ul{list-style:none;margin:0;padding:0;display:flex;flex-direction:column;gap:7px;font-size:.8rem;font-weight:600;color:#334155;position:relative}
.hx-lista li:before{content:'✓';display:inline-grid;place-items:center;width:17px;height:17px;border-radius:50%;background:${COR.emerald};color:#fff;font-size:.65rem;margin-right:8px}
.hx-btn-verde{display:flex;justify-content:center;align-items:center;gap:8px;background:${COR.emerald};color:#fff;padding:14px;border-radius:12px;font-weight:800;font-size:.9rem;text-decoration:none;box-shadow:0 6px 16px rgba(5,150,105,.22);transition:background .2s;position:relative}
.hx-btn-verde:hover{background:#047857}

/* Pílulas */
.hx-pilulas{display:flex;gap:10px;overflow-x:auto;padding:2px 0 8px;margin-bottom:30px;scrollbar-width:none}
.hx-pilulas::-webkit-scrollbar{display:none}
.hx-pilula{flex-shrink:0;padding:10px 16px;border-radius:999px;font-size:.85rem;font-weight:700;text-decoration:none;background:#fff;color:#334155;border:1px solid ${COR.linha};transition:border-color .2s,color .2s}
.hx-pilula:hover{border-color:#fbbf24;color:${COR.navy}}
.hx-pilula.forte{background:${COR.navy};color:#fff;border-color:${COR.navy}}
.hx-pilula.amber{background:#fffbeb;color:#92400e;border-color:#fde68a}

/* Títulos de seção */
.hx-sec{margin-bottom:40px}
.hx-sec-topo{display:flex;align-items:flex-end;justify-content:space-between;gap:12px;margin-bottom:18px;flex-wrap:wrap}
.hx-eyebrow{font-size:.72rem;font-weight:800;letter-spacing:.08em;text-transform:uppercase;color:${COR.amber};margin-bottom:4px}
.hx-sec-topo h2{font-size:1.6rem;font-weight:800;color:${COR.navy};margin:0;letter-spacing:-.02em;line-height:1.15}
.hx-sec-topo .hx-sub{font-size:.85rem;color:${COR.cinza};margin-top:4px}
.hx-link{font-size:.88rem;color:${COR.amber};font-weight:800;text-decoration:none;white-space:nowrap}
.hx-link:hover{color:${COR.orange}}

/* Lupa, me ajuda? */
.hx-ajuda{display:grid;grid-template-columns:1.1fr .9fr;gap:28px;align-items:center;background:#fffbeb;border:1px solid #fde68a;border-radius:18px;padding:28px;margin-bottom:40px;text-decoration:none;color:inherit}
.hx-ajuda h2{font-size:1.8rem;font-weight:800;margin:6px 0 8px;letter-spacing:-.02em;color:${COR.navy}}
.hx-ajuda p{color:#57534e;margin:0 0 18px;font-size:.95rem;line-height:1.55}
.hx-ajuda-card{background:#fff;border-radius:16px;padding:20px;box-shadow:0 10px 28px rgba(15,23,42,.08)}
.hx-ajuda-card small{font-size:.68rem;font-weight:800;letter-spacing:.08em;color:${COR.amber}}
.hx-ajuda-card h3{margin:6px 0 12px;font-size:1.05rem;color:${COR.navy}}
.hx-ajuda-ops{display:grid;grid-template-columns:1fr 1fr;gap:8px}
.hx-ajuda-ops span{border:1px solid ${COR.linha};border-radius:10px;padding:10px;font-size:.8rem;font-weight:700;color:#334155}

/* Seu Universo */
.su-card{position:relative;display:flex;flex-direction:column;justify-content:flex-end;min-height:240px;border-radius:18px;overflow:hidden;text-decoration:none;color:#fff;box-shadow:0 6px 20px rgba(0,0,0,.10);transition:transform .2s,box-shadow .2s}
.su-card:hover{transform:translateY(-4px);box-shadow:0 14px 30px rgba(0,0,0,.16)}
.su-foto{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}
.su-veu{position:absolute;inset:0}
.su-lupa{position:absolute;top:12px;right:12px;width:56px;height:56px;border-radius:50%;border:4px solid rgba(255,255,255,.9);background:rgba(255,255,255,.2);display:grid;place-items:center;font-size:26px}
.su-txt{position:relative;padding:18px;display:flex;flex-direction:column;gap:4px}
.su-tit{font-size:1.15rem;font-weight:800;line-height:1.15;text-shadow:0 1px 6px rgba(0,0,0,.25)}
.su-desc{font-size:.78rem;opacity:.95;line-height:1.35;text-shadow:0 1px 4px rgba(0,0,0,.3)}
.su-btn{align-self:flex-start;margin-top:6px;background:#fff;color:${COR.navy};font-weight:800;font-size:.75rem;padding:6px 14px;border-radius:999px}
.hx-pravoce{margin-top:18px;display:flex;align-items:center;justify-content:space-between;gap:20px;border-radius:16px;padding:20px 24px;background:${COR.navy};color:#fff;text-decoration:none;transition:transform .2s}
.hx-pravoce:hover{transform:translateY(-3px)}
.hx-pravoce b{font-size:1.05rem}
.hx-pravoce small{display:block;font-size:.82rem;color:#cbd5e1;margin-top:2px}
.hx-pravoce span.btn{background:${COR.amber};color:#fff;font-weight:800;font-size:.8rem;padding:9px 16px;border-radius:999px;white-space:nowrap}

/* Sabores + Com a Palavra */
.hx-dupla{display:grid;grid-template-columns:7fr 5fr;gap:24px;align-items:stretch;margin-bottom:40px}
.hx-sab-lista{display:flex;flex-direction:column;gap:16px}
.hx-sab{display:flex;background:#fff;border:1px solid ${COR.linha};border-radius:16px;overflow:hidden;text-decoration:none;color:inherit;transition:box-shadow .25s}
.hx-sab:hover{box-shadow:0 10px 26px rgba(15,23,42,.10)}
.hx-sab-foto{width:40%;flex-shrink:0;position:relative;min-height:180px;background:#b45309;overflow:hidden}
.hx-sab-foto img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;transition:transform .5s}
.hx-sab:hover .hx-sab-foto img{transform:scale(1.05)}
.hx-sab-foto span{position:absolute;top:10px;left:10px;background:rgba(15,23,42,.88);color:#fff;font-size:.7rem;font-weight:700;padding:4px 9px;border-radius:8px}
.hx-sab-txt{padding:18px;display:flex;flex-direction:column;gap:6px}
.hx-sab-txt small{font-size:.68rem;font-weight:800;letter-spacing:.08em;text-transform:uppercase;color:${COR.orange}}
.hx-sab-txt h3{margin:0;font-size:1.1rem;font-weight:800;color:${COR.navy};line-height:1.3}
.hx-sab-txt p{margin:0;font-size:.85rem;color:#475569;line-height:1.5;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden;font-style:italic}
.hx-sab-txt b{margin-top:auto;font-size:.85rem;color:${COR.navy}}
.hx-palavra{background:${COR.cream};border:1px solid #fde68a;border-radius:18px;padding:28px;display:flex;flex-direction:column;justify-content:space-between;text-decoration:none;color:inherit}
.hx-palavra-top{display:flex;justify-content:space-between;align-items:center;border-bottom:1px solid rgba(120,53,15,.12);padding-bottom:12px;margin-bottom:16px;font-size:.7rem;font-weight:800;letter-spacing:.16em;text-transform:uppercase;color:#92400e}
.hx-palavra img{width:100%;height:170px;object-fit:cover;border-radius:12px;margin-bottom:16px}
.hx-palavra h3{font-size:1.65rem;font-weight:700;line-height:1.25;margin:0 0 12px;color:${COR.navy}}
.hx-palavra p{font-size:.95rem;color:#44403c;line-height:1.65;margin:0;display:-webkit-box;-webkit-line-clamp:6;-webkit-box-orient:vertical;overflow:hidden}
.hx-palavra-pe{display:flex;justify-content:space-between;align-items:center;gap:12px;border-top:1px solid rgba(120,53,15,.12);margin-top:22px;padding-top:16px}
.hx-palavra-pe small{font-size:.78rem;color:${COR.cinza}}
.hx-palavra-pe small b{display:block;color:${COR.navy}}
.hx-palavra-pe span{background:${COR.navy};color:#fff;font-size:.82rem;font-weight:700;padding:10px 16px;border-radius:12px;white-space:nowrap}

/* Faixa de confiança */
.hx-confia{display:grid;grid-template-columns:repeat(3,1fr);background:#fff;border:1px solid ${COR.linha};border-radius:18px;padding:26px;margin:8px 0 10px}
.hx-confia > div{display:flex;gap:14px;align-items:flex-start;padding:0 20px}
.hx-confia > div + div{border-left:1px solid #f1f5f9}
.hx-confia i{font-style:normal;width:44px;height:44px;border-radius:12px;display:grid;place-items:center;font-size:1.2rem;flex-shrink:0}
.hx-confia h3{margin:0;font-size:.9rem;font-weight:800;color:${COR.navy}}
.hx-confia p{margin:4px 0 0;font-size:.82rem;color:#475569;line-height:1.5}

@media (max-width:900px){
  .hx-nav{display:none}
  .hx-cta{margin-left:auto}
  .hx-hero,.hx-dupla,.hx-ajuda{grid-template-columns:1fr}
  .hx-confia{grid-template-columns:1fr;gap:18px}
  .hx-confia > div{padding:0}
  .hx-confia > div + div{border-left:none;border-top:1px solid #f1f5f9;padding-top:18px}
}
@media (max-width:640px){
  .hx-logo small{display:none}
  .hx-cta{padding:8px 12px;font-size:.75rem}
  .hx-cp-hero{min-height:320px}
  .hx-cp-hero h2{font-size:1.45rem}
  .hx-cp-hero > div{padding:22px}
  .hx-sec-topo h2,.hx-ajuda h2{font-size:1.35rem}
  .hx-sab{flex-direction:column}
  .hx-sab-foto{width:100%;min-height:170px}
  .hx-pravoce{flex-direction:column;align-items:flex-start}
  .hx-palavra{padding:22px}
  .hx-palavra h3{font-size:1.35rem}
}
`;

// Título de seção no padrão novo (sobretítulo âmbar + título + link "Ver todos")
function TituloSecao({ eyebrow, titulo, sub, href, link }: { eyebrow?: string; titulo: string; sub?: string; href?: string; link?: string }) {
  return (
    <div className="hx-sec-topo">
      <div>
        {eyebrow && <div className="hx-eyebrow">{eyebrow}</div>}
        <h2>{titulo}</h2>
        {sub && <div className="hx-sub">{sub}</div>}
      </div>
      {href && <a href={href} className="hx-link">{link || 'Ver todos →'}</a>}
    </div>
  );
}

// ─── VITRINES ──────────────────────────────────────────────────────────────
const PAGINAS_PRODUTOS = [
  { emoji: '🏠', titulo: 'Monte seu Ambiente', descricao: 'Móveis, decoração e tudo para transformar sua casa',
    href: '/monte-seu-ambiente', imagem: '/universo/ambiente.jpg' },
  { emoji: '🍷', titulo: 'Monte seu Momento', descricao: 'Produtos para tornar cada ocasião especial e inesquecível',
    href: '/monte-seu-momento', imagem: '/universo/momento.jpg' },
  { emoji: '👔', titulo: 'Vista-se', descricao: 'Moda, roupas e acessórios para todos os estilos',
    href: '/vista-se', imagem: '/universo/vista-se.jpg' },
  { emoji: '👶', titulo: 'Vista seu Filho', descricao: 'Roupas, acessórios e produtos para bebês e crianças',
    href: '/vista-seu-filho', imagem: '/universo/vista-seu-filho.jpg' },
  { emoji: '🧴', titulo: 'Beleza', descricao: 'Cosméticos, cuidados pessoais e bem-estar',
    href: '/beleza', imagem: '/universo/beleza.jpg' },
  { emoji: '🛒', titulo: 'Mercado', descricao: 'Alimentos, bebidas e produtos essenciais do dia a dia',
    href: '/mercado', imagem: '/universo/mercado.jpg' },
];

const TEMA_DA_PAGINA: Record<string, string> = {
  '/monte-seu-ambiente': 'ambiente',
  '/monte-seu-momento': 'momento',
  '/vista-se': 'vistase',
  '/vista-seu-filho': 'filho',
  '/beleza': 'beleza',
  '/mercado': 'mercado',
};

// Atalhos (pílulas) logo abaixo da primeira dobra
const ATALHOS: { href: string; label: string; classe?: string }[] = [
  { href: '/oferta-do-dia', label: '🔥 Oferta do Dia', classe: 'forte' },
  { href: '/monte-seu-ambiente', label: '🏠 Ambiente' },
  { href: '/monte-seu-momento', label: '🍷 Momento' },
  { href: '/vista-se', label: '👔 Vista-se' },
  { href: '/vista-seu-filho', label: '👶 Vista seu Filho' },
  { href: '/beleza', label: '🧴 Beleza' },
  { href: '/mercado', label: '🛒 Mercado' },
  { href: '/pra-voce', label: '🎧 Pra você' },
  { href: '/parcelado', label: '💳 Parcelado' },
  { href: '/cupons', label: '🏷️ Cupons' },
  { href: '/lupa-me-ajuda', label: '🎁 Lupa, me ajuda?', classe: 'amber' },
];

// ─── LISTA NO E-MAIL (lado direito da primeira dobra) ─────────────────────
function CaixaLista() {
  return (
    <aside className="hx-lista">
      <div className="hx-lista-top">
        <div className="hx-lista-ico">📧</div>
        <div>
          <span className="hx-tag-verde">Grátis</span>
          <div style={{ fontSize: '.75rem', color: COR.cinza, marginTop: '4px', fontWeight: 600 }}>Exclusivo Com a Lupa</div>
        </div>
      </div>
      <h2>Monte sua lista e receba no e-mail</h2>
      <p>Passeie pelas vitrines, toque em <b>+ Lista</b> nos produtos de que gostar e receba os links no seu e-mail.</p>
      <ul>
        <li>Produtos de todas as vitrines</li>
        <li>Os links chegam prontos no e-mail</li>
      </ul>
      <a href="#universo" className="hx-btn-verde">🛍 Começar pelas vitrines</a>
    </aside>
  );
}

// ─── LUPA, ME AJUDA? ──────────────────────────────────────────────────────
function BannerLupaAjuda() {
  return (
    <a href="/lupa-me-ajuda" className="hx-ajuda">
      <div>
        <div className="hx-eyebrow">Uma sugestão mais humana</div>
        <h2>Lupa, me ajuda?</h2>
        <p>Responda 4 perguntas e receba sugestões de presente com o porquê de cada uma.</p>
        <span className="hx-btn-amber">Começar →</span>
      </div>
      <div className="hx-ajuda-card" aria-hidden="true">
        <small>EXEMPLO DE PERGUNTA</small>
        <h3>Para quem é o presente?</h3>
        <div className="hx-ajuda-ops">
          <span>Para alguém especial</span><span>Para a família</span>
          <span>Para uma criança</span><span>Para mim</span>
        </div>
      </div>
    </a>
  );
}

// ─── SEU UNIVERSO — carrossel de vitrines ─────────────────────────────────
function GridPaginasProdutos() {
  return (
    <section className="hx-sec" id="universo" style={{ scrollMarginTop: '90px' }}>
      <TituloSecao eyebrow="Vitrines" titulo="Seu Universo" sub="Ambiente, moda, beleza e mais..." />

      <Carrossel
        itens={PAGINAS_PRODUTOS}
        slidesVisiveis={{ mobile: 1, tablet: 2, desktop: 3 }}
        gap={14}
        autoplay={6000}
        ariaLabel="Vitrines Seu Universo"
        renderItem={(p) => {
          const T = TEMAS[TEMA_DA_PAGINA[p.href]];
          if (!T) return null;
          const c = T.cores;
          return (
            <a href={p.href} className="su-card" style={{ background: c[1] }}>
              <img className="su-foto" src={p.imagem} alt=""
                onError={e => { (e.target as HTMLImageElement).style.display = 'none'; }} />
              <div className="su-veu" style={{ background: `linear-gradient(160deg, ${c[1]}cc 0%, ${c[2]}f2 75%)` }} />
              <div className="su-lupa" aria-hidden="true">{T.emoji}</div>
              <div className="su-txt">
                <div className="su-tit">{p.titulo}</div>
                <div className="su-desc">{p.descricao}</div>
                <span className="su-btn">Ver produtos →</span>
              </div>
            </a>
          );
        }}
      />

      <a href="/pra-voce" className="hx-pravoce">
        <div>
          <b>🎧 Lupa pra você</b>
          <small>Trabalhar e estudar, ler e refletir, mexer o corpo e ficar conectado: ofertas lupadas de perto.</small>
        </div>
        <span className="btn">Ver ofertas →</span>
      </a>
    </section>
  );
}

// ─── ADS ROTATIVO ─────────────────────────────────────────────────────────
function AdBannerRotating({ ads }: { ads: AdItem[] }) {
  const [current, setCurrent] = useState(0);
  useEffect(() => {
    if (ads.length <= 1) return;
    const interval = setInterval(() => { setCurrent(prev => (prev + 1) % ads.length); }, 6000);
    return () => clearInterval(interval);
  }, [ads.length]);
  if (!ads.length) return null;
  const ad = ads[current];
  return (
    <div style={{ position: 'relative' }}>
      <a href={ad.link} target="_blank" rel="noopener noreferrer" style={{ textDecoration: 'none', display: 'block' }}>
        <div style={{ borderRadius: '16px', overflow: 'hidden', border: `1px solid ${COR.linha}`, backgroundColor: '#fff' }}>
          <div style={{ width: '100%', maxHeight: '120px', overflow: 'hidden' }}>
            <img src={ad.image} alt={ad.text} style={{ width: '100%', height: '120px', objectFit: 'cover' }} />
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '12px 20px', gap: '16px', flexWrap: 'wrap' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <span style={{ fontSize: '0.7rem', color: '#94a3b8', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.5px' }}>Publicidade</span>
              <span style={{ color: '#334155', fontSize: '0.9rem', fontWeight: 500 }}>{ad.text}</span>
            </div>
            <span style={{ backgroundColor: COR.navy, color: '#fff', padding: '7px 16px', borderRadius: '10px', fontSize: '0.85rem', fontWeight: 700, whiteSpace: 'nowrap' }}>{ad.cta} →</span>
          </div>
        </div>
      </a>
      {ads.length > 1 && (
        <div style={{ display: 'flex', justifyContent: 'center', gap: '6px', marginTop: '8px' }}>
          {ads.map((_, i) => (
            <button key={i} onClick={() => setCurrent(i)} aria-label={`Anúncio ${i + 1}`} style={{ width: '8px', height: '8px', borderRadius: '50%', border: 'none', backgroundColor: i === current ? COR.amber : '#cbd5e1', cursor: 'pointer', padding: 0 }} />
          ))}
        </div>
      )}
    </div>
  );
}

// ─── EDITORIAL ────────────────────────────────────────────────────────────
const CATEGORY_COLORS: Record<string, string> = {
  'Política': '#1e3a8a', 'Economia': '#047857', 'Esportes': '#ea580c',
  'Saúde Mental': '#7c3aed', 'Saúde & Ciência': '#0284c7', 'Psicanálise': '#be185d',
  'Tecnologia & IA': '#0f766e', 'Educação & Carreira': '#b45309',
  'Liderança & Gestão': '#7c2d12', 'Mundo': '#374151',
};

function renderAnalysis(text: string) {
  return text.split('\n').map((line, i) => {
    const parsed = line
      .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
      .replace(/\[([^\]]+)\]\((https?:\/\/[^\s)]+)\)/g, '<a href="$2" target="_blank" rel="noopener" style="color:#be185d;font-weight:700">$1</a>');
    if (!parsed.trim()) return <br key={i} />;
    return <p key={i} style={{ margin: '0 0 8px', lineHeight: 1.7 }} dangerouslySetInnerHTML={{ __html: parsed }} />;
  });
}

function EditorialSection({ items }: { items: EditorialItem[] }) {
  const [aberto, setAberto] = useState<EditorialItem | null>(null);
  useEffect(() => {
    if (!aberto) return;
    const fechar = (e: KeyboardEvent) => { if (e.key === 'Escape') setAberto(null); };
    window.addEventListener('keydown', fechar);
    return () => window.removeEventListener('keydown', fechar);
  }, [aberto]);
  if (!items || items.length === 0) return null;

  const color = (cat?: string) => CATEGORY_COLORS[cat || ''] || '#be185d';

  return (
    <section className="hx-sec">
      <TituloSecao eyebrow="Por Adilson Costa · Psicanalista" titulo="Análises Editoriais" href="/arquivo-editorial" link="Ver todas →" />

      <Carrossel
        itens={items}
        slidesVisiveis={{ mobile: 1, tablet: 2, desktop: 2 }}
        gap={14}
        ariaLabel="Análises editoriais"
        renderItem={(item) => (
          <div style={{ backgroundColor: '#fff', borderRadius: '16px', border: `1px solid ${COR.linha}`, padding: '22px', borderLeft: `5px solid ${color(item.category)}`, display: 'flex', flexDirection: 'column', height: '100%', boxSizing: 'border-box' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '10px', flexWrap: 'wrap' }}>
              {item.category && (
                <span style={{ backgroundColor: color(item.category), color: '#fff', fontSize: '0.7rem', fontWeight: 700, padding: '3px 10px', borderRadius: '20px', textTransform: 'uppercase', letterSpacing: '0.5px' }}>{item.category}</span>
              )}
              <small style={{ color: '#94a3b8', fontSize: '0.76rem' }}>
                {new Date(item.publishedAt).toLocaleDateString('pt-BR', { day: '2-digit', month: 'long', year: 'numeric' })}
              </small>
            </div>
            <h3 style={{ fontSize: '1.08rem', fontWeight: 800, color: COR.navy, margin: '0 0 10px', lineHeight: 1.35, display: '-webkit-box', WebkitLineClamp: 3, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>{item.title}</h3>
            <div style={{ fontSize: '0.86rem', color: '#475569', overflow: 'hidden', maxHeight: '110px', maskImage: 'linear-gradient(to bottom, black 45%, transparent 100%)', WebkitMaskImage: 'linear-gradient(to bottom, black 45%, transparent 100%)' }}>
              {renderAnalysis(item.analysis)}
            </div>
            <div style={{ marginTop: 'auto', paddingTop: '14px', display: 'flex', gap: '12px', alignItems: 'center', flexWrap: 'wrap' }}>
              <button onClick={() => setAberto(item)} style={{ backgroundColor: COR.navy, border: 'none', color: '#fff', padding: '9px 16px', borderRadius: '10px', fontWeight: 700, fontSize: '0.82rem', cursor: 'pointer' }}>
                Ler análise →
              </button>
              <a href={item.link} target="_blank" rel="noopener noreferrer" style={{ fontSize: '0.8rem', color: '#94a3b8', textDecoration: 'none' }}>Notícia original ↗</a>
            </div>
          </div>
        )}
      />

      {aberto && (
        <div role="dialog" aria-modal="true" aria-label={aberto.title} onClick={() => setAberto(null)}
          style={{ position: 'fixed', inset: 0, backgroundColor: 'rgba(15,23,42,0.6)', backdropFilter: 'blur(4px)', zIndex: 300, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '16px' }}>
          <div onClick={e => e.stopPropagation()}
            style={{ backgroundColor: COR.cream, borderRadius: '18px', maxWidth: '720px', width: '100%', maxHeight: '90vh', overflowY: 'auto', padding: '26px', boxSizing: 'border-box', borderTop: `6px solid ${color(aberto.category)}` }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '10px', flexWrap: 'wrap' }}>
              {aberto.category && (
                <span style={{ backgroundColor: color(aberto.category), color: '#fff', fontSize: '0.72rem', fontWeight: 700, padding: '3px 10px', borderRadius: '20px', textTransform: 'uppercase' }}>{aberto.category}</span>
              )}
              <small style={{ color: '#94a3b8' }}>{new Date(aberto.publishedAt).toLocaleDateString('pt-BR', { day: '2-digit', month: 'long', year: 'numeric' })}</small>
              <button onClick={() => setAberto(null)} aria-label="Fechar" style={{ marginLeft: 'auto', border: 'none', background: 'none', fontSize: '1.4rem', cursor: 'pointer', color: COR.cinza }}>✕</button>
            </div>
            <h3 className="hx-serif" style={{ fontSize: '1.5rem', fontWeight: 700, color: COR.navy, margin: '0 0 16px', lineHeight: 1.3 }}>{aberto.title}</h3>
            <div style={{ fontSize: '0.95rem', color: '#334155' }}>{renderAnalysis(aberto.analysis)}</div>
            <div style={{ marginTop: '18px', display: 'flex', gap: '14px', alignItems: 'center', flexWrap: 'wrap' }}>
              <a href={aberto.link} target="_blank" rel="noopener noreferrer" style={{ fontSize: '0.85rem', color: color(aberto.category), fontWeight: 700, textDecoration: 'none' }}>Ver notícia original ↗</a>
              <span style={{ fontSize: '0.8rem', color: '#94a3b8' }}>por Adilson Costa - Psicanalista</span>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}

// ─── SABORES & DESTINOS (1 receita + 1 roteiro) + COM A PALAVRA ───────────
// tira a seta do fim do texto do botão (o card já coloca uma)
const semSeta = (t?: string) => (t || '').replace(/[\s→]+$/, '');
const reais = (v: number) => 'R$ ' + v.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

function SaboresEPalavra({ sabores, viagem, palavra }: { sabores: SaboresItem[]; viagem?: any; palavra?: any }) {
  // 1 Sabores + 1 roteiro; sem roteiro em destaque, mostra 2 Sabores
  const receitas = sabores.slice(0, viagem ? 1 : 2);
  if (!receitas.length && !viagem && !palavra) return null;

  const blocoSabores = (receitas.length > 0 || viagem) && (
    <div>
      <TituloSecao eyebrow="Por Adilson Costa" titulo="Sabores & Destinos" href="/arquivo-sabores" />
      <div className="hx-sab-lista">
        {receitas.map(item => (
          <a key={item.id} href={`/sabores/${item.id}`} className="hx-sab">
            <div className="hx-sab-foto">
              {item.imageUrl && <img src={item.imageUrl} alt={item.prato} loading="lazy" />}
              <span>🍽 {item.destino}</span>
            </div>
            <div className="hx-sab-txt">
              <small>🍳 Sabores & Destinos</small>
              <h3>{item.prato}</h3>
              <p>{item.intro}</p>
              <b>{semSeta(item.cta) || 'Ver receita'} →</b>
            </div>
          </a>
        ))}

        {viagem && (
          <a href={`/viagem/${viagem.slug}`} className="hx-sab">
            <div className="hx-sab-foto" style={{ background: '#0f766e' }}>
              {viagem.imagem && <img src={viagem.imagem} alt={viagem.titulo} loading="lazy" />}
              <span style={{ background: 'rgba(4,120,87,.92)' }}>✈️ {viagem.duracao || 'Roteiro'}</span>
            </div>
            <div className="hx-sab-txt">
              <small style={{ color: '#047857' }}>🧭 Destinos & Roteiros{viagem.destino ? ` · ${viagem.destino}` : ''}</small>
              <h3>{viagem.titulo}</h3>
              {viagem.descricaoCurta && <p style={{ fontStyle: 'normal' }}>{viagem.descricaoCurta}</p>}
              <b style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', gap: '8px', flexWrap: 'wrap' }}>
                <span>Ver roteiro completo →</span>
                {viagem.precoBase > 0 && <span style={{ fontSize: '.78rem', color: '#047857' }}>a partir de {reais(viagem.precoBase)}</span>}
              </b>
            </div>
          </a>
        )}
      </div>
      {viagem && (
        <div style={{ textAlign: 'right', marginTop: '10px' }}>
          <a href="/viagens" className="hx-link" style={{ color: '#047857' }}>Ver todos os roteiros →</a>
        </div>
      )}
    </div>
  );

  const blocoPalavra = palavra && (
    <a href={`/compalavra/${palavra.slug}`} className="hx-palavra">
      <div>
        <div className="hx-palavra-top"><span>Com a Palavra · Coluna</span><span>✍️</span></div>
        {palavra.imagem && <img src={palavra.imagem} alt={palavra.titulo} loading="lazy" />}
        <h3 className="hx-serif">{palavra.titulo}</h3>
        {palavra.resumo && <p className="hx-serif" style={{ fontStyle: 'italic' }}>{palavra.resumo}</p>}
      </div>
      <div className="hx-palavra-pe">
        <small><b>Adilson Costa</b>Psicanalista</small>
        <span>Ler coluna completa →</span>
      </div>
    </a>
  );

  if (blocoSabores && blocoPalavra) {
    return <section className="hx-dupla">{blocoSabores}{blocoPalavra}</section>;
  }
  return <section className="hx-sec">{blocoSabores || blocoPalavra}</section>;
}

// ─── CARD DE NOTÍCIA ──────────────────────────────────────────────────────
function NewsCard({ item }: { item: FeedItem }) {
  const [imgError, setImgError] = useState(false);
  const showImage = !!item.imageUrl && !imgError;
  const linkNoticia = `/noticia?url=${encodeURIComponent(item.link ?? '#')}&titulo=${encodeURIComponent(item.title ?? '')}&categoria=${encodeURIComponent(item.category ?? '')}&cor=${encodeURIComponent((item.categoryColor ?? '#2563eb').replace('#', ''))}&snippet=${encodeURIComponent(item.contentSnippet ?? '')}`;

  return (
    <article style={{ backgroundColor: '#fff', borderRadius: '16px', overflow: 'hidden', border: `1px solid ${COR.linha}`, display: 'flex', flexDirection: 'column', height: '100%' }}>
      {showImage && (
        <div style={{ height: '180px', overflow: 'hidden', backgroundColor: '#f1f5f9' }}>
          <img src={item.imageUrl!} alt={item.title || ''} onError={() => setImgError(true)} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
        </div>
      )}
      <div style={{ padding: '20px', display: 'flex', flexDirection: 'column', flexGrow: 1 }}>
        <div style={{ marginBottom: '10px' }}>
          <span style={{ backgroundColor: item.categoryColor || '#2563eb', color: '#fff', fontSize: '0.72rem', fontWeight: 700, padding: '3px 10px', borderRadius: '20px', textTransform: 'uppercase', letterSpacing: '0.5px' }}>{item.category}</span>
        </div>
        <h2 style={{ fontSize: '1.02rem', margin: '0 0 8px', lineHeight: 1.4, fontWeight: 700, display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>
          <a href={linkNoticia} style={{ color: COR.navy, textDecoration: 'none' }}>{item.title}</a>
        </h2>
        {item.pubDate && (
          <small style={{ color: '#94a3b8', display: 'block', marginBottom: '10px', fontSize: '0.78rem' }}>
            📅 {new Date(item.pubDate).toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' })}
          </small>
        )}
        {item.contentSnippet && (
          <p style={{ color: '#475569', margin: '0 0 16px', fontSize: '0.875rem', lineHeight: '1.55', display: '-webkit-box', WebkitLineClamp: showImage ? 3 : 6, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>{item.contentSnippet}</p>
        )}
        <div style={{ marginTop: 'auto', paddingTop: '10px', borderTop: '1px solid #f1f5f9' }}>
          <a href={linkNoticia} style={{ color: item.categoryColor || '#2563eb', fontWeight: 700, fontSize: '0.85rem', textDecoration: 'none' }}>Ler matéria completa →</a>
        </div>
      </div>
    </article>
  );
}

// ─── COMPONENTE PRINCIPAL ─────────────────────────────────────────────────
export default function NewsClient({ posts, ads, editorial, sabores, artigosProduto, viagemDestaque, comPalavraDestaque, bannerSlides, lupadas }: {
  posts: FeedItem[]; ads: AdItem[]; editorial: EditorialItem[]; sabores: SaboresItem[];
  ofertasMix?: any[]; artigosProduto?: any[]; viagemDestaque?: any; viagensNoticias?: any[];
  comPalavraDestaque?: any; bannerSlides?: any[]; lupadas?: any[];
}) {
  const safePosts = posts ?? [];
  const safeAds = ads ?? [];
  const safeEditorial = editorial ?? [];
  const safeSabores = sabores ?? [];

  const adsTopo = safeAds.filter(a => a.position === 'topo' && a.active !== false);
  const adsRodape = safeAds.filter(a => a.position === 'rodape' && a.active !== false);

  const categories = ['Todas', ...Array.from(new Set(safePosts.map(p => p.category).filter((c): c is string => !!c)))];
  const [active, setActive] = useState('Todas');
  const filtered = active === 'Todas' ? safePosts : safePosts.filter(p => p.category === active);
  const filteredHome = filtered.slice(0, 6);

  const temBanner = !!(bannerSlides && bannerSlides.length > 0);

  return (
    <div className="hx">
      <style>{CSS_HOME}</style>

      {/* 1. Cabeçalho fixo */}
      <header className="hx-head">
        <div className="hx-wrap hx-head-in">
          <a href="/" className="hx-logo">
            <span className="hx-logo-box" aria-hidden="true">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#FBBF24" strokeWidth="2.6" strokeLinecap="round">
                <circle cx="10.5" cy="10.5" r="6.5" /><line x1="15.5" y1="15.5" x2="21" y2="21" />
              </svg>
            </span>
            <div>
              <h1>Com a <b>Lupa</b></h1>
              <small>Notícias e ofertas vistas de perto</small>
            </div>
          </a>
          <nav className="hx-nav" aria-label="Navegação principal">
            <a href="/ofertas-selecionadas">Ofertas</a>
            <a href="/oferta-do-dia">Oferta do Dia</a>
            <a href="/arquivo-editorial">Editorial</a>
            <a href="/compalavra">Com a Palavra</a>
            <a href="/noticias">Notícias</a>
          </nav>
          <a href="/ofertas-todas" className="hx-cta">🛍 Todas as ofertas</a>
        </div>
      </header>

      <main className="hx-wrap" style={{ paddingTop: '4px', paddingBottom: '8px' }}>

        {adsTopo.length > 0 && (
          <div style={{ marginTop: '20px' }}>
            <AdBannerRotating ads={adsTopo} />
          </div>
        )}

        {/* 2. Primeira dobra: banners (ou Com a Palavra) + lista no e-mail */}
        <section className="hx-hero" aria-label="Destaques">
          <div className="hx-hero-main">
            {temBanner ? (
              <BannerDestaque tipo="outdoor" posicao="topo" altura="grande" overlay="medio" intervalMs={6000} slides={bannerSlides} />
            ) : comPalavraDestaque ? (
              <a href={`/compalavra/${comPalavraDestaque.slug}`} className="hx-cp-hero">
                {comPalavraDestaque.imagem && <img src={comPalavraDestaque.imagem} alt="" />}
                <div>
                  <span className="hx-chip">✍️ Com a Palavra · Coluna</span>
                  <h2>{comPalavraDestaque.titulo}</h2>
                  {comPalavraDestaque.resumo && <p>{comPalavraDestaque.resumo}</p>}
                  <span className="hx-btn-amber">Ler artigo →</span>
                </div>
              </a>
            ) : (
              <a href="/ofertas-selecionadas" className="hx-cp-hero">
                <div>
                  <span className="hx-chip">🔍 Lupadas da semana</span>
                  <h2>Ofertas que passaram pela nossa lupa</h2>
                  <span className="hx-btn-amber">Ver ofertas selecionadas →</span>
                </div>
              </a>
            )}
          </div>
          <CaixaLista />
        </section>

        {/* 3. Atalhos */}
        <nav className="hx-pilulas" aria-label="Atalhos">
          {ATALHOS.map(a => (
            <a key={a.href} href={a.href} className={`hx-pilula ${a.classe || ''}`}>{a.label}</a>
          ))}
        </nav>

        {/* 4. Achados selecionados */}
        <OfertasLupadas itens={lupadas || []} />

        <OfertaDestaque />

        <BannerLupaAjuda />

        <GridPaginasProdutos />

        {/* 5. Sabores & Destinos + Com a Palavra (se o Com a Palavra não estiver no topo) */}
        <SaboresEPalavra sabores={safeSabores} viagem={viagemDestaque} palavra={temBanner ? comPalavraDestaque : undefined} />


        <EditorialSection items={safeEditorial.slice(0, 6)} />

        {/* Notícias */}
        <section className="hx-sec">
          <TituloSecao eyebrow="Atualizadas o dia todo" titulo="Últimas Notícias" href="/noticias" link="Ver todas as notícias →" />

          <nav style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', marginBottom: '20px' }}>
            {categories.map((cat) => {
              const isActive = active === cat;
              return (
                <button key={cat} onClick={() => setActive(cat)} style={{ padding: '8px 16px', borderRadius: '999px', border: `1px solid ${isActive ? COR.navy : COR.linha}`, backgroundColor: isActive ? COR.navy : '#fff', color: isActive ? '#fff' : '#334155', fontWeight: 600, fontSize: '0.85rem', cursor: 'pointer', transition: 'all 0.15s' }}>
                  {cat}
                </button>
              );
            })}
          </nav>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: '20px' }}>
            {filteredHome.length === 0 ? (
              <p style={{ color: COR.cinza }}>Nenhuma notícia encontrada.</p>
            ) : (
              filteredHome.map((item, index) => (
                <Fragment key={`item-${index}`}>
                  <NewsCard item={item} />
                </Fragment>
              ))
            )}
          </div>
        </section>

        {/* 6. Faixa de confiança */}
        <section className="hx-confia" aria-label="Nossos compromissos">
          <div>
            <i style={{ background: '#fef3c7' }}>🔍</i>
            <div><h3>Ofertas vistas de perto</h3><p>Selecionamos as ofertas e acompanhamos o histórico de preço de cada produto.</p></div>
          </div>
          <div>
            <i style={{ background: '#dbeafe' }}>🛡️</i>
            <div><h3>Sem custo extra</h3><p>Você compra direto na loja e paga o mesmo valor, sem nenhum acréscimo.</p></div>
          </div>
          <div>
            <i style={{ background: '#d1fae5' }}>📧</i>
            <div><h3>Sua lista no e-mail</h3><p>Toque em + Lista nos produtos e receba os links prontos no seu e-mail.</p></div>
          </div>
        </section>

        {adsRodape.length > 0 && (
          <div style={{ marginTop: '32px' }}>
            <AdBannerRotating ads={adsRodape} />
          </div>
        )}
      </main>

      <FooterSite />
    </div>
  );
}
