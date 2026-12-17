/* Foto ampliada: a foto sai do card e cresce até o centro da tela. Usado pelas duas versões. */
function initZoom(root) {
  const lb = document.createElement("div");
  lb.className = "lightbox";
  lb.hidden = true;
  lb.setAttribute("role", "dialog");
  lb.setAttribute("aria-modal", "true");
  lb.setAttribute("aria-label", "Foto ampliada");
  lb.innerHTML = `<figure><img alt=""><figcaption><strong></strong><span></span></figcaption></figure><button class="lb-close" type="button" aria-label="Fechar">×</button>`;
  document.body.appendChild(lb);
  const big = lb.querySelector("img");
  const reduce = matchMedia("(prefers-reduced-motion: reduce)");
  const ease = "cubic-bezier(.2,.8,.2,1)";
  let source = null, busy = false;

  const fromSource = () => {
    const r = source.getBoundingClientRect(), t = big.getBoundingClientRect();
    const dx = r.left + r.width / 2 - (t.left + t.width / 2);
    const dy = r.top + r.height / 2 - (t.top + t.height / 2);
    const rad = getComputedStyle(source).borderRadius;
    return { transform: `translate(${dx}px,${dy}px) scale(${r.width / t.width})`, borderRadius: rad.includes("%") ? rad : `${parseFloat(rad) * t.width / r.width}px` };
  };

  const openPhoto = img => {
    if (busy || !lb.hidden) return;
    source = img;
    const card = img.closest("[data-card]");
    big.src = img.currentSrc || img.src;
    big.alt = img.alt;
    lb.querySelector("strong").textContent = card.querySelector("[data-name]").textContent;
    lb.querySelector("figcaption span").textContent = card.querySelector("[data-price]").textContent;
    lb.hidden = false;
    document.documentElement.style.overflow = "hidden";
    const start = fromSource();
    img.style.visibility = "hidden";
    requestAnimationFrame(() => lb.classList.add("open"));
    big.animate([start, { transform: "none", borderRadius: "28px" }],
      { duration: reduce.matches ? 0 : 550, easing: ease });
    lb.querySelector(".lb-close").focus({ preventScroll: true });
  };

  const closePhoto = () => {
    if (busy || lb.hidden) return;
    busy = true;
    lb.classList.remove("open");
    const anim = big.animate([{ transform: "none", borderRadius: "28px" }, fromSource()],
      { duration: reduce.matches ? 0 : 450, easing: ease, fill: "forwards" });
    anim.onfinish = () => {
      lb.hidden = true;
      anim.cancel();
      source.style.visibility = "";
      document.documentElement.style.overflow = "";
      source.focus({ preventScroll: true });
      busy = false;
    };
  };

  root.addEventListener("click", e => {
    const img = e.target.closest("img.product-image");
    if (img) openPhoto(img);
  });
  root.addEventListener("keydown", e => {
    const img = e.target.closest("img.product-image");
    if (img && (e.key === "Enter" || e.key === " ")) { e.preventDefault(); openPhoto(img); }
  });
  lb.addEventListener("click", closePhoto);
  document.addEventListener("keydown", e => { if (e.key === "Escape") closePhoto(); });
}
