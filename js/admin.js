{
  const $ = s => document.querySelector(s);
  const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const DEFAULT_THEME = { primary: "#BC274A", accent: "#BC274A", background: "#F7EFEA", cardV1: "#FFFFFF", ribbonV2: "#F4E7DB", fontTitle: "Playfair Display", fontBody: "Montserrat" };
  let data = null, pw = "", dirty = false;
  const images = new Map(); // caminho -> dataURL das fotos novas (para a prévia)
  const sent = new Set();   // fotos já enviadas ao GitHub

  // ---------- Login ----------
  let saved = null;
  try { saved = sessionStorage.getItem("dragoste-admin"); } catch {}
  if (saved) start(saved);

  $("#loginForm").addEventListener("submit", e => { e.preventDefault(); start($("#pw").value); });

  async function start(password) {
    const msg = $("#loginMsg");
    msg.className = "msg"; msg.textContent = "Entrando…";
    try {
      const r = await fetch("/api/login", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ password }) });
      const j = await r.json().catch(() => ({}));
      if (!r.ok) throw new Error(j.error || "Não foi possível entrar.");
      pw = password;
      try { sessionStorage.setItem("dragoste-admin", password); } catch {}
      const res = await fetch("/content.json?t=" + Date.now(), { cache: "no-store" });
      data = await res.json();
      data.theme = Object.assign({}, DEFAULT_THEME, data.theme);
      data.contact = Object.assign({ whatsapp: "", message: "", phone: "", instagram: "", notes: [] }, data.contact);
      $("#loginForm").hidden = true; $("#editor").hidden = false; $("#savebar").hidden = false;
      fill(); renderProducts();
    } catch (err) {
      try { sessionStorage.removeItem("dragoste-admin"); } catch {}
      msg.className = "msg err"; msg.textContent = err.message;
    }
  }

  // ---------- Campos simples (textos, contato, tema) ----------
  const get = path => path.split(".").reduce((o, k) => o?.[k], data);
  const set = (path, v) => { const ks = path.split("."); const last = ks.pop(); ks.reduce((o, k) => o[k], data)[last] = v; };

  document.querySelectorAll("[data-fonts]").forEach(sel => {
    sel.innerHTML = Object.keys(FONTS).map(f => `<option value="${esc(f)}" style="font-family:'${esc(f)}'">${esc(f)}</option>`).join("");
  });

  function fill() {
    document.querySelectorAll("[data-f]").forEach(el => {
      const v = get(el.dataset.f);
      el.value = el.hasAttribute("data-lines") ? (v || []).join("\n") : (v ?? "");
    });
  }
  document.addEventListener("input", e => {
    const el = e.target.closest("[data-f]");
    if (!el) return;
    set(el.dataset.f, el.hasAttribute("data-lines") ? el.value.split("\n").map(s => s.trim()).filter(Boolean) : el.value.trim());
    markDirty();
  });
  $("#resetTheme").addEventListener("click", () => { data.theme = { ...DEFAULT_THEME }; fill(); markDirty(); });

  // ---------- Produtos ----------
  const brlIn = n => Number(n).toFixed(2).replace(".", ",");
  const parsePrice = s => { const n = Number(String(s).replace(/[^\d,.]/g, "").replace(/\.(?=\d{3}(\D|$))/g, "").replace(",", ".")); return isFinite(n) ? n : NaN; };
  const slug = s => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 40) || "produto";

  function renderProducts() {
    const list = data.products;
    $("#products").innerHTML = list.map((p, i) => `
      <div class="prod" data-i="${i}">
        <div class="photo">
          ${p.image ? `<img class="pic" src="${esc(images.get(p.image) || p.image)}" alt="">` : `<div class="pic">Sem foto</div>`}
          <label>${p.image ? "Trocar capa" : "Enviar foto"}<input type="file" accept="image/*" data-act="photo"></label>
        </div>
        <div class="fields">
          <label>Nome<input data-p="name" value="${esc(p.name)}" maxlength="120"></label>
          <div class="row2">
            <label>Peso / rendimento<input data-p="weight" value="${esc(p.weight)}" maxlength="60" placeholder="Peso médio: 2 kg"></label>
            <label>Preço (R$)<input data-p="price" value="${esc(brlIn(p.price))}" inputmode="decimal"></label>
          </div>
          <label>Descrição<textarea data-p="description" rows="3" maxlength="1500">${esc(typeof p.description === "string" ? p.description : (p.description || []).join(", "))}</textarea></label>
          <div class="gallery">
            <span class="glabel">Mais fotos <small>(aparecem em sequência ao ampliar a foto)</small></span>
            <div class="thumbs">
              ${(p.gallery || []).map((g, j) => `<span class="thumb"><img src="${esc(images.get(g) || g)}" alt=""><button type="button" data-act="gdel" data-j="${j}" aria-label="Remover esta foto">×</button></span>`).join("")}
              <label class="thumb add" title="Adicionar fotos">+<input type="file" accept="image/*" multiple data-act="gadd"></label>
            </div>
          </div>
          <div class="tools">
            <button class="icon" type="button" data-act="up" ${i === 0 ? "disabled" : ""}>↑ Subir</button>
            <button class="icon" type="button" data-act="down" ${i === list.length - 1 ? "disabled" : ""}>↓ Descer</button>
            ${p.image ? `<button class="icon" type="button" data-act="nophoto">Remover foto</button>` : ""}
            <button class="icon del" type="button" data-act="del">Excluir produto</button>
          </div>
        </div>
      </div>`).join("");
  }

  $("#products").addEventListener("input", e => {
    const el = e.target.closest("[data-p]"); if (!el) return;
    const p = data.products[+el.closest(".prod").dataset.i];
    const k = el.dataset.p;
    if (k === "price") { const n = parsePrice(el.value); el.setCustomValidity(isNaN(n) ? "Preço inválido" : ""); if (!isNaN(n)) p.price = n; }
    else p[k] = el.value;
    markDirty();
  });

  $("#products").addEventListener("click", e => {
    const b = e.target.closest("button[data-act]"); if (!b) return;
    const i = +b.closest(".prod").dataset.i, L = data.products;
    if (b.dataset.act === "up") [L[i - 1], L[i]] = [L[i], L[i - 1]];
    if (b.dataset.act === "down") [L[i + 1], L[i]] = [L[i], L[i + 1]];
    if (b.dataset.act === "nophoto") L[i].image = null;
    if (b.dataset.act === "gdel") L[i].gallery.splice(+b.dataset.j, 1);
    if (b.dataset.act === "del") {
      if (!b.dataset.confirm) { b.dataset.confirm = "1"; b.textContent = "Clique de novo para excluir"; return; }
      L.splice(i, 1);
    }
    renderProducts(); markDirty();
  });

  $("#products").addEventListener("change", async e => {
    const g = e.target.closest('input[data-act="gadd"]');
    if (g && g.files.length) {
      const p = data.products[+g.closest(".prod").dataset.i];
      p.gallery = p.gallery || [];
      for (const f of [...g.files].slice(0, 10 - p.gallery.length)) {
        try {
          const url = await squareJpeg(f, 800);
          const path = `assets/products/${slug(p.name)}-${Date.now().toString(36)}${Math.random().toString(36).slice(2, 5)}.jpg`;
          images.set(path, url); p.gallery.push(path);
        } catch { setMsg("Não consegui ler uma das imagens.", "err"); }
      }
      renderProducts(); markDirty(); return;
    }
    const inp = e.target.closest('input[data-act="photo"]'); if (!inp || !inp.files[0]) return;
    const p = data.products[+inp.closest(".prod").dataset.i];
    try {
      const url = await squareJpeg(inp.files[0], 800);
      const path = `assets/products/${slug(p.name)}-${Date.now().toString(36)}.jpg`;
      images.set(path, url);
      p.image = path;
      renderProducts(); markDirty();
    } catch { setMsg("Não consegui ler essa imagem. Tente outra foto (JPG ou PNG).", "err"); }
  });

  $("#addProduct").addEventListener("click", () => {
    const id = Math.max(0, ...data.products.map(p => p.id || 0)) + 1;
    data.products.push({ id, name: "Novo produto", weight: "", price: 0, image: null, description: "" });
    renderProducts(); markDirty();
    $("#products .prod:last-child input[data-p=name]").select();
  });

  // Recorta a foto no centro em quadrado e reduz para o site carregar rápido.
  function squareJpeg(file, size) {
    return new Promise((resolve, reject) => {
      const img = new Image();
      img.onload = () => {
        const s = Math.min(img.naturalWidth, img.naturalHeight);
        const c = document.createElement("canvas"); c.width = c.height = Math.min(size, s);
        c.getContext("2d").drawImage(img, (img.naturalWidth - s) / 2, (img.naturalHeight - s) / 2, s, s, 0, 0, c.width, c.height);
        URL.revokeObjectURL(img.src);
        resolve(c.toDataURL("image/jpeg", 0.85));
      };
      img.onerror = reject;
      img.src = URL.createObjectURL(file);
    });
  }

  // ---------- Salvar ----------
  function setMsg(t, cls = "") { const m = $("#saveMsg"); m.textContent = t; m.className = "msg " + cls; }
  function markDirty() { dirty = true; $("#save").disabled = false; setMsg("Há alterações não salvas."); }
  window.addEventListener("beforeunload", e => { if (dirty) { e.preventDefault(); e.returnValue = ""; } });

  $("#save").addEventListener("click", async () => {
    if (document.querySelector("#editor :invalid")) { setMsg("Confira os campos marcados (ex.: preço).", "err"); return; }
    const content = JSON.parse(JSON.stringify(data));
    content.products.forEach(p => { p.weight = (p.weight || "").trim(); p.description = (p.description || "").trim(); p.name = p.name.trim(); });
    const used = new Set(content.products.flatMap(p => [p.image, ...(p.gallery || [])]));
    const imgs = [...images].filter(([path]) => used.has(path) && !sent.has(path)).map(([path, url]) => ({ path, data: url }));
    $("#save").disabled = true; setMsg("Salvando…");
    try {
      const r = await fetch("/api/save", { method: "POST", headers: { "Content-Type": "application/json", "x-admin-password": pw }, body: JSON.stringify({ content, images: imgs }) });
      const j = await r.json().catch(() => ({}));
      if (!r.ok) throw new Error(j.error || "Erro ao salvar.");
      dirty = false; imgs.forEach(im => sent.add(im.path));
      setMsg("Salvo! O site atualiza em cerca de 1 minuto.", "ok");
    } catch (err) {
      $("#save").disabled = false; setMsg(err.message, "err");
    }
  });
}
