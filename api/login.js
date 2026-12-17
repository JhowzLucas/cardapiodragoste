const { checkPassword, readBody, send } = require("./_lib");

module.exports = async (req, res) => {
  if (req.method !== "POST") return send(res, 405, { error: "Use POST." });
  try {
    const body = await readBody(req);
    const r = await checkPassword(body.password);
    if (!r.ok) return send(res, r.status, { error: r.error });
    return send(res, 200, { ok: true });
  } catch (e) {
    return send(res, 400, { error: e.message });
  }
};
