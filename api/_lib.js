// Funções compartilhadas do painel (arquivos com "_" não viram rotas na Vercel).
const crypto = require("crypto");

const sleep = ms => new Promise(r => setTimeout(r, ms));
const digest = s => crypto.createHash("sha256").update(String(s)).digest();

// Compara a senha enviada com ADMIN_PASSWORD (variável de ambiente na Vercel), em tempo constante.
async function checkPassword(given) {
  const real = process.env.ADMIN_PASSWORD;
  if (!real) return { ok: false, status: 500, error: "ADMIN_PASSWORD não configurada na Vercel." };
  const ok = typeof given === "string" && crypto.timingSafeEqual(digest(given), digest(real));
  if (!ok) { await sleep(900); return { ok: false, status: 401, error: "Senha incorreta." }; }
  return { ok: true };
}

function readBody(req) {
  if (req.body && typeof req.body === "object") return Promise.resolve(req.body);
  return new Promise((resolve, reject) => {
    let raw = "";
    req.on("data", c => { raw += c; if (raw.length > 4.4e6) reject(new Error("Envio grande demais.")); });
    req.on("end", () => { try { resolve(raw ? JSON.parse(raw) : {}); } catch (e) { reject(new Error("JSON inválido.")); } });
    req.on("error", reject);
  });
}

function send(res, status, obj) {
  res.statusCode = status;
  res.setHeader("Content-Type", "application/json; charset=utf-8");
  res.setHeader("Cache-Control", "no-store");
  res.end(JSON.stringify(obj));
}

module.exports = { checkPassword, readBody, send };
