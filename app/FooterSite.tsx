// app/FooterSite.tsx
// Rodapé do site (escuro, no estilo novo da home). Mesmo conteúdo de antes: marca, links, avisos e direitos.

const CONTEUDO = [
  { href: '/ofertas-selecionadas', label: '⭐ Ofertas Selecionadas' },
  { href: '/oferta-do-dia', label: '🔥 Ofertas do Dia' },
  { href: '/ofertas', label: '🛍 Ofertas & Cupons' },
  { href: '/parcelado', label: '💳 Parcelado sem Juros' },
  { href: '/arquivo-editorial', label: '📰 Análises Editoriais' },
  { href: '/arquivo-sabores', label: '🍽 Sabores & Destinos' },
  { href: '/compalavra', label: '✍️ Com a Palavra' },
];

export default function FooterSite() {
  const ano = new Date().getFullYear();

  return (
    <footer className="ft">
      <style>{CSS}</style>

      <div className="ft-wrap ft-grade">
        {/* Marca */}
        <div className="ft-marca">
          <div className="ft-logo">
            <span className="ft-logo-box" aria-hidden="true">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#0F172A" strokeWidth="2.8" strokeLinecap="round">
                <circle cx="10.5" cy="10.5" r="6.5" /><line x1="15.5" y1="15.5" x2="21" y2="21" />
              </svg>
            </span>
            <span>Com a <b>Lupa</b></span>
          </div>
          <p className="ft-frase">Tem coisa que só aparece quando você olha de perto.</p>
          <p className="ft-txt">Agregador de notícias com curadoria editorial, análises psicanalíticas e seleção de ofertas. Por IAIPSI.</p>
          <div className="ft-sites">
            <a href="https://iaipsi.com" target="_blank" rel="noopener noreferrer">🌐 iaipsi.com — Instituto de Psicanálise</a>
            <a href="https://sistemaconsciente.com.br" target="_blank" rel="noopener noreferrer">🧠 sistemaconsciente.com.br — Liderança Consciente</a>
            <a href="https://arquivopsi.com" target="_blank" rel="noopener noreferrer">📁 arquivopsi.com — SaaS para Psicanalistas</a>
          </div>
        </div>

        {/* Conteúdo */}
        <div>
          <h4>Conteúdo</h4>
          <div className="ft-links">
            {CONTEUDO.map(({ href, label }) => <a key={href} href={href}>{label}</a>)}
          </div>
        </div>

        {/* Sobre */}
        <div>
          <h4>Sobre</h4>
          <div className="ft-links">
            <a href="/termos">📄 Termos de Uso</a>
            <a href="/termos">🔒 Política de Privacidade</a>
          </div>
          <div className="ft-selo">🍪 Não utilizamos cookies de rastreamento.</div>
        </div>
      </div>

      {/* Avisos */}
      <div className="ft-avisos">
        <div className="ft-wrap">
          <p><strong>Notícias:</strong> Coletadas automaticamente dos principais portais de comunicação do Brasil e do mundo via feeds RSS públicos. O site Com a Lupa não é autor das matérias jornalísticas exibidas.</p>
          <p><strong>Análises editoriais e Sabores &amp; Destinos:</strong> Elaboradas com auxílio de inteligência artificial e revisadas.</p>
          <p><strong>Ofertas e afiliados:</strong> Os produtos, ofertas e cupons exibidos são de responsabilidade exclusiva dos respectivos anunciantes. Preços, condições e disponibilidade estão sujeitos a alteração. Confira sempre o valor final no site do anunciante antes de concluir a compra. Lojas com a indicação de Preço convertido de USD estão localizadas em outro país, e as compras podem estar sujeitas a tributação de importação, que nem sempre aparece no carrinho e pode ser cobrada na entrega.<br />Links de afiliado: ao comprar através deles você apoia o site Com a Lupa sem custo adicional para você.</p>
          <p><strong>Reputação das lojas:</strong> Os selos &quot;RA&quot; indicam a reputação da loja no Reclame AQUI (Boa, Ótima ou RA1000) e se ela foi campeã do Prêmio Reclame AQUI 2025, conforme consulta feita pelo Com a Lupa em setembro de 2026. A reputação pode mudar: clique no selo para ver a situação atual. O Com a Lupa não tem vínculo com o Reclame AQUI.</p>
        </div>
      </div>

      <div className="ft-final">
        <div className="ft-wrap">© {ano} Com a Lupa (comlupa.com.br) · por IAIPSI · Todos os direitos reservados</div>
      </div>
    </footer>
  );
}

const CSS = `
.ft{margin-top:56px;background:#0F172A;color:#cbd5e1;font-family:system-ui,-apple-system,sans-serif}
.ft-wrap{max-width:1160px;margin:0 auto;padding:0 20px;box-sizing:border-box}
.ft-grade{display:grid;grid-template-columns:1.6fr 1fr 1fr;gap:40px;padding-top:44px;padding-bottom:36px}
.ft-logo{display:flex;align-items:center;gap:10px;font-size:1.25rem;font-weight:800;color:#fff;letter-spacing:-.02em}
.ft-logo b{color:#FBBF24}
.ft-logo-box{width:36px;height:36px;border-radius:11px;background:#F59E0B;display:grid;place-items:center}
.ft-frase{font-size:.88rem;color:#FBBF24;font-style:italic;font-weight:600;margin:14px 0 6px}
.ft-txt{font-size:.8rem;color:#94a3b8;line-height:1.6;margin:0 0 14px}
.ft-sites{display:flex;flex-direction:column;gap:6px}
.ft-sites a{font-size:.76rem;color:#93c5fd;text-decoration:none}
.ft-sites a:hover{color:#fff}
.ft h4{font-size:.72rem;font-weight:800;color:#fff;margin:6px 0 14px;text-transform:uppercase;letter-spacing:.1em}
.ft-links{display:flex;flex-direction:column;gap:9px}
.ft-links a{font-size:.85rem;color:#94a3b8;text-decoration:none;transition:color .2s}
.ft-links a:hover{color:#FBBF24}
.ft-selo{margin-top:18px;font-size:.76rem;color:#6ee7b7;background:rgba(16,185,129,.1);border:1px solid rgba(16,185,129,.3);border-radius:10px;padding:10px 12px}
.ft-avisos{border-top:1px solid #1e293b;background:#0b1222}
.ft-avisos .ft-wrap{padding-top:22px;padding-bottom:22px;display:flex;flex-direction:column;gap:9px}
.ft-avisos p{font-size:.72rem;color:#64748b;margin:0;line-height:1.65}
.ft-avisos strong{color:#94a3b8}
.ft-final{border-top:1px solid #1e293b}
.ft-final .ft-wrap{padding-top:16px;padding-bottom:16px;font-size:.74rem;color:#64748b}
@media (max-width:760px){.ft-grade{grid-template-columns:1fr;gap:28px}}
`;
