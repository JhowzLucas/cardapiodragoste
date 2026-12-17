(async () => {
  let data;
  try { data = await loadContent("v2"); }
  catch (err) { console.error("Não foi possível carregar content.json", err); return; }
  const products = data.products || [];
  const contact = Object.assign({ whatsapp: "", message: "", phone: "", instagram: "", notes: [] }, data.contact);
  const S = data.site || {};
  if (S.titleSmall) document.querySelector(".script").textContent = S.titleSmall;
  if (S.titleBig) document.querySelector(".big").firstChild.textContent = S.titleBig;
  if (S.footerTitle) document.querySelector("footer h2").textContent = S.footerTitle;
  renderNotice(S.notice, document.querySelector(".top h1"));

  const brl = new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" });
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const star = `<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M10 0c.6 5.5 4.5 9.4 10 10-5.5.6-9.4 4.5-10 10-.6-5.5-4.5-9.4-10-10C5.5 9.4 9.4 5.5 10 0z"/></svg>`;

  const photo = p => `<span class="shot"><span class="frame">${p.image
    ? `<img class="product-image" src="${esc(p.image)}" data-gallery="${esc((p.gallery || []).join("|"))}" alt="${esc(p.name)} — Dragoste Confeitaria" loading="lazy" tabindex="0" role="button" aria-label="Ampliar foto de ${esc(p.name)}">`
    : `<div class="product-image placeholder" role="img" aria-label="Foto de ${esc(p.name)} em breve"><span>Foto<br>em breve</span></div>`}</span></span>`;

  const details = p => !p.description?.length ? `<p class="soon">Descrição em breve.</p>`
    : typeof p.description === "string" ? `<p class="desc">${esc(p.description)}</p>`
    : `<ul class="flavors">${p.description.map(d => `<li>${esc(d)}</li>`).join("")}</ul>`;

  const row = p => `
    <li class="row" data-card>
      ${photo(p)}
      <div class="body">
        <div class="ribbon">
          <h2><span data-name>${esc(p.name)}</span>${p.weight ? ` <small>${esc(p.weight)}</small>` : ""}</h2>
          <p class="price" data-price>${brl.format(p.price)}</p>
        </div>
        <div class="tab">
          <button class="more" type="button" aria-expanded="false" aria-controls="v2det-${p.id}" id="v2btn-${p.id}">
            <span>Ver detalhes</span>
            <svg viewBox="0 0 12 8" aria-hidden="true"><path d="M1 1.5l5 5 5-5" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>
          </button>
          <div class="acc" id="v2det-${p.id}" role="region" aria-labelledby="v2btn-${p.id}" inert>
            <div class="acc-inner">${details(p)}</div>
          </div>
        </div>
      </div>
      <span class="star">${star}</span>
    </li>`;

  const menu = document.getElementById("menu");
  menu.innerHTML = products.map(row).join("");

  // Faixas entram deslizando do seu lado ao rolar
  if ("IntersectionObserver" in window && !matchMedia("(prefers-reduced-motion: reduce)").matches) {
    menu.classList.add("reveal");
    const io = new IntersectionObserver(entries => entries.forEach(en => {
      if (en.isIntersecting) { en.target.classList.add("in"); io.unobserve(en.target); }
    }), { threshold: 0.35, rootMargin: "0px 0px -12% 0px" });
    menu.querySelectorAll(".row").forEach(el => io.observe(el));
  }

  // Ver mais: um aberto por vez
  const setOpen = (btn, open) => {
    const panel = document.getElementById(btn.getAttribute("aria-controls"));
    btn.setAttribute("aria-expanded", open);
    panel.classList.toggle("open", open);
    panel.inert = !open;
  };
  menu.addEventListener("click", e => {
    // com a descrição aberta, clicar em qualquer ponto da faixa menor fecha
    const btn = e.target.closest(".more") || e.target.closest(".tab")?.querySelector('.more[aria-expanded="true"]');
    if (!btn) return;
    const open = btn.getAttribute("aria-expanded") !== "true";
    menu.querySelectorAll('.more[aria-expanded="true"]').forEach(b => b !== btn && setOpen(b, false));
    setOpen(btn, open);
    if (open) btn.setAttribute("aria-label", "Fechar detalhes de " + btn.closest("[data-card]").querySelector("[data-name]").textContent);
    else btn.removeAttribute("aria-label");
  });

  initZoom(menu);

  // Rodapé
  const c = contact, lines = [];
  const waIcon = `<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2zm0 18.2c-1.5 0-3-.4-4.2-1.2l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8s-.4-.1-.6.1-.7.8-.8 1-.3.2-.5.1a6.7 6.7 0 0 1-3.3-2.9c-.3-.4.2-.4.7-1.4.1-.2 0-.3 0-.4l-.8-1.8c-.2-.5-.4-.4-.6-.4h-.5a1 1 0 0 0-.7.3 3 3 0 0 0-.9 2.2 5.1 5.1 0 0 0 1.1 2.7 11.6 11.6 0 0 0 4.4 3.9c1.6.7 2.3.8 3.1.6.5-.1 1.5-.6 1.7-1.2s.2-1.1.1-1.2l-.7-.3z"/></svg>`;
  const igIcon = `<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="5" fill="none" stroke="currentColor" stroke-width="1.8"/><circle cx="12" cy="12" r="4.2" fill="none" stroke="currentColor" stroke-width="1.8"/><circle cx="17.4" cy="6.6" r="1.2" fill="currentColor"/></svg>`;
  if (c.whatsapp) lines.push(`<a class="cta" href="https://api.whatsapp.com/send/?phone=${esc(c.whatsapp)}${c.message ? "&text=" + encodeURIComponent(c.message) : ""}" target="_blank" rel="noopener">${waIcon}<span>Encomendar pelo WhatsApp</span></a>`);
  if (c.phone) lines.push(`<p class="phone">${esc(c.phone)}</p>`);
  c.notes.forEach(n => lines.push(`<p>${esc(n)}</p>`));
  if (c.instagram) lines.push(`<a class="insta" href="https://www.instagram.com/${esc(c.instagram)}" target="_blank" rel="noopener">${igIcon}<span>@${esc(c.instagram)}</span></a>`);
  document.getElementById("contact").innerHTML = lines.join("");
  document.getElementById("year").textContent = new Date().getFullYear();
})();
