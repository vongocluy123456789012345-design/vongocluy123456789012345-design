// Vẽ mọi thẻ (sáng + tối) vào profile/cards/ và viết README.md. Chỉ cần sửa config.json.
import { existsSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import subsetFont from 'subset-font';
import * as icons from 'simple-icons';
const goc = new URL('./', import.meta.url), doc = p => readFileSync(new URL(p, goc));
const C = JSON.parse(doc('config.json')), NGUOI = JSON.parse(doc('nguoi.json'));
const thuc = existsSync(new URL('data/github.json', goc));
const RA = new URL('cards/', goc); mkdirSync(RA, { recursive: true });
for (const f of readdirSync(RA)) if (f.endsWith('.svg')) rmSync(new URL(f, RA));

const MAU = {
  light: { the: '#FBF3EC', vien: '#EAD3CC', chu: '#1E0B0C', phu: '#7A5E5A', nhan: '#C20F15', o: ['#F1E2DD', '#F7C6BF', '#F08A80', '#E1141A', '#9A0B10'], mat: ['#6d070b', '#9A0B10', '#c01017', '#E1141A', '#f0605c', '#F39C93', '#F7C6BF'], loe: '#fff' },
  dark: { the: '#140A0B', vien: '#2E1A1C', chu: '#FBF3EC', phu: '#A98F8B', nhan: '#FF5A5E', o: ['#24100F', '#5A0D12', '#9A1218', '#E1141A', '#FF5A5E'], mat: ['#3d0e10', '#5A0D12', '#8a1016', '#b8131a', '#E1141A', '#FF5A5E', '#ffb3b0'], loe: '#fff' }
};
const T = 13, W = 1280, H2 = 630;
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const n1 = x => +x.toFixed(2);
// số ngẫu nhiên có hạt giống: chạy lại không đổi thẻ
const ngau = s => () => ((s = (s * 1664525 + 1013904223) >>> 0) / 2 ** 32);
// nhiều ô vuông bo góc gộp vào một path cho nhẹ
const oD = (x, y, s, r = s * .2) => `M${n1(x + r)} ${n1(y)}h${n1(s - 2 * r)}q${n1(r)} 0 ${n1(r)} ${n1(r)}v${n1(s - 2 * r)}q0 ${n1(r)} ${n1(-r)} ${n1(r)}h${n1(2 * r - s)}q${n1(-r)} 0 ${n1(-r)} ${n1(-r)}v${n1(2 * r - s)}q0 ${n1(-r)} ${n1(r)} ${n1(-r)}z`;
class Nhom { constructor() { this.m = new Map(); } them(k, mau, d) { if (!this.m.has(k)) this.m.set(k, new Map()); const g = this.m.get(k); g.set(mau, (g.get(mau) ?? '') + d); }
  ve(lop, tre) { return [...this.m].map(([k, g]) => `<g class="${lop}" style="animation-delay:${n1(tre(k))}s">${[...g].map(([f, d]) => `<path fill="${f}" d="${d}"/>`).join('')}</g>`).join(''); } }
const chu = (x, y, s, { c, f = 22, b = 0, a, lop, tre } = {}) => `<text x="${n1(x)}" y="${n1(y)}" fill="${c}" font-size="${f}"${b ? ' font-weight="700"' : ''}${a ? ` text-anchor="${a}"` : ''}${lop ? ` class="${lop}" style="animation-delay:${n1(tre)}s"` : ''}>${esc(s)}</text>`;
const rong = (s, f) => [...s].length * f * .6;
const xuong = (s, toiDa) => s.split(' ').reduce((l, t) => { const c = l.at(-1); if (c && [...c, ...t].length + 1 <= toiDa) l[l.length - 1] = c + ' ' + t; else l.push(t); return l; }, []);
const lenh = (s, m) => `<text x="28" y="46" font-size="24" font-weight="700" fill="${m.chu}"><tspan fill="${m.nhan}">$</tspan> ${esc(s)}</text>`;

const VE = { // biểu tượng nét, khung 24x24
  so: 'M4 4h16v16H4zM4 9h16M9 9v11M13 13h4M13 16h4', may: 'M7 18h10a4 4 0 0 0 .6-7.95A6 6 0 0 0 6 9.5 4.3 4.3 0 0 0 7 18z', cot: 'M4 20h16M6 20v-7h3v7M11 20V5h3v15M16 20v-10h3v10',
  to: 'M6 3h8l4 4v14H6zM14 3v4h4M9 12h6M9 16h6', sach: 'M12 6c-2-1.600-5-2-8-2v14c3 0 6 .4 8 2 2-1.600 5-2 8-2V4c-3 0-6 .4-8 2zM12 6v14', bang: 'M4 5h16v14H4zM4 10h16M4 14.500h16M10 5v14',
  cau: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM3 12h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18', nguoi: 'M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4 21c0-4.500 3.500-7 8-7s8 2.500 8 7'
};
const hinh = (k, x, y, s, mau) => { const t = `<g transform="translate(${n1(x)} ${n1(y)}) scale(${n1(s / 24)})">`;
  if (VE[k]) return `${t}<path d="${VE[k]}" fill="none" stroke="${mau}" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></g>`;
  if (!icons[k]) throw new Error(`Không có logo ${k}`); return `${t}<path d="${icons[k].path}" fill="${mau}"/></g>`; };

const thuong = Buffer.from(doc('../node_modules/jetbrains-mono/fonts/webfonts/JetBrainsMono-Regular.woff2'));
const dam = Buffer.from(doc('../node_modules/jetbrains-mono/fonts/webfonts/JetBrainsMono-Bold.woff2'));
async function xuat(ten, w, h, nhan, ve) {
  for (const [che, m] of Object.entries(MAU)) {
    const than = ve(m), gom = re => [...new Set([...than.matchAll(re)].map(x => x[1].replace(/<[^>]*>/g, '').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&amp;/g, '&')).join(''))].sort().join('');
    const cd = gom(/<text[^>]*font-weight="700"[^>]*>(.*?)<\/text>/g), ct = gom(/<text(?![^>]*font-weight)[^>]*>(.*?)<\/text>/g);
    let font = ''; for (const [b, k, s] of [[thuong, 400, ct], [dam, 700, cd]]) if (s) font += `@font-face{font-family:J;font-weight:${k};src:url(data:font/woff2;base64,${(await subsetFont(b, s, { targetFormat: 'woff2' })).toString('base64')}) format("woff2")}`;
    const css = `${font}text{font-family:J,ui-monospace,Consolas,monospace;white-space:pre}
.p,.f,.k,.r,.x,.s{transform-box:fill-box;transform-origin:center;animation:${T}s infinite both}
.p{animation-name:p}.f{animation-name:f}.k{animation-name:k;transform-origin:top}.r{animation-name:r}.x{animation-name:x;opacity:0}.s{animation-name:s;opacity:0}
@keyframes p{0%{opacity:0;transform:scale(.2)}3%{opacity:1;transform:scale(1.08)}5%,90%{opacity:1;transform:none}93%,100%{opacity:0;transform:scale(.6)}}
@keyframes f{0%{opacity:0}4%,91%{opacity:1}94%,100%{opacity:0}}
@keyframes k{0%{transform:scaleY(0)}14%,91%{transform:none;opacity:1}94%,100%{transform:none;opacity:0}}
@keyframes r{0%{opacity:0;transform:translateY(-90px)}4%{opacity:1;transform:translateY(4px)}5%,90%{opacity:1;transform:none}93%,100%{opacity:0;transform:none}}
@keyframes x{0%{opacity:1}4%,92%{opacity:0}97%,100%{opacity:1}}
@keyframes s{0%,30%{opacity:0;transform:translateX(0)}32%{opacity:.5}44%{opacity:.5}46%,100%{opacity:0;transform:translateX(760px)}}
@media(prefers-reduced-motion:reduce){*{animation:none!important}}`;
    writeFileSync(new URL(`${ten}-${che}.svg`, RA), `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" role="img" aria-label="${esc(nhan)}"><title>${esc(nhan)}</title><style>${css}</style><rect x="1" y="1" width="${w - 2}" height="${h - 2}" rx="18" fill="${m.the}" stroke="${m.vien}" stroke-width="2"/>${than}</svg>\n`);
  }
}

