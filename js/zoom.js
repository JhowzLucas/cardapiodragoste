/* Foto ampliada: a foto sai do card e cresce até o centro da tela. Usado pelas duas versões. */
function initZoom(root) {
  const lb = document.createElement("div");
  lb.className = "lightbox";
  lb.hidden = true;
  lb.setAttribute("role", "dialog");
  lb.setAttribute("aria-modal", "true");
  lb.setAttribute("aria-label", "Foto ampliada");
  lb.innerHTML = `<figure><div class="lb-stage"><img class="on" alt=""><img alt="" aria-hidden="true"></div><div class="lb-dots" aria-hidden="true"></div><figcaption><strong></strong><span></span></figcaption></figure><button class="lb-close" type="button" aria-label="Fechar">×</button>`;
  document.body.appendChild(lb);
  const big = lb.querySelector(".lb-stage");
  const pics = [...big.querySelectorAll("img")], dots = lb.querySelector(".lb-dots");
  let list = [], idx = 0, timer = null;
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
    list = [img.currentSrc || img.src, ...(img.dataset.gallery || "").split("|").filter(Boolean)];
    idx = 0;
    pics[0].src = list[0]; pics[0].alt = img.alt; pics[0].className = "on"; pics[1].className = "";
    dots.innerHTML = list.length > 1 ? list.map((_, i) => `<i class="${i ? "" : "on"}"></i>`).join("") : "";
    list.slice(1).forEach(src => { new Image().src = src; });
    clearInterval(timer);
    if (list.length > 1) timer = setInterval(nextPhoto, 3000);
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

  // Troca as fotos em looping com um esmaecer suave
  const nextPhoto = () => {
    idx = (idx + 1) % list.length;
    const shown = pics.find(p => p.classList.contains("on")), next = pics.find(p => p !== shown);
    const swap = () => {
      next.alt = shown.alt; next.className = "on"; shown.className = "";
      [...dots.children].forEach((d, i) => d.classList.toggle("on", i === idx));
    };
    next.onload = swap; next.src = list[idx];
    if (next.complete && next.naturalWidth) { next.onload = null; swap(); }
  };

  const closePhoto = () => {
    if (busy || lb.hidden) return;
    busy = true;
    clearInterval(timer);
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
