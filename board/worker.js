/* The board's server on Cloudflare. Nothing but the sign-in page and the icon leaves it without a valid sign-in.
   Bindings: DB (D1: meta, tries), FILES (KV), SECRET (random, made on Cloudflare, known to nobody). */
const TYPES = {'index.html': 'text/html;charset=utf-8', 'style.css': 'text/css', 'app.js': 'text/javascript', 'engine.js': 'text/javascript', 'parts.js': 'text/javascript', 'reports.js': 'text/javascript', 'board.json': 'application/json', 'app.webmanifest': 'application/manifest+json', 'icon.png': 'image/png'};
const OPEN = ['icon.png', 'app.webmanifest'], MIN = 6e4, STAY = 90 * 864e5, text = new TextEncoder();
const SAFE = {'x-content-type-options': 'nosniff', 'x-frame-options': 'DENY', 'x-robots-tag': 'noindex, nofollow', 'referrer-policy': 'no-referrer', 'strict-transport-security': 'max-age=31536000', 'cache-control': 'private, no-store'};
const hex = (b) => [...new Uint8Array(b)].map((x) => x.toString(16).padStart(2, '0')).join(''), sha = async (t) => hex(await crypto.subtle.digest('SHA-256', text.encode(t)));
const sign = async (env, t) => hex(await crypto.subtle.sign('HMAC', await crypto.subtle.importKey('raw', text.encode(env.SECRET), {name: 'HMAC', hash: 'SHA-256'}, false, ['sign']), text.encode(t)));
const same = (a, b) => { let d = a.length ^ b.length; for (let i = 0; i < a.length; i++) d |= a.charCodeAt(i) ^ b.charCodeAt(i); return d === 0; };
const meta = (env, k) => env.DB.prepare('SELECT v, t FROM meta WHERE k = ?').bind(k).first();
const say = (status, error, more = {}) => Response.json(error ? {error} : {ok: true}, {status, headers: {...SAFE, ...more}});
/** The sign-in holds its end date and the password it was made with, so a new password signs every device out. */
const pass = async (env, lock) => { const until = Date.now() + STAY, v = lock.slice(0, 16); return {'set-cookie': `__Host-board=${until}.${await sign(env, `in:${until}:${v}`)}; Path=/; Max-Age=${STAY / 1000}; HttpOnly; Secure; SameSite=Lax`}; };
const signedIn = async (req, env, lock) => { const m = /(?:^|; )__Host-board=(\d+)\.([0-9a-f]{64})/.exec(req.headers.get('cookie') ?? ''); return !!(m && lock && Number(m[1]) > Date.now() && same(m[2], await sign(env, `in:${m[1]}:${lock.v.slice(0, 16)}`))) && Number(m[1]); };
/** Eight wrong tries in a quarter of an hour from one place, or 300 from everywhere, and the door stays shut for the rest of it. */
const tooMany = async (env, who, most) => { const now = Date.now(), r = await env.DB.prepare('INSERT INTO tries (who, n, t) VALUES (?1, 1, ?2) ON CONFLICT (who) DO UPDATE SET n = CASE WHEN t < ?3 THEN 1 ELSE n + 1 END, t = CASE WHEN t < ?3 THEN ?2 ELSE t END RETURNING n').bind(who, now, now - 15 * MIN).first(); return r.n > most; };
const place = async (req, env) => { const ip = req.headers.get('cf-connecting-ip') ?? ''; return sign(env, `ip:${ip.includes(':') ? ip.split(':').slice(0, 4).join(':') : ip}`); };

export default {
  async fetch(req, env) {
    const url = new URL(req.url), path = url.pathname, name = path === '/' ? 'index.html' : path.slice(1);
    if (path === '/robots.txt') return new Response('User-agent: *\nDisallow: /\n');
    /* New files and numbers. The pass is made through the owner's Cloudflare account and lasts ten minutes. */
    if (req.method === 'PUT' && path.startsWith('/in/')) {
      const file = path.slice(4), key = /^Pass ([0-9a-f]{64})$/.exec(req.headers.get('authorization') ?? '')?.[1], t = key && (await meta(env, 'send')); if (!t || t.t < Date.now() || !same(t.v, await sha(key))) return say(401, 'No.');
      if (!Object.hasOwn(TYPES, file)) return say(404, 'No such file.'); const body = await req.arrayBuffer(); if (!body.byteLength || body.byteLength > 5e6) return say(413, 'Wrong size.'); await env.FILES.put(file, body); return say(200);
    }
    if (req.method === 'POST' && (path === '/setup' || path === '/signin')) {
      if (req.headers.get('origin') !== url.origin) return say(403, 'No.'); const b = await req.json().catch(() => null), who = await place(req, env); if (!/^[0-9a-f]{64}$/.test(b?.key ?? '')) return say(400, 'Try again.');
      if ((await tooMany(env, who, 8)) || (await tooMany(env, 'all', 300))) return say(429, 'Too many tries. Wait 15 minutes.');
      if (path === '/setup') {
        if (!/^[0-9a-f]{64}$/.test(b.link ?? '') || !/^[0-9a-f]{32}$/.test(b.salt ?? '')) return say(400, 'This link is not complete.');
        const used = await env.DB.prepare("DELETE FROM meta WHERE k = 'setup' AND v = ? AND t > ? RETURNING k").bind(await sha(b.link), Date.now()).first(); if (!used) return say(403, 'This link was used already or is too old. Ask Claude for a new one.');
        const v = await sign(env, `lock:${b.key}`); await env.DB.prepare("INSERT OR REPLACE INTO meta (k, v, t) VALUES ('lock', ?, ?), ('salt', ?, ?)").bind(v, Date.now(), b.salt, Date.now()).run(); await env.DB.prepare('DELETE FROM tries').run(); return say(200, null, await pass(env, v));
      }
      const lock = await meta(env, 'lock'); if (!lock || !same(lock.v, await sign(env, `lock:${b.key}`))) return say(401, 'That password is not right.'); await env.DB.prepare('DELETE FROM tries WHERE who = ?').bind(who).run(); return say(200, null, await pass(env, lock.v));
    }
    if (req.method !== 'GET' && req.method !== 'HEAD') return say(405, 'No.');
    const give = async (more = {}) => { const f = await env.FILES.get(name, 'stream'); return f ? new Response(f, {encodeBody: 'manual', headers: {...SAFE, ...more, 'content-type': TYPES[name], 'content-encoding': 'gzip', 'content-security-policy': "default-src 'self'; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; font-src https://fonts.gstatic.com; img-src 'self' data:; frame-ancestors 'none'; base-uri 'none'; form-action 'self'"}}) : say(404, 'Not here.'); };
    if (OPEN.includes(name)) return give();
    const lock = await meta(env, 'lock'), until = await signedIn(req, env, lock);
    if (until) return Object.hasOwn(TYPES, name) ? give(name === 'index.html' && until < Date.now() + STAY - 864e5 ? await pass(env, lock.v) : {}) : say(404, 'Not here.');
    if (path !== '/') return say(401, 'Sign in first.');
    return door((await meta(env, 'salt'))?.v ?? '');
  },
};