// ---- chữ ô vuông 5x7, có dấu tiếng Việt: 2 hàng trên cho dấu, 2 hàng dưới cho dấu nặng
const CHU = { A: '01110 10001 10001 11111 10001 10001 10001', B: '11110 10001 10001 11110 10001 10001 11110', C: '01110 10001 10000 10000 10000 10001 01110', D: '11110 10001 10001 10001 10001 10001 11110', E: '11111 10000 10000 11110 10000 10000 11111', G: '01110 10001 10000 10111 10001 10001 01110', H: '10001 10001 10001 11111 10001 10001 10001', I: '01110 00100 00100 00100 00100 00100 01110', K: '10001 10010 10100 11000 10100 10010 10001', L: '10000 10000 10000 10000 10000 10000 11111', M: '10001 11011 10101 10101 10001 10001 10001', N: '10001 11001 10101 10011 10001 10001 10001', O: '01110 10001 10001 10001 10001 10001 01110', P: '11110 10001 10001 11110 10000 10000 10000', Q: '01110 10001 10001 10001 10101 10010 01101', R: '11110 10001 10001 11110 10100 10010 10001', S: '01111 10000 10000 01110 00001 00001 11110', T: '11111 00100 00100 00100 00100 00100 00100', U: '10001 10001 10001 10001 10001 10001 01110', V: '10001 10001 10001 10001 10001 01010 00100', X: '10001 10001 01010 00100 01010 10001 10001', Y: '10001 10001 01010 00100 00100 00100 00100', ' ': '000 000 000 000 000 000 000' };
const DAU = { '\u0303': [[-2, 1], [-2, 2], [-2, 4], [-1, 0], [-1, 2], [-1, 3]], '\u0301': [[-1, 3], [0, 2]], '\u0300': [[-1, 1], [0, 2]], '\u0323': [[10, 2]] };
function chuO(s) { const o = []; let cot = 0;
  for (const k of s.normalize('NFC')) { const [g, ...d] = k.normalize('NFD'); const l = CHU[g]?.split(' '); if (!l) throw new Error(`Chưa vẽ chữ ${g}`);
    l.forEach((h, i) => [...h].forEach((b, j) => +b && o.push([i + 2, cot + j]))); for (const x of d) for (const [h, j] of DAU[x] ?? []) o.push([h === 10 ? 10 : h + 1, cot + j]); cot += l[0].length + 1; }
  return { o, rong: cot - 1 }; }

