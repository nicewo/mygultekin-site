# Dikey tanıtım filmleri (Shorts)

Kurallar: `KURALLAR.md`. Bu klasör siteyle yayınlanmaz. Kurulum (bir kez): `npm install --prefix scripts/video`
(ffmpeg sistemde gerekmez: `ffmpeg-static` / `ffprobe-static` kullanılır; Chrome kurulu olmalı).

## Yeni film
1. `films/<slug>/film.mjs` yaz (örnek: `films/_deneme/film.mjs`). `export default { title, duration, poster, music, build(f) }`.
   - `music`: `{ style, bpm, key, seed, drop, end }`. Tarzlar: `synthwave`, `drum-bass`, `tech-house`, `hiphop`, `rock-elektronik`.
   - Görseller `/assets/...` (site kökünden) ya da film klasörüne göre yol.
2. `build(f)` içinde (zamanlar filmin mutlak saniyesi):
   - Sahne: `const A = f.scene({ start, end, bg: "grid"|"deep"|"plain" })`
   - Yazı: `f.title(A, "Kısa *turuncu* _mavi_", {y, size, anim: "up"|"pop"|"fade"|"left", at, dur})`, `f.text`, `f.caption`
   - Ekran: `const s = f.shot(A, {src, x, y, w, h, frame: "phone"|"monitor"})`; `s.zoom({x,y,w,h} kaynak px, at)`, `s.full(at)`,
     `s.pt(px, py)` / `s.rect(r)` kaynak pikseli tuvale çevirir (1,6x üstü büyütme otomatik sınırlanır, uyarı verir).
   - İmleç/tıklama: `f.cursorShow(p, at)`, `f.click(p, at)`, `f.cursorHide(at)`; vurgu: `f.highlight(rect, at, dur, {label, dim})`
   - Yazı yazma `f.type(A, "metin", {x, y, at})`, sayaç `f.counter(A, {from, to, at, dur, suffix})`
   - Geçiş: `f.transition("fade"|"slide"|"push"|"zoom"|"wipe"|"iris"|"flash"|"blur", A, B, at, dur)` (efekt sesi otomatik)
   - Kapanış: `f.closing(C, {icon, name, at})`; efekt: `f.sfx("whoosh"|"click"|"pop"|"impact"|"confirm", t, vol)`
   - Vuruş: `f.beats` (drop, beat, beats[]), `f.beat(n)`, `f.bar(n)`, `f.snap(t)`; renkler `f.C`.
3. Üret: `node scripts/video/render.mjs <slug>` (`--draft` hızlı taslak, `--warn-ok` kurgu uyarılarında durma, `--keep` ara dosya).
   Çıktı: `assets/videos/<slug>.mp4`, `.webp` kapak, `scripts/video/out/<slug>-kareler.png` (12 kare). Ölçümler yazdırılır;
   kurala uymayan çıktıda hata koduyla çıkar. `_` ile başlayan slug deneme sayılır, çıktısı yalnız `out/` altında kalır.
4. `out/<slug>-kareler.png` dosyasına bak, düzelt, yeniden üret.
5. Yayın: `node scripts/video/publish.mjs <slug>` (`--dry` önce dene). `apps.json` → `video` alanı + `build-app-pages.py`;
   `apps.json`'da olmayan VisionQC sayfasına video bölümünü doğrudan yazar.

Tek başına: `node scripts/video/music.mjs --out m.wav --duration 45 --style hiphop --bpm 90 --key Cm --drop 6 --end 42`
(yanında `m.beats.json`), `node scripts/video/sfx.mjs <klasör>`.
