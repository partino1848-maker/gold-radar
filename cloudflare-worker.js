// پراکسی شخصی برای «رادار اونس طلا» — روی Cloudflare Workers (رایگان)
// فقط به منابع مورد نیاز اپ اجازه می‌دهد تا پراکسی شما سوءاستفاده نشود.
const ALLOW = [
  'news.google.com', 'www.fxstreet.com', 'www.investing.com', 'www.mining.com',
  'query1.finance.yahoo.com', 'query2.finance.yahoo.com', 'fred.stlouisfed.org',
  'nfs.faireconomy.media', 'publicreporting.cftc.gov', 'api.gold-api.com'
];

export default {
  async fetch(request) {
    const cors = { 'Access-Control-Allow-Origin': '*' };
    const target = new URL(request.url).searchParams.get('url');
    if (!target) return new Response('gold radar proxy: ok', { headers: cors });
    let u;
    try { u = new URL(target); } catch (e) { return new Response('bad url', { status: 400, headers: cors }); }
    if (u.protocol !== 'https:' || !ALLOW.includes(u.hostname)) {
      return new Response('forbidden', { status: 403, headers: cors });
    }
    const r = await fetch(u.toString(), {
      headers: { 'User-Agent': 'Mozilla/5.0 (Linux; Android 14) AppleWebKit/537.36 Chrome/131 Mobile Safari/537.36', 'Accept': '*/*' },
      cf: { cacheTtl: 300, cacheEverything: true }
    });
    return new Response(r.body, {
      status: r.status,
      headers: { ...cors, 'Content-Type': r.headers.get('Content-Type') || 'text/plain', 'Cache-Control': 'max-age=300' }
    });
  }
};
