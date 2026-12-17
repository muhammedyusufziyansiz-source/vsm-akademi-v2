# VSM Akademi — Demo v2

Koyu, hareketli sürüm. Canlı: https://muhammedyusufziyansiz-source.github.io/vsm-akademi-v2/

## Yapı
- `content/site.json` — doğrulanmış içerik (programlar, sonuçlar, iletişim). v1 ile ortak.
- `content/v2.json` — v2'ye özel metinler (açılış, kayan bant, ÖZYES istasyonları, galeri sırası).
- `src/v2.css` — tasarım (renkler Instagram paletinden: lacivert, VSM mavisi, beyaz).
- `src/v2.js` — animasyonlar (kronometre, sayaçlar, ÖZYES parkuru, kaydırma efektleri).
- `assets/img/` — fotoğraflar ve logo.
- `build.mjs` — derleme.

## Derleme (Node 18+)
    node build.mjs            # dist/index.html + dist/assets
    node build.mjs --single   # dist-single/index.html (görseller gömülü, tek dosya)

Yayındaki `index.html`, `--single` çıktısıdır. Yazı tipi Google Fonts'tan (Archivo) yüklenir.

## Notlar
- "Hareketi azalt" ayarı açık ziyaretçiler animasyon yerine yumuşak solma görür.
- Kayan bant ve galeri sadece ekrandayken çalışır (performans).
- Yayından önce: `noindex` etiketi ve "Demo v2" etiketi kaldırılmalı; öğrenci fotoğrafları için izin alınmalı.
