// Salva o conteúdo editado no painel: grava content.json e as fotos novas
// no repositório do GitHub em um único commit. A Vercel republica sozinha.
const { checkPassword, readBody, send } = require("./_lib");

const IMG_PATH = /^assets\/products\/[a-z0-9-]{1,80}\.(jpg|jpeg|png|webp)$/;
const HEX = /^#[0-9a-fA-F]{6}$/;
const str = (v, max) => typeof v === "string" && v.length <= max;

function validate(c) {
  if (!c || typeof c !== "object") return "Conteúdo ausente.";
  const { site, theme, contact, products } = c;
  if (!site || !theme || !contact || !Array.isArray(products)) return "Conteúdo incompleto.";
  for (const k of ["titleSmall", "titleBig", "subtitle", "footerTitle"]) if (site[k] !== undefined && !str(site[k], 120)) return `Texto "${k}" inválido.`;
  for (const k of ["primary", "accent", "background", "cardV1", "ribbonV2"]) if (theme[k] !== undefined && !HEX.test(theme[k])) return `Cor "${k}" inválida.`;
  for (const k of ["fontTitle", "fontBody"]) if (theme[k] !== undefined && !str(theme[k], 40)) return `Fonte "${k}" inválida.`;
  if (site.notice !== undefined && !str(site.notice, 2000)) return "Avisos do topo muito longos.";
  if (contact.whatsapp && !/^\d{10,15}$/.test(contact.whatsapp)) return "WhatsApp deve ter só números, com 55 e DDD.";
  if (contact.instagram && !/^[A-Za-z0-9._]{1,30}$/.test(contact.instagram)) return "Instagram inválido (sem @).";
  if (contact.message && !str(contact.message, 200)) return "Mensagem do WhatsApp muito longa.";
  if (contact.phone && !str(contact.phone, 40)) return "Telefone inválido.";
  if (contact.notes && (!Array.isArray(contact.notes) || contact.notes.some(n => !str(n, 200)))) return "Avisos inválidos.";
  if (products.length > 60) return "Produtos demais.";
  for (const p of products) {
    if (!str(p.name, 120) || !p.name.trim()) return "Todo produto precisa de nome.";
    if (typeof p.price !== "number" || !(p.price >= 0) || p.price > 100000) return `Preço inválido em "${p.name}".`;
    if (p.weight && !str(p.weight, 60)) return `Peso inválido em "${p.name}".`;
    if (p.description && !str(p.description, 1500)) return `Descrição muito longa em "${p.name}".`;
    if (p.image !== null && p.image !== undefined && !IMG_PATH.test(p.image)) return `Foto inválida em "${p.name}".`;
    if (p.gallery !== undefined && (!Array.isArray(p.gallery) || p.gallery.length > 10 || p.gallery.some(g => !IMG_PATH.test(g)))) return `Fotos extras inválidas em "${p.name}".`;
    if (!Number.isInteger(p.id)) return "Produto sem id.";
  }
  return null;
}

async function gh(path, opts = {}) {
  const repo = process.env.GITHUB_REPO || "JhowzLucas/cardapiodragoste";
  const r = await fetch(`https://api.github.com/repos/${repo}${path}`, {
    ...opts,
    headers: {
      Authorization: `Bearer ${process.env.GITHUB_TOKEN}`,
      Accept: "application/vnd.github+json",
      "X-GitHub-Api-Version": "2022-11-28",
      "User-Agent": "cardapio-painel",
      ...(opts.body ? { "Content-Type": "application/json" } : {})
    }
  });
  const data = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(`GitHub ${r.status}: ${data.message || "erro"}`);
  return data;
}

module.exports = async (req, res) => {
  if (req.method !== "POST") return send(res, 405, { error: "Use POST." });
  const auth = await checkPassword(req.headers["x-admin-password"]);
  if (!auth.ok) return send(res, auth.status, { error: auth.error });
  if (!process.env.GITHUB_TOKEN) return send(res, 500, { error: "GITHUB_TOKEN não configurado na Vercel." });

  let body;
  try { body = await readBody(req); } catch (e) { return send(res, 400, { error: e.message }); }
  const err = validate(body.content);
  if (err) return send(res, 400, { error: err });

  const images = Array.isArray(body.images) ? body.images : [];
  for (const im of images) {
    if (!IMG_PATH.test(im.path) || typeof im.data !== "string") return send(res, 400, { error: "Foto inválida." });
  }

  try {
    const branch = process.env.GITHUB_BRANCH || "main";
    const ref = await gh(`/git/ref/heads/${branch}`);
    const parent = ref.object.sha;
    const commit = await gh(`/git/commits/${parent}`);

    const files = [
      { path: "content.json", content: Buffer.from(JSON.stringify(body.content, null, 2) + "\n").toString("base64") },
      ...images.map(im => ({ path: im.path, content: im.data.replace(/^data:image\/\w+;base64,/, "") }))
    ];
    const tree = [];
    for (const f of files) {
      const blob = await gh("/git/blobs", { method: "POST", body: JSON.stringify({ content: f.content, encoding: "base64" }) });
      tree.push({ path: f.path, mode: "100644", type: "blob", sha: blob.sha });
    }
    const newTree = await gh("/git/trees", { method: "POST", body: JSON.stringify({ base_tree: commit.tree.sha, tree }) });
    const newCommit = await gh("/git/commits", { method: "POST", body: JSON.stringify({
      message: "Atualização pelo painel de edição", tree: newTree.sha, parents: [parent]
    }) });
    await gh(`/git/refs/heads/${branch}`, { method: "PATCH", body: JSON.stringify({ sha: newCommit.sha }) });
    return send(res, 200, { ok: true, commit: newCommit.sha });
  } catch (e) {
    return send(res, 502, { error: "Não foi possível salvar: " + e.message });
  }
};
