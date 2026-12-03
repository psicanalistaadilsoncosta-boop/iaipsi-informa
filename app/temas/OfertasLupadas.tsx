// app/temas/OfertasLupadas.tsx
// "Achados selecionados com lupa" da home: as ofertas selecionadas mais recentes, em grade (4 por linha no computador, 2 no celular).

export type Lupada = {
  id: string;
  nome: string;
  imagem: string;
  link: string;
  preco: number;
  precoOriginal?: number;
  loja?: string;
  moedaUSD?: boolean;
};

const brl = (v: number) => 'R$ ' + v.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

// quantos cards aparecem na home (o resto fica em "Ver todos")
const NA_HOME = 8;

export default function OfertasLupadas({ itens }: { itens: Lupada[] }) {
  if (!itens?.length) return null;
  const lista = itens.slice(0, NA_HOME);

  return (
    <section className="ol" id="achados">
      <style>{CSS}</style>
      <div className="ol-topo">
        <div>
          <div className="ol-eyebrow">🔍 Lupadas da semana</div>
          <h2>Achados selecionados com lupa</h2>
        </div>
        <a href="/ofertas-selecionadas" className="ol-todas">Ver todos →</a>
      </div>

      <div className="ol-grade">
        {lista.map(p => {
          const off = p.precoOriginal && p.precoOriginal > p.preco ? Math.round((1 - p.preco / p.precoOriginal) * 100) : 0;
          const href = `/ir?url=${encodeURIComponent(p.link)}&nome=${encodeURIComponent(p.nome)}&imagem=${encodeURIComponent(p.imagem || '')}&loja=${encodeURIComponent(p.loja || '')}`;
          return (
            <a key={p.id} href={href} className="ol-card">
              <div className="ol-foto">
                {p.imagem && <img src={p.imagem} alt={p.nome} loading="lazy" />}
                {p.loja && <span className="ol-loja">{p.loja}</span>}
                {off > 0 && <span className="ol-off">-{off}%</span>}
              </div>
              <div className="ol-info">
                <div className="ol-nome">{p.nome}</div>
                {p.moedaUSD && <div className="ol-usd">💵 Preço convertido de USD</div>}
                <div className="ol-precos">
                  {off > 0 ? <span className="ol-antigo">{brl(p.precoOriginal!)}</span> : <span className="ol-por">Por</span>}
                  <span className="ol-preco">{brl(p.preco)}</span>
                </div>
                <span className="ol-ver">Ver oferta →</span>
              </div>
            </a>
          );
        })}
      </div>
    </section>
  );
}

const CSS = `
.ol{margin-bottom:40px;scroll-margin-top:90px}
.ol-topo{display:flex;align-items:flex-end;justify-content:space-between;gap:12px;margin-bottom:18px;flex-wrap:wrap}
.ol-eyebrow{font-size:.72rem;font-weight:800;letter-spacing:.08em;text-transform:uppercase;color:#D97706;margin-bottom:4px}
.ol-topo h2{font-size:1.75rem;font-weight:800;color:#0F172A;margin:0;letter-spacing:-.02em;line-height:1.15}
.ol-todas{font-size:.88rem;color:#D97706;font-weight:800;text-decoration:none;white-space:nowrap}
.ol-todas:hover{color:#EA580C}
.ol-grade{display:grid;grid-template-columns:repeat(4,1fr);gap:18px}
.ol-card{background:#fff;border:1px solid #e2e8f0;border-radius:16px;overflow:hidden;text-decoration:none;color:inherit;display:flex;flex-direction:column;transition:transform .25s,box-shadow .25s}
.ol-card:hover{transform:translateY(-3px);box-shadow:0 12px 28px rgba(15,23,42,.10)}
.ol-foto{position:relative;aspect-ratio:1/1;background:#fff;overflow:hidden;border-bottom:1px solid #f1f5f9}
.ol-foto img{position:absolute;inset:0;width:100%;height:100%;object-fit:contain;padding:12px;box-sizing:border-box;transition:transform .5s}
.ol-card:hover .ol-foto img{transform:scale(1.04)}
.ol-loja{position:absolute;z-index:1;top:10px;left:10px;max-width:70%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;background:rgba(255,255,255,.95);color:#334155;font-size:.66rem;font-weight:800;letter-spacing:.04em;text-transform:uppercase;padding:3px 8px;border-radius:6px;box-shadow:0 1px 3px rgba(0,0,0,.08)}
.ol-off{position:absolute;z-index:1;top:10px;right:10px;background:#dc2626;color:#fff;font-size:.72rem;font-weight:800;padding:3px 8px;border-radius:999px}
.ol-info{padding:14px;display:flex;flex-direction:column;gap:6px;flex:1;min-width:0}
.ol-nome{font-size:.9rem;font-weight:700;color:#0F172A;line-height:1.35;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden;min-height:2.4em}
.ol-usd{font-size:.66rem;color:#92400e;background:#fef3c7;padding:2px 7px;border-radius:5px;align-self:flex-start;font-weight:700}
.ol-precos{margin-top:auto;display:flex;align-items:baseline;justify-content:space-between;gap:6px;flex-wrap:wrap}
.ol-antigo{font-size:.75rem;color:#94a3b8;text-decoration:line-through}
.ol-por{font-size:.72rem;color:#94a3b8;font-weight:600}
.ol-preco{font-size:1.1rem;font-weight:800;color:#0F172A}
.ol-ver{margin-top:6px;text-align:center;background:#D97706;color:#fff;border-radius:12px;padding:10px;font-size:.82rem;font-weight:800;transition:background .2s}
.ol-card:hover .ol-ver{background:#EA580C}
@media (max-width:900px){.ol-grade{grid-template-columns:repeat(2,1fr);gap:12px}}
@media (max-width:640px){.ol-topo h2{font-size:1.35rem}.ol-info{padding:10px}.ol-nome{font-size:.82rem}.ol-preco{font-size:1rem}.ol-ver{padding:8px;font-size:.76rem}}
`;
