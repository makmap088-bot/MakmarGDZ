// Онлайн API на Netlify Functions.
// Пустая строка = автоопределение: на *.netlify.app используется /.netlify/functions/auth
// Можно явно указать: 'https://makmargdz.netlify.app/.netlify/functions/auth'
window.MAKMARGDZ_API = '';

// Cloudflare Turnstile (капча)
// Site key — публичный, можно в клиенте.
// Secret key — ТОЛЬКО в Netlify env: TURNSTILE_SECRET_KEY
// Получить: https://dash.cloudflare.com/ → Turnstile → Add site
window.MAKMARGDZ_TURNSTILE_SITEKEY = ''; // например: 0x4AAAAAAA...