const HH = 680;
await xuat('header', W, HH, `Võ Ngọc Lũy. ${C.vaiTro.join(' ')}. ${C.noiO}`, m => {
  // hai người: các ô cùng màu liền nhau gộp thành một dải, rồi phủ lưới màu nền lên để thành ô vuông
  const { rong: nx, cao: ny, o: anh } = NGUOI, b = (HH - 56) / ny, X0 = 28, Y0 = 28, ng = new Nhom();
  anh.forEach((h, i) => { for (let j = 0; j < nx;) { let k = j + 1; const q = (i + j) >> 3; while (k < nx && h[k] === h[j] && (i + k) >> 3 === q) k++; if (+h[j]) ng.them(q, m.mat[h[j] - 1], `M${j} ${i}h${k - j}v1h${j - k}z`); j = k; } });
  let ra = `<defs><pattern id="l" width="1" height="1" patternUnits="userSpaceOnUse"><path d="M0 .92h1M.92 0v1" stroke="${m.the}" stroke-width=".16"/></pattern></defs><g transform="translate(${X0} ${Y0}) scale(${b.toFixed(4)})"><rect width="${nx}" height="${ny}" fill="${m.o[0]}"/>${ng.ve("f", q => .1 + q * .07)}<rect width="${nx}" height="${ny}" fill="url(#l)"/></g>`;
  const { o, rong: r } = chuO(C.ten), cot = r + 4, X = X0 + nx * b + 26, bw = (W - 28 - X) / cot, hang = 25, le = 7, Y = 78, co = new Set(o.map(([h, c]) => `${h + le},${c + 2}`));
  const sang = new Nhom(), nhieu = new Nhom(), rd = ngau(18); let nen = '';
  for (let h = 0; h < hang; h++) for (let c = 0; c < cot; c++) { const d = oD(X + c * bw, Y + h * bw, bw * .84); nen += d; if (co.has(`${h},${c}`)) sang.them(c, m.nhan === MAU.light.nhan ? m.o[4] : m.o[3], d); const v = rd(); if (v > .5) nhieu.them(c >> 1, m.o[v > .9 ? 3 : v > .72 ? 2 : 1], d); }
  ra += `<path fill="${m.o[0]}" d="${nen}"/>` + nhieu.ve('x', c => .4 + c * .07) + sang.ve('p', c => .5 + c * .04);
  ra += `<defs><linearGradient id="g"><stop stop-color="${m.loe}" stop-opacity="0"/><stop offset=".5" stop-color="${m.loe}"/><stop offset="1" stop-color="${m.loe}" stop-opacity="0"/></linearGradient><clipPath id="c"><path d="${o.map(([h, c]) => oD(X + (c + 2) * bw, Y + (h + le) * bw, bw * .84)).join('')}"/></clipPath></defs><g clip-path="url(#c)"><rect class="s" x="${X - 120}" y="${Y}" width="110" height="${hang * bw}" fill="url(#g)"/></g>`;
  const g = (X + W - 28) / 2, y = Y + hang * bw + 62;
  C.vaiTro.forEach((s, i) => ra += chu(g, y + i * 38, s, { c: m.chu, f: 30, b: 1, a: 'middle' }));
  return ra + chu(g, y + C.vaiTro.length * 38 + 10, '+ ' + C.noiO, { c: m.phu, f: 24, a: 'middle' });
});

