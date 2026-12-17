// Demo v2 build: content/site.json (verified content, shared with v1) + content/v2.json (v2 copy) -> dist/index.html
// Usage: node build.mjs [--single]   (--single embeds images as data URIs for a one-file upload)
import { readFileSync, writeFileSync, mkdirSync, cpSync, rmSync, existsSync } from 'node:fs';

const c = JSON.parse(readFileSync('content/site.json', 'utf8'));
const v = JSON.parse(readFileSync('content/v2.json', 'utf8'));
const css = readFileSync('src/v2.css', 'utf8');
const js = readFileSync('src/v2.js', 'utf8');
const single = process.argv.includes('--single');

const esc = s => String(s ?? '').replace(/[&<>"']/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]));
const nn = i => String(i).padStart(2, '0');
const tel = c.contact.phoneHref;
const phone = c.contact.phoneDisplay;

// image registry: real pixel sizes, so layout never upsizes beyond what the file can carry
const sizes = {};
for (const p of [c.hero.photos, [c.academy.photo], c.process.steps.map(s => s.photo)].flat()) sizes[p.src.split('/').pop().replace('.jpg', '')] = [p.w, p.h];
const alt = {};
for (const p of [c.hero.photos, [c.academy.photo], c.process.steps.map(s => s.photo)].flat()) alt[p.src.split('/').pop().replace('.jpg', '')] = p.alt;
const src = name => `assets/img/${name}`;
const img = (name, a, { eager = false, cls = '' } = {}) => {
  const k = name.replace(/\.(jpg|png)$/, '').replace(/-duo$/, '');
  const [w, h] = sizes[k] || [390, 330];
  return `<img src="${src(name)}" width="${w}" height="${h}" alt="${esc(a)}"${cls ? ` class="${cls}"` : ''} ${eager ? 'fetchpriority="high"' : 'loading="lazy"'} decoding="async">`;
};
const words = (text, blueFrom) => text.split(' ').map((w, i) => `<span class="w${blueFrom != null && i >= blueFrom ? ' b' : ''}">${esc(w)}</span>`).join(' ');
const masked = (lines, accent, base = 0) => lines.map((l, i) => `<span class="mask"><span style="--d:${(base + i * 0.09).toFixed(2)}s"${i === accent ? ' class="acc"' : ''}>${esc(l)}</span></span>`).join('');

const h = v.hero, a = c.academy, p = c.programs, s = c.process, r = c.results;
const items = v.marquee.map(m => `<span>${esc(m)}</span>`).join('');
const marquee = (cls = '') => `<div class="marquee ${cls}" aria-hidden="true"><div class="row">${items}${items}</div></div>`;
const galRow = names => { const f = names.map(n => { const [w, hh] = sizes[n]; return `<figure style="--ar:${w}/${hh}">${img(n + '.jpg', alt[n])}</figure>`; }).join(''); return `<div class="g-row">${f}${f.replace(/alt="[^"]*"/g, 'alt=""')}</div>`; };
const g = v.gallery;

const html = `<!DOCTYPE html>
<html lang="tr">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(v.meta.title)}</title>
<meta name="claude:search" content="${esc(v.meta.search)}">
<meta name="robots" content="noindex, nofollow">
<meta name="description" content="${esc(c.meta.description)}">
<meta name="theme-color" content="#0a1730">
<link rel="icon" href="${src('vsm-logo.png')}">
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin><link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Archivo:wdth,wght@62..125,100..900&display=swap">
<script>document.documentElement.classList.add('js')</script>
<style>
${css}
</style>
</head>
<body>
<a class="skip" href="#icerik">İçeriğe geç</a>
<header class="hdr">
  <div class="wrap">
    <a class="brand" href="#" aria-label="${esc(c.brand.name)}, sayfa başı"><img src="${src('vsm-logo.png')}" width="257" height="257" alt=""><span><b>${esc(c.brand.name)}</b><small>${esc(c.brand.descriptor)}</small></span></a>
    <nav class="nav" id="nav" aria-label="Ana menü"><ul>
      <li><a href="#akademi">Akademi</a></li><li><a href="#programlar">Programlar</a></li><li><a href="#ozyes">ÖZYES</a></li><li><a href="#sonuclar">Sonuçlar</a></li><li><a href="#iletisim">İletişim</a></li>
      <li class="m-tel"><a href="tel:${tel}">${esc(phone)}</a></li>
    </ul></nav>
    <a class="tel" href="tel:${tel}">${esc(phone)}</a>
    <button class="menu-btn" type="button" aria-expanded="false" aria-controls="nav">Menü</button>
  </div>
</header>

<main id="icerik">
<section class="hero" aria-labelledby="h-hero">
  <div class="hero-bg">${img('olcum-duo.jpg', '', { eager: true })}</div>
  <div class="wrap">
    <p class="eyebrow" data-up style="--d:.05s"><i></i>${esc(h.kicker)} · ${esc(c.programs.items.map(x => x.name.split(' ·')[0]).join(' · '))}</p>
    <h1 class="h1 disp" id="h-hero">${masked(h.lines, h.accentLine, .15)}</h1>
    <div class="hero-row">
      <div class="hero-copy" data-up style="--d:.55s">
        <p>${esc(h.lead)}</p>
        <div class="ctas"><a class="btn" href="tel:${tel}">Hemen arayın <span class="n">${esc(phone)}</span></a><a class="btn ghost" href="#programlar">Programlar</a></div>
      </div>
      <div class="timer" data-up style="--d:.7s" role="img" aria-label="${esc(h.timer.label)}: ${String(h.timer.value).replace('.', ',')} saniye">
        <div class="timer-top"><span class="eyebrow">Hız ölçümü · ${esc(h.timer.label)}</span><button type="button" class="replay" aria-label="Animasyonu tekrar oynat">↻ Tekrar</button></div>
        <div class="digits" aria-hidden="true"><span class="t-val" data-final="${h.timer.value}">00,00</span><small>sn</small></div>
        <div class="track" aria-hidden="true"><span class="ln"></span><span class="fill"></span><span class="gate g0"></span><span class="gate g1"></span><span class="beam"></span><span class="runner"></span></div>
        <p class="cap">${esc(h.timer.caption)}</p>
      </div>
    </div>
  </div>
  <span class="scroll-cue" aria-hidden="true"></span>
</section>
${marquee()}

<section class="sec" aria-label="Rakamlar">
  <div class="wrap stats">
    ${h.stats.map((st, i) => `<div class="stat" data-up style="--d:${(i * .1).toFixed(1)}s"><p class="num">${st.prefix ? `<em>${st.prefix}</em>` : ''}<span data-count="${st.value}">${st.value}</span></p><p>${esc(st.label)}</p></div>`).join('\n    ')}
  </div>
</section>

<section class="sec light" id="akademi" aria-labelledby="h-acad">
  <div class="wrap">
    <div class="head"><p class="eyebrow">01 · Akademi</p><h2 class="disp" id="h-acad">${masked(['Hazırlık', 'parkurda başlar.'], 1)}</h2></div>
    <p class="statement" data-words>${words(v.academyStatement, 6)}</p>
    <div class="acad-grid">
      <div class="collage" aria-label="Antrenmandan iki kare">
        <figure class="c1" data-par="-1"><div data-clip>${img('top-antrenor.jpg', a.photo.alt)}</div></figure>
        <figure class="c2" data-par="1"><div data-clip style="--d:.15s">${img('denge.jpg', alt.denge)}</div></figure>
      </div>
      <ul class="points">${a.points.map((pt, i) => `<li data-up style="--d:${(i * .08).toFixed(2)}s"><div><h3>${esc(pt.title)}</h3><p>${esc(pt.text)}</p></div></li>`).join('')}</ul>
    </div>
  </div>
</section>

<section class="sec progs" id="programlar" aria-labelledby="h-progs">
  <div class="wrap">
    <div class="head"><p class="eyebrow">02 · Programlar</p><h2 class="disp" id="h-progs">${masked(['Her sınavın', 'puanı farklı.'], 1)}</h2><p class="intro" data-up>${esc(p.intro)}</p></div>
    ${p.items.map((it, i) => `<article class="prog">
      <span class="pnum">${nn(i + 1)}</span>
      <div class="pn" data-up><h3>${esc(it.name)}</h3><p>${esc(it.text)}</p></div>
      ${it.parts.length ? `<div class="chart" data-up style="--d:.1s">
        <h4>${esc(it.chartTitle)}</h4>
        <div class="bar" role="img" aria-label="${esc(it.chartTitle + ': ' + it.parts.map(x => `${x.label} yüzde ${x.value}`).join(', '))}">${it.parts.map(x => `<i style="--w:${x.value}%"><b>%<span data-count="${x.value}">${x.value}</span></b></i>`).join('')}</div>
        <div class="legend" aria-hidden="true">${it.parts.map(x => `<span style="--w:${x.value}%">${esc(x.label)}</span>`).join('')}</div>
        <ul class="notes">${it.notes.map(n => `<li>${esc(n)}</li>`).join('')}</ul>
        <p class="src">Kaynak: <a href="${esc(it.source.url)}" rel="noopener">${esc(it.source.label)}</a></p>
      </div>` : `<div class="call" data-up><a class="tlink" href="tel:${tel}">${esc(it.cta)} · ${esc(phone)} <span class="arr">→</span></a></div>`}
    </article>`).join('\n    ')}
  </div>
</section>

<section class="course" id="ozyes" aria-labelledby="h-course">
  <div class="pin">
    <div class="wrap c-head"><p class="eyebrow">03 · ${esc(v.course.label)}</p><h2 class="disp" id="h-course">${masked(v.course.title, 1)}</h2><p data-up>${esc(v.course.intro)}</p></div>
    <div class="c-stage"><div class="c-cam" style="width:100%;height:100%;display:flex;align-items:center"><svg class="c-svg" viewBox="0 0 1200 330" role="img" aria-label="ÖZYES parkuru şeması: başlangıç, 5 platform atlama, 9 huni slalom, 3 sağlık topu taşıma, bitiş"></svg></div></div>
    <div class="wrap c-info">
      <div class="c-now" aria-live="polite"><div class="swap"><p class="k">01 / 05</p><h3>${esc(v.course.stages[0].title)}</h3><p>${esc(v.course.stages[0].text)}</p></div></div>
      <div class="c-prog"><div class="bar2"><i></i></div><small>${esc(v.course.note)}</small></div>
    </div>
  </div>
  <script type="application/json" id="stages">${JSON.stringify(v.course.stages)}</script>
</section>

<section class="sec light" id="hazirlik" aria-labelledby="h-proc">
  <div class="wrap proc-grid">
    <div class="proc-side"><p class="eyebrow">04 · ${esc(s.label)}</p><h2 class="disp" id="h-proc" style="margin-top:18px">${masked(['Ölçümle', 'başlar,', 'ölçümle', 'ilerler.'], 3)}</h2><p data-up>${esc(s.intro)}</p></div>
    <ol class="steps">
      ${s.steps.map((st, i) => `<li class="step"><span class="n" data-up>${nn(i + 1)}</span><div data-up style="--d:.08s"><h3>${esc(st.title)}</h3><p>${esc(st.text)}</p></div><figure><div class="ph" data-clip style="--d:.12s">${img(st.photo.src.split('/').pop(), st.photo.alt)}</div><figcaption>${esc(st.photo.caption)}</figcaption></figure></li>`).join('\n      ')}
    </ol>
  </div>
</section>

<section class="gal" aria-labelledby="h-gal">
  <div class="wrap"><div class="head"><p class="eyebrow">05 · İçeriden</p><h2 class="disp" id="h-gal">${masked(['Salondan', 'kareler.'], 1)}</h2></div></div>
  ${galRow(g.slice(0, 5))}
  ${galRow(g.slice(5).concat(g.slice(0, 1)))}
</section>

<section class="sec res" id="sonuclar" aria-labelledby="h-res">
  <div class="wrap">
    <div class="head"><p class="eyebrow">06 · ${esc(r.label)}</p><h2 class="disp" id="h-res">${masked(['Kazanılan okullar', 've bölümler.'], -1)}</h2></div>
    <div class="res-grid">
      <div class="big15" data-up><p class="num" data-count="${r.highschool.count}">${r.highschool.count}</p><p>${esc(r.highschool.unit)} <b>${esc(r.highschool.school)}</b>'nu kazandı.</p></div>
      <ul class="uni">${r.university.map((u, i) => `<li data-up style="--d:${(i * .07).toFixed(2)}s"><img src="${src(u.photo.split('/').pop())}" width="240" height="300" alt="${esc(u.school)} öğrencisi, VSM Akademi mezunu" loading="lazy" decoding="async"><div><strong>${esc(u.school)}</strong><span>${esc(u.program)}</span></div>${u.note ? `<em>${esc(u.note)}</em>` : ''}</li>`).join('')}</ul>
      <p class="src">${esc(r.footnote)}</p>
    </div>
  </div>
</section>

<section class="contact" id="iletisim" aria-labelledby="h-contact">
  <div class="wrap">
    <p class="eyebrow" data-up>07 · İletişim</p>
    <h2 class="disp" id="h-contact" style="margin-top:20px">${masked(['Bilgi ve kayıt', 'için arayın.'], 1)}</h2>
    <a class="bigtel" href="tel:${tel}" data-up>${esc(phone)}</a>
    <ul class="cinfo">
      <li data-up><small>Yetkili</small>${esc(c.contact.person)}</li>
      <li data-up style="--d:.08s"><small>Konum</small>${esc(c.contact.location)}</li>
      <li data-up style="--d:.16s"><small>Instagram</small><a href="${esc(c.contact.instagram.url)}" rel="noopener">${esc(c.contact.instagram.handle)}</a></li>
    </ul>
  </div>
  <div style="margin-top:clamp(72px,9vw,120px)">${marquee('alt')}</div>
</section>
</main>
<footer class="ftr"><div class="wrap"><span class="fb"><img src="${src('vsm-logo.png')}" width="257" height="257" alt="">${esc(c.brand.name)} · ${esc(c.brand.descriptor)}</span><span>© ${new Date().getFullYear()} ${esc(c.brand.name)}</span></div></footer>
<span class="demo-tag" aria-hidden="true">Demo v2</span>
<script>
${js}
</script>
</body>
</html>
`;

let out = html;
if (single) {
  out = out.replace(/(src|href)="(assets\/img\/[^"]+)"/g, (m, attr, p) => {
    const b = readFileSync(p).toString('base64');
    return `${attr}="data:${p.endsWith('.png') ? 'image/png' : 'image/jpeg'};base64,${b}"`;
  });
}
const dir = single ? 'dist-single' : 'dist';
rmSync(dir, { recursive: true, force: true });
mkdirSync(dir, { recursive: true });
if (!single) cpSync('assets', `${dir}/assets`, { recursive: true });
writeFileSync(`${dir}/index.html`, out);
console.log(`${dir}/index.html`, (out.length / 1024).toFixed(0) + ' KB');
