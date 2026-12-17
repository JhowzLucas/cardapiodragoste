(async () => {
  let data;
  try { data = await loadContent("v1"); }
  catch (err) { console.error("Não foi possível carregar content.json", err); return; }
  const products = data.products || [];
  const contact = Object.assign({ whatsapp: "", message: "", phone: "", instagram: "", notes: [] }, data.contact);
  const S = data.site || {};
  if (S.titleSmall || S.titleBig) document.querySelector(".hero h1").textContent = [S.titleSmall, S.titleBig].filter(Boolean).join(" ");
  if (S.subtitle !== undefined) document.querySelector(".hero p").textContent = S.subtitle;
  renderNotice(S.notice, document.querySelector(".hero p"));
  if (S.footerTitle) document.querySelector("footer h2").textContent = S.footerTitle;

  const brl = new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" });
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

  const photo = p => p.image
    ? `<img class="product-image" src="${esc(p.image)}" data-gallery="${esc((p.gallery || []).join("|"))}" alt="${esc(p.name)} — Dragoste Confeitaria" loading="lazy" tabindex="0" role="button" aria-label="Ampliar foto de ${esc(p.name)}">`
    : `<div class="product-image placeholder" role="img" aria-label="Foto de ${esc(p.name)} em breve"><span>Foto<br>em breve</span></div>`;

  const details = p => !p.description?.length ? `<p class="soon">Descrição em breve.</p>`
    : typeof p.description === "string" ? `<p class="desc">${esc(p.description)}</p>`
    : `<ul>${p.description.map(d => `<li>${esc(d)}</li>`).join("")}</ul>`;

  const card = p => `
    <li class="product-card" data-card>
      ${photo(p)}
      <div class="product-body">
        <div class="pill">
          <h2 data-name>${esc(p.name)}</h2>
          ${p.weight ? `<p class="weight">${esc(p.weight)}</p>` : ""}
          <p class="price" data-price>${brl.format(p.price)}</p>
        </div>
        <div class="tab">
          <button class="toggle" type="button" aria-expanded="false" aria-controls="det-${p.id}" id="btn-${p.id}">
            <span>Ver detalhes</span>
            <svg viewBox="0 0 12 8" aria-hidden="true"><path d="M1 1.5l5 5 5-5" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>
          </button>
          <div class="accordion-content" id="det-${p.id}" role="region" aria-labelledby="btn-${p.id}" inert>
            <div class="accordion-inner">${details(p)}</div>
          </div>
        </div>
      </div>
    </li>`;

  const list = document.getElementById("products");
  list.innerHTML = products.map(card).join("");

  // Revela os cards ao rolar a página
  if ("IntersectionObserver" in window && !matchMedia("(prefers-reduced-motion: reduce)").matches) {
    list.classList.add("reveal");
    const io = new IntersectionObserver(entries => entries.forEach(en => {
      if (en.isIntersecting) { en.target.classList.add("in"); io.unobserve(en.target); }
    }), { threshold: 0.35, rootMargin: "0px 0px -12% 0px" });
    list.querySelectorAll(".product-card").forEach(el => io.observe(el));
  }

  const setOpen = (btn, open) => {
    const panel = document.getElementById(btn.getAttribute("aria-controls"));
    btn.setAttribute("aria-expanded", open);
    panel.classList.toggle("open", open);
    panel.inert = !open;
  };

  list.addEventListener("click", e => {
    // com a descrição aberta, clicar em qualquer ponto da aba fecha
    const btn = e.target.closest(".toggle") || e.target.closest(".tab")?.querySelector('.toggle[aria-expanded="true"]');
    if (!btn) return;
    const open = btn.getAttribute("aria-expanded") !== "true";
    list.querySelectorAll('.toggle[aria-expanded="true"]').forEach(b => b !== btn && setOpen(b, false));
    setOpen(btn, open);
    if (open) btn.setAttribute("aria-label", "Fechar detalhes de " + btn.closest("[data-card]").querySelector("[data-name]").textContent);
    else btn.removeAttribute("aria-label");
  });

  // Rodapé
  const c = contact, lines = [];
  const waIcon = `<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2zm0 18.2c-1.5 0-3-.4-4.2-1.2l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8s-.4-.1-.6.1-.7.8-.8 1-.3.2-.5.1a6.7 6.7 0 0 1-3.3-2.9c-.3-.4.2-.4.7-1.4.1-.2 0-.3 0-.4l-.8-1.8c-.2-.5-.4-.4-.6-.4h-.5a1 1 0 0 0-.7.3 3 3 0 0 0-.9 2.2 5.1 5.1 0 0 0 1.1 2.7 11.6 11.6 0 0 0 4.4 3.9c1.6.7 2.3.8 3.1.6.5-.1 1.5-.6 1.7-1.2s.2-1.1.1-1.2l-.7-.3z"/></svg>`;
  const igIcon = `<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="5" fill="none" stroke="currentColor" stroke-width="1.8"/><circle cx="12" cy="12" r="4.2" fill="none" stroke="currentColor" stroke-width="1.8"/><circle cx="17.4" cy="6.6" r="1.2" fill="currentColor"/></svg>`;
  if (c.whatsapp) lines.push(`<a class="cta" href="https://api.whatsapp.com/send/?phone=${esc(c.whatsapp)}${c.message ? "&text=" + encodeURIComponent(c.message) : ""}" target="_blank" rel="noopener">${waIcon}<span>Encomendar pelo WhatsApp</span></a>`);
  if (c.phone) lines.push(`<p class="phone">${esc(c.phone)}</p>`);
  c.notes.forEach(n => lines.push(`<p>${esc(n)}</p>`));
  if (!lines.length) lines.push(`<p class="soon">Contatos para encomenda em breve.</p>`);
  if (c.instagram) lines.push(`<a class="insta" href="https://www.instagram.com/${esc(c.instagram)}" target="_blank" rel="noopener">${igIcon}<span>@${esc(c.instagram)}</span></a>`);
  document.getElementById("contact").innerHTML = lines.join("");
  document.getElementById("year").textContent = new Date().getFullYear();

  initZoom(list);
})();