await xuat('about', W, 86 + C.veMinh.length * 50, `Về mình: ${C.veMinh.map(x => x.join(', ')).join('; ')}`, m => {
  const y = i => 98 + i * 50; let ra = lenh('git log --graph', m) + `<rect class="k" x="45" y="${y(0) - 7}" width="4" height="${(C.veMinh.length - 1) * 50}" fill="${m.o[2]}"/>`;
  C.veMinh.forEach(([s, khi], i) => { const t = .3 + i * .35, ma = createHash('sha1').update(s).digest('hex').slice(0, 7);
    ra += `<g class="p" style="animation-delay:${t}s"><path fill="${i ? m.o[3] : m.o[4]}" d="${oD(38, y(i) - 16, 18)}"/></g><g class="f" style="animation-delay:${n1(t + .1)}s"><text x="78" y="${y(i)}" font-size="22" fill="${m.chu}"><tspan fill="${m.nhan}">${ma}${i ? '' : '  (HEAD -&gt; main)'}</tspan>  ${esc(s)}</text>${chu(W - 32, y(i), khi, { c: m.phu, f: 20, a: 'end' })}</g>`; });
  return ra;
});

await xuat('stack', W, 86 + Math.ceil(C.congCu.length / 8) * 152, `Công cụ: ${C.congCu.map(x => x[0]).join(', ')}`, m => lenh('ls cong-cu/', m) + C.congCu.map(([t, k], i) => {
  const w = 143, x = 28 + (i % 8) * 154.4, y = 74 + Math.floor(i / 8) * 152;
  return `<g class="p" style="animation-delay:${n1(.2 + i * .09)}s"><rect x="${n1(x)}" y="${y}" width="${w}" height="140" rx="12" fill="${m.o[0]}"/>${hinh(k, x + w / 2 - 27, y + 24, 54, m.chu)}${chu(x + w / 2, y + 113, t, { c: m.chu, f: 19, a: 'middle' })}</g>`; }).join(''));

await xuat('stats', H2, 380, `Con số: ${C.conSo.map(x => x[0] + ' ' + x[2]).join(', ')}`, m => {
  let ra = lenh('wc -l hanh-trinh', m); const buoc = (H2 - 56) / C.conSo.length;
  C.conSo.forEach(([s, v, t], i) => { const g = 28 + buoc * (i + .5); 
    for (let h = 0; h < v; h++) { let d = ''; for (let c = 0; c < 3; c++) d += oD(g - 34 + c * 23.5, 304 - h * 22, 20); ra += `<g class="r" style="animation-delay:${n1(.2 + i * .25 + h * .09)}s"><path fill="${m.o[Math.min(4, 1 + Math.floor(h / 2.6))]}" d="${d}"/></g>`; }
    ra += chu(g, 304 - v * 22 + 10, s, { c: m.chu, f: 26, b: 1, a: 'middle', lop: 'f', tre: .4 + i * .25 + v * .09 }) + chu(g, 354, t, { c: m.phu, f: 20, a: 'middle' }); });
  return ra; });

await xuat('nghiep-vu', H2, 380, `Nghiệp vụ: ${C.nghiepVu.join(', ')}`, m => lenh('ls nghiep-vu/', m) + C.nghiepVu.map((s, i) => { const y = 74 + i * 41; let ra = '';
  for (let c = 0; c < 6; c++) ra += `<g class="p" style="animation-delay:${n1(.2 + i * .16 + c * .06)}s"><path fill="${m.o[[1, 1, 2, 2, 3, 4][c]]}" d="${oD(30 + c * 27, y, 23)}"/></g>`;
  return ra + chu(210, y + 19, s, { c: m.chu, f: 22 }); }).join(''));

