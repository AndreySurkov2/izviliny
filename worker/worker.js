/**
 * Cloudflare Worker «Извилины»: принимает заказ с сайта и отправляет его в Telegram.
 * Токен бота и ID чата хранятся только здесь, как секреты Cloudflare (BOT_TOKEN, CHAT_ID).
 *
 * Переменные:
 *   BOT_TOKEN        секрет: токен бота от @BotFather
 *   CHAT_ID          секрет: ID чата или пользователя, куда приходят заказы
 *   ALLOWED_ORIGINS  адреса сайта через запятую, например https://username.github.io
 *   ALLOW_LOCALHOST  необязательно, "1" разрешает http://localhost для проверки
 *   ORDERS_KV        необязательно: привязка KV для надёжной защиты от повторов и частых отправок
 */

const MAX_BODY = 8 * 1024 * 1024;      // весь запрос
const MAX_PHOTO = 5 * 1024 * 1024;     // фото
const LIMITS = { name: 80, contact: 80, what: 120, idea: 1500, size: 80, colors: 80, date: 10, promo: 80 };
const RATE_MAX = 5;                    // заказов с одного IP
const RATE_WINDOW = 10 * 60;           // за 10 минут, секунды
const DEDUP_TTL = 24 * 60 * 60;        // помним id заказа сутки

const mem = { seen: new Map(), rate: new Map() }; // запасной вариант без KV (на один экземпляр Worker)

function allowedOrigin(origin, env) {
  if (!origin) return null;
  const list = String(env.ALLOWED_ORIGINS || '').split(',').map(s => s.trim().replace(/\/$/, '')).filter(Boolean);
  if (list.includes(origin)) return origin;
  if (env.ALLOW_LOCALHOST === '1' && /^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(origin)) return origin;
  return null;
}

function cors(origin) {
  return {
    'Access-Control-Allow-Origin': origin,
    'Access-Control-Allow-Methods': 'POST, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type',
    'Access-Control-Max-Age': '86400',
    'Vary': 'Origin'
  };
}

