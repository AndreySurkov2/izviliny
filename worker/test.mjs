// Проверка Worker без интернета: запуск командой `node test.mjs`
import worker from './worker.js';

const calls = [];
globalThis.fetch = async (url, init) => {
  const method = String(url).split('/').pop();
  let body = init.body;
  const rec = { method, isForm: body instanceof FormData };
  if (typeof body === 'string') rec.json = JSON.parse(body);
  else if (body instanceof FormData) { rec.keys = [...body.keys()]; }
  calls.push(rec);
  return new Response(JSON.stringify({ ok: !globalThis.__fail, description: 'fail' }), { status: globalThis.__fail ? 400 : 200 });
};

const env = { BOT_TOKEN: 'T', CHAT_ID: '42', ALLOWED_ORIGINS: 'https://user.github.io' };
const ORIGIN = 'https://user.github.io';
const PNG = new Uint8Array([0x89, 0x50, 0x4E, 0x47, 0x0D, 0x0A, 0x1A, 0x0A, 0, 0, 0, 13, 73, 72, 68, 82]);

function req({ origin = ORIGIN, fields = {}, photo, method = 'POST' } = {}) {
  const fd = new FormData();
  const base = { id: 'abcd1234-aaaa', name: 'Аня', contact: '@anna_test', idea: 'Хочу вазу <b>розовую</b> & красивую', size: '', colors: 'розовый', qty: '2', date: '2026-12-20', website: '' };
  for (const [k, v] of Object.entries({ ...base, ...fields })) fd.append(k, v);
  if (photo) fd.append('photo', photo, 'a.png');
  const headers = origin ? { Origin: origin } : {};
  return new Request('https://w.example/', { method, headers, body: method === 'POST' ? fd : undefined });
}

let fails = 0;
async function t(name, fn) { try { await fn(); console.log('ok   ', name); } catch (e) { fails++; console.log('FAIL ', name, '-', e.message); } }
const eq = (a, b, m) => { if (a !== b) throw new Error((m || '') + ' ожидалось ' + b + ', получено ' + a); };

await t('OPTIONS с разрешённого адреса', async () => {
  const r = await worker.fetch(req({ method: 'OPTIONS' }), env); eq(r.status, 204); eq(r.headers.get('Access-Control-Allow-Origin'), ORIGIN);
});
await t('чужой адрес отклонён', async () => { const r = await worker.fetch(req({ origin: 'https://evil.example' }), env); eq(r.status, 403); eq(calls.length, 0); });
await t('без Origin отклонён', async () => { const r = await worker.fetch(req({ origin: null }), env); eq(r.status, 403); });
await t('заказ без фото уходит одним сообщением', async () => {
  calls.length = 0;
  const r = await worker.fetch(req(), env); const j = await r.json();
  eq(r.status, 200); eq(j.ok, true); eq(calls.length, 1); eq(calls[0].method, 'sendMessage');
  const txt = calls[0].json.text;
  if (!txt.includes('&lt;b&gt;розовую&lt;/b&gt; &amp; красивую')) throw new Error('HTML не экранирован: ' + txt);
  if (!txt.includes('Аня') || !txt.includes('@anna_test') || !txt.includes('красивую')) throw new Error('не все поля в сообщении');
  if (txt.includes('Что заказать')) throw new Error('лишнее поле «Что заказать»');
  eq(calls[0].json.chat_id, '42'); eq(calls[0].json.parse_mode, 'HTML');
});
await t('повтор того же id не даёт дубля', async () => {
  calls.length = 0;
  const r = await worker.fetch(req(), env); const j = await r.json();
  eq(r.status, 200); eq(j.duplicate, true); eq(calls.length, 0);
});
await t('заказ с фото: сообщение и фото', async () => {
  calls.length = 0;
  const r = await worker.fetch(req({ fields: { id: 'photo-0001-xxxx' }, photo: new Blob([PNG], { type: 'image/png' }) }), env);
  eq(r.status, 200); eq(calls.map(c => c.method).join(','), 'sendMessage,sendPhoto');
  if (!calls[1].keys.includes('photo')) throw new Error('нет поля photo');
});
await t('не картинка отклоняется', async () => {
  calls.length = 0;
  const r = await worker.fetch(req({ fields: { id: 'file-0002-xxxx' }, photo: new Blob(['hello world, not an image'], { type: 'image/png' }) }), env);
  eq(r.status, 400); eq(calls.length, 0);
});
await t('слишком большое фото отклоняется', async () => {
  const big = new Uint8Array(5 * 1024 * 1024 + 10); big.set(PNG);
  const r = await worker.fetch(req({ fields: { id: 'big0-0003-xxxx' }, photo: new Blob([big], { type: 'image/png' }) }), env);
  eq(r.status, 413);
});
await t('промокод скидки попадает в сообщение', async () => {
  calls.length = 0;
  const r = await worker.fetch(req({ fields: { id: 'promo-0010-xxxx', promo: 'Скидка 10% (игра, код MOZG10)' } }), env);
  eq(r.status, 200); if (!calls[0].json.text.includes('Скидка:') || !calls[0].json.text.includes('MOZG10')) throw new Error('нет скидки в сообщении');
});
await t('плохой контакт отклоняется', async () => { const r = await worker.fetch(req({ fields: { id: 'bad0-0004-xxxx', contact: 'привет' } }), env); eq(r.status, 400); });
await t('короткая идея отклоняется', async () => { const r = await worker.fetch(req({ fields: { id: 'bad0-0005-xxxx', idea: 'ваза' } }), env); eq(r.status, 400); });
await t('ловушка для ботов: успех, но в Telegram пусто', async () => {
  calls.length = 0;
  const r = await worker.fetch(req({ fields: { id: 'bot0-0006-xxxx', website: 'http://spam' } }), env); eq(r.status, 200); eq(calls.length, 0);
});
await t('сбой Telegram даёт 502 и не запоминает заказ', async () => {
  globalThis.__fail = true; calls.length = 0;
  const r = await worker.fetch(req({ fields: { id: 'fail-0007-xxxx' } }), env); eq(r.status, 502);
  globalThis.__fail = false;
  const r2 = await worker.fetch(req({ fields: { id: 'fail-0007-xxxx' } }), env); eq(r2.status, 200);
});
await t('лимит частых заказов с одного IP', async () => {
  let last = 0;
  for (let i = 0; i < 8; i++) {
    const rq = req({ fields: { id: 'rate-000' + i + '-xxxx' } }); rq.headers.set('CF-Connecting-IP', '9.9.9.9');
    last = (await worker.fetch(rq, env)).status;
  }
  eq(last, 429);
});
await t('без секретов сервер сообщает об ошибке настройки', async () => { const r = await worker.fetch(req(), { ALLOWED_ORIGINS: ORIGIN }); eq(r.status, 500); });
await t('GET не поддерживается', async () => { const r = await worker.fetch(new Request('https://w.example/', { headers: { Origin: ORIGIN } }), env); eq(r.status, 405); });

console.log(fails ? '\nПровалено: ' + fails : '\nВсе проверки Worker пройдены');
process.exit(fails ? 1 : 0);
