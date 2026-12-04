# Al-Qur’an Terjemahan

Situs statis untuk membaca Al-Qur’an 30 juz beserta **terjemahan resmi Kementerian Agama RI (Edisi Penyempurnaan 2019)**: teks Arab Mushaf Standar Indonesia, transliterasi, terjemahan, catatan kaki, dan judul tema setiap kelompok ayat. Dilengkapi pencarian dan daftar pokok bahasan per juz di beranda.

Tidak ada satu kata pun terjemahan yang ditulis atau diubah secara manual. Semua teks diambil dari situs resmi [quran.kemenag.go.id](https://quran.kemenag.go.id), lalu diverifikasi silang ayat per ayat dengan dua sumber lain. Satu-satunya penyesuaian adalah koreksi tipografi (tanda baca dan spasi) yang terdokumentasi dan diperiksa otomatis (lihat [Verifikasi](#verifikasi)).

**Situs online: https://haidarhafiz21.github.io/alquran-terjemahan/**

## Menjalankan

Butuh **Node.js 20+**. Tidak ada dependensi npm.

```bash
npm run build        # bangun situs ke folder dist/
npm run serve        # pratinjau di http://localhost:8080
```

Untuk memperbarui situs online di GitHub Pages:

```bash
npm run deploy       # build lalu terbitkan ke branch gh-pages
```

Isi folder `dist/` juga bisa diunggah ke hosting statis lain, seperti Netlify, Vercel, Cloudflare Pages, atau public_html di cPanel. Tidak perlu server atau database. Kalau memakai domain sendiri, build dengan alamatnya supaya ada tag canonical dan `sitemap.xml`:

```bash
SITE_URL=https://domain-anda.id npm run build
```

## Fitur

- **Beranda**: pokok bahasan setiap juz dalam bentuk daftar isi. Isinya judul tema resmi Kemenag beserta rentang ayatnya; klik untuk langsung membaca ayat yang membahas tema itu. Ada juga daftar 114 surah dan tombol "lanjutkan membaca".
- **30 halaman juz** dan **114 halaman surah**. Teks Arab memakai font resmi LPMQ Isep Misbah, ditambah transliterasi (opsional), terjemahan, catatan kaki, dan judul tema. Setiap ayat punya tautan sendiri, misalnya `surah/2.html#2:255`.
- **Pencarian** di halaman `cari.html` yang menerima:
  - kata dalam terjemahan, termasuk bentuk berimbuhan ("sabar" juga menemukan "kesabaran")
  - judul tema dan nama surah dengan berbagai ejaan ("yasin", "al kahfi", "kautsar")
  - rujukan ayat: `2:255`, `QS 36:1`, `al baqarah 183`, `juz 30`
  - transliterasi Latin
- **Audio murattal** per ayat dengan 5 qari (Misyari Rasyid Al-Afasi, Abdurrahman As-Sudais, Mahmud Khalil Al-Husari, Muhammad Siddiq Al-Minsyawi, Maher Al-Mu’aiqly). Ayat diputar berurutan, basmalah diputar sebelum awal surah, halaman ikut menggulir, dan pemutar bisa dikendalikan dari layar kunci. Audio diambil dari everyayah.com, dengan cadangan otomatis ke cdn.islamic.network yang menyajikan rekaman yang sama.
- **Siap di semua perangkat**: diuji di mesin WebKit (iPhone/iPad) dan Chrome (Android/desktop), dan bisa ditambahkan ke layar utama ponsel.
- **Pengaturan tampilan**: tema terang/gelap, ukuran huruf Arab dan terjemahan, serta tampil/sembunyikan teks Arab, Latin, terjemahan, dan catatan kaki. Pengaturan tersimpan di browser.
- Halaman **Sumber & Metode** (`tentang.html`) menampilkan hasil verifikasi dan rincian setiap perbedaan antarsumber.

## Verifikasi

Alur datanya bisa diulang kapan saja:

| Langkah | Perintah | Hasil |
| --- | --- | --- |
| 1. Unduh mirror | `npm run fetch` | `data/raw/{equran,myquran,tanzil,wikisource}` |
| 2. Ambil teks resmi | `npm run snapshot` | `data/raw/kemenag/` (butuh Chrome/Edge, ±30 menit) |
| 3. Verifikasi silang | `npm run verify` | `data/quran.json`, `data/verifikasi.json`, `data/laporan-verifikasi.md` |
| 4. Bangun situs | `npm run build` | `dist/` |
| 5. Uji hasil | `npm test` | teks di setiap halaman = dataset terverifikasi; uji pencarian di browser headless |

Situs resmi tidak menyediakan API terbuka. Karena itu langkah 2 membuka halaman per surah di browser headless dan menggulirnya seperti pembaca biasa, dengan jeda yang sengaja dibuat pelan.

Data mentah (`data/raw/`) tidak disimpan di repositori. Untuk mengunduhnya kembali, jalankan langkah 1–2. Dataset yang sudah terverifikasi (`data/quran.json` dan `data/verifikasi.json`) ikut disertakan, jadi `npm run build` bisa langsung dijalankan.

Yang diperiksa pada langkah 3:

- **Teks Arab, transliterasi, dan terjemahan** dibandingkan antara situs resmi, [equran.id](https://equran.id), dan [api.myquran.com](https://api.myquran.com). Keduanya adalah mirror data Kemenag.
- **Jumlah ayat per surah dan batas juz** dibandingkan dengan metadata [Tanzil](https://tanzil.net).
- **Catatan kaki**: setiap penanda di terjemahan harus punya isi catatannya, dan penomorannya harus berurutan.
- **Judul tema** dicocokkan dengan daftar isi edisi cetak yang ditranskripsi di [Wikisource](https://id.wikisource.org/wiki/Al-Qur%27an_dan_Terjemahannya).

Bila sumber berbeda, teks situs resmi yang dipakai. `npm run verify` akan gagal dalam kondisi berikut:

- ada ayat yang hilang atau jumlah ayat tidak cocok;
- catatan kaki tidak konsisten, atau ada teks catatan yang tidak terbaca;
- sebuah koreksi tipografi tidak lagi cocok dengan teks resmi, misalnya karena Kemenag sudah memperbaikinya;
- sebuah koreksi mengubah huruf.

`npm run build` menolak berjalan sebelum verifikasi lulus.

### Hasil verifikasi terakhir (4 Desember 2026)

| Pemeriksaan | Hasil |
| --- | --- |
| Ayat dari situs resmi | 6.236 dari 6.236 ayat, 114 surah lengkap |
| Terjemahan | identik dengan equran.id di **6.236 ayat**; myquran (salinan lebih lama) berbeda di 451 ayat |
| Teks Arab | 6.224 ayat identik di ketiga sumber; 2 ayat sudah diperbaiki di situs resmi tetapi belum di mirror |
| Transliterasi | 84 ayat sudah diperbaiki di situs resmi tetapi belum di mirror |
| Catatan kaki | 763 catatan; semua penanda cocok, nomor berurutan |
| Judul tema | 1.137 kelompok ayat; 1.086 judul identik dengan daftar isi edisi cetak |
| Batas juz | 7 juz berawal berbeda dari mushaf Madinah (pola Mushaf Standar Indonesia) |

### Koreksi tipografi

Teks resmi ternyata memuat beberapa cacat ketik, misalnya:

- nomor ayat yang ikut tertulis di awal terjemahan QS 37:100;
- tanda kurung yang hilang di QS 7:73 dan 51:37;
- kata yang menempel, seperti "beriman,sedangkan" dan "wajibmemerdekakan".

Bagian itu dirapikan **hanya bila ada salinan pembanding atau menyangkut ejaan baku**. Daftarnya ada di `data/koreksi-tipografi.json`, dan `npm run verify` memastikan tidak ada satu huruf pun yang berubah. Totalnya: 6 koreksi yang ditinjau manual, 14 pemulihan spasi, dan 28 ayat transliterasi yang dirapikan secara mekanis.

Bentuk rapat seperti "berbuatbaiklah" **tidak diubah**, karena itu ejaan yang dipakai Kemenag sendiri. Dua ayat, **QS 3:13** dan **QS 22:27**, sengaja dibiarkan apa adanya: tanda kurungnya tidak seimbang di semua sumber digital, dan posisi yang benar hanya bisa dipastikan dengan edisi cetak. Rincian lengkap ada di halaman `tentang.html` dan `data/laporan-verifikasi.md`.

## Struktur folder

```
scripts/
  fetch-sources.mjs      unduh mirror + metadata
  snapshot-official.mjs  ambil teks dari quran.kemenag.go.id
  verify.mjs             verifikasi silang → dataset + laporan
  build.mjs              bangun situs statis ke dist/
  serve.mjs              server pratinjau lokal
  deploy.mjs             terbitkan ke GitHub Pages (branch gh-pages)
  test-output.mjs        uji: teks di HTML = dataset terverifikasi
  test-search.mjs        uji pencarian di browser headless
  lib/                   utilitas (pemuat sumber, teks, Chrome DevTools)
src/assets/              CSS, JavaScript, dan font situs
data/                    dataset terverifikasi, daftar koreksi tipografi, laporan
dist/                    situs jadi (hasil build, tidak disimpan di git)
```

## Catatan penting

- Situs ini **bukan situs resmi** Kementerian Agama RI.
- Untuk menerbitkan Al-Qur’an digital secara luas di Indonesia, Lajnah Pentashihan Mushaf Al-Qur’an (LPMQ) menyediakan layanan **tashih** melalui [tashih.kemenag.go.id](https://tashih.kemenag.go.id). Sebaiknya ajukan sebelum situs dipublikasikan luas.
- Beberapa surah, terutama di Juz 30, memang tidak dibagi ke dalam judul tema dalam terjemahan Kemenag. Situs ini tidak menambahkan tema buatan sendiri.
- Font: LPMQ Isep Misbah © Lajnah Pentashihan Mushaf Al-Qur’an. Literata dan Plus Jakarta Sans memakai SIL Open Font License 1.1.