function json(body, status, origin) {
  return new Response(JSON.stringify(body), {
    status,
    headers: Object.assign({ 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' }, origin ? cors(origin) : {})
  });
}

const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

function clean(v, max) {
  if (typeof v !== 'string') return '';
  return v.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, '').trim().slice(0, max);
}

function validContact(v) {
  if (/^@[A-Za-z0-9_]{4,32}$/.test(v)) return true;
  if (/(^|\/\/)(www\.)?(t\.me|telegram\.me)\/[A-Za-z0-9_]{4,32}/i.test(v)) return true;
  const digits = v.replace(/\D/g, '');
  return /^[+\d][\d\s\-().]{8,}$/.test(v) && digits.length >= 10 && digits.length <= 15;
}

function sniffImage(bytes) {
  if (bytes.length > 3 && bytes[0] === 0xFF && bytes[1] === 0xD8 && bytes[2] === 0xFF) return { ext: 'jpg', type: 'image/jpeg' };
  if (bytes.length > 8 && bytes[0] === 0x89 && bytes[1] === 0x50 && bytes[2] === 0x4E && bytes[3] === 0x47) return { ext: 'png', type: 'image/png' };
  if (bytes.length > 12 && bytes[0] === 0x52 && bytes[1] === 0x49 && bytes[2] === 0x46 && bytes[3] === 0x46 && bytes[8] === 0x57 && bytes[9] === 0x45 && bytes[10] === 0x42 && bytes[11] === 0x50) return { ext: 'webp', type: 'image/webp' };
  return null;
}

async function seenBefore(env, id) {
  const key = 'o:' + id;
  if (env.ORDERS_KV) {
    if (await env.ORDERS_KV.get(key)) return true;
    return false;
  }
  const now = Date.now();
  for (const [k, t] of mem.seen) if (now - t > DEDUP_TTL * 1000) mem.seen.delete(k);
  return mem.seen.has(key);
}
async function markSeen(env, id) {
  const key = 'o:' + id;
  if (env.ORDERS_KV) await env.ORDERS_KV.put(key, '1', { expirationTtl: DEDUP_TTL });
  else mem.seen.set(key, Date.now());
}
async function overRate(env, ip) {
  const key = 'r:' + ip;
  if (env.ORDERS_KV) {
    const n = parseInt((await env.ORDERS_KV.get(key)) || '0', 10);
    return n >= RATE_MAX;
  }
  const now = Date.now();
  const arr = (mem.rate.get(key) || []).filter(t => now - t < RATE_WINDOW * 1000);
  mem.rate.set(key, arr);
  return arr.length >= RATE_MAX;
}
async function countRate(env, ip) {
  const key = 'r:' + ip;
  if (env.ORDERS_KV) {
    const n = parseInt((await env.ORDERS_KV.get(key)) || '0', 10);
    await env.ORDERS_KV.put(key, String(n + 1), { expirationTtl: RATE_WINDOW });
  } else {
    const arr = mem.rate.get(key) || []; arr.push(Date.now()); mem.rate.set(key, arr);
  }
}

function buildMessage(o, shortId) {
  const L = [];
  L.push('🧠 <b>Новый заказ с сайта Извилины</b>');
  L.push('№ <code>' + esc(shortId) + '</code>');
  L.push('');
  L.push('👤 <b>Имя:</b> ' + esc(o.name));
  L.push('📞 <b>Связь:</b> ' + esc(o.contact));
  if (o.what) L.push('🎁 <b>Что заказать:</b> ' + esc(o.what));
  L.push('');
  L.push('💡 <b>Идея:</b>');
  L.push(esc(o.idea));
  if (o.size || o.colors || o.date || o.qty !== '1') L.push('');
  if (o.size) L.push('📏 <b>Размеры:</b> ' + esc(o.size));
  if (o.colors) L.push('🎨 <b>Цвета:</b> ' + esc(o.colors));
  if (o.qty !== '1') L.push('🔢 <b>Количество:</b> ' + esc(o.qty));
  if (o.date) L.push('📅 <b>Желаемая дата:</b> ' + esc(o.date));
  if (o.promo) { L.push(''); L.push('🎟 <b>Скидка:</b> ' + esc(o.promo)); }
  if (o.hasPhoto) L.push('🖼 <b>Референс:</b> прикреплён следующим сообщением');
  return L.join('\n').slice(0, 4000);
}

async function tg(env, method, payload, isForm) {
  const res = await fetch('https://api.telegram.org/bot' + env.BOT_TOKEN + '/' + method, isForm
    ? { method: 'POST', body: payload }
    : { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload) });
  let data = null;
  try { data = await res.json(); } catch (e) { /* пусто */ }
  if (!res.ok || !data || !data.ok) {
    const err = new Error('telegram ' + res.status + ' ' + (data && data.description ? data.description : ''));
    throw err;
  }
  return data;
}