// ---- biểu đồ đóng góp
let ngay; if (thuc) ngay = JSON.parse(doc('data/github.json')).ngay; else { const rd = ngau(7), g = Date.UTC(2026, 0, 4); ngay = Array.from({ length: 365 }, (_, i) => { const v = rd(), muc = v < .5 ? 0 : 1 + Math.floor((v - .5) * 8); return { ngay: new Date(g + i * 864e5).toISOString().slice(0, 10), so: muc * 2, muc }; }); }
const homNay = new Date(Date.now() + 7 * 36e5).toISOString().slice(0, 10); if (thuc) ngay = ngay.filter(d => d.ngay <= homNay);
const chuoi = []; let dang = null; ngay.forEach((d, i) => { if (d.so) { dang ??= (chuoi.push({ a: i, b: i }), chuoi.at(-1)); dang.b = i; } else dang = null; });
const dai = c => c ? c.b - c.a + 1 : 0, daiNhat = chuoi.reduce((x, c) => dai(c) > dai(x) ? c : x, null), nay = chuoi.at(-1) && chuoi.at(-1).b >= ngay.length - 2 ? chuoi.at(-1) : null;
const dn = i => ngay[i].ngay.split('-').reverse().join('/'), khoang = c => c ? `${dn(c.a)} - ${dn(c.b)}` : 'chưa có';
const tong = ngay.reduce((t, d) => t + d.so, 0);
await xuat('streak', W, 330, `${thuc ? '' : 'Dữ liệu mẫu. '}${tong} đóng góp trong một năm, chuỗi dài nhất ${dai(daiNhat)} ngày`, m => {
  const lech = new Date(ngay[0].ngay).getUTCDay(), b = 15.7, X = 30, Y = 104, g = new Nhom(), sang = new Nhom(); let ra = lenh('git log --since="1 năm trước"', m), thang = '', truoc = -9, nen = '';
  ngay.forEach((d, i) => { const q = i + lech, c = Math.floor(q / 7), x = X + c * b, y = Y + (q % 7) * b, o = oD(x, y, 13.2); nen += o; if (d.muc) g.them(c, m.o[d.muc], o);
    if (daiNhat && i >= daiNhat.a && i <= daiNhat.b) sang.them(i - daiNhat.a, 'none', o);
    const [, th, ng] = d.ngay.split('-'); if (+ng <= 7 && q % 7 === 0 && c - truoc > 2) { thang += chu(x, 90, 'T' + +th, { c: m.phu, f: 16 }); truoc = c; } });
  ra += thang + `<path fill="${m.o[0]}" d="${nen}"/>` + g.ve('p', c => .2 + c * .03) + sang.ve('f', i => 2.2 + i * Math.min(.12, 2.5 / dai(daiNhat))).replace(/fill="none"/g, `fill="none" stroke="${m.chu}" stroke-width="2"`);
  ra += chu(X, 246, 'Ô có viền: chuỗi ngày dài nhất', { c: m.phu, f: 17 }) + (thuc ? '' : chu(X, 290, 'Dữ liệu mẫu', { c: m.nhan, f: 18, b: 1 }));
  [['tổng đóng góp', tong.toLocaleString('vi-VN'), `${dn(0)} - ${dn(ngay.length - 1)}`], nay ? ['chuỗi hiện tại', `${dai(nay)} ngày`, khoang(nay)] : ['ngày có đóng góp', `${ngay.filter(d => d.so).length} ngày`, 'trong một năm'], ['chuỗi dài nhất', `${dai(daiNhat)} ngày`, khoang(daiNhat)]].forEach(([a, v, k], i) => { const y = 58 + i * 92; ra += chu(920, y, a, { c: m.phu, f: 18 }) + chu(920, y + 31, v, { c: m.nhan, f: 30, b: 1 }) + chu(920, y + 54, k, { c: m.phu, f: 16 }); });
  return ra; });

