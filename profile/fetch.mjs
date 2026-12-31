// Lấy biểu đồ đóng góp công khai. Có GITHUB_TOKEN thì hỏi GraphQL, không có thì đọc trang công khai.
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
const goc = new URL('./', import.meta.url);
const { username } = JSON.parse(readFileSync(new URL('config.json', goc), 'utf8'));
const token = process.env.GITHUB_TOKEN;

async function quaGraphQL() {
  const query = `query($u:String!){user(login:$u){contributionsCollection{contributionCalendar{weeks{contributionDays{date contributionCount contributionLevel}}}}}}`;
  const r = await fetch('https://api.github.com/graphql', { method: 'POST', headers: { authorization: `bearer ${token}`, 'user-agent': 'profile-cards' }, body: JSON.stringify({ query, variables: { u: username } }) });
  const j = await r.json();
  if (!r.ok || j.errors) throw new Error(j.errors?.[0]?.message ?? `HTTP ${r.status}`);
  const muc = ['NONE', 'FIRST_QUARTILE', 'SECOND_QUARTILE', 'THIRD_QUARTILE', 'FOURTH_QUARTILE'];
  return j.data.user.contributionsCollection.contributionCalendar.weeks.flatMap(w => w.contributionDays)
    .map(d => ({ ngay: d.date, so: d.contributionCount, muc: muc.indexOf(d.contributionLevel) }));
}
async function quaTrang() {
  const r = await fetch(`https://github.com/users/${username}/contributions`, { headers: { 'user-agent': 'profile-cards' } });
  if (!r.ok) throw new Error(`HTTP ${r.status}`);
  const h = await r.text(), dem = {};
  for (const [, id, chu] of h.matchAll(/<tool-tip[^>]*\bfor="([^"]+)"[^>]*>([^<]*)/g)) dem[id] = parseInt(chu.replace(/,/g, '')) || 0;
  return [...h.matchAll(/<td[^>]*data-date="([^"]+)"[^>]*>/g)].map(([td, ngay]) => ({ ngay, so: dem[td.match(/\bid="([^"]+)"/)?.[1]] ?? 0, muc: +(td.match(/data-level="(\d)"/)?.[1] ?? 0) }));
}
let ngay = [];
for (const lay of token ? [quaGraphQL, quaTrang] : [quaTrang]) {
  try { ngay = await lay(); if (ngay.length > 300) break; } catch (e) { console.log(`${lay.name}: ${e.message}`); }
}
if (ngay.length > 300) {
  ngay.sort((a, b) => a.ngay < b.ngay ? -1 : 1);
  mkdirSync(new URL('data/', goc), { recursive: true });
  writeFileSync(new URL('data/github.json', goc), JSON.stringify({ ngay }));
  console.log(`Đã lấy ${ngay.length} ngày, ${ngay.reduce((t, d) => t + d.so, 0)} đóng góp`);
} else console.log('Chưa lấy được số liệu, thẻ đóng góp sẽ ghi "Dữ liệu mẫu".');