export default {
  async fetch(request, env) {
    const origin = request.headers.get('Origin');
    const okOrigin = allowedOrigin(origin, env);

    if (request.method === 'OPTIONS') {
      return okOrigin ? new Response(null, { status: 204, headers: cors(okOrigin) }) : new Response(null, { status: 403 });
    }
    if (request.method !== 'POST') return json({ ok: false, error: 'Метод не поддерживается' }, 405, okOrigin);
    if (!okOrigin) return json({ ok: false, error: 'Запрос с этого адреса не разрешён' }, 403, null);
    if (!env.BOT_TOKEN || !env.CHAT_ID) return json({ ok: false, error: 'Сервер не настроен' }, 500, okOrigin);

    const len = parseInt(request.headers.get('Content-Length') || '0', 10);
    if (len > MAX_BODY) return json({ ok: false, error: 'Слишком большой запрос' }, 413, okOrigin);

    let form;
    try { form = await request.formData(); } catch (e) { return json({ ok: false, error: 'Не удалось прочитать форму' }, 400, okOrigin); }

    // ловушка для ботов: поле «website» должно быть пустым
    if (clean(String(form.get('website') || ''), 200)) return json({ ok: true, orderId: 'ok' }, 200, okOrigin);

    const o = {
      id: clean(String(form.get('id') || ''), 64),
      name: clean(String(form.get('name') || ''), LIMITS.name),
      contact: clean(String(form.get('contact') || ''), LIMITS.contact),
      what: clean(String(form.get('what') || ''), LIMITS.what),
      idea: clean(String(form.get('idea') || ''), LIMITS.idea),
      size: clean(String(form.get('size') || ''), LIMITS.size),
      colors: clean(String(form.get('colors') || ''), LIMITS.colors),
      date: clean(String(form.get('date') || ''), LIMITS.date),
      promo: clean(String(form.get('promo') || ''), LIMITS.promo),
      qty: String(Math.min(1000, Math.max(1, parseInt(String(form.get('qty') || '1'), 10) || 1)))
    };

    if (!/^[A-Za-z0-9-]{8,64}$/.test(o.id)) return json({ ok: false, error: 'Неверный номер заказа' }, 400, okOrigin);
    if (o.name.length < 2) return json({ ok: false, error: 'Укажите имя' }, 400, okOrigin);
    if (!validContact(o.contact)) return json({ ok: false, error: 'Укажите телефон или Telegram' }, 400, okOrigin);
    if (o.idea.length < 10) return json({ ok: false, error: 'Опишите идею подробнее' }, 400, okOrigin);
    if (o.date && !/^\d{4}-\d{2}-\d{2}$/.test(o.date)) o.date = '';

    // повторная отправка того же заказа: отвечаем успехом, второй раз в Telegram не пишем
    const shortId = o.id.replace(/-/g, '').slice(0, 8).toUpperCase();
    if (await seenBefore(env, o.id)) return json({ ok: true, orderId: shortId, duplicate: true }, 200, okOrigin);

    const ip = request.headers.get('CF-Connecting-IP') || 'unknown';
    if (await overRate(env, ip)) return json({ ok: false, error: 'Слишком много заказов подряд. Попробуйте позже' }, 429, okOrigin);

    let photo = null;
    const file = form.get('photo');
    if (file && typeof file === 'object' && typeof file.arrayBuffer === 'function' && file.size > 0) {
      if (file.size > MAX_PHOTO) return json({ ok: false, error: 'Фото слишком большое, максимум 5 МБ' }, 413, okOrigin);
      const bytes = new Uint8Array(await file.arrayBuffer());
      const kind = sniffImage(bytes);
      if (!kind) return json({ ok: false, error: 'Прикрепите картинку JPG, PNG или WebP' }, 400, okOrigin);
      photo = { bytes, kind };
    }
    o.hasPhoto = !!photo;

    try {
      await tg(env, 'sendMessage', {
        chat_id: env.CHAT_ID, text: buildMessage(o, shortId), parse_mode: 'HTML', disable_web_page_preview: true
      });
      await markSeen(env, o.id); // после основного сообщения, чтобы повтор не создал дубль
      await countRate(env, ip);
      if (photo) {
        const fd = new FormData();
        fd.append('chat_id', env.CHAT_ID);
        fd.append('caption', 'Референс к заказу № ' + shortId);
        fd.append('photo', new Blob([photo.bytes], { type: photo.kind.type }), 'reference.' + photo.kind.ext);
        try { await tg(env, 'sendPhoto', fd, true); }
        catch (e) {
          const fd2 = new FormData();
          fd2.append('chat_id', env.CHAT_ID);
          fd2.append('caption', 'Референс к заказу № ' + shortId);
          fd2.append('document', new Blob([photo.bytes], { type: photo.kind.type }), 'reference.' + photo.kind.ext);
          await tg(env, 'sendDocument', fd2, true);
        }
      }
    } catch (e) {
      return json({ ok: false, error: 'Не удалось передать заказ. Попробуйте ещё раз' }, 502, okOrigin);
    }
    return json({ ok: true, orderId: shortId }, 200, okOrigin);
  }
};