await xuat('projects', W, 84, 'Dự án', m => { let r = `<text x="28" y="51" font-size="26" font-weight="700" fill="${m.chu}"><tspan fill="${m.nhan}">$</tspan> ls du-an/</text>`; for (let i = 0; i < 24; i++) r += `<g class="p" style="animation-delay:${n1(.1 + i * .06)}s"><path fill="${m.o[1 + i % 4]}" d="${oD(W - 30 - (24 - i) * 18, 35, 14)}"/></g>`; return r; });
const CHAM = { Python: '#3572A5', Web: '#E1141A', HTML: '#e34c26', JavaScript: '#f1e05a' };
for (const [i, p] of C.duAn.entries()) await xuat(`project-${i + 1}`, H2, 262, `${p.ten}: ${p.moTa}`, m => { const t = .2 + i * .2;
  let x = 28, ra = `<g class="p" style="animation-delay:${t}s"><path fill="${m.o[3]}" d="${oD(28, 29, 18)}"/></g>` + chu(58, 46, p.ten, { c: m.chu, f: 25, b: 1 });
  xuong(p.moTa, 45).forEach((s, k) => ra += chu(28, 88 + k * 31, s, { c: m.phu, f: 21 }));
  p.the.forEach((s, k) => { const w = rong(s, 18) + 24; ra += `<g class="p" style="animation-delay:${n1(t + .3 + k * .15)}s"><rect x="${n1(x)}" y="172" width="${n1(w)}" height="32" rx="7" fill="${m.o[0]}"/>${chu(x + 12, 194, s, { c: m.chu, f: 18 })}</g>`; x += w + 10; });
  return ra + `<path fill="${CHAM[p.ngonNgu] ?? m.o[3]}" d="${oD(28, 223, 14)}"/>` + chu(52, 236, p.ngonNgu, { c: m.chu, f: 18 }) + chu(H2 - 28, 236, 'mở >', { c: m.nhan, f: 18, a: 'end' }); });

for (const [i, [t, , k]] of C.lienKet.entries()) await xuat(`link-${i + 1}`, 300, 90, t, m => { const w = 34 + 14 + rong(t, 26), x = (300 - w) / 2; return `<g class="p" style="animation-delay:${n1(i * .2)}s">${hinh(k, x, 28, 34, m.nhan)}</g>` + chu(x + 48, 54, t, { c: m.chu, f: 26, b: 1 }); });

await xuat('footer', W, 160, 'git push origin main: Everything up-to-date', m => { let r = lenh('git push origin main', m); const n = 60, b = (W - 56) / n; for (let i = 0; i < n; i++) r += `<g class="p" style="animation-delay:${n1(.2 + i * .04)}s"><path fill="${m.o[1 + Math.floor(i / 15)]}" d="${oD(28 + i * b, 72, b * .84)}"/></g>`; return r + chu(28, 132, 'Everything up-to-date', { c: m.phu, f: 21, lop: 'f', tre: 2.9 }); });

// ---- README
// mã theo nội dung: thẻ đổi thì địa chỉ đổi, trình duyệt không giữ ảnh cũ
const tep = (ten, che) => `profile/cards/${ten}-${che}.svg?v=${createHash('sha1').update(doc(`cards/${ten}-${che}.svg`)).digest('hex').slice(0, 8)}`;
const anh = (ten, w, alt, link) => { const p = `<picture><source media="(prefers-color-scheme: dark)" srcset="${tep(ten, 'dark')}"><img src="${tep(ten, 'light')}" width="${w}" alt="${esc(alt)}"></picture>`; return link ? `<a href="${esc(link)}">${p}</a>` : p; };
const kho = (...x) => `<p align="center">\n${x.map(s => '  ' + s).join('\n')}\n</p>\n`;
const da = C.duAn.map((p, i) => anh(`project-${i + 1}`, '49%', `${p.ten}: ${p.moTa}`, p.link));
writeFileSync(new URL('../README.md', goc), ['<!-- Tự sinh từ profile/render.mjs. Muốn sửa nội dung: sửa profile/config.json -->', '',
  kho(anh('header', '100%', `Võ Ngọc Lũy. ${C.vaiTro.join(' ')}`)), kho(anh('about', '100%', 'Về mình: ' + C.veMinh.map(x => x.join(', ')).join('; '))), kho(anh('stack', '100%', 'Công cụ: ' + C.congCu.map(x => x[0]).join(', '))),
  kho(anh('stats', '49%', 'Con số: ' + C.conSo.map(x => x[0] + ' ' + x[2]).join(', ')), anh('nghiep-vu', '49%', 'Nghiệp vụ: ' + C.nghiepVu.join(', '))), kho(anh('streak', '100%', 'Biểu đồ đóng góp GitHub trong một năm')), kho(anh('projects', '100%', 'Dự án')),
  ...da.reduce((r, x, i) => (i % 2 ? r[r.length - 1].push(x) : r.push([x]), r), []).map(x => kho(...x)), kho(...C.lienKet.map(([t, l], i) => anh(`link-${i + 1}`, '23%', t, l))), kho(anh('footer', '100%', 'Everything up-to-date'))].join('\n'));
console.log(`Đã vẽ ${readdirSync(RA).length} thẻ (${thuc ? 'số liệu thật' : 'dữ liệu mẫu'})`);