/** The sign-in page. The password is stretched on the phone and never sent or kept as typed. */
const door = (salt) => {
  const n = crypto.randomUUID();
  return new Response(`<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><title>Instagram growth</title><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="theme-color" content="#f5f6f8"><meta name="apple-mobile-web-app-title" content="Growth"><link rel="apple-touch-icon" href="icon.png"><link rel="icon" href="icon.png"><link rel="manifest" href="app.webmanifest">
<style nonce="${n}">*{box-sizing:border-box}body{margin:0;min-height:100dvh;display:grid;place-items:center;padding:20px;background:#f5f6f8;color:#14181f;font:16px/1.5 system-ui,sans-serif}form{width:min(100%,380px);background:#fff;border:1px solid #e2e5ea;border-radius:16px;padding:28px 24px;box-shadow:0 20px 50px -30px #14181f55}img{width:52px;border-radius:12px;display:block}h1{font-size:24px;line-height:1.2;letter-spacing:-.02em;margin:18px 0 4px}p{margin:0 0 18px;color:#5b6472}label{display:block;font-size:14px;margin:12px 0 5px}input{width:100%;font:inherit;padding:12px;border:1px solid #8b94a3;border-radius:10px;background:#fff;color:inherit}button{width:100%;margin-top:18px;min-height:48px;border:0;border-radius:10px;background:#1f5eff;color:#fff;font:600 16px system-ui,sans-serif}button:disabled{opacity:.6}:focus-visible{outline:2px solid #1f5eff;outline-offset:2px}#e{color:#b3321c;margin:12px 0 0;min-height:24px}[hidden]{display:none}</style></head>
<body><form id="f"><img src="icon.png" alt=""><h1 id="h">Instagram growth</h1><p id="d">Enter your password to see the board.</p><input type="text" name="username" autocomplete="username" value="board" hidden><label for="p">Password</label><input id="p" type="password" autocomplete="current-password" required><div id="two" hidden><label for="q">Same password again</label><input id="q" type="password" autocomplete="new-password"></div><button id="b">Open the board</button><p id="e" role="alert"></p></form>
<script nonce="${n}">
const $=(i)=>document.getElementById(i),hex=(b)=>[...new Uint8Array(b)].map((x)=>x.toString(16).padStart(2,'0')).join(''),link=/^#set=([0-9a-f]{64})$/.exec(location.hash)?.[1];
if(link){$('h').textContent='Choose your password';$('d').textContent='At least 10 letters or numbers. Only you will know it.';$('two').hidden=false;$('q').required=true;$('p').autocomplete='new-password';$('b').textContent='Save and open'}
$('f').onsubmit=async(ev)=>{ev.preventDefault();const p=$('p').value,e=$('e');e.textContent='';if(link&&p.length<10){e.textContent='Use at least 10 letters or numbers.';return}if(link&&p!==$('q').value){e.textContent='The two passwords are not the same.';return}
$('b').disabled=true;try{const salt=link?hex(crypto.getRandomValues(new Uint8Array(16))):'${salt}',k=await crypto.subtle.importKey('raw',new TextEncoder().encode(p.normalize('NFKC')),'PBKDF2',false,['deriveBits']),key=hex(await crypto.subtle.deriveBits({name:'PBKDF2',hash:'SHA-256',salt:new TextEncoder().encode(salt),iterations:600000},k,256)),r=await fetch(link?'/setup':'/signin',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify(link?{link,salt,key}:{key})});if(r.ok){location.replace('/');return}e.textContent=(await r.json()).error}catch{e.textContent='No connection. Try again.'}$('b').disabled=false}
</script></body></html>`, {headers: {...SAFE, 'content-type': 'text/html;charset=utf-8', 'content-security-policy': `default-src 'none'; script-src 'nonce-${n}'; style-src 'nonce-${n}'; img-src 'self'; manifest-src 'self'; connect-src 'self'; form-action 'self'; frame-ancestors 'none'; base-uri 'none'`}});
};
