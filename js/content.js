/* Lê content.json (editado pelo painel /admin) e aplica cores, fontes e textos. */
const FONTS = {
  "Playfair Display": "serif", "Lora": "serif", "Cormorant Garamond": "serif", "DM Serif Display": "serif",
  "Fraunces": "serif", "Libre Baskerville": "serif", "Montserrat": "sans-serif", "Poppins": "sans-serif",
  "Nunito": "sans-serif", "Lato": "sans-serif", "Raleway": "sans-serif", "Quicksand": "sans-serif",
  "Great Vibes": "cursive", "Dancing Script": "cursive"
};
const HEX = /^#[0-9a-fA-F]{6}$/;

function applyTheme(t = {}, page) {
  const root = document.documentElement.style;
  const ok = v => typeof v === "string" && HEX.test(v);
  if (page === "v1") {
    if (ok(t.primary)) root.setProperty("--band", t.primary);
    if (ok(t.accent)) root.setProperty("--brand", `light-dark(${t.accent}, #F08AA2)`);
    if (ok(t.background)) root.setProperty("--bg", `light-dark(${t.background}, #2A0C16)`);
    if (ok(t.cardV1)) { root.setProperty("--card", `light-dark(${t.cardV1}, #3A1320)`); root.setProperty("--card2", `light-dark(color-mix(in srgb, ${t.cardV1} 94%, #E8CFC3), #331019)`); }
  } else {
    if (ok(t.primary)) root.setProperty("--red", t.primary);
    if (ok(t.accent)) root.setProperty("--accent", t.accent);
    if (ok(t.ribbonV2)) root.setProperty("--ribbon", t.ribbonV2);
  }
  const fam = n => FONTS[n] ? `"${n}", ${FONTS[n] === "sans-serif" ? "system-ui, " : "Georgia, "}${FONTS[n]}` : null;
  const ft = fam(t.fontTitle), fb = fam(t.fontBody);
  if (ft) root.setProperty("--ft", ft);
  if (fb) root.setProperty("--fb", fb);
  const extra = [t.fontTitle, t.fontBody].filter(n => FONTS[n] && n !== "Playfair Display" && n !== "Montserrat");
  if (extra.length) {
    const link = document.createElement("link");
    link.rel = "stylesheet";
    link.href = "https://fonts.googleapis.com/css2?" + [...new Set(extra)].map(n => "family=" + n.replace(/ /g, "+") + ":ital,wght@0,400;0,600;0,700;1,400").join("&") + "&display=swap";
    document.head.appendChild(link);
  }
}

async function loadContent(page) {
  const res = await fetch("content.json", { cache: "no-cache" });
  const data = await res.json();
  applyTheme(data.theme, page);
  return data;
}

/* Avisos abaixo do título: parágrafos separados por linha em branco; linha terminada em ":" fica em negrito. */
function renderNotice(text, after) {
  if (!text || !after) return;
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const box = document.createElement("div");
  box.className = "notice";
  box.innerHTML = text.trim().split(/\n\s*\n/).map(par =>
    "<p>" + par.split("\n").map(l => l.trim().endsWith(":") ? `<strong>${esc(l.trim())}</strong>` : esc(l.trim())).join("<br>") + "</p>").join("");
  after.after(box);
}
