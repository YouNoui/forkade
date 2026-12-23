// The visitor's choice is made in the browser. Never log or cache this hint.
module.exports = function hint(req, res) {
  res.setHeader("Cache-Control", "private, no-store");
  if (req.method !== "GET") return res.status(405).end();
  const code = req.headers["x-vercel-ip-country"];
  res
    .status(200)
    .json({
      country:
        typeof code === "string" && /^[A-Z]{2}$/.test(code) ? code : null,
    });
};
