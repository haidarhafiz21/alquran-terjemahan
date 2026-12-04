# Laporan Verifikasi Data

Dibuat otomatis oleh `scripts/verify.mjs` pada 4/12/2026, 23.25.22 WIB.

**Acuan utama:** situs resmi [quran.kemenag.go.id](https://quran.kemenag.go.id) — *Al-Qur'an dan Terjemahannya*, Kementerian Agama RI, Edisi Penyempurnaan 2019. 
Teks Arab, transliterasi, terjemahan, dan catatan kaki di situs ini diambil **apa adanya** dari acuan tersebut. 
Dua mirror independen ([equran.id](https://equran.id) dan [api.myquran.com](https://api.myquran.com)) dipakai sebagai pembanding untuk menemukan data yang rusak atau terpotong, dan metadata [Tanzil](https://tanzil.net) untuk memastikan struktur surah, ayat, dan juz.

**Status:** ✅ Lulus — tidak ada masalah yang menghalangi

## Ringkasan

| Pemeriksaan | Hasil |
| --- | --- |
| Ayat dari situs resmi | 6.236 dari 6.236 ayat, 114 dari 114 surah |
| Jumlah ayat per surah — Situs resmi Kemenag (data ayat) | 114/114 surah cocok dengan Tanzil |
| Jumlah ayat per surah — Situs resmi Kemenag (daftar surah) | 114/114 surah cocok dengan Tanzil |
| Jumlah ayat per surah — equran.id | 114/114 surah cocok dengan Tanzil |
| Jumlah ayat per surah — api.myquran.com | 114/114 surah cocok dengan Tanzil |
| Pembagian juz (resmi vs Tanzil) | 15 ayat berbeda |
| Terjemahan: sama persis di ketiga sumber | 5.785 ayat |
| Terjemahan: ada perbedaan | 451 ayat — resmi=myquran (equran beda): 0; resmi=equran (myquran beda): 451; kedua mirror sama tapi resmi beda: 0; ketiganya beda: 0 |
| Teks Arab: sama persis di ketiga sumber | 6.224 ayat |
| Teks Arab: ada perbedaan | 12 ayat — resmi=myquran (equran beda): 0; resmi=equran (myquran beda): 10; kedua mirror sama tapi resmi beda: 2; ketiganya beda: 0 |
| Transliterasi Latin: sama persis di ketiga sumber | 6.137 ayat |
| Transliterasi Latin: ada perbedaan | 99 ayat — resmi=myquran (equran beda): 0; resmi=equran (myquran beda): 15; kedua mirror sama tapi resmi beda: 84; ketiganya beda: 0 |
| Catatan kaki (resmi) | 763 catatan; penanda↔isi tidak cocok: 0; penomoran tidak berurutan: 0; teks tak terbaca: 0; format nomor tidak baku: 1 |
| Catatan kaki resmi vs myquran | 118 ayat berbeda |
| Judul tema (Kemenag 2019, via myquran) | 1.137 kelompok ayat, 1.121 judul unik (16 judul dipakai di lebih dari satu tempat); 0 masalah struktur; judul tak terpakai: 0 |
| Judul tema vs daftar isi edisi cetak | 1.086 dari 1.137 judul identik (edisi cetak memuat 1.134 judul; sisanya beda redaksi/ejaan revisi digital) |

## Catatan

- Pembagian juz resmi berbeda dari Tanzil pada 15 ayat: 3:92 (resmi 4, Tanzil 3); 5:82 (resmi 6, Tanzil 7); 9:93 (resmi 10, Tanzil 11); 15:1 (resmi 13, Tanzil 14); 27:56 (resmi 19, Tanzil 20); 27:57 (resmi 19, Tanzil 20); 27:58 (resmi 19, Tanzil 20); 27:59 (resmi 19, Tanzil 20); 29:45 (resmi 21, Tanzil 20); 36:22 (resmi 23, Tanzil 22)
- Format nomor catatan kaki tidak baku — 41:42: catatan 672 ditulis "(672 …" di data resmi (seharusnya "672) …"). Nomor dibaca apa adanya; isi catatan tidak diubah.

## Koreksi tipografi

Teks resmi dipakai apa adanya, kecuali koreksi tanda baca/spasi berikut (daftar di `data/koreksi-tipografi.json`). Skrip memastikan setiap koreksi tidak mengubah satu huruf pun.

| Ayat | Sebelum | Sesudah | Alasan | Bukti |
| --- | --- | --- | --- | --- |
| 37:100 | 100. (Ibrahim berdoa,) | (Ibrahim berdoa,) | Nomor ayat ikut tertulis di awal terjemahan. | myquran |
| 7:73 | Kami telah mengutus) kepada | (Kami telah mengutus) kepada | Kurung buka hilang. Kata dalam kurung menandai tambahan penerjemah. | myquran, quran.nu.or.id |
| 51:37 | tanda (kebesaran-Nya702) di (negeri) | tanda (kebesaran-Nya)702) di (negeri) | Kurung tutup “tertelan” penanda catatan kaki 702. Kata dalam kurung menandai tambahan penerjemah. | myquran, quran.nu.or.id |
| 5:63 | seburuk- buruk | seburuk-buruk | Spasi sisa pemenggalan baris. Kata ulang ditulis tanpa spasi, seperti di QS 2:126, 2:206, dan 3:12. | ejaan |
| 21:37 | (kekuasaan)- Ku | (kekuasaan)-Ku | Spasi sisa pemenggalan baris sebelum kata ganti -Ku, yang di ayat lain selalu ditulis rapat (mis. QS 2:186, 15:29, 20:42). | ejaan |
| 51:37 | bahwayangdimaksudadalahsebuah | bahwa yang dimaksud adalah sebuah | Spasi antarkata hilang di catatan kaki 702 (sama di semua salinan digital). Kalimat yang sama di awal catatan ini ditulis “yang dimaksud dengan … adalah”. | ejaan |

Spasi yang hilang di teks resmi dan ada di salinan api.myquran.com dipulihkan di 14 tempat (hanya penyisipan spasi):

| Ayat | Bagian | Teks resmi | Ditampilkan |
| --- | --- | --- | --- |
| 46:1 | terjemahan | Ḥā⟦⟧Mīm. | Ḥā⟦ ⟧Mīm. |
| 46:10 | terjemahan | … Al-Qur’an lalu dia beriman,⟦⟧sedangkan kamu menyombongkan… | … Al-Qur’an lalu dia beriman,⟦ ⟧sedangkan kamu menyombongkan… |
| 48:15 | catatan 693 | … akhir tahun keenam Hijriah.⟦⟧Kemudian, pada Muharam tahun… | … akhir tahun keenam Hijriah.⟦ ⟧Kemudian, pada Muharam tahun… |
| 48:27 | catatan 697 | …ta Makkah dan Masjidilharam.⟦Sebagian mereka menggunduli rambut dan yang lain memendekkannya. Nabi mengatakan bahwa mimpi beliau itu akan terjadi. Kemudian, berita ini tersiar di kalangan kaum muslim, orang-orang munafik, serta orang-orang Yahudi dan Nasrani. Setelah Perjanjian Hudaibiah⟧tercapai dan kaum muslim gag… | …ta Makkah dan Masjidilharam.⟦ Sebagian mereka menggunduli rambut dan yang lain memendekkannya. Nabi mengatakan bahwa mimpi beliau itu akan terjadi. Kemudian, berita ini tersiar di kalangan kaum muslim, orang-orang munafik, serta orang-orang Yahudi dan Nasrani. Setelah Perjanjian Hudaibiah ⟧tercapai dan kaum muslim gag… |
| 50:19 | terjemahan | … itu) datanglah sakratulmaut⟦⟧dengan sebenar-benarnya. Itu… | … itu) datanglah sakratulmaut⟦ ⟧dengan sebenar-benarnya. Itu… |
| 51:7 | catatan 700 | Yang dimaksud dengan żātil⟦ḥubuk(jalan-jalan yang kukuh) adalah garis edar bintang, planet, dan benda-benda angkasa lainnya. Ada pula yang mengartikan żātilḥubuk⟧dengan ‘memiliki ciptaan yan… | Yang dimaksud dengan żātil⟦ ḥubuk (jalan-jalan yang kukuh) adalah garis edar bintang, planet, dan benda-benda angkasa lainnya. Ada pula yang mengartikan żātil ḥubuk ⟧dengan ‘memiliki ciptaan yan… |
| 53:54 | terjemahan | lalu Dia menimbuninya⟦⟧dengan apa yang menimpanya. | lalu Dia menimbuninya⟦ ⟧dengan apa yang menimpanya. |
| 56:38 | terjemahan | (diperuntukkan)⟦⟧bagi golongan kanan, | (diperuntukkan)⟦ ⟧bagi golongan kanan, |
| 56:45 | terjemahan | …ungguhnya mereka sebelum itu⟦⟧hidup bermewah-mewah. | …ungguhnya mereka sebelum itu⟦ ⟧hidup bermewah-mewah. |
| 56:47 | terjemahan | …i tanah dan tulang-belulang,⟦⟧apakah kami benar-benar akan… | …i tanah dan tulang-belulang,⟦ ⟧apakah kami benar-benar akan… |
| 58:3 | terjemahan | …g telah mereka ucapkan wajib⟦⟧memerdekakan seorang budak s… | …g telah mereka ucapkan wajib⟦ ⟧memerdekakan seorang budak s… |
| 70:18 | catatan 723 | …dnya adalah orang-orang yang⟦⟧menyimpan hartanya, tidak ma… | …dnya adalah orang-orang yang⟦ ⟧menyimpan hartanya, tidak ma… |
| 70:37 | catatan 725 | …nurut sebagian mufasir, pada⟦⟧suatu hari orang-orang musyr… | …nurut sebagian mufasir, pada⟦ ⟧suatu hari orang-orang musyr… |
| 86:11 | catatan 753 | … kembali ke bumi, dan begitu⟦⟧seterusnya. | … kembali ke bumi, dan begitu⟦ ⟧seterusnya. |

Transliterasi Latin: 28 ayat dirapikan secara mekanis (karakter ‘ yang rusak, tanda pemenggal tersembunyi, spasi di sekitar tanda hubung, spasi ganda).

### Dibiarkan apa adanya (perlu ditinjau dengan edisi cetak)

- **3:13** — Kurung tutup untuk “(dalam pertempuran” tidak ada di semua sumber digital (situs resmi, equran.id, api.myquran.com, quran.nu.or.id). Kemungkinan tertelan penanda catatan kaki 86, seperti kasus QS 51:37, tetapi tanpa pembanding teks dibiarkan apa adanya.
- **22:27** — Kurung tutup untuk “(Wahai Ibrahim,” tidak ada di semua sumber digital (situs resmi, equran.id, api.myquran.com, quran.nu.or.id). Posisi kurung tidak bisa dipastikan tanpa edisi cetak, jadi teks dibiarkan apa adanya.

## Cara membaca rincian

Bagian yang berbeda ditandai dengan ⟦…⟧. Kolom "Resmi" adalah teks situs resmi sebelum koreksi tipografi. Perbedaan yang umum: cara penulisan (mis. *Maha Kuasa* / *Mahakuasa*), sisa pemenggalan kata dari PDF (*Tu-hannya*), kata yang hilang, serta perbaikan transliterasi yang sudah ada di situs resmi tetapi belum di mirror.

## Terjemahan

### Kedua mirror sama, situs resmi berbeda (0)

_Tidak ada._

### Ketiga sumber berbeda (0)

_Tidak ada._

### equran berbeda dari resmi (0)

_Tidak ada._

### myquran berbeda dari resmi (451)

| Ayat | Resmi (dipakai) | myquran |
| --- | --- | --- |
| 2:8 | …ka itu bukanlah orang-orang ⟦⟧mukmin. | …ka itu bukanlah orang-orang ⟦yang ⟧mukmin. |
| 2:20 | …eka. Sesungguhnya Allah Maha⟦ K⟧uasa atas segala sesuatu. | …eka. Sesungguhnya Allah Maha⟦k⟧uasa atas segala sesuatu. |
| 2:32 | Mereka menjawab, “Maha⟦ Suci Engkau. Tidak ada pengetahuan bagi kami, selain yang telah Engkau ajarkan kepada kami. Sesungguhnya Engkaulah Yang Maha Mengetahui lagi Maha B⟧ijaksana.” | Mereka menjawab, “Maha⟦suci Engkau. Tidak ada pengetahuan bagi kami, selain yang telah Engkau ajarkan kepada kami. Sesungguhnya Engkaulah Yang Maha Mengetahui lagi Mahab⟧ijaksana.” |
| 2:44 | …ndiri, padahal kamu membaca ⟦kitab ⟧suci (Taurat)? Tidakkah kamu… | …ndiri, padahal kamu membaca ⟦⟧suci (Taurat)? Tidakkah kamu… |
| 2:91 | …kepada kami.” Mereka ingkar ⟦⟧pada apa yang setelahnya, pa… | …kepada kami.” Mereka ingkar ⟦ke⟧pada apa yang setelahnya, pa… |
| 2:106 | … mengetahui bahwa Allah Maha⟦ K⟧uasa atas segala sesuatu? | … mengetahui bahwa Allah Maha⟦k⟧uasa atas segala sesuatu? |
| 2:109 | …Nya. Sesungguhnya Allah Maha⟦ K⟧uasa atas segala sesuatu. | …Nya. Sesungguhnya Allah Maha⟦k⟧uasa atas segala sesuatu. |
| 2:115 | …lah. Sesungguhnya Allah Maha⟦ L⟧uas lagi Maha Mengetahui. | …lah. Sesungguhnya Allah Maha⟦l⟧uas lagi Maha Mengetahui. |
| 2:116 | …Allah mengangkat anak.” Maha⟦ S⟧uci Allah, bahkan milik-Nyal… | …Allah mengangkat anak.” Maha⟦s⟧uci Allah, bahkan milik-Nyal… |
| 2:129 | …ngguhnya Engkaulah Yang Maha⟦ Perkasa lagi Maha B⟧ijaksana.” | …ngguhnya Engkaulah Yang Maha⟦perkasa lagi Mahab⟧ijaksana.” |
| 2:148 | …nya. Sesungguhnya Allah Maha⟦ K⟧uasa atas segala sesuatu. | …nya. Sesungguhnya Allah Maha⟦k⟧uasa atas segala sesuatu. |
| 2:157 | …h ampunan dan rahmat dari Tu⟦⟧hannya dan mereka itulah ora… | …h ampunan dan rahmat dari Tu⟦-⟧hannya dan mereka itulah ora… |
| 2:164 | …, pergantian malam dan siang⟦,⟧ bahtera yang berlayar di la… | …, pergantian malam dan siang⟦⟧ bahtera yang berlayar di la… |
| 2:196 | … ketahuilah bahwa Allah Maha⟦ K⟧eras hukuman-Nya. | … ketahuilah bahwa Allah Maha⟦k⟧eras hukuman-Nya. |
| 2:202 | … mereka kerjakan. Allah Maha⟦ C⟧epat perhitungan-Nya. | … mereka kerjakan. Allah Maha⟦c⟧epat perhitungan-Nya. |
| 2:209 | … ketahuilah bahwa Allah Maha⟦ Perkasa lagi Maha B⟧ijaksana. | … ketahuilah bahwa Allah Maha⟦perkasa lagi Mahab⟧ijaksana. |
| 2:211 | …nya, sesungguhnya Allah Maha⟦ K⟧eras hukuman-Nya. | …nya, sesungguhnya Allah Maha⟦k⟧eras hukuman-Nya. |
| 2:220 | …amu. Sesungguhnya Allah Maha⟦ Perkasa lagi Maha B⟧ijaksana. | …amu. Sesungguhnya Allah Maha⟦perkasa lagi Mahab⟧ijaksana. |
| 2:228 | …ihan atas mereka. Allah Maha⟦ Perkasa lagi Maha B⟧ijaksana. | …ihan atas mereka. Allah Maha⟦perkasa lagi Mahab⟧ijaksana. |
| 2:240 | …i mereka sendiri. Allah Maha⟦ Perkasa lagi Maha B⟧ijaksana. | …i mereka sendiri. Allah Maha⟦perkasa lagi Mahab⟧ijaksana. |
| 2:247 | …ng Dia kehendaki. Allah Maha⟦ L⟧uas (kekuasaan dan rezeki-Ny… | …ng Dia kehendaki. Allah Maha⟦l⟧uas (kekuasaan dan rezeki-Ny… |
| 2:255 | … tuhan selain Dia, Yang Maha⟦ Hidup lagi terus-menerus mengurus (makhluk-Nya). Dia tidak dilanda oleh kantuk dan tidak (pula) oleh tidur. Milik-Nyalah apa yang ada di langit dan apa yang ada di bumi. Tidak ada yang dapat memberi syafaat di sisi-Nya tanpa izin-Nya. Dia mengetahui apa yang ada di hadapan mereka dan apa yang ada di belakang mereka. Mereka tidak mengetahui sesuatu apa pun dari ilmu-Nya, kecuali apa yang Dia kehendaki. Kursi-Nya (ilmu dan kekuasaan-Nya) meliputi langit dan bumi. Dia tidak merasa berat memelihara keduanya. Dialah yang Maha Tinggi lagi Maha A⟧gung. | … tuhan selain Dia, Yang Maha⟦hidup lagi terus-menerus mengurus (makhluk-Nya). Dia tidak dilanda oleh kantuk dan tidak (pula) oleh tidur. Milik-Nyalah apa yang ada di langit dan apa yang ada di bumi. Tidak ada yang dapat memberi syafaat di sisi-Nya tanpa izin-Nya. Dia mengetahui apa yang ada di hadapan mereka dan apa yang ada di belakang mereka. Mereka tidak mengetahui sesuatu apa pun dari ilmu-Nya, kecuali apa yang Dia kehendaki. Kursi-Nya (ilmu dan kekuasaan-Nya) meliputi langit dan bumi. Dia tidak merasa berat memelihara keduanya. Dialah yang Mahatinggi lagi Mahaa⟧gung. |
| 2:259 | … mengetahui bahwa Allah Maha⟦ K⟧uasa atas segala sesuatu.” | … mengetahui bahwa Allah Maha⟦k⟧uasa atas segala sesuatu.” |
| 2:260 | … Ketahuilah bahwa Allah Maha⟦ Perkasa lagi Maha B⟧ijaksana. | … Ketahuilah bahwa Allah Maha⟦perkasa lagi Mahab⟧ijaksana. |
| 2:261 | …ng Dia kehendaki. Allah Maha⟦ L⟧uas lagi Maha Mengetahui. | …ng Dia kehendaki. Allah Maha⟦l⟧uas lagi Maha Mengetahui. |
| 2:263 | …n yang menyakiti. Allah Maha⟦ K⟧aya lagi Maha Penyantun. | …n yang menyakiti. Allah Maha⟦k⟧aya lagi Maha Penyantun. |
| 2:267 | … Ketahuilah bahwa Allah Maha⟦ K⟧aya lagi Maha Terpuji. | … Ketahuilah bahwa Allah Maha⟦k⟧aya lagi Maha Terpuji. |
| 2:268 | … dan karunia-Nya. Allah Maha⟦ L⟧uas lagi Maha Mengetahui. | … dan karunia-Nya. Allah Maha⟦l⟧uas lagi Maha Mengetahui. |
| 2:271 | …gian kesalahanmu. Allah Maha⟦ T⟧eliti terhadap apa yang kamu… | …gian kesalahanmu. Allah Maha⟦t⟧eliti terhadap apa yang kamu… |
| 2:273 | …kan, sesungguhnya Allah Maha⟦ T⟧ahu tentang itu. | …kan, sesungguhnya Allah Maha⟦t⟧ahu tentang itu. |
| 2:284 | …ng Dia kehendaki. Allah Maha⟦ K⟧uasa atas segala sesuatu. | …ng Dia kehendaki. Allah Maha⟦k⟧uasa atas segala sesuatu. |
| 3:2 | … tuhan selain Dia, Yang Maha⟦ H⟧idup lagi Maha Mengurus (mak… | … tuhan selain Dia, Yang Maha⟦h⟧idup lagi Maha Mengurus (mak… |
| 3:4 | …ang sangat keras. Allah Maha⟦ P⟧erkasa lagi mempunyai balasa… | …ang sangat keras. Allah Maha⟦p⟧erkasa lagi mempunyai balasa… |
| 3:6 | … tuhan selain Dia, Yang Maha⟦ Perkasa lagi Maha B⟧ijaksana. | … tuhan selain Dia, Yang Maha⟦perkasa lagi Mahab⟧ijaksana. |
| 3:18 | … tuhan selain Dia, Yang Maha⟦ Perkasa lagi Maha B⟧ijaksana. | … tuhan selain Dia, Yang Maha⟦perkasa lagi Mahab⟧ijaksana. |
| 3:26 | …an. Sesungguhnya Engkau Maha⟦ K⟧uasa atas segala sesuatu. | …an. Sesungguhnya Engkau Maha⟦k⟧uasa atas segala sesuatu. |
| 3:29 | …yang ada di bumi. Allah Maha⟦ K⟧uasa atas segala sesuatu. | …yang ada di bumi. Allah Maha⟦k⟧uasa atas segala sesuatu. |
| 3:62 | …lahlah yang benar-benar Maha⟦ Perkasa lagi Maha B⟧ijaksana. | …lahlah yang benar-benar Maha⟦perkasa lagi Mahab⟧ijaksana. |
| 3:73 | …ng Dia kehendaki. Allah Maha⟦ L⟧uas lagi Maha Mengetahui.” | …ng Dia kehendaki. Allah Maha⟦l⟧uas lagi Maha Mengetahui.” |
| 3:95 | …anlah (Nabi Muhammad), “Maha⟦ B⟧enar Allah (dalam firman-Nya… | …anlah (Nabi Muhammad), “Maha⟦b⟧enar Allah (dalam firman-Nya… |
| 3:97 | …maka sesungguhnya Allah Maha⟦ K⟧aya (tidak memerlukan sesuat… | …maka sesungguhnya Allah Maha⟦k⟧aya (tidak memerlukan sesuat… |
| 3:126 | … selain dari Allah Yang Maha⟦ Perkasa lagi Maha B⟧ijaksana. | … selain dari Allah Yang Maha⟦perkasa lagi Mahab⟧ijaksana. |
| 3:153 | …a yang menimpamu. Allah Maha⟦ T⟧eliti terhadap apa yang kamu… | …a yang menimpamu. Allah Maha⟦t⟧eliti terhadap apa yang kamu… |
| 3:156 | …i penyesalan di hati mereka.⟦ Allah menghidupkan dan mematikan. Allah Maha Melihat apa yang kamu kerjakan.⟧ | …i penyesalan di hati mereka.⟦⟧ |
| 3:165 | …ri.” Sesungguhnya Allah Maha⟦ K⟧uasa atas segala sesuatu. | …ri.” Sesungguhnya Allah Maha⟦k⟧uasa atas segala sesuatu. |
| 3:180 | …ngit dan di bumi. Allah Maha⟦ T⟧eliti terhadap apa yang kamu… | …ngit dan di bumi. Allah Maha⟦t⟧eliti terhadap apa yang kamu… |
| 3:189 | … langit dan bumi. Allah Maha⟦ K⟧uasa atas segala sesuatu. | … langit dan bumi. Allah Maha⟦k⟧uasa atas segala sesuatu. |
| 3:191 | …akan semua ini sia-sia. Maha⟦ S⟧uci Engkau. Lindungilah kami… | …akan semua ini sia-sia. Maha⟦s⟧uci Engkau. Lindungilah kami… |
| 3:199 | …nya. Sesungguhnya Allah Maha⟦ C⟧epat perhitungan-Nya. | …nya. Sesungguhnya Allah Maha⟦c⟧epat perhitungan-Nya. |
| 4:11 | …ah Maha Mengetahui lagi Maha⟦ B⟧ijaksana. | …ah Maha Mengetahui lagi Maha⟦b⟧ijaksana. |
| 4:17 | …ah Maha Mengetahui lagi Maha⟦ B⟧ijaksana. | …ah Maha Mengetahui lagi Maha⟦b⟧ijaksana. |
| 4:24 | …ah Maha Mengetahui lagi Maha⟦ B⟧ijaksana. | …ah Maha Mengetahui lagi Maha⟦b⟧ijaksana. |
| 4:26 | …ah Maha Mengetahui lagi Maha⟦ B⟧ijaksana. | …ah Maha Mengetahui lagi Maha⟦b⟧ijaksana. |
| 4:34 | …eka. Sesungguhnya Allah Maha⟦ Tinggi lagi Maha B⟧esar. | …eka. Sesungguhnya Allah Maha⟦tinggi lagi Mahab⟧esar. |
| 4:35 | …ah Maha Mengetahui lagi Maha⟦ T⟧eliti. | …ah Maha Mengetahui lagi Maha⟦t⟧eliti. |
| 4:56 | …zab. Sesungguhnya Allah Maha⟦ Perkasa lagi Maha B⟧ijaksana. | …zab. Sesungguhnya Allah Maha⟦perkasa lagi Mahab⟧ijaksana. |
| 4:72 | …ut berperang bersama mereka.⟦"⟧ | …ut berperang bersama mereka.⟦”⟧ |
| 4:85 | …n (dosa) darinya. Allah Maha⟦ K⟧uasa atas segala sesuatu. | …n (dosa) darinya. Allah Maha⟦k⟧uasa atas segala sesuatu. |
| 4:91 | … kepadamu alasan yang nyata ⟦⟧(untuk menawan dan membunuh)… | … kepadamu alasan yang nyata ⟦terhadap ⟧(untuk menawan dan membunuh)… |
| 4:92 | …rdekakan hamba sahaya mukmin⟦. Jika dia (terbunuh) dari kaum (kafir) yang ada perjanjian (damai) antara mereka dengan kamu, (hendaklah pembunuh) membayar tebusan yang diserahkan kepada keluarganya serta memerdekakan hamba sahaya mukmin. Siapa yang tidak mendapatkan (hamba sahaya) hendaklah berpuasa dua bulan berturut-turut sebagai (ketetapan) cara bertobat dari Allah. Allah Maha Mengetahui lagi Maha B⟧ijaksana. | …rdekakan hamba sahaya mukmin⟦at. Jika dia (terbunuh) dari kaum (kafir) yang ada perjanjian (damai) antara mereka dengan kamu, (hendaklah pembunuh) membayar tebusan yang diserahkan kepada keluarganya serta memerdekakan hamba sahaya mukminah. Siapa yang tidak mendapatkan (hamba sahaya) hendaklah berpuasa dua bulan berturut-turut sebagai (ketetapan) cara bertobat dari Allah. Allah Maha Mengetahui lagi Mahab⟧ijaksana. |
| 4:104 | …ah Maha Mengetahui lagi Maha⟦ B⟧ijaksana. | …ah Maha Mengetahui lagi Maha⟦b⟧ijaksana. |
| 4:111 | …ah Maha Mengetahui lagi Maha⟦ B⟧ijaksana. | …ah Maha Mengetahui lagi Maha⟦b⟧ijaksana. |
| 4:128 | …cuh) sesungguhnya Allah Maha⟦ T⟧eliti terhadap apa yang kamu… | …cuh) sesungguhnya Allah Maha⟦t⟧eliti terhadap apa yang kamu… |
| 4:130 | …an (karunia)-Nya. Allah Maha⟦ Luas (karunia-Nya) lagi Maha B⟧ijaksana. | …an (karunia)-Nya. Allah Maha⟦luas (karunia-Nya) lagi Mahab⟧ijaksana. |
| 4:131 | …yang ada di bumi. Allah Maha⟦ K⟧aya lagi Maha Terpuji. | …yang ada di bumi. Allah Maha⟦k⟧aya lagi Maha Terpuji. |
| 4:133 | …gai penggantimu). Allah Maha⟦ K⟧uasa berbuat demikian. | …gai penggantimu). Allah Maha⟦k⟧uasa berbuat demikian. |
| 4:135 | …si), sesungguhnya Allah Maha⟦ T⟧eliti terhadap segala apa ya… | …si), sesungguhnya Allah Maha⟦t⟧eliti terhadap segala apa ya… |
| 4:149 | … Allah Maha Pemaaf lagi Maha⟦ K⟧uasa. | … Allah Maha Pemaaf lagi Maha⟦k⟧uasa. |
| 4:158 | …) ke hadirat-Nya. Allah Maha⟦ Perkasa lagi Maha B⟧ijaksana. | …) ke hadirat-Nya. Allah Maha⟦perkasa lagi Mahab⟧ijaksana. |
| 4:165 | ⟦(Kami mengutus) rasul-rasul sebagai pembawa berita gembira dan pemberi peringatan agar tidak ada alasan bagi manusia untuk membantah Allah setelah rasul-rasul itu (diutus). Allah Maha Perkasa lagi Maha B⟧ijaksana. | ⟦Kami mengutus) rasul-rasul sebagai pembawa berita gembira dan pemberi peringatan agar tidak ada alasan bagi manusia untuk membantah Allah setelah rasul-rasul itu (diutus). Allah Mahaperkasa lagi Mahab⟧ijaksana. |
| 4:170 | …ah Maha Mengetahui lagi Maha⟦ B⟧ijaksana. | …ah Maha Mengetahui lagi Maha⟦b⟧ijaksana. |
| 4:171 | …ah Tuhan Yang Maha Esa. Maha⟦ S⟧uci Dia dari (anggapan) memp… | …ah Tuhan Yang Maha Esa. Maha⟦s⟧uci Dia dari (anggapan) memp… |
| 5:8 | …lah. Sesungguhnya Allah Maha⟦ T⟧eliti terhadap apa yang kamu… | …lah. Sesungguhnya Allah Maha⟦t⟧eliti terhadap apa yang kamu… |
| 5:17 | …ng Dia kehendaki. Allah Maha⟦ K⟧uasa atas segala sesuatu. | …ng Dia kehendaki. Allah Maha⟦k⟧uasa atas segala sesuatu. |
| 5:19 | …mberi peringatan. Allah Maha⟦ K⟧uasa atas segala sesuatu. | …mberi peringatan. Allah Maha⟦k⟧uasa atas segala sesuatu. |
| 5:37 | … Bagi mereka azab yang kekal⟦.⟧ | … Bagi mereka azab yang kekal⟦⟧ |
| 5:38 | …ksaan dari Allah. Allah Maha⟦ Perkasa lagi Maha B⟧ijaksana. | …ksaan dari Allah. Allah Maha⟦perkasa lagi Mahab⟧ijaksana. |
| 5:40 | …ng Dia kehendaki. Allah Maha⟦ K⟧uasa atas segala sesuatu. | …ng Dia kehendaki. Allah Maha⟦k⟧uasa atas segala sesuatu. |
| 5:54 | …ng Dia kehendaki. Allah Maha⟦ L⟧uas (pemberian-Nya) lagi Mah… | …ng Dia kehendaki. Allah Maha⟦l⟧uas (pemberian-Nya) lagi Mah… |
| 5:69 | … beriman kepada Allah, hari ⟦Akhir⟧, dan beramal saleh, tidak a… | … beriman kepada Allah, hari ⟦kemudian⟧, dan beramal saleh, tidak a… |
| 5:95 | …akan menyiksanya. Allah Maha⟦ P⟧erkasa lagi Maha Memiliki (k… | …akan menyiksanya. Allah Maha⟦p⟧erkasa lagi Maha Memiliki (k… |
| 5:103 | …an) menyangkut baḥīrah, sā⟦’i⟧bah, waṣīlah, dan ḥām. Aka… | …an) menyangkut baḥīrah, sā⟦i’⟧bah, waṣīlah, dan ḥām. Aka… |
| 5:116 | …’” Dia (Isa) menjawab, “Maha⟦ S⟧uci Engkau, tidak patut bagi… | …’” Dia (Isa) menjawab, “Maha⟦s⟧uci Engkau, tidak patut bagi… |
| 5:118 | …ngguhnya Engkaulah Yang Maha⟦ Perkasa lagi Maha B⟧ijaksana.” | …ngguhnya Engkaulah Yang Maha⟦perkasa lagi Mahab⟧ijaksana.” |
| 5:120 | …ng ada di dalamnya. Dia Maha⟦ K⟧uasa atas segala sesuatu. | …ng ada di dalamnya. Dia Maha⟦k⟧uasa atas segala sesuatu. |
| 6:17 | … kebaikan kepadamu, Dia Maha⟦ K⟧uasa atas segala sesuatu. | … kebaikan kepadamu, Dia Maha⟦k⟧uasa atas segala sesuatu. |
| 6:37 | …ah, “Sesungguhnya Allah Maha⟦ K⟧uasa menurunkan suatu bukti … | …ah, “Sesungguhnya Allah Maha⟦k⟧uasa menurunkan suatu bukti … |
| 6:47 | …-tiba atau terang-terangan, ⟦⟧adakah yang dibinasakan (All… | …-tiba atau terang-terangan, ⟦maka ⟧adakah yang dibinasakan (All… |
| 6:59 | …dalam kitab yang nyata (Lauh⟦ulm⟧ahfuz). | …dalam kitab yang nyata (Lauh⟦ M⟧ahfuz). |
| 6:65 | …Muhammad), “Dialah Yang Maha⟦ K⟧uasa mengirimkan azab kepada… | …Muhammad), “Dialah Yang Maha⟦k⟧uasa mengirimkan azab kepada… |
| 6:73 | …yang nyata. Dialah Yang Maha⟦ Bijaksana lagi Maha T⟧eliti. | …yang nyata. Dialah Yang Maha⟦bijaksana lagi Mahat⟧eliti. |
| 6:83 | …t. Sesungguhnya Tuhanmu Maha⟦ B⟧ijaksana lagi Maha Mengetahu… | …t. Sesungguhnya Tuhanmu Maha⟦b⟧ijaksana lagi Maha Mengetahu… |
| 6:96 | …ah ketetapan Allah Yang Maha⟦ P⟧erkasa lagi Maha Mengetahui. | …ah ketetapan Allah Yang Maha⟦p⟧erkasa lagi Maha Mengetahui. |
| 6:100 | …pa (dasar) pengetahuan. Maha⟦ Suci dan Maha T⟧inggi Dia dari sifat-sifat y… | …pa (dasar) pengetahuan. Maha⟦suci dan Mahat⟧inggi Dia dari sifat-sifat y… |
| 6:103 | …ihatan itu. Dialah Yang Maha⟦ Halus lagi Maha T⟧eliti. | …ihatan itu. Dialah Yang Maha⟦halus lagi Mahat⟧eliti. |
| 6:106 | Ikutilah apa ⟦(Al-Qur'an) yang telah diwahyukan kepadamu (Nabi Muhammad) dari Tuhanmu. Tidak ada tuhan selain Dia. Berpalinglah pula⟧ dari orang-orang musyrik. | Ikutilah apa ⟦yang telah diwahyukan kepadamu (Nabi Muhammad bahwa) tidak ada tuhan selain Dia dan berpalinglah⟧ dari orang-orang musyrik. |
| 6:128 | ….” Sesungguhnya Tuhanmu Maha⟦ B⟧ijaksana lagi Maha Mengetahu… | ….” Sesungguhnya Tuhanmu Maha⟦b⟧ijaksana lagi Maha Mengetahu… |
| 6:133 | Tuhanmulah Yang Maha⟦ K⟧aya lagi penuh rahmat. Jika … | Tuhanmulah Yang Maha⟦k⟧aya lagi penuh rahmat. Jika … |
| 6:137 | …ngan) yang mereka ada-adakan⟦⟧ | …ngan) yang mereka ada-adakan⟦.⟧ |
| 6:139 | …ereka. Sesungguhnya Dia Maha⟦ B⟧ijaksana lagi Maha Mengetahu… | …ereka. Sesungguhnya Dia Maha⟦b⟧ijaksana lagi Maha Mengetahu… |
| 6:146 | …nnya. Sesungguhnya Kami Maha⟦ Benar⟧ | …nnya. Sesungguhnya Kami Maha⟦benar.⟧ |
| 6:151 | …-Nya dengan apa pun, berbuat⟦⟧baiklah kepada kedua orang t… | …-Nya dengan apa pun, berbuat⟦ ⟧baiklah kepada kedua orang t… |
| 7:10 | …edikit sekali kamu bersyukur⟦⟧ | …edikit sekali kamu bersyukur⟦.⟧ |
| 7:54 | …penciptaan dan urusan. Maha ⟦B⟧erlimpah anugerah Allah, Tuh… | …penciptaan dan urusan. Maha ⟦b⟧erlimpah anugerah Allah, Tuh… |
| 7:73 | ⟦⟧Kami telah mengutus) kepada … | ⟦(⟧Kami telah mengutus) kepada … |
| 7:143 | …sa sadar, dia berkata, “Maha⟦ S⟧uci Engkau. Aku bertobat kep… | …sa sadar, dia berkata, “Maha⟦s⟧uci Engkau. Aku bertobat kep… |
| 7:190 | …an kepada mereka. Maka, Maha⟦ T⟧inggi Allah dari apa yang me… | …an kepada mereka. Maka, Maha⟦t⟧inggi Allah dari apa yang me… |
| 7:206 | Sesungguhnya ⟦(malaikat)⟧ yang ada di sisi Tuhanmu ti… | Sesungguhnya ⟦malaikat⟧ yang ada di sisi Tuhanmu ti… |
| 8:10 | …lah. Sesungguhnya Allah Maha⟦ Perkasa lagi Maha B⟧ijaksana. | …lah. Sesungguhnya Allah Maha⟦perkasa lagi Mahab⟧ijaksana. |
| 8:25 | … Ketahuilah bahwa Allah Maha⟦ K⟧eras hukuman-Nya. | … Ketahuilah bahwa Allah Maha⟦k⟧eras hukuman-Nya. |
| 8:41 | …unya dua pasukan. Allah Maha⟦ K⟧uasa atas segala sesuatu. | …unya dua pasukan. Allah Maha⟦k⟧uasa atas segala sesuatu. |
| 8:49 | …lah, sesungguhnya Allah Maha⟦ Perkasa lagi Maha B⟧ijaksana.” | …lah, sesungguhnya Allah Maha⟦perkasa lagi Mahab⟧ijaksana.” |
| 8:52 | …nya. Sesungguhnya Allah Maha⟦ K⟧uat lagi sangat keras hukuma… | …nya. Sesungguhnya Allah Maha⟦k⟧uat lagi sangat keras hukuma… |
| 8:63 | …ereka. Sesungguhnya Dia Maha⟦ Perkasa lagi Maha B⟧ijaksana. | …ereka. Sesungguhnya Dia Maha⟦perkasa lagi Mahab⟧ijaksana. |
| 8:67 | …khirat (untukmu). Allah Maha⟦ Perkasa lagi Maha B⟧ijaksana. | …khirat (untukmu). Allah Maha⟦perkasa lagi Mahab⟧ijaksana. |
| 8:71 | …ah Maha Mengetahui lagi Maha⟦ B⟧ijaksana. | …ah Maha Mengetahui lagi Maha⟦b⟧ijaksana. |
| 9:15 | …ah Maha Mengetahui lagi Maha⟦ B⟧ijaksana. | …ah Maha Mengetahui lagi Maha⟦b⟧ijaksana. |
| 9:28 | …ah Maha Mengetahui lagi Maha⟦ B⟧ijaksana. | …ah Maha Mengetahui lagi Maha⟦b⟧ijaksana. |
| 9:31 | …k ada tuhan selain Dia. Maha⟦ S⟧uci Dia dari apa yang mereka… | …k ada tuhan selain Dia. Maha⟦s⟧uci Dia dari apa yang mereka… |
| 9:36 | …na) ketetapan Allah (di Lauh⟦ulm⟧ahfuz) pada waktu Dia mencip… | …na) ketetapan Allah (di Lauh⟦ M⟧ahfuz) pada waktu Dia mencip… |
| 9:39 | …-Nya sedikit pun. Allah Maha⟦ K⟧uasa atas segala sesuatu. | …-Nya sedikit pun. Allah Maha⟦k⟧uasa atas segala sesuatu. |
| 9:40 | …ng paling tinggi. Allah Maha⟦ Perkasa lagi Maha B⟧ijaksana. | …ng paling tinggi. Allah Maha⟦perkasa lagi Mahab⟧ijaksana. |
| 9:60 | …ah Maha Mengetahui lagi Maha⟦ B⟧ijaksana. | …ah Maha Mengetahui lagi Maha⟦b⟧ijaksana. |
| 9:71 | …lah. Sesungguhnya Allah Maha⟦ Perkasa lagi Maha B⟧ijaksana. | …lah. Sesungguhnya Allah Maha⟦perkasa lagi Mahab⟧ijaksana. |
| 9:97 | …ah Maha Mengetahui lagi Maha⟦ B⟧ijaksana. | …ah Maha Mengetahui lagi Maha⟦b⟧ijaksana. |
| 9:106 | …ah Maha Mengetahui lagi Maha⟦ B⟧ijaksana. | …ah Maha Mengetahui lagi Maha⟦b⟧ijaksana. |
| 9:110 | …ah Maha Mengetahui lagi Maha⟦ B⟧ijaksana. | …ah Maha Mengetahui lagi Maha⟦b⟧ijaksana. |
| 10:10 | …h “Subhānakallāhumma” (‘Maha⟦ S⟧uci Engkau, ya Tuhan kami’) … | …h “Subhānakallāhumma” (‘Maha⟦s⟧uci Engkau, ya Tuhan kami’) … |
| 10:18 | …ang tidak Dia ketahui?” Maha⟦ Suci dan Maha T⟧inggi Dia dari apa yang mere… | …ang tidak Dia ketahui?” Maha⟦suci dan Mahat⟧inggi Dia dari apa yang mere… |
| 10:20 | …ang yang menunggu bersamamu.⟦⟧ | …ang yang menunggu bersamamu.⟦”⟧ |
| 10:61 | …dalam kitab yang nyata (Lauh⟦ulm⟧ahfuz). | …dalam kitab yang nyata (Lauh⟦ M⟧ahfuz). |
| 10:68 | …Allah mengangkat anak.” Maha⟦ Suci Dia. Dialah Yang Maha K⟧aya. Milik-Nyalah apa yang a… | …Allah mengangkat anak.” Maha⟦suci Dia. Dialah Yang Mahak⟧aya. Milik-Nyalah apa yang a… |
| 11:1 | … dari sisi (Allah) Yang Maha⟦ Bijaksana lagi Maha T⟧eliti. | … dari sisi (Allah) Yang Maha⟦bijaksana lagi Mahat⟧eliti. |
| 11:4 | …Allahlah kembalimu. Dia Maha⟦ K⟧uasa atas segala sesuatu.” | …Allahlah kembalimu. Dia Maha⟦k⟧uasa atas segala sesuatu.” |
| 11:6 | …dalam Kitab yang nyata (Lauh⟦ulm⟧ahfuz). | …dalam Kitab yang nyata (Lauh⟦ M⟧ahfuz). |
| 11:66 | …ya Tuhanmu, Dialah Yang Maha⟦ Kuat lagi Maha P⟧erkasa. | …ya Tuhanmu, Dialah Yang Maha⟦kuat lagi Mahap⟧erkasa. |
| 11:111 | …ereka. Sesungguhnya Dia Maha⟦ T⟧eliti terhadap apa yang mere… | …ereka. Sesungguhnya Dia Maha⟦t⟧eliti terhadap apa yang mere… |
| 12:6 | …mu Maha Mengetahui lagi Maha⟦ B⟧ijaksana. | …mu Maha Mengetahui lagi Maha⟦b⟧ijaksana. |
| 12:8 | (Ingatlah⟦⟧) ketika mereka berkata, “Se… | (Ingatlah⟦,⟧) ketika mereka berkata, “Se… |
| 12:31 | …endiri seraya berkata, “Maha⟦ S⟧empurna Allah. Ini bukanlah … | …endiri seraya berkata, “Maha⟦s⟧empurna Allah. Ini bukanlah … |
| 12:39 | …llah Yang Maha Esa lagi Maha⟦ P⟧erkasa? | …llah Yang Maha Esa lagi Maha⟦p⟧erkasa? |
| 12:51 | …inya?” Mereka berkata, “Maha⟦ Sempurna Allah.⟧ Kami tidak mengetahui sesua… | …inya?” Mereka berkata, “Maha⟦sempurna Allah,⟧ Kami tidak mengetahui sesua… |
| 12:83 | …ng Maha Mengetahui lagi Maha⟦ B⟧ijaksana.” | …ng Maha Mengetahui lagi Maha⟦b⟧ijaksana.” |
| 12:100 | …u. Sesungguhnya Tuhanku Maha⟦ Lembut terhadap apa yang Dia kehendaki. Sesungguhnya Dialah Yang Maha Mengetahui lagi Maha B⟧ijaksana. | …u. Sesungguhnya Tuhanku Maha⟦lembut terhadap apa yang Dia kehendaki. Sesungguhnya Dialah Yang Maha Mengetahui lagi Mahab⟧ijaksana. |
| 12:108 | …engan bukti yang nyata. Maha⟦ S⟧uci Allah dan aku tidak term… | …engan bukti yang nyata. Maha⟦s⟧uci Allah dan aku tidak term… |
| 13:9 | … yang nyata. (Dia) Yang Maha⟦ Besar lagi Maha T⟧inggi. | … yang nyata. (Dia) Yang Maha⟦besar lagi Mahat⟧inggi. |
| 13:13 | …saan Allah, padahal Dia Maha⟦ K⟧eras hukuman-Nya. | …saan Allah, padahal Dia Maha⟦k⟧eras hukuman-Nya. |
| 13:16 | …alah Yang Maha Esa lagi Maha⟦ P⟧erkasa.” | …alah Yang Maha Esa lagi Maha⟦p⟧erkasa.” |
| 13:39 | …h terdapat Ummul-Kitāb (Lauh⟦ulm⟧ahfuz). | …h terdapat Ummul-Kitāb (Lauh⟦ M⟧ahfuz). |
| 13:41 | …olak ketetapan-Nya; Dia Maha⟦ C⟧epat perhitungan-Nya. | …olak ketetapan-Nya; Dia Maha⟦c⟧epat perhitungan-Nya. |
| 14:1 | …menuju jalan Tuhan Yang Maha⟦ P⟧erkasa lagi Maha Terpuji. | …menuju jalan Tuhan Yang Maha⟦p⟧erkasa lagi Maha Terpuji. |
| 14:4 | …ima petunjuk). Dia Yang Maha⟦ Perkasa lagi Maha B⟧ijaksana. | …ima petunjuk). Dia Yang Maha⟦perkasa lagi Mahab⟧ijaksana. |
| 14:8 | …uhnya Allah benar-benar Maha⟦ K⟧aya lagi Maha Terpuji. | …uhnya Allah benar-benar Maha⟦k⟧aya lagi Maha Terpuji. |
| 14:35 | (Ingatlah)⟦⟧ ketika Ibrahim berdoa, “Ya … | (Ingatlah)⟦,⟧ ketika Ibrahim berdoa, “Ya … |
| 14:47 | …Nya. Sesungguhnya Allah Maha⟦ P⟧erkasa lagi mempunyai pembal… | …Nya. Sesungguhnya Allah Maha⟦p⟧erkasa lagi mempunyai pembal… |
| 14:48 | …llah Yang Maha Esa lagi Maha⟦ P⟧erkasa. | …llah Yang Maha Esa lagi Maha⟦p⟧erkasa. |
| 14:51 | …kan. Sesungguhnya Allah Maha⟦ C⟧epat perhitungan(-Nya). | …kan. Sesungguhnya Allah Maha⟦c⟧epat perhitungan(-Nya). |
| 15:25 | …ereka. Sesungguhnya Dia Maha⟦ B⟧ijaksana lagi Maha Mengetahu… | …ereka. Sesungguhnya Dia Maha⟦b⟧ijaksana lagi Maha Mengetahu… |
| 15:29 | …u kepadanya dengan bersujud.⟦”⟧ | …u kepadanya dengan bersujud.⟦⟧ |
| 15:80 | Sesungguhnya penduduk ⟦(negeri)⟧ Hijr benar-benar telah mend… | Sesungguhnya penduduk ⟦negeri⟧ Hijr benar-benar telah mend… |
| 15:92 | …i akan menanyai mereka semua⟦⟧ | …i akan menanyai mereka semua⟦,⟧ |
| 15:98 | …bihlah dengan memuji Tuhanmu⟦,⟧ jadilah engkau termasuk ora… | …bihlah dengan memuji Tuhanmu⟦ dan⟧ jadilah engkau termasuk ora… |
| 16:1 | …cepat (kedatangan)-nya. Maha⟦ Suci dan Maha T⟧inggi Dia dari apa yang mere… | …cepat (kedatangan)-nya. Maha⟦suci dan Mahat⟧inggi Dia dari apa yang mere… |
| 16:3 | …it dan bumi dengan hak. Maha⟦ T⟧inggi Dia dari apa yang mere… | …it dan bumi dengan hak. Maha⟦t⟧inggi Dia dari apa yang mere… |
| 16:57 | …ah anak-anak perempuan; Maha⟦ S⟧uci Dia, sedangkan untuk mer… | …ah anak-anak perempuan; Maha⟦s⟧uci Dia, sedangkan untuk mer… |
| 16:60 | …ah mempunyai sifat Yang Maha⟦ Tinggi. Dia Maha Perkasa lagi Maha B⟧ijaksana. | …ah mempunyai sifat Yang Maha⟦tinggi. Dia Mahaperkasa lagi Mahab⟧ijaksana. |
| 16:70 | …ah Maha Mengetahui lagi Maha⟦ K⟧uasa. | …ah Maha Mengetahui lagi Maha⟦k⟧uasa. |
| 16:77 | …gi). Sesungguhnya Allah Maha⟦ K⟧uasa atas segala sesuatu. | …gi). Sesungguhnya Allah Maha⟦k⟧uasa atas segala sesuatu. |
| 16:112 | … rezekinya datang kepadanya ⟦ber⟧limpah ruah dari setiap temp… | … rezekinya datang kepadanya ⟦me⟧limpah ruah dari setiap temp… |
| 17:1 | Maha⟦ S⟧uci (Allah) yang telah mempe… | Maha⟦s⟧uci (Allah) yang telah mempe… |
| 17:17 | …uhanmu sebagai Zat Yang Maha⟦ T⟧eliti lagi Maha Melihat dosa… | …uhanmu sebagai Zat Yang Maha⟦t⟧eliti lagi Maha Melihat dosa… |
| 17:23 | …anjut dalam pemeliharaanmu, ⟦⟧sekali-kali janganlah engkau… | …anjut dalam pemeliharaanmu, ⟦maka ⟧sekali-kali janganlah engkau… |
| 17:30 | …daki). Sesungguhnya Dia Maha⟦ T⟧eliti lagi Maha Melihat hamb… | …daki). Sesungguhnya Dia Maha⟦t⟧eliti lagi Maha Melihat hamb… |
| 17:43 | Maha⟦ Suci dan Maha T⟧inggi Dia dari apa yang mere… | Maha⟦suci dan Mahat⟧inggi Dia dari apa yang mere… |
| 17:58 | …ertulis di dalam Kitab (Lauh⟦ulm⟧ahfuz). | …ertulis di dalam Kitab (Lauh⟦ M⟧ahfuz). |
| 17:93 | …anlah (Nabi Muhammad), “Maha⟦ S⟧uci Tuhanku. Bukankah aku in… | …anlah (Nabi Muhammad), “Maha⟦s⟧uci Tuhanku. Bukankah aku in… |
| 17:99 | … langit dan bumi adalah Maha⟦ Kuasa menciptakan yang serupa dengan mereka dan Maha K⟧uasa menetapkan ajal (kemati… | … langit dan bumi adalah Maha⟦kuasa menciptakan yang serupa dengan mereka dan Mahak⟧uasa menetapkan ajal (kemati… |
| 17:108 | Mereka berkata, “Maha⟦ S⟧uci Tuhan kami. Sesungguhnya… | Mereka berkata, “Maha⟦s⟧uci Tuhan kami. Sesungguhnya… |
| 18:2 | (Dia ⟦⟧menjadikannya kitab) yang lu… | (Dia ⟦juga ⟧menjadikannya kitab) yang lu… |
| 18:44 | … hanya milik Allah Yang Maha⟦ B⟧enar. Dia adalah (pemberi) p… | … hanya milik Allah Yang Maha⟦b⟧enar. Dia adalah (pemberi) p… |
| 18:45 | …ngkan oleh angin. Allah Maha⟦ K⟧uasa atas segala sesuatu. | …ngkan oleh angin. Allah Maha⟦k⟧uasa atas segala sesuatu. |
| 19:35 | …i Allah mempunyai anak. Maha⟦ S⟧uci Dia. Apabila hendak mene… | …i Allah mempunyai anak. Maha⟦s⟧uci Dia. Apabila hendak mene… |
| 19:47 | …hanku. Sesungguhnya Dia Maha⟦ B⟧aik kepadaku. | …hanku. Sesungguhnya Dia Maha⟦b⟧aik kepadaku. |
| 19:65 | …, sembahlah Dia dan berteguh⟦⟧hatilah dalam beribadah kepa… | …, sembahlah Dia dan berteguh⟦ ⟧hatilah dalam beribadah kepa… |
| 20:52 | … di dalam sebuah Kitab (Lauh⟦ulm⟧ahfuz). Tuhanku tidak akan s… | … di dalam sebuah Kitab (Lauh⟦ M⟧ahfuz). Tuhanku tidak akan s… |
| 20:111 | …di hadapan (Allah) Yang Maha⟦ H⟧idup lagi Maha Mengurus. Sun… | …di hadapan (Allah) Yang Maha⟦h⟧idup lagi Maha Mengurus. Sun… |
| 20:114 | Maha⟦ T⟧inggi Allah, Raja yang seben… | Maha⟦t⟧inggi Allah, Raja yang seben… |
| 21:22 | … keduanya telah binasa. Maha⟦ S⟧uci Allah, Tuhan pemilik ʻAr… | … keduanya telah binasa. Maha⟦s⟧uci Allah, Tuhan pemilik ʻAr… |
| 21:26 | …alaikat) sebagai anak.” Maha⟦ S⟧uci Dia. Sebaliknya, mereka … | …alaikat) sebagai anak.” Maha⟦s⟧uci Dia. Sebaliknya, mereka … |
| 21:78 | ⟦(⟧Ingatlah) Daud dan Sulaiman … | ⟦⟧Ingatlah) Daud dan Sulaiman … |
| 21:87 | …da tuhan selain Engkau. Maha⟦ S⟧uci Engkau. Sesungguhnya aku… | …da tuhan selain Engkau. Maha⟦s⟧uci Engkau. Sesungguhnya aku… |
| 21:105 | …ulis) di dalam aż-Żikr (Lauh⟦ulm⟧ahfuz) bahwa bumi ini akan d… | …ulis) di dalam aż-Żikr (Lauh⟦ M⟧ahfuz) bahwa bumi ini akan d… |
| 22:6 | …hnya Allah, Dialah yang Maha⟦ Benar dan sesungguhnya Dia menghidupkan orang-orang yang mati dan sesungguhnya Dia Maha K⟧uasa atas segala sesuatu. | …hnya Allah, Dialah yang Maha⟦benar dan sesungguhnya Dia menghidupkan orang-orang yang mati dan sesungguhnya Dia Mahak⟧uasa atas segala sesuatu. |
| 22:39 | …uhnya Allah benar-benar Maha⟦ K⟧uasa membela mereka. | …uhnya Allah benar-benar Maha⟦k⟧uasa membela mereka. |
| 22:40 | …uhnya Allah benar-benar Maha⟦ Kuat lagi Maha P⟧erkasa. | …uhnya Allah benar-benar Maha⟦kuat lagi Mahap⟧erkasa. |
| 22:52 | …ah Maha Mengetahui lagi Maha⟦ B⟧ijaksana, | …ah Maha Mengetahui lagi Maha⟦b⟧ijaksana, |
| 22:62 | …ah, Dialah (Tuhan) Yang Maha⟦ Benar dan apa saja yang mereka seru selain Dia itulah yang batil. Sesungguhnya Allah, Dialah Yang Maha Tinggi lagi Maha B⟧esar. | …ah, Dialah (Tuhan) Yang Maha⟦benar dan apa saja yang mereka seru selain Dia itulah yang batil. Sesungguhnya Allah, Dialah Yang Mahatinggi lagi Mahab⟧esar. |
| 22:63 | …jau? Sesungguhnya Allah Maha⟦ Lembut lagi Maha T⟧eliti. | …jau? Sesungguhnya Allah Maha⟦lembut lagi Mahat⟧eliti. |
| 22:64 | …uhnya Allah benar-benar Maha⟦ K⟧aya lagi Maha Terpuji. | …uhnya Allah benar-benar Maha⟦k⟧aya lagi Maha Terpuji. |
| 22:70 | …h terdapat dalam Kitab (Lauh⟦ulm⟧ahfuz). Sesungguhnya yang de… | …h terdapat dalam Kitab (Lauh⟦ M⟧ahfuz). Sesungguhnya yang de… |
| 22:74 | …uhnya Allah benar-benar Maha⟦ Kuat lagi Maha P⟧erkasa. | …uhnya Allah benar-benar Maha⟦kuat lagi Mahap⟧erkasa. |
| 23:8 | …hara amanat dan janji mereka⟦⟧ | …hara amanat dan janji mereka⟦.⟧ |
| 23:9 | ⟦serta o⟧rang-orang yang memelihara s… | ⟦O⟧rang-orang yang memelihara s… |
| 23:14 | … yang (berbentuk) lain. Maha⟦ S⟧uci Allah sebaik-baik pencip… | … yang (berbentuk) lain. Maha⟦s⟧uci Allah sebaik-baik pencip… |
| 23:18 | …i dan sesungguhnya Kami Maha⟦ K⟧uasa melenyapkannya. | …i dan sesungguhnya Kami Maha⟦k⟧uasa melenyapkannya. |
| 23:51 | …) yang baik-baik dan beramal⟦⟧salehlah. Sesungguhnya Aku M… | …) yang baik-baik dan beramal⟦ ⟧salehlah. Sesungguhnya Aku M… |
| 23:56 | …a mereka? (Tidaklah demikian⟦,)⟧ tetapi mereka tidak menyada… | …a mereka? (Tidaklah demikian⟦),⟧ tetapi mereka tidak menyada… |
| 23:91 | …kan sebagian yang lain. Maha⟦ S⟧uci Allah dari apa yang mere… | …kan sebagian yang lain. Maha⟦s⟧uci Allah dari apa yang mere… |
| 23:92 | …g gaib dan yang tampak. Maha⟦ T⟧inggi (Allah) dari apa yang … | …g gaib dan yang tampak. Maha⟦t⟧inggi (Allah) dari apa yang … |
| 23:116 | Maha⟦ T⟧inggi Allah, Raja yang seben… | Maha⟦t⟧inggi Allah, Raja yang seben… |
| 24:2 | …riman kepada Allah dan hari ⟦Akhir⟧. Hendaklah (pelaksanaan) hu… | …riman kepada Allah dan hari ⟦Kemudian⟧. Hendaklah (pelaksanaan) hu… |
| 24:10 | …aha Penerima Tobat lagi Maha⟦ B⟧ijaksana, (niscaya kamu akan… | …aha Penerima Tobat lagi Maha⟦b⟧ijaksana, (niscaya kamu akan… |
| 24:16 | … kita membicarakan ini. Maha⟦ S⟧uci Engkau. Ini adalah keboh… | … kita membicarakan ini. Maha⟦s⟧uci Engkau. Ini adalah keboh… |
| 24:18 | …ah Maha Mengetahui lagi Maha⟦ B⟧ijaksana. | …ah Maha Mengetahui lagi Maha⟦b⟧ijaksana. |
| 24:25 | …ahwa sesungguhnya Allah Maha⟦ B⟧enar lagi Maha Menjelaskan. | …ahwa sesungguhnya Allah Maha⟦b⟧enar lagi Maha Menjelaskan. |
| 24:30 | …eka. Sesungguhnya Allah Maha⟦ T⟧eliti terhadap apa yang mere… | …eka. Sesungguhnya Allah Maha⟦t⟧eliti terhadap apa yang mere… |
| 24:32 | …ngan karunia-Nya. Allah Maha⟦ L⟧uas (pemberian-Nya) lagi Mah… | …ngan karunia-Nya. Allah Maha⟦l⟧uas (pemberian-Nya) lagi Mah… |
| 24:45 | …aki. Sesungguhnya Allah Maha⟦ K⟧uasa atas segala sesuatu. | …aki. Sesungguhnya Allah Maha⟦k⟧uasa atas segala sesuatu. |
| 24:53 | …aik. Sesungguhnya Allah Maha⟦ T⟧eliti terhadap apa yang kamu… | …aik. Sesungguhnya Allah Maha⟦t⟧eliti terhadap apa yang kamu… |
| 24:58 | …ah Maha Mengetahui lagi Maha⟦ B⟧ijaksana. | …ah Maha Mengetahui lagi Maha⟦b⟧ijaksana. |
| 24:59 | …ah Maha Mengetahui lagi Maha⟦ B⟧ijaksana. | …ah Maha Mengetahui lagi Maha⟦b⟧ijaksana. |
| 25:1 | Maha ⟦ber⟧limpah anugerah (Allah) yang… | Maha ⟦me⟧limpah anugerah (Allah) yang… |
| 25:10 | Maha ⟦ber⟧limpah anugerah (Allah) yang… | Maha ⟦me⟧limpah anugerah (Allah) yang… |
| 25:18 | …isembah itu) menjawab, “Maha⟦ S⟧uci Engkau. Tidaklah pantas … | …isembah itu) menjawab, “Maha⟦s⟧uci Engkau. Tidaklah pantas … |
| 25:54 | …endaan). Tuhanmu adalah Maha⟦ K⟧uasa. | …endaan). Tuhanmu adalah Maha⟦k⟧uasa. |
| 25:58 | …lah kepada (Allah) Yang Maha⟦ H⟧idup yang tidak mati dan ber… | …lah kepada (Allah) Yang Maha⟦h⟧idup yang tidak mati dan ber… |
| 25:59 | …a bersemayam di atas ʻArasy.⟦⟧ (Dialah) Yang Maha Pengasih… | …a bersemayam di atas ʻArasy.⟦535])⟧ (Dialah) Yang Maha Pengasih… |
| 25:61 | Maha ⟦M⟧emberkahi (Allah) yang menja… | Maha ⟦m⟧emberkahi (Allah) yang menja… |
| 26:9 | …Dialah yang benar-benar Maha⟦ P⟧erkasa lagi Maha Penyayang. | …Dialah yang benar-benar Maha⟦p⟧erkasa lagi Maha Penyayang. |
| 26:68 | …Dialah yang benar-benar Maha⟦ P⟧erkasa lagi Maha Penyayang. | …Dialah yang benar-benar Maha⟦p⟧erkasa lagi Maha Penyayang. |
| 26:104 | …Dialah yang benar-benar Maha⟦ P⟧erkasa lagi Maha Penyayang. | …Dialah yang benar-benar Maha⟦p⟧erkasa lagi Maha Penyayang. |
| 26:122 | …Dialah yang benar-benar Maha⟦ P⟧erkasa lagi Maha Penyayang. | …Dialah yang benar-benar Maha⟦p⟧erkasa lagi Maha Penyayang. |
| 26:140 | …Dialah yang benar-benar Maha⟦ P⟧erkasa lagi Maha Penyayang. | …Dialah yang benar-benar Maha⟦p⟧erkasa lagi Maha Penyayang. |
| 26:159 | …Dialah yang benar-benar Maha⟦ P⟧erkasa lagi Maha Penyayang. | …Dialah yang benar-benar Maha⟦p⟧erkasa lagi Maha Penyayang. |
| 26:175 | …Dialah yang benar-benar Maha⟦ P⟧erkasa lagi Maha Penyayang. | …Dialah yang benar-benar Maha⟦p⟧erkasa lagi Maha Penyayang. |
| 26:191 | …Dialah yang benar-benar Maha⟦ P⟧erkasa lagi Maha Penyayang. | …Dialah yang benar-benar Maha⟦p⟧erkasa lagi Maha Penyayang. |
| 26:217 | …lah kepada (Allah) Yang Maha⟦ P⟧erkasa lagi Maha Penyayang. | …lah kepada (Allah) Yang Maha⟦p⟧erkasa lagi Maha Penyayang. |
| 27:6 | … dari sisi (Allah) Yang Maha⟦ B⟧ijaksana lagi Maha Mengetahu… | … dari sisi (Allah) Yang Maha⟦b⟧ijaksana lagi Maha Mengetahu… |
| 27:8 | …tarnya telah diberkahi. Maha⟦ S⟧uci Allah, Tuhan semesta ala… | …tarnya telah diberkahi. Maha⟦s⟧uci Allah, Tuhan semesta ala… |
| 27:9 | …a Aku adalah Allah Yang Maha⟦ Perkasa lagi Maha B⟧ijaksana. | …a Aku adalah Allah Yang Maha⟦perkasa lagi Mahab⟧ijaksana. |
| 27:40 | …ka sesungguhnya Tuhanku Maha⟦ Kaya lagi Maha M⟧ulia.” | …ka sesungguhnya Tuhanku Maha⟦kaya lagi Maham⟧ulia.” |
| 27:54 | …mu mengetahui (kekejiannya)?⟦⟧ | …mu mengetahui (kekejiannya)?⟦”⟧ |
| 27:63 | …n (lain) bersama Allah? Maha⟦ T⟧inggi Allah terhadap apa yan… | …n (lain) bersama Allah? Maha⟦t⟧inggi Allah terhadap apa yan… |
| 27:75 | …dalam kitab yang nyata (Lauh⟦ulm⟧ahfuz). | …dalam kitab yang nyata (Lauh⟦ M⟧ahfuz). |
| 27:78 | …utusan-Nya. Dialah Yang Maha⟦ P⟧erkasa lagi Maha Mengetahui. | …utusan-Nya. Dialah Yang Maha⟦p⟧erkasa lagi Maha Mengetahui. |
| 27:88 | …purna. Sesungguhnya Dia Maha⟦ T⟧eliti terhadap apa yang kamu… | …purna. Sesungguhnya Dia Maha⟦t⟧eliti terhadap apa yang kamu… |
| 28:47 | …k akan ada rasul yang diutus⟦.⟧) | …k akan ada rasul yang diutus⟦⟧) |
| 28:68 | …da pilihan bagi mereka. Maha⟦ S⟧uci Allah dan Maha Tinggi Di… | …da pilihan bagi mereka. Maha⟦s⟧uci Allah dan Maha Tinggi Di… |
| 28:77 | …n bagianmu di dunia. Berbuat⟦⟧baiklah (kepada orang lain) … | …n bagianmu di dunia. Berbuat⟦ ⟧baiklah (kepada orang lain) … |
| 29:6 | …uhnya Allah benar-benar Maha⟦ K⟧aya (tidak memerlukan suatu … | …uhnya Allah benar-benar Maha⟦k⟧aya (tidak memerlukan suatu … |
| 29:10 | …a itu seperti siksaan Allah.⟦⟧ Akan tetapi, jika datang pe… | …a itu seperti siksaan Allah.⟦[570])⟧ Akan tetapi, jika datang pe… |
| 29:20 | …ak). Sesungguhnya Allah Maha⟦ K⟧uasa atas segala sesuatu. | …ak). Sesungguhnya Allah Maha⟦k⟧uasa atas segala sesuatu. |
| 29:26 | …esungguhnya Dialah Yang Maha⟦ Perkasa lagi Maha B⟧ijaksana.” | …esungguhnya Dialah Yang Maha⟦perkasa lagi Mahab⟧ijaksana.” |
| 29:42 | …selain Dia. Dialah Yang Maha⟦ Perkasa lagi Maha B⟧ijaksana. | …selain Dia. Dialah Yang Maha⟦perkasa lagi Mahab⟧ijaksana. |
| 30:3 | di negeri yang terdekat⟦ ⟧dan mereka setelah kekalahan… | di negeri yang terdekat⟦⟧dan mereka setelah kekalahan… |
| 30:5 | …yang Dia kehendaki. Dia Maha⟦ P⟧erkasa lagi Maha Penyayang. | …yang Dia kehendaki. Dia Maha⟦p⟧erkasa lagi Maha Penyayang. |
| 30:27 | …an di bumi. Dialah Yang Maha⟦ Perkasa lagi Maha B⟧ijaksana. | …an di bumi. Dialah Yang Maha⟦perkasa lagi Mahab⟧ijaksana. |
| 30:40 | …uatu yang demikian itu? Maha⟦ Suci dan Maha T⟧inggi Dia dari apa yang mere… | …uatu yang demikian itu? Maha⟦suci dan Mahat⟧inggi Dia dari apa yang mere… |
| 30:50 | …ng yang telah mati. Dia Maha⟦ K⟧uasa atas segala sesuatu. | …ng yang telah mati. Dia Maha⟦k⟧uasa atas segala sesuatu. |
| 30:54 | …ia Maha Mengetahui lagi Maha⟦ K⟧uasa. | …ia Maha Mengetahui lagi Maha⟦k⟧uasa. |
| 31:9 | …i Allah yang benar. Dia Maha⟦ Perkasa lagi Maha B⟧ijaksana. | …i Allah yang benar. Dia Maha⟦perkasa lagi Mahab⟧ijaksana. |
| 31:12 | …ur), sesungguhnya Allah Maha⟦ K⟧aya lagi Maha Terpuji.” | …ur), sesungguhnya Allah Maha⟦k⟧aya lagi Maha Terpuji.” |
| 31:16 | …an). Sesungguhnya Allah Maha⟦ Lembut lagi Maha T⟧eliti. | …an). Sesungguhnya Allah Maha⟦lembut lagi Mahat⟧eliti. |
| 31:26 | …ungguhnya Allahlah Yang Maha⟦ K⟧aya lagi Maha Terpuji. | …ungguhnya Allahlah Yang Maha⟦k⟧aya lagi Maha Terpuji. |
| 31:27 | …ya). Sesungguhnya Allah Maha⟦ Perkasa lagi Maha B⟧ijaksana. | …ya). Sesungguhnya Allah Maha⟦perkasa lagi Mahab⟧ijaksana. |
| 31:29 | …hwa) sesungguhnya Allah Maha⟦ T⟧eliti terhadap apa yang kamu… | …hwa) sesungguhnya Allah Maha⟦t⟧eliti terhadap apa yang kamu… |
| 31:30 | …ungguhnya Allahlah Yang Maha⟦ Tinggi lagi Maha B⟧esar. | …ungguhnya Allahlah Yang Maha⟦tinggi lagi Mahab⟧esar. |
| 31:34 | …ah Maha Mengetahui lagi Maha⟦ T⟧eliti. | …ah Maha Mengetahui lagi Maha⟦t⟧eliti. |
| 32:6 | …ib dan yang nyata, Yang Maha⟦ P⟧erkasa lagi Maha Penyayang. | …ib dan yang nyata, Yang Maha⟦p⟧erkasa lagi Maha Penyayang. |
| 32:12 | ⟦S⟧ekiranya kamu melihat orang-… | ⟦Jika s⟧ekiranya kamu melihat orang-… |
| 33:1 | …ah Maha Mengetahui lagi Maha⟦ B⟧ijaksana. | …ah Maha Mengetahui lagi Maha⟦b⟧ijaksana. |
| 33:2 | …amu. Sesungguhnya Allah Maha⟦ T⟧eliti terhadap apa yang kamu… | …amu. Sesungguhnya Allah Maha⟦t⟧eliti terhadap apa yang kamu… |
| 33:25 | … dari peperangan. Allah Maha⟦ Kuat lagi Maha P⟧erkasa. | … dari peperangan. Allah Maha⟦kuat lagi Mahap⟧erkasa. |
| 33:27 | …belum kamu injak. Allah Maha⟦ K⟧uasa terhadap segala sesuatu… | …belum kamu injak. Allah Maha⟦k⟧uasa terhadap segala sesuatu… |
| 33:34 | …mu). Sesungguhnya Allah Maha⟦ Lembut lagi Maha T⟧eliti. | …mu). Sesungguhnya Allah Maha⟦lembut lagi Mahat⟧eliti. |
| 34:1 | …di akhirat. Dialah Yang Maha⟦ Bijaksana lagi Maha T⟧eliti. | …di akhirat. Dialah Yang Maha⟦bijaksana lagi Mahat⟧eliti. |
| 34:3 | …dalam kitab yang jelas (Lauh⟦ulm⟧ahfuz).” | …dalam kitab yang jelas (Lauh⟦ M⟧ahfuz).” |
| 34:6 | …k ke jalan (Allah) Yang Maha⟦ P⟧erkasa lagi Maha Terpuji. | …k ke jalan (Allah) Yang Maha⟦p⟧erkasa lagi Maha Terpuji. |
| 34:8 | …), tetapi orang-orang yang t⟦id⟧ak beriman kepada akhirat it… | …), tetapi orang-orang yang t⟦⟧ak beriman kepada akhirat it… |
| 34:15 | Sungguh, pada ⟦(kaum)⟧ Saba’ benar-benar ada suatu… | Sungguh, pada ⟦kaum⟧ Saba’ benar-benar ada suatu… |
| 34:16 | …n kepada mereka banjir besar⟦⟧ dan Kami ganti kedua kebun … | …n kepada mereka banjir besar⟦624])⟧ dan Kami ganti kedua kebun … |
| 34:23 | …Kebenaran.” Dialah Yang Maha⟦ Tinggi lagi Maha B⟧esar. | …Kebenaran.” Dialah Yang Maha⟦tinggi lagi Mahab⟧esar. |
| 34:27 | …tapi, Dialah Allah Yang Maha⟦ Perkasa lagi Maha B⟧ijaksana.” | …tapi, Dialah Allah Yang Maha⟦perkasa lagi Mahab⟧ijaksana.” |
| 34:41 | Malaikat menjawab, “Maha⟦ S⟧uci Engkau. Engkaulah pelind… | Malaikat menjawab, “Maha⟦s⟧uci Engkau. Engkaulah pelind… |
| 34:50 | …Dia Maha Mendengar lagi Maha⟦ D⟧ekat.” | …Dia Maha Mendengar lagi Maha⟦d⟧ekat.” |
| 35:1 | …aki. Sesungguhnya Allah Maha⟦ K⟧uasa atas segala sesuatu. | …aki. Sesungguhnya Allah Maha⟦k⟧uasa atas segala sesuatu. |
| 35:2 | …epaskannya. Dialah Yang Maha⟦ Perkasa lagi Maha B⟧ijaksana. | …epaskannya. Dialah Yang Maha⟦perkasa lagi Mahab⟧ijaksana. |
| 35:11 | …itetapkan) dalam Kitab (Lauh⟦ulm⟧ahfuz). Sesungguhnya yang de… | …itetapkan) dalam Kitab (Lauh⟦ M⟧ahfuz). Sesungguhnya yang de… |
| 35:14 | …erikan oleh Allah) Yang Maha⟦ T⟧eliti. | …erikan oleh Allah) Yang Maha⟦t⟧eliti. |
| 35:15 | …Allah. Hanya Allah Yang Maha⟦ K⟧aya lagi Maha Terpuji. | …Allah. Hanya Allah Yang Maha⟦k⟧aya lagi Maha Terpuji. |
| 35:28 | …ama. Sesungguhnya Allah Maha⟦ P⟧erkasa lagi Maha Pengampun. | …ama. Sesungguhnya Allah Maha⟦p⟧erkasa lagi Maha Pengampun. |
| 35:44 | …ia Maha Mengetahui lagi Maha⟦ K⟧uasa. | …ia Maha Mengetahui lagi Maha⟦k⟧uasa. |
| 36:5 | …unkan oleh (Allah) Yang Maha⟦ P⟧erkasa lagi Maha Penyayang, | …unkan oleh (Allah) Yang Maha⟦p⟧erkasa lagi Maha Penyayang, |
| 36:12 | …kitab induk yang nyata (Lauh⟦ulm⟧ahfuz). | …kitab induk yang nyata (Lauh⟦ M⟧ahfuz). |
| 36:22 | …yalah kamu akan dikembalikan⟦?⟧ | …yalah kamu akan dikembalikan⟦.⟧ |
| 36:31 | …ka yang telah Kami binasakan⟦?⟧ Mereka (setelah binasa) tid… | …ka yang telah Kami binasakan⟦.⟧ Mereka (setelah binasa) tid… |
| 36:36 | Maha⟦ S⟧uci (Allah) yang telah menci… | Maha⟦s⟧uci (Allah) yang telah menci… |
| 36:38 | … ketetapan (Allah) Yang Maha⟦ P⟧erkasa lagi Maha Mengetahui. | … ketetapan (Allah) Yang Maha⟦p⟧erkasa lagi Maha Mengetahui. |
| 36:69 | …ran dan Al-Qur’an yang jelas⟦⟧ | …ran dan Al-Qur’an yang jelas⟦,⟧ |
| 36:83 | Maka, Maha⟦ S⟧uci (Allah) yang di tangan-N… | Maka, Maha⟦s⟧uci (Allah) yang di tangan-N… |
| 37:35 | … ilāha illallāh” (Tidak ada ⟦tuhan⟧ selain Allah), mereka menyo… | … ilāha illallāh” (Tidak ada ⟦Tuhan yang wajib disembah⟧ selain Allah), mereka menyo… |
| 37:100 | ⟦100. ⟧(Ibrahim berdoa,) “Ya Tuhank… | ⟦⟧(Ibrahim berdoa,) “Ya Tuhank… |
| 37:149 | (Wahai Nabi Muhammad⟦,)⟧ tanyalah mereka (orang-oran… | (Wahai Nabi Muhammad⟦),⟧ tanyalah mereka (orang-oran… |
| 37:159 | Maha⟦ S⟧uci Allah dari apa yang mere… | Maha⟦s⟧uci Allah dari apa yang mere… |
| 37:164 | (Malaikat berkata⟦,)⟧ “Tidak satu pun di antara k… | (Malaikat berkata⟦),⟧ “Tidak satu pun di antara k… |
| 37:180 | Maha⟦ S⟧uci Tuhanmu, Tuhan pemilik k… | Maha⟦s⟧uci Tuhanmu, Tuhan pemilik k… |
| 37:182 | Segala puji bagi Allah⟦,⟧ Tuhan semesta alam. | Segala puji bagi Allah⟦⟧ Tuhan semesta alam. |
| 38:1 | Ṣād⟦.⟧ demi Al-Qur’an yang mengand… | Ṣād⟦,⟧ demi Al-Qur’an yang mengand… |
| 38:6 | Lalu⟦,⟧ pergilah pemimpin-pemimpin … | Lalu⟦⟧ pergilah pemimpin-pemimpin … |
| 38:9 | …aan rahmat Tuhanmu Yang Maha⟦ P⟧erkasa lagi Maha Pemberi? | …aan rahmat Tuhanmu Yang Maha⟦p⟧erkasa lagi Maha Pemberi? |
| 38:36 | …kan kepadanya angin yang ber⟦⟧embus dengan baik menurut pe… | …kan kepadanya angin yang ber⟦h⟧embus dengan baik menurut pe… |
| 38:66 | …i antara keduanya, Yang Maha⟦ P⟧erkasa lagi Maha Pengampun.” | …i antara keduanya, Yang Maha⟦p⟧erkasa lagi Maha Pengampun.” |
| 39:1 | …erasal) dari Allah Yang Maha⟦ Perkasa lagi Maha B⟧ijaksana. | …erasal) dari Allah Yang Maha⟦perkasa lagi Mahab⟧ijaksana. |
| 39:4 | … apa yang Dia ciptakan. Maha⟦ S⟧uci Dia. Dialah Allah Yang M… | … apa yang Dia ciptakan. Maha⟦s⟧uci Dia. Dialah Allah Yang M… |
| 39:5 | …Ketahuilah, Dialah Yang Maha⟦ P⟧erkasa lagi Maha Pengampun. | …Ketahuilah, Dialah Yang Maha⟦p⟧erkasa lagi Maha Pengampun. |
| 39:37 | …tkannya. Bukankah Allah Maha⟦ P⟧erkasa lagi Maha Memiliki (k… | …tkannya. Bukankah Allah Maha⟦p⟧erkasa lagi Maha Memiliki (k… |
| 39:54 | … kepada Tuhanmu dan berserah⟦⟧dirilah kepada-Nya sebelum d… | … kepada Tuhanmu dan berserah⟦ ⟧dirilah kepada-Nya sebelum d… |
| 39:67 | …engan tangan kanan-Nya. Maha⟦ Suci dan Maha T⟧inggi Dia dari apa yang mere… | …engan tangan kanan-Nya. Maha⟦suci dan Mahat⟧inggi Dia dari apa yang mere… |
| 40:2 | …an) ini dari Allah Yang Maha⟦ P⟧erkasa lagi Maha Mengetahui. | …an) ini dari Allah Yang Maha⟦p⟧erkasa lagi Maha Mengetahui. |
| 40:8 | …ngguhnya Engkaulah Yang Maha⟦ Perkasa lagi Maha B⟧ijaksana. | …ngguhnya Engkaulah Yang Maha⟦perkasa lagi Mahab⟧ijaksana. |
| 40:12 | …ni) ada pada Allah Yang Maha⟦ Tinggi lagi Maha B⟧esar.” | …ni) ada pada Allah Yang Maha⟦tinggi lagi Mahab⟧esar.” |
| 40:15 | (Dialah) Yang Maha⟦ T⟧inggi derajat-Nya, yang memi… | (Dialah) Yang Maha⟦t⟧inggi derajat-Nya, yang memi… |
| 40:22 | …ereka. Sesungguhnya Dia Maha⟦ Kuat lagi Maha K⟧eras hukuman-Nya. | …ereka. Sesungguhnya Dia Maha⟦kuat lagi Mahak⟧eras hukuman-Nya. |
| 40:42 | …u (beriman) kepada Yang Maha⟦ P⟧erkasa lagi Maha Pengampun. | …u (beriman) kepada Yang Maha⟦p⟧erkasa lagi Maha Pengampun. |
| 40:64 | …ikianlah Allah Tuhanmu. Maha⟦ S⟧uci Allah, Tuhan semesta ala… | …ikianlah Allah Tuhanmu. Maha⟦s⟧uci Allah, Tuhan semesta ala… |
| 41:12 | Lalu, Dia menjadikan⟦nya tujuh langit dalam dua masa dan pada setiap langit Dia mewahyukan urusan masing-masing. Kemudian langit yang paling dekat (dengan bumi), Kami hiasi dengan bintang-bintang sebagai penjagaan (dari setan). Demikianlah ketetapan (Allah) Yang Maha P⟧erkasa lagi Maha Mengetahui. | Lalu, Dia menjadikan⟦-Nya tujuh langit dalam dua masa dan pada setiap langit Dia mewahyukan urusan masing-masing. Kemudian langit yang paling dekat (dengan bumi), Kami hiasi dengan bintang-bintang sebagai penjagaan (dari setan). Demikianlah ketetapan (Allah) Yang Mahap⟧erkasa lagi Maha Mengetahui. |
| 41:26 | … dapat mengalahkan (mereka).⟦"⟧ | … dapat mengalahkan (mereka).⟦”⟧ |
| 41:38 | …ggan bersujud kepada-Nya), m⟦⟧ereka (malaikat) yang (berad… | …ggan bersujud kepada-Nya), m⟦aka m⟧ereka (malaikat) yang (berad… |
| 41:39 | … mati. Sesungguhnya Dia Maha⟦ K⟧uasa atas segala sesuatu. | … mati. Sesungguhnya Dia Maha⟦k⟧uasa atas segala sesuatu. |
| 41:42 | …urunkan dari Tuhan Yang Maha⟦ B⟧ijaksana lagi Maha Terpuji. | …urunkan dari Tuhan Yang Maha⟦b⟧ijaksana lagi Maha Terpuji. |
| 42:1 | Ḥā Mīm⟦.⟧ | Ḥā Mīm⟦⟧ |
| 42:3 | Demikianlah Allah Yang Maha⟦ Perkasa lagi Maha B⟧ijaksana menurunkan wahyu ke… | Demikianlah Allah Yang Maha⟦perkasa lagi Mahab⟧ijaksana menurunkan wahyu ke… |
| 42:4 | …i bumi. Dialah Zat Yang Maha⟦ Tinggi lagi Maha A⟧gung. | …i bumi. Dialah Zat Yang Maha⟦tinggi lagi Mahaa⟧gung. |
| 42:9 | …rang-orang mati dan Dia Maha⟦ K⟧uasa atas segala sesuatu. | …rang-orang mati dan Dia Maha⟦k⟧uasa atas segala sesuatu. |
| 42:19 | Allah Maha⟦ Lembut terhadap hamba-hamba-Nya. Dia memberi rezeki kepada siapa yang Dia kehendaki. Dia Maha Kuat lagi Maha P⟧erkasa. | Allah Maha⟦lembut terhadap hamba-hamba-Nya. Dia memberi rezeki kepada siapa yang Dia kehendaki. Dia Mahakuat lagi Mahap⟧erkasa. |
| 42:27 | …entu). Sesungguhnya Dia Maha⟦ T⟧eliti lagi Maha Melihat (kea… | …entu). Sesungguhnya Dia Maha⟦t⟧eliti lagi Maha Melihat (kea… |
| 42:29 | …rkan pada keduanya. Dia Maha⟦ K⟧uasa mengumpulkan semuanya a… | …rkan pada keduanya. Dia Maha⟦k⟧uasa mengumpulkan semuanya a… |
| 42:50 | …ia Maha Mengetahui lagi Maha⟦ K⟧uasa. | …ia Maha Mengetahui lagi Maha⟦k⟧uasa. |
| 42:51 | …ndaki. Sesungguhnya Dia Maha⟦ Tinggi lagi Maha B⟧ijaksana. | …ndaki. Sesungguhnya Dia Maha⟦tinggi lagi Mahab⟧ijaksana. |
| 43:4 | …a di dalam Ummul Kitāb (Lauh⟦ulm⟧ahfuz) di sisi Kami, benar-b… | …a di dalam Ummul Kitāb (Lauh⟦ M⟧ahfuz) di sisi Kami, benar-b… |
| 43:9 | …akannya adalah Zat Yang Maha⟦ P⟧erkasa lagi Maha Mengetahui. | …akannya adalah Zat Yang Maha⟦p⟧erkasa lagi Maha Mengetahui. |
| 43:13 | …hanmu dan mengucapkan, “Maha⟦ S⟧uci Zat yang telah menundukk… | …hanmu dan mengucapkan, “Maha⟦s⟧uci Zat yang telah menundukk… |
| 43:34 | ⟦B⟧agi rumah-rumah mereka (Kami… | ⟦Dan, b⟧agi rumah-rumah mereka (Kami… |
| 43:35 | ⟦⟧(Kami buatkan pula) perhiasa… | ⟦Dan, ⟧(Kami buatkan pula) perhiasa… |
| 43:47 | …ami, seketika itu mereka men⟦t⟧ertawakannya. | …ami, seketika itu mereka men⟦⟧ertawakannya. |
| 43:60 | …gantimu di bumi secara turun⟦-⟧temurun. | …gantimu di bumi secara turun⟦ ⟧temurun. |
| 43:82 | Maha⟦ S⟧uci Tuhan pemilik langit dan… | Maha⟦s⟧uci Tuhan pemilik langit dan… |
| 43:84 | …h) di bumi. Dialah Yang Maha⟦ B⟧ijaksana lagi Maha Mengetahu… | …h) di bumi. Dialah Yang Maha⟦b⟧ijaksana lagi Maha Mengetahu… |
| 43:85 | Maha⟦ B⟧erkah (Allah) yang memiliki … | Maha⟦b⟧erkah (Allah) yang memiliki … |
| 44:3 | Sesungguhnya Kami (mulai⟦)⟧ menurunkannya pada malam ya… | Sesungguhnya Kami (mulai⟦⟧ menurunkannya pada malam ya… |
| 44:37 | …nya mereka adalah para pendu⟦rhak⟧a. | …nya mereka adalah para pendu⟦st⟧a. |
| 44:42 | …esungguhnya Dialah Yang Maha⟦ P⟧erkasa lagi Maha Penyayang. | …esungguhnya Dialah Yang Maha⟦p⟧erkasa lagi Maha Penyayang. |
| 45:2 | …erasal) dari Allah Yang Maha⟦ Perkasa lagi Maha B⟧ijaksana. | …erasal) dari Allah Yang Maha⟦perkasa lagi Mahab⟧ijaksana. |
| 45:37 | …t dan bumi. Dialah Yang Maha⟦ Perkasa lagi Maha B⟧ijaksana. | …t dan bumi. Dialah Yang Maha⟦perkasa lagi Mahab⟧ijaksana. |
| 46:1 | Ḥā⟦⟧Mīm. | Ḥā⟦ ⟧Mīm. |
| 46:2 | …erasal) dari Allah Yang Maha⟦ Perkasa lagi Maha B⟧ijaksana. | …erasal) dari Allah Yang Maha⟦perkasa lagi Mahab⟧ijaksana. |
| 46:3 | …ali dengan hak dan dalam wak⟦⟧yang ditentukan. Namun demik… | …ali dengan hak dan dalam wak⟦tu ⟧yang ditentukan. Namun demik… |
| 46:10 | … Al-Qur’an lalu dia beriman,⟦⟧sedangkan kamu menyombongkan… | … Al-Qur’an lalu dia beriman,⟦ ⟧sedangkan kamu menyombongkan… |
| 46:33 | …ikian. Sesungguhnya Dia Maha⟦ K⟧uasa atas segala sesuatu. | …ikian. Sesungguhnya Dia Maha⟦k⟧uasa atas segala sesuatu. |
| 47:25 | … orang-orang yang berbalik (⟦pada kekufu⟧ran) setelah petunjuk itu je… | … orang-orang yang berbalik (⟦kepada kekafi⟧ran) setelah petunjuk itu je… |
| 47:31 | ⟦. ⟧Sungguh, Kami benar-benar ak… | ⟦⟧Sungguh, Kami benar-benar ak… |
| 47:38 | … sendiri. Allahlah Yang Maha⟦ K⟧aya dan kamulah yang fakir. … | … sendiri. Allahlah Yang Maha⟦k⟧aya dan kamulah yang fakir. … |
| 48:4 | …ah Maha Mengetahui lagi Maha⟦ B⟧ijaksana. | …ah Maha Mengetahui lagi Maha⟦b⟧ijaksana. |
| 48:7 | … langit dan bumi. Allah Maha⟦ Perkasa lagi Maha B⟧ijaksana. | … langit dan bumi. Allah Maha⟦perkasa lagi Mahab⟧ijaksana. |
| 48:11 | …t bagimu? Bahkan, Allah Maha⟦ T⟧eliti terhadap apa yang kamu… | …t bagimu? Bahkan, Allah Maha⟦t⟧eliti terhadap apa yang kamu… |
| 48:13 | …kepada Allah dan Rasul-Nya, ⟦⟧sesungguhnya Kami telah meny… | …kepada Allah dan Rasul-Nya, ⟦maka ⟧sesungguhnya Kami telah meny… |
| 48:19 | …pat mereka ambil. Allah Maha⟦ Perkasa lagi Maha B⟧ijaksana. | …pat mereka ambil. Allah Maha⟦perkasa lagi Mahab⟧ijaksana. |
| 48:20 | …ampasan perang) ini untukmu.⟦[⟧ Dia menahan tangan (mencega… | …ampasan perang) ini untukmu.⟦⟧ Dia menahan tangan (mencega… |
| 48:21 | …lah menguasainya. Allah Maha⟦ K⟧uasa atas segala sesuatu. | …lah menguasainya. Allah Maha⟦k⟧uasa atas segala sesuatu. |
| 49:7 | …i, Allah menjadikanmu cinta ⟦pada keimanan dan menjadikan (iman) itu indah dalam hatimu serta menjadikanmu benci pada kekufu⟧ran, kefasikan, dan kemaksia… | …i, Allah menjadikanmu cinta ⟦kepada keimanan dan menjadikan (iman) itu indah dalam hatimu serta menjadikanmu benci kepada kekafi⟧ran, kefasikan, dan kemaksia… |
| 49:8 | …ah Maha Mengetahui lagi Maha⟦ Bijaksana⟧ | …ah Maha Mengetahui lagi Maha⟦bijaksana.⟧ |
| 49:13 | …ah Maha Mengetahui lagi Maha⟦ T⟧eliti. | …ah Maha Mengetahui lagi Maha⟦t⟧eliti. |
| 50:19 | … itu) datanglah sakratulmaut⟦⟧dengan sebenar-benarnya. Itu… | … itu) datanglah sakratulmaut⟦ ⟧dengan sebenar-benarnya. Itu… |
| 51:30 | …esungguhnya Dialah Yang Maha⟦ B⟧ijaksana lagi Maha Mengetahu… | …esungguhnya Dialah Yang Maha⟦b⟧ijaksana lagi Maha Mengetahu… |
| 51:37 | …n suatu tanda (kebesaran-Nya⟦⟧ di (negeri) itu bagi orang-… | …n suatu tanda (kebesaran-Nya⟦)⟧ di (negeri) itu bagi orang-… |
| 52:28 | …uhnya hanya Dialah Yang Maha⟦ L⟧uas kebajikan-Nya lagi Maha … | …uhnya hanya Dialah Yang Maha⟦l⟧uas kebajikan-Nya lagi Maha … |
| 52:43 | …yai tuhan selain Allah? Maha⟦ S⟧uci Allah dari apa yang mere… | …yai tuhan selain Allah? Maha⟦s⟧uci Allah dari apa yang mere… |
| 53:25 | ⟦(⟧Tidak!) Milik Allahlah kehid… | ⟦⟧Tidak!) Milik Allahlah kehid… |
| 53:32 | …l. Sesungguhnya Tuhanmu Maha⟦ L⟧uas ampunan-Nya. Dia lebih m… | …l. Sesungguhnya Tuhanmu Maha⟦l⟧uas ampunan-Nya. Dia lebih m… |
| 53:49 | …ng memiliki) bintang Syi‘ra,⟦⟧ | …ng memiliki) bintang Syi‘ra,⟦704])⟧ |
| 53:54 | lalu Dia menimbuninya⟦⟧dengan apa yang menimpanya. | lalu Dia menimbuninya⟦ ⟧dengan apa yang menimpanya. |
| 53:60 | Kamu men⟦t⟧ertawakan dan tidak menangis… | Kamu men⟦⟧ertawakan dan tidak menangis… |
| 54:42 | …engan azab (Tuhan) Yang Maha⟦ Perkasa lagi Maha K⟧uasa. | …engan azab (Tuhan) Yang Maha⟦perkasa lagi Mahak⟧uasa. |
| 54:53 | …(semuanya) tertulis (di Lauh⟦ulm⟧ahfuz). | …(semuanya) tertulis (di Lauh⟦ M⟧ahfuz). |
| 54:55 | …angi di sisi Tuhan Yang Maha⟦ K⟧uasa. | …angi di sisi Tuhan Yang Maha⟦k⟧uasa. |
| 55:18 | ⟦.⟧Maka, nikmat Tuhanmu manakah… | ⟦⟧Maka, nikmat Tuhanmu manakah… |
| 55:39 | …idak ditanya tentang dosanya⟦⟧ | …idak ditanya tentang dosanya⟦.⟧ |
| 55:78 | Maha⟦ B⟧erkah nama Tuhanmu Pemilik k… | Maha⟦b⟧erkah nama Tuhanmu Pemilik k… |
| 56:38 | (diperuntukkan)⟦⟧bagi golongan kanan, | (diperuntukkan)⟦ ⟧bagi golongan kanan, |
| 56:45 | …ungguhnya mereka sebelum itu⟦⟧hidup bermewah-mewah. | …ungguhnya mereka sebelum itu⟦ ⟧hidup bermewah-mewah. |
| 56:47 | …i tanah dan tulang-belulang,⟦⟧apakah kami benar-benar akan… | …i tanah dan tulang-belulang,⟦ ⟧apakah kami benar-benar akan… |
| 56:74 | …ebut) nama Tuhanmu Yang Maha⟦ A⟧gung. | …ebut) nama Tuhanmu Yang Maha⟦a⟧gung. |
| 56:96 | …ebut) nama Tuhanmu Yang Maha⟦ A⟧gung. | …ebut) nama Tuhanmu Yang Maha⟦a⟧gung. |
| 57:1 | …pada Allah. Dialah Yang Maha⟦ Perkasa lagi Maha B⟧ijaksana. | …pada Allah. Dialah Yang Maha⟦perkasa lagi Mahab⟧ijaksana. |
| 57:2 | …pkan dan mematikan. Dia Maha⟦ K⟧uasa atas segala sesuatu. | …pkan dan mematikan. Dia Maha⟦k⟧uasa atas segala sesuatu. |
| 57:3 | Dialah Yang Maha⟦ Awal, Maha Akhir, Maha Zahir, dan Maha B⟧atin. Dia Maha Mengetahui se… | Dialah Yang Maha⟦awal, Mahaakhir, Mahazahir, dan Mahab⟧atin. Dia Maha Mengetahui se… |
| 57:5 | …h segala urusan dikembalikan⟦⟧ | …h segala urusan dikembalikan⟦.⟧ |
| 57:10 | …ka masing-masing. Allah Maha⟦ T⟧eliti terhadap apa yang kamu… | …ka masing-masing. Allah Maha⟦t⟧eliti terhadap apa yang kamu… |
| 57:22 | …h tertulis dalam Kitab (Lauh⟦ulm⟧ahfuz) sebelum Kami mewujudk… | …h tertulis dalam Kitab (Lauh⟦ M⟧ahfuz) sebelum Kami mewujudk… |
| 57:24 | …hnya Allah, Dialah Yang Maha⟦ K⟧aya lagi Maha Terpuji. | …hnya Allah, Dialah Yang Maha⟦k⟧aya lagi Maha Terpuji. |
| 57:25 | …nya. Sesungguhnya Allah Maha⟦ Kuat lagi Maha P⟧erkasa. | …nya. Sesungguhnya Allah Maha⟦kuat lagi Mahap⟧erkasa. |
| 58:3 | …g telah mereka ucapkan wajib⟦memerdekakan seorang budak sebelum kedua suami istri itu berhubungan badan. Demikianlah yang diajarkan kepadamu. Allah Maha T⟧eliti terhadap apa yang kamu… | …g telah mereka ucapkan wajib⟦ memerdekakan seorang budak sebelum kedua suami istri itu berhubungan badan. Demikianlah yang diajarkan kepadamu. Allah Mahat⟧eliti terhadap apa yang kamu… |
| 58:11 | …beberapa derajat. Allah Maha⟦ T⟧eliti terhadap apa yang kamu… | …beberapa derajat. Allah Maha⟦t⟧eliti terhadap apa yang kamu… |
| 58:13 | …ah dan Rasul-Nya. Allah Maha⟦ T⟧eliti terhadap apa yang kamu… | …ah dan Rasul-Nya. Allah Maha⟦t⟧eliti terhadap apa yang kamu… |
| 58:21 | …ng.” Sesungguhnya Allah Maha⟦ Kuat lagi Maha P⟧erkasa. | …ng.” Sesungguhnya Allah Maha⟦kuat lagi Mahap⟧erkasa. |
| 59:1 | …pada Allah. Dialah Yang Maha⟦ Perkasa lagi Maha B⟧ijaksana. | …pada Allah. Dialah Yang Maha⟦perkasa lagi Mahab⟧ijaksana. |
| 59:6 | …ng Dia kehendaki. Allah Maha⟦ K⟧uasa atas segala sesuatu. | …ng Dia kehendaki. Allah Maha⟦k⟧uasa atas segala sesuatu. |
| 59:18 | …lah. Sesungguhnya Allah Maha⟦ T⟧eliti terhadap apa yang kamu… | …lah. Sesungguhnya Allah Maha⟦t⟧eliti terhadap apa yang kamu… |
| 59:23 | …elain Dia. Dia (adalah) Maha⟦ Raja, Yang Maha Suci, Yang Maha Damai, Yang Maha Mengaruniakan keamanan, Maha Mengawasi, Yang Maha Perkasa, Yang Maha Kuasa, dan Yang Memiliki segala keagungan. Maha S⟧uci Allah dari apa yang mere… | …elain Dia. Dia (adalah) Maha⟦raja, Yang Mahasuci, Yang Mahadamai, Yang Maha Mengaruniakan keamanan, Maha Mengawasi, Yang Mahaperkasa, Yang Mahakuasa, dan Yang Memiliki segala keagungan. Mahas⟧uci Allah dari apa yang mere… |
| 59:24 | …kepada-Nya. Dialah Yang Maha⟦ Perkasa lagi Maha B⟧ijaksana. | …kepada-Nya. Dialah Yang Maha⟦perkasa lagi Mahab⟧ijaksana. |
| 60:5 | …esungguhnya Engkau Yang Maha⟦ Perkasa lagi Maha B⟧ijaksana.” | …esungguhnya Engkau Yang Maha⟦perkasa lagi Mahab⟧ijaksana.” |
| 60:6 | …hnya Allah, Dialah Yang Maha⟦ K⟧aya lagi Maha Terpuji. | …hnya Allah, Dialah Yang Maha⟦k⟧aya lagi Maha Terpuji. |
| 60:7 | …di antara mereka. Allah Maha⟦ K⟧uasa dan Allah Maha Pengampu… | …di antara mereka. Allah Maha⟦k⟧uasa dan Allah Maha Pengampu… |
| 60:10 | …ah Maha Mengetahui lagi Maha⟦ B⟧ijaksana. | …ah Maha Mengetahui lagi Maha⟦b⟧ijaksana. |
| 61:1 | …pada Allah. Dialah Yang Maha⟦ Perkasa lagi Maha B⟧ijaksana. | …pada Allah. Dialah Yang Maha⟦perkasa lagi Mahab⟧ijaksana. |
| 62:1 | …asbih kepada Allah Yang Maha⟦ Raja, Maha Suci, Maha Perkasa, lagi Maha B⟧ijaksana. | …asbih kepada Allah Yang Maha⟦raja, Mahasuci, Mahaperkasa, lagi Mahab⟧ijaksana. |
| 62:2 | …tab (Al-Qur’an) dan Hikmah (⟦s⟧unah), meskipun sebelumnya m… | …tab (Al-Qur’an) dan Hikmah (⟦S⟧unah), meskipun sebelumnya m… |
| 62:3 | …sul mereka. Dialah Yang Maha⟦ Perkasa lagi Maha B⟧ijaksana. | …sul mereka. Dialah Yang Maha⟦perkasa lagi Mahab⟧ijaksana. |
| 63:11 | …nya telah datang. Allah Maha⟦ T⟧eliti terhadap apa yang kamu… | …nya telah datang. Allah Maha⟦t⟧eliti terhadap apa yang kamu… |
| 64:1 | … segala pujian, dan Dia Maha⟦ K⟧uasa atas segala sesuatu. | … segala pujian, dan Dia Maha⟦k⟧uasa atas segala sesuatu. |
| 64:6 | …erlukan (mereka). Allah Maha⟦ K⟧aya lagi Maha Terpuji. | …erlukan (mereka). Allah Maha⟦k⟧aya lagi Maha Terpuji. |
| 64:8 | …ah Kami turunkan. Allah Maha⟦ T⟧eliti terhadap apa yang kamu… | …ah Kami turunkan. Allah Maha⟦t⟧eliti terhadap apa yang kamu… |
| 64:18 | …ng nyata. (Dialah) Yang Maha⟦ Perkasa lagi Maha B⟧ijaksana. | …ng nyata. (Dialah) Yang Maha⟦perkasa lagi Mahab⟧ijaksana. |
| 65:12 | … mengetahui bahwa Allah Maha⟦ K⟧uasa atas segala sesuatu dan… | … mengetahui bahwa Allah Maha⟦k⟧uasa atas segala sesuatu dan… |
| 66:2 | …ia Maha Mengetahui lagi Maha⟦ B⟧ijaksana. | …ia Maha Mengetahui lagi Maha⟦b⟧ijaksana. |
| 66:3 | …ng Maha Mengetahui lagi Maha⟦ T⟧eliti.” | …ng Maha Mengetahui lagi Maha⟦t⟧eliti.” |
| 66:8 | …mi. Sesungguhnya Engkau Maha⟦ K⟧uasa atas segala sesuatu.” | …mi. Sesungguhnya Engkau Maha⟦k⟧uasa atas segala sesuatu.” |
| 67:1 | Maha⟦ Berkah Zat yang menguasai (segala) kerajaan dan Dia Maha K⟧uasa atas segala sesuatu, | Maha⟦berkah Zat yang menguasai (segala) kerajaan dan Dia Mahak⟧uasa atas segala sesuatu, |
| 67:2 | …lebih baik amalnya. Dia Maha⟦ P⟧erkasa lagi Maha Pengampun. | …lebih baik amalnya. Dia Maha⟦p⟧erkasa lagi Maha Pengampun. |
| 67:14 | …i, sedangkan Dia (juga) Maha⟦ H⟧alus lagi Maha Mengetahui? | …i, sedangkan Dia (juga) Maha⟦h⟧alus lagi Maha Mengetahui? |
| 68:29 | Mereka mengucapkan, “Maha⟦ S⟧uci Tuhan kami. Sungguh, kam… | Mereka mengucapkan, “Maha⟦s⟧uci Tuhan kami. Sungguh, kam… |
| 69:33 | …riman kepada Allah Yang Maha⟦ A⟧gung. | …riman kepada Allah Yang Maha⟦a⟧gung. |
| 69:52 | …ebut) nama Tuhanmu Yang Maha⟦ A⟧gung. | …ebut) nama Tuhanmu Yang Maha⟦a⟧gung. |
| 70:40 | …guhnya Kami benar-benar Maha⟦ K⟧uasa | …guhnya Kami benar-benar Maha⟦k⟧uasa |
| 72:2 | yang memberi petunjuk ⟦⟧pada kebenaran, sehingga kam… | yang memberi petunjuk ⟦ke⟧pada kebenaran, sehingga kam… |
| 72:3 | Sesungguhnya Maha⟦ T⟧inggi keagungan Tuhan kami. … | Sesungguhnya Maha⟦t⟧inggi keagungan Tuhan kami. … |
| 74:12 | Aku beri dia kekayaan yang ⟦ber⟧limpah, | Aku beri dia kekayaan yang ⟦me⟧limpah, |
| 76:30 | …ah Maha Mengetahui lagi Maha⟦ B⟧ijaksana. | …ah Maha Mengetahui lagi Maha⟦b⟧ijaksana. |
| 77:12 | …caya dikatakan kepada mereka⟦,)⟧ “Sampai hari apakah ditangg… | …caya dikatakan kepada mereka⟦),⟧ “Sampai hari apakah ditangg… |
| 77:29 | …kan kepada orang-orang kafir⟦,)⟧ “Pergilah menuju apa (nerak… | …kan kepada orang-orang kafir⟦),⟧ “Pergilah menuju apa (nerak… |
| 82:6 | …) terhadap Tuhanmu Yang Maha⟦ M⟧ulia, | …) terhadap Tuhanmu Yang Maha⟦m⟧ulia, |
| 83:34 | …ang yang berimanlah yang men⟦t⟧ertawakan orang-orang kafir. | …ang yang berimanlah yang men⟦⟧ertawakan orang-orang kafir. |
| 84:25 | ⟦K⟧ecuali orang-orang yang beri… | ⟦k⟧ecuali orang-orang yang beri… |
| 85:8 | …riman kepada Allah Yang Maha⟦ P⟧erkasa lagi Maha Terpuji, | …riman kepada Allah Yang Maha⟦p⟧erkasa lagi Maha Terpuji, |
| 85:15 | Pemilik ʻArasy lagi Maha⟦ M⟧ulia, | Pemilik ʻArasy lagi Maha⟦m⟧ulia, |
| 85:16 | Maha⟦ K⟧uasa berbuat apa saja yang D… | Maha⟦k⟧uasa berbuat apa saja yang D… |
| 85:22 | … (tempat) yang terjaga (Lauh⟦ulm⟧ahfuz). | … (tempat) yang terjaga (Lauh⟦ M⟧ahfuz). |
| 87:1 | …anlah nama Tuhanmu Yang Maha⟦ T⟧inggi, | …anlah nama Tuhanmu Yang Maha⟦t⟧inggi, |
| 92:20 | … keridaan Tuhannya Yang Maha⟦ T⟧inggi. | … keridaan Tuhannya Yang Maha⟦t⟧inggi. |
| 96:3 | …acalah! Tuhanmulah Yang Maha⟦ M⟧ulia, | …acalah! Tuhanmulah Yang Maha⟦m⟧ulia, |
| 100:11 | …da hari itu benar-benar Maha⟦ T⟧eliti terhadap (keadaan) mer… | …da hari itu benar-benar Maha⟦t⟧eliti terhadap (keadaan) mer… |

## Teks Arab

### Kedua mirror sama, situs resmi berbeda (2)

| Ayat | Resmi (dipakai) | equran = myquran |
| --- | --- | --- |
| 11:19 | … وَهُمْ بِالْاٰخِرَةِ هُمْ ك⟦ٰف⟧ِرُوْنَ | … وَهُمْ بِالْاٰخِرَةِ هُمْ ك⟦فٰ⟧ِرُوْنَ |
| 28:20 | وَجَاۤءَ رَجُلٌ مِّنْ اَقْصَ⟦ا⟧ الْمَدِيْنَةِ يَسْعٰىۖ قَال… | وَجَاۤءَ رَجُلٌ مِّنْ اَقْصَ⟦ى⟧ الْمَدِيْنَةِ يَسْعٰىۖ قَال… |

### Ketiga sumber berbeda (0)

_Tidak ada._

### equran berbeda dari resmi (0)

_Tidak ada._

### myquran berbeda dari resmi (10)

| Ayat | Resmi (dipakai) | myquran |
| --- | --- | --- |
| 8:48 | …بَيْهِ وَقَالَ اِنِّيْ بَرِي⟦ْۤ⟧ءٌ مِّنْكُمْ اِنِّيْٓ اَرٰى … | …بَيْهِ وَقَالَ اِنِّيْ بَرِي⟦ْۤ⟧ءٌ مِّنْكُمْ اِنِّيْٓ اَرٰى … |
| 12:31 | …وَاَعْتَدَتْ لَهُنَّ مُتَّكَ⟦⟧اً وَّاٰتَتْ كُلَّ وَاحِدَةٍ… | …وَاَعْتَدَتْ لَهُنَّ مُتَّكَ⟦ـ⟧اً وَّاٰتَتْ كُلَّ وَاحِدَةٍ… |
| 17:86 | …ْنَا لَنَذْهَبَنَّ بِالَّذِي⟦ْٓ اَوْحَيْنَآ اِلَيْكَ ثُمَّ لَا تَجِدُ لَكَ بِهٖ عَلَيْنَا وَكِيْلًاۙ⟧ | …ْنَا لَنَذْهَبَنَّ بِالَّذِي⟦ْٓ اَوْحَيْنَآ اِلَيْكَ ثُمَّ لَا تَجِدُ لَكَ بِهٖ عَلَيْنَا وَكِيْلًاۙ؉؉⟧ |
| 18:74 | …اَقَتَلْتَ نَفْسًا زَكِيَّةً⟦ ⟧ۢبِغَيْرِ نَفْسٍۗ لَقَدْ جِئ… | …اَقَتَلْتَ نَفْسًا زَكِيَّةً⟦؈⟧ۢبِغَيْرِ نَفْسٍۗ لَقَدْ جِئ… |
| 19:30 | …اِنِّيْ عَبْدُ اللّٰهِ ۗاٰتٰ⟦ى⟧نِيَ الْكِتٰبَ وَجَعَلَنِيْ … | …اِنِّيْ عَبْدُ اللّٰهِ ۗاٰتٰ⟦⟧نِيَ الْكِتٰبَ وَجَعَلَنِيْ … |
| 27:12 | … اِلٰى فِرْعَوْنَ وَقَوْمِهٖ⟦ۗ⟧ اِنَّهُمْ كَانُوْا قَوْمًا … | … اِلٰى فِرْعَوْنَ وَقَوْمِهٖ⟦ۚ⟧ اِنَّهُمْ كَانُوْا قَوْمًا … |
| 30:1 | الۤم⟦ّۤ⟧ ۚ | الۤم⟦ّۤ⟧ ۚ |
| 35:40 | قُلْ اَرَ⟦ء⟧َيْتُمْ شُرَكَاۤءَكُمُ الَّذ… | قُلْ اَرَ⟦ا⟧َيْتُمْ شُرَكَاۤءَكُمُ الَّذ… |
| 41:40 | …ْقٰى فِى النَّارِ خَيْرٌ اَم⟦ْ م⟧َّنْ يَّأْتِيْٓ اٰمِنًا يَّو… | …ْقٰى فِى النَّارِ خَيْرٌ اَم⟦⟧َّنْ يَّأْتِيْٓ اٰمِنًا يَّو… |
| 101:6 | …َمَّا مَنْ ثَقُلَتْ مَوَازِي⟦ْ⟧نُهٗۙ | …َمَّا مَنْ ثَقُلَتْ مَوَازِي⟦⟧نُهٗۙ |

## Transliterasi Latin

### Kedua mirror sama, situs resmi berbeda (84)

| Ayat | Resmi (dipakai) | equran = myquran |
| --- | --- | --- |
| 2:142 | Say⟦a⟧qūlus-sufahā'u minan-nāsi mā… | Say⟦ā⟧qūlus-sufahā'u minan-nāsi mā… |
| 2:150 | … falā takhsyauhum wakhsyaunī⟦⟧ wa li'utimma ni‘matī ‘alaik… | … falā takhsyauhum wakhsyaunī⟦,⟧ wa li'utimma ni‘matī ‘alaik… |
| 2:219 | …r(i), qul fīhimā iṡmun kabīr⟦u⟧w wa manāfi‘u lin nās(i), wa… | …r(i), qul fīhimā iṡmun kabīr⟦⟧w wa manāfi‘u lin nās(i), wa… |
| 2:257 | …auliyā'uhumuṭ-ṭāgūtu yukhrij⟦ūna⟧hum minan-nūri ilaẓ-ẓulumāt(… | …auliyā'uhumuṭ-ṭāgūtu yukhrij⟦u⟧hum minan-nūri ilaẓ-ẓulumāt(… |
| 2:273 | …ā yastaṭī‘ūna ḍarban fil-arḍ⟦(i),⟧ yaḥsabuhumul-jāhilu agniyā'… | …ā yastaṭī‘ūna ḍarban fil-arḍ⟦i⟧ yaḥsabuhumul-jāhilu agniyā'… |
| 2:283 | … wa lam tajidū kātiban fa ri⟦h⟧ānum maqbūḍah(tun), fa'in am… | … wa lam tajidū kātiban fa ri⟦ḥ⟧ānum maqbūḍah(tun), fa'in am… |
| 3:147 | Wa mā kāna qaul⟦a⟧hum illā an qālū rabbanagfir… | Wa mā kāna qaul⟦u⟧hum illā an qālū rabbanagfir… |
| 4:83 | …haufi ażā‘ū bih(ī), wa lau r⟦a⟧ddūhu ilar-rasūli wa ilā uli… | …haufi ażā‘ū bih(ī), wa lau r⟦u⟧ddūhu ilar-rasūli wa ilā uli… |
| 4:91 | Satajidūna ⟦ā⟧kharīna yurīdūna ay ya'manūk… | Satajidūna ⟦a⟧kharīna yurīdūna ay ya'manūk… |
| 4:92 | … qatala mu'minan khaṭa'an fa⟦taḥrīru raqabatim mu'minatiw wa diyatum musallamatun ilā ahlihī illā ay yaṣṣaddaqū, fa in kāna min qaumin ‘aduwwil lakum wa huwa mu'minun fataḥrīru raqabatim mu'minah(tin), wa in kāna min qaumim bainakum wa bainahum mīṡāqun fadiyatum musallamatun ilā ahlihī wa taḥrīru raqabatim mu'minah(tin), famal lam yajid faṣiyāmu syahraini mutatābi‘ain(i),⟧ taubatam minallāh(i), wa kā… | … qatala mu'minan khaṭa'an fa⟦ taḥrīru raqabatim mu'minatiw wa diyatum musallamatun ilā ahlihī illā ay yaṣṣaddaqū, fa in kāna min qaumim bainakum wa bainahum mīṡāqun fa diyatum musallamatun ilā ahlihī wa taḥrīru raqabatim mu'minah(tin), famal lam yajid fa ṣiyāmu syahraini mutatābi‘aini⟧ taubatam minallāh(i), wa kā… |
| 5:47 | …zalallāhu fa ulā'ika humul-f⟦ā⟧siqūn(a). | …zalallāhu fa ulā'ika humul-f⟦a⟧siqūn(a). |
| 5:93 | …a āmanū wa ‘amiluṣ-ṣāliḥāti ⟦junāḥun fīmā ṭa‘imū iżāmattaqaw wa āmanū wa ‘amiluṣ-ṣāliḥāti ⟧ṡummattaqau wa āmanū ṡummatt… | …a āmanū wa ‘amiluṣ-ṣāliḥāti ⟦⟧ṡummattaqau wa āmanū ṡummatt… |
| 6:19 | …baru syahādah(tan), qulillāh⟦(u), syahīdum bainī wa bainakum, wa ūḥiya ilayya hāżal-qur'ānu li'unżirakum bihī wa mam⟧ balag(a), a'innakum latasyh… | …baru syahādah(tan), qulillāh⟦u syahīdum bainī wa bainakum, wa ūḥiya ilayya hāżal-qur'ānu li'unżirakum bihī wa man⟧ balag(a), a'innakum latasyh… |
| 6:107 | …hu mā asyrakū, wa mā ja‘alnā⟦ka⟧ ‘alaihim ḥafīẓā(n), wa mā a… | …hu mā asyrakū, wa mā ja‘alnā⟦⟧ ‘alaihim ḥafīẓā(n), wa mā a… |
| 7:42 | …ukallifu nafsan illā wus‘ahā⟦⟧ ulā'ika aṣḥābul-jannah(ti),… | …ukallifu nafsan illā wus‘ahā⟦,⟧ ulā'ika aṣḥābul-jannah(ti),… |
| 7:131 | …mul-ḥasanatu qālū lanā hāżih⟦(ī)⟧, wa in tuṣibhum sayyi'atuy … | …mul-ḥasanatu qālū lanā hāżih⟦ī⟧, wa in tuṣibhum sayyi'atuy … |
| 7:176 | …mil ‘alaihi yalhaṡ au tatruk⟦⟧hu yalhaṡ, żālika maṡalul-qa… | …mil ‘alaihi yalhaṡ au tatruk⟦ū⟧hu yalhaṡ, żālika maṡalul-qa… |
| 8:74 | …inūna ḥaqqā(n), lahum magfir⟦a⟧tuw wa rizqun karīm(un). | …inūna ḥaqqā(n), lahum magfir⟦⟧tuw wa rizqun karīm(un). |
| 9:69 | …fid-dun-yā wal-ākhirah(ti), ⟦wa ⟧ulā'ika humul-khāsirūn(a). | …fid-dun-yā wal-ākhirah(ti), ⟦⟧ulā'ika humul-khāsirūn(a). |
| 9:126 | …anūna fī kulli ‘āmim marrata⟦n au marrata⟧ini ṡumma lā yatūbūna wa lā … | …anūna fī kulli ‘āmim marrata⟦⟧ini ṡumma lā yatūbūna wa lā … |
| 12:69 | …wā ilaihi akhāhu qāla innī a⟦na a⟧khūka falā tabta'is bimā kān… | …wā ilaihi akhāhu qāla innī a⟦⟧khūka falā tabta'is bimā kān… |
| 12:70 | …ā jahhazahum bijahāzihim ja‘⟦a⟧las-siqāyata fī raḥli akhīhi… | …ā jahhazahum bijahāzihim ja‘⟦⟧las-siqāyata fī raḥli akhīhi… |
| 12:73 | …allāhi laqad ‘alimtum mā ji'⟦⟧nā linufsida fil-arḍi wa mā … | …allāhi laqad ‘alimtum mā ji'⟦ta⟧nā linufsida fil-arḍi wa mā … |
| 12:90 | …lāhu ‘alainā, innahū may yat⟦ta⟧qi wa yaṣbir fa innallāha lā… | …lāhu ‘alainā, innahū may yat⟦aq⟧qi wa yaṣbir fa innallāha lā… |
| 12:92 | …taṡrība ‘alaikumul-yaum(a), ⟦⟧yagfirullāhu lakum, wa huwa … | …taṡrība ‘alaikumul-yaum(a), ⟦wa ⟧yagfirullāhu lakum, wa huwa … |
| 12:96 | …ā'al-basyīru alqāhu ‘alā waj⟦⟧hihī fartadda baṣīrā(n), qāl… | …ā'al-basyīru alqāhu ‘alā waj⟦i⟧hihī fartadda baṣīrā(n), qāl… |
| 12:105 | …na ‘alaihā wa hum ‘anhā mu‘r⟦i⟧ḍūn(a). | …na ‘alaihā wa hum ‘anhā mu‘r⟦⟧ḍūn(a). |
| 13:13 | …bihā may yasyā'u wa hum yujā⟦⟧dilūna fillāh(i), wa huwa sy… | …bihā may yasyā'u wa hum yujā⟦li⟧dilūna fillāh(i), wa huwa sy… |
| 14:22 | …talūmūnī wa lūmū anfusakum, ⟦⟧mā ana bimuṣrikhikum wa mā a… | …talūmūnī wa lūmū anfusakum, ⟦wa ⟧mā ana bimuṣrikhikum wa mā a… |
| 15:91 | Al⟦-⟧lażīna ja‘alul-qur'āna ‘iḍīn… | Al⟦⟧lażīna ja‘alul-qur'āna ‘iḍīn… |
| 15:96 | Al⟦-⟧lażīna yaj‘alūna ma‘allāhi i… | Al⟦⟧lażīna yaj‘alūna ma‘allāhi i… |
| 16:28 | Al⟦-⟧lażīna tatawaffāhumul-malā'i… | Al⟦⟧lażīna tatawaffāhumul-malā'i… |
| 16:32 | Al⟦-lażīna tatawaf⟧fāhumul-malā'ikatu ṭayyibīn(… | Al⟦lażīna tatawa⟧fāhumul-malā'ikatu ṭayyibīn(… |
| 16:42 | Al⟦-⟧lażīna ṣabarū wa ‘alā rabbih… | Al⟦⟧lażīna ṣabarū wa ‘alā rabbih… |
| 16:49 | …batiw wal-malā'ikatu wa hum ⟦lā ⟧yastakbirūn(a). | …batiw wal-malā'ikatu wa hum ⟦⟧yastakbirūn(a). |
| 16:55 | …bimā ātaināhum, fa tamatta‘ū⟦,⟧ fa saufa ta‘lamūn(a). | …bimā ātaināhum, fa tamatta‘ū⟦⟧ fa saufa ta‘lamūn(a). |
| 16:71 | …t aimānuhum fahum fīhi sawā'⟦(un),⟧ afa bini‘matillāhi yajḥadūn… | …t aimānuhum fahum fīhi sawā'⟦un⟧ afa bini‘matillāhi yajḥadūn… |
| 16:88 | Al⟦-⟧lażīna kafarū wa ṣaddū ‘an s… | Al⟦⟧lażīna kafarū wa ṣaddū ‘an s… |
| 16:105 | … yu'minūna bi'āyātillāh(i), ⟦wa ⟧ulā'ika humul-kāżibūn(a). | … yu'minūna bi'āyātillāh(i), ⟦⟧ulā'ika humul-kāżibūn(a). |
| 17:7 | …asū'ū wujūhakum wa liyadkhul⟦u⟧l-masjida kamā dakhalūhu aww… | …asū'ū wujūhakum wa liyadkhul⟦a⟧l-masjida kamā dakhalūhu aww… |
| 17:64 | …ailika wa rajilika wa syārik⟦⟧hum fil-amwāli wal-aulādi wa… | …ailika wa rajilika wa syārik⟦ū⟧hum fil-amwāli wal-aulādi wa… |
| 17:87 | …atam mir rabbik(a), inna faḍ⟦⟧lahū kāna ‘alaika kabīrā(n). | …atam mir rabbik(a), inna faḍ⟦a⟧lahū kāna ‘alaika kabīrā(n). |
| 18:71 | …żā rakibā fis-safīnati khara⟦q⟧ahā, qāla akharaqtahā litugr… | …żā rakibā fis-safīnati khara⟦ ⟧ahā, qāla akharaqtahā litugr… |
| 19:19 | …la innamā ana rasūlu rabbik(⟦i⟧), li'ahaba laki gulāman zak… | …la innamā ana rasūlu rabbik(⟦a⟧), li'ahaba laki gulāman zak… |
| 19:21 | Qāla każālik(⟦i), qāla rabbuki⟧ huwa ‘alayya hayyin(un), wa… | Qāla każālik(⟦a), qāla rabbuka⟧ huwa ‘alayya hayyin(un), wa… |
| 19:28 | Yā ukhta hārūna ⟦mā ⟧kāna abūkimra'a sau'iw wa mā… | Yā ukhta hārūna ⟦⟧kāna abūkimra'a sau'iw wa mā… |
| 19:56 | …tābi idrīs(a), innahū kāna ṣ⟦iddī⟧qan nabiyyā(n). | …tābi idrīs(a), innahū kāna ṣ⟦ādi⟧qan nabiyyā(n). |
| 20:80 | … wa nazzalnā ‘alaikumul-mann⟦a⟧ was-salwā. | … wa nazzalnā ‘alaikumul-mann⟦ā⟧ was-salwā. |
| 20:99 | …quṣṣu ‘alaika min ambā'i mā ⟦qad ⟧sabaq(a), wa qad ātaināka mi… | …quṣṣu ‘alaika min ambā'i mā ⟦⟧sabaq(a), wa qad ātaināka mi… |
| 21:20 | …sabbiḥūnal-laila wan-nahāra ⟦⟧lā yafturūn(a). | …sabbiḥūnal-laila wan-nahāra ⟦wa ⟧lā yafturūn(a). |
| 21:29 | … may yaqul minhum innī ilāhu⟦m⟧ min dūnihī fa żālika najzīh… | … may yaqul minhum innī ilāhu⟦n⟧ min dūnihī fa żālika najzīh… |
| 21:74 | Wa lūṭan ātaināhu ḥu⟦km⟧aw wa ‘ilmaw wa najjaināhu m… | Wa lūṭan ātaināhu ḥu⟦mk⟧aw wa ‘ilmaw wa najjaināhu m… |
| 21:82 | Wa minasy-syayāṭīn⟦i⟧ may yagūṣūna lahū wa ya‘mal… | Wa minasy-syayāṭīn⟦a⟧ may yagūṣūna lahū wa ya‘mal… |
| 21:95 | …āmun ‘alā qaryatin ahlaknāhā⟦ a⟧nnahum lā yarji‘ūn(a). | …āmun ‘alā qaryatin ahlaknāhā⟦, i⟧nnahum lā yarji‘ūn(a). |
| 21:104 | …ā'a kaṭayyis-sijilli lil-kut⟦u⟧b(i), kamā bada'nā awwala kh… | …ā'a kaṭayyis-sijilli lil-kut⟦i⟧b(i), kamā bada'nā awwala kh… |
| 22:5 | …alil-‘umuri likailā ya‘lama ⟦mim ba‘di⟧ ‘ilmin syai'ā(n), wa taral-… | …alil-‘umuri likailā ya‘lama ⟦ba‘da⟧ ‘ilmin syai'ā(n), wa taral-… |
| 22:35 | Al⟦-⟧lażīna iżā żukirallāhu wajil… | Al⟦⟧lażīna iżā żukirallāhu wajil… |
| 22:40 | Al⟦-⟧lażīna ukhrijū min diyārihim… | Al⟦⟧lażīna ukhrijū min diyārihim… |
| 22:41 | Al⟦-⟧lażīna im makkannāhum fil-ar… | Al⟦⟧lażīna im makkannāhum fil-ar… |
| 22:73 | …ā ayyuhan-nāsu ḍuriba maṡalu⟦n⟧ fastami‘ū lah(ū), innal-laż… | …ā ayyuhan-nāsu ḍuriba maṡalu⟦m⟧ fastami‘ū lah(ū), innal-laż… |
| 22:74 | ⟦M⟧ā qadarullāha ḥaqqa qadrih(ī… | ⟦Wa m⟧ā qadarullāha ḥaqqa qadrih(ī… |
| 23:41 | …ṣ-ṣaiḥatu bil-ḥaqqi fa ja'al⟦nā⟧hum guṡā'ā(n), fa bu‘dal lil… | …ṣ-ṣaiḥatu bil-ḥaqqi fa ja'al⟦a⟧hum guṡā'ā(n), fa bu‘dal lil… |
| 23:78 | Wa huwal-lażī ⟦ansya'a lakumus-sam‘a wal-abṣāra wal-af'idah(ta), qalīlam mā tasykur⟧ūn(a). | Wa huwal-lażī ⟦yuḥyī wa yumītu wa lahukhtilāful-laili wan-nahār(i), afalā ta‘qil⟧ūn(a). |
| 23:79 | ⟦Wa huwal-laẓī ẓara'akum fil-arḍi wa ilaihi tuḥsyar⟧ūn(a). | ⟦Bal qālū miṡla mā qālal-awwal⟧ūn(a). |
| 23:80 | ⟦Wa huwal-laẓī yuḥyī wa yumītu wa lahukhtilāful-laili wan-nahār(i), afalā taʻqil⟧ūn(a). | ⟦Qālū a'iżā mitnā wa kunnā turābaw wa ‘iẓāman a'innā lamab‘ūṡ⟧ūn(a). |
| 23:81 | ⟦Bal qālū miṣla mā qālal-awwalū⟧n(a). | ⟦Laqad wu‘idnā naḥnu wa ābā'unā hāżā min qablu in hāżā illā asāṭīrul-awwalī⟧n(a). |
| 23:113 | Qālū labiṡnā yauman au ba⟦‘⟧ḍa yaumin fas'alil-‘āddīn(a)… | Qālū labiṡnā yauman au ba⟦⟧ḍa yaumin fas'alil-‘āddīn(a)… |
| 24:31 | …atihinna au ābā'ihinna au ab⟦ā'i bu‘ūlatihinna au abnā'ihinna au abnā'i bu‘ūlatihinna au ikhwānihinna au banī ikhwānihinna au banī akhwātihinna au nisā'ihinna au mā malakat aimānuhunna awit-tābi‘īna gairi ulil-irbati minar-rijāli awiṭ-ṭiflil-lażīna lam yaẓharū ‘alā ‘aurātin-nisā'(i), wa lā yaḍribna bi ⟧arjulihinna liyu‘lama mā yuk… | …atihinna au ābā'ihinna au ab⟦nā'ihinna au abnā'i bu‘ūlatihinna au ikhwānihinna au banī ikhwānihinna au nisā'ihinna au mā malakat aimānuhunna awit-tābi‘īna gairi ulil-irbati minar-rijāli awiṭ-ṭiflil-lażīna lam yaẓharū ‘alā ‘aurātin-nisā'(i), wa lā yaḍribna bi'⟧arjulihinna liyu‘lama mā yuk… |
| 24:38 | …hu aḥsana mā ‘amilū wa yazīd⟦a⟧hum min faḍlih(ī), wallāhu y… | …hu aḥsana mā ‘amilū wa yazīd⟦u⟧hum min faḍlih(ī), wallāhu y… |
| 24:45 | …a minhum may yamsyī ‘alā baṭ⟦⟧nih(ī), wa minhum may yamsyī… | …a minhum may yamsyī ‘alā baṭ⟦i⟧nih(ī), wa minhum may yamsyī… |
| 25:7 | …fil-aswāq(i), lau lā unzila ⟦i⟧laihi malakun fa yakūna ma‘a… | …fil-aswāq(i), lau lā unzila ⟦‘a⟧laihi malakun fa yakūna ma‘a… |
| 27:35 | …ihim bihadiyyatin fanāẓiratu⟦m⟧ bima yarji‘ul-mursalūn(a). | …ihim bihadiyyatin fanāẓiratu⟦n⟧ bima yarji‘ul-mursalūn(a). |
| 27:42 | Falammā jā'at qīla ah⟦ā⟧każā ‘arsyuk(i), qālat ka'an… | Falammā jā'at qīla ah⟦a⟧każā ‘arsyuk(i), qālat ka'an… |
| 31:15 | …tabi‘ sabīla man anāba ilayy⟦⟧(a), ṡumma ilayya marji‘ukum… | …tabi‘ sabīla man anāba ilayy⟦a⟧(a), ṡumma ilayya marji‘ukum… |
| 34:42 | …ba‘ḍukum liba‘ḍin naf‘aw wa ⟦lā ⟧ḍarrā(n), wa naqūlu lil-lażī… | …ba‘ḍukum liba‘ḍin naf‘aw wa ⟦⟧ḍarrā(n), wa naqūlu lil-lażī… |
| 37:49 | Ka'annahu⟦nna⟧ baiḍum maknūn(un). | Ka'annahu⟦m⟧ baiḍum maknūn(un). |
| 40:76 | …fīhā, fabi'sa maṡwal-mutakab⟦⟧birīn(a). | …fīhā, fabi'sa maṡwal-mutakab⟦ū⟧birīn(a). |
| 40:84 | Falammā ra'au ba'sanā⟦,⟧ qālū āmannā billāhi waḥdahū… | Falammā ra'au ba'sanā⟦⟧ qālū āmannā billāhi waḥdahū… |
| 42:13 | …żī auḥainā ilaika wa mā waṣṣ⟦ain⟧ā bihī ibrāhīma wa mūsā wa ‘… | …żī auḥainā ilaika wa mā waṣṣ⟦⟧ā bihī ibrāhīma wa mūsā wa ‘… |
| 45:31 | Wa ammal-lażīna kafarū, ⟦a⟧falam takun āyātī tutlā ‘ala… | Wa ammal-lażīna kafarū, ⟦⟧falam takun āyātī tutlā ‘ala… |
| 51:55 | Wa żakkir fa innaż-żikr⟦ā⟧ tanfa‘ul-mu'minīn(a). | Wa żakkir fa innaż-żikr⟦a⟧ tanfa‘ul-mu'minīn(a). |
| 56:95 | Inna hāżā lahuwa⟦ ⟧ḥaqqul-yaqīn(i). | Inna hāżā lahuwa⟦l-⟧ḥaqqul-yaqīn(i). |
| 60:1 | …usirrūna ilaihim bil-mawadda⟦ti⟧ wa ana a‘lamu bimā akhfaitu… | …usirrūna ilaihim bil-mawadda⟦h(ti),⟧ wa ana a‘lamu bimā akhfaitu… |
| 76:1 | Hal atā⟦⟧ ‘alal-insāni ḥīnum minad-da… | Hal atā⟦ka⟧ ‘alal-insāni ḥīnum minad-da… |

### Ketiga sumber berbeda (0)

_Tidak ada._

### equran berbeda dari resmi (0)

_Tidak ada._

### myquran berbeda dari resmi (15)

| Ayat | Resmi (dipakai) | myquran |
| --- | --- | --- |
| 3:153 | …um, wallāhu khabīrum bimā ta⟦‘mal⟧ūn(a). | …um, wallāhu khabīrum bimā ta⟦ṣna‘⟧ūn(a). |
| 20:1 | ⟦Ṭ⟧āhā. | ⟦°⟧āhā. |
| 26:1 | ⟦Ṭ⟧ā Sīm Mīm. | ⟦°⟧ā Sīm Mīm. |
| 27:1 | ⟦Ṭ⟧ā Sīn, tilka āyātul-qur'āni … | ⟦°⟧ā Sīn, tilka āyātul-qur'āni … |
| 28:1 | ⟦Ṭ⟧ā Sīm Mīm. | ⟦°⟧ā Sīm Mīm. |
| 29:66 | Liyakfurū bimā ātaināhum⟦ wa liyatamatta‘ū⟧, fasaufa ya‘lamūn(a). | Liyakfurū bimā ātaināhum⟦⟧, fasaufa ya‘lamūn(a). |
| 30:43 | Fa⟦ aqim wajhaka⟧ lid-dīnil-qayyimi min qabli… | Fa⟦'aqim⟧ lid-dīnil-qayyimi min qabli… |
| 37:65 | ⟦Ṭ⟧al‘uhā ka'annahū ru'ūsusy-sy… | ⟦°⟧al‘uhā ka'annahū ru'ūsusy-sy… |
| 40:26 | Wa qāla fir‘aunu ⟦żarūnī ⟧aqtul mūsā walyad‘u rabbah(ū… | Wa qāla fir‘aunu ⟦⟧aqtul mūsā walyad‘u rabbah(ū… |
| 44:44 | ⟦Ṭ⟧a‘āmul-aṡīm(i). | ⟦°⟧a‘āmul-aṡīm(i). |
| 44:47 | Khużūhu fa⟦‘⟧tilūhu ilā sawā'il-jaḥīm(i)… | Khużūhu fa⟦⟧tilūhu ilā sawā'il-jaḥīm(i)… |
| 47:21 | ⟦Ṭ⟧ā‘atuw wa qaulum ma‘rūf(un),… | ⟦°⟧ā‘atuw wa qaulum ma‘rūf(un),… |
| 55:41 | … fa yu'khażu bin-nawāṣī wal-⟦a⟧qdām(i). | … fa yu'khażu bin-nawāṣī wal-⟦i⟧qdām(i). |
| 59:14 | Lā ⟦y⟧uqātilūnakum jamī‘an illā fī… | Lā ⟦t⟧uqātilūnakum jamī‘an illā fī… |
| 87:16 | Bal tu'ṡir⟦ū⟧nal-ḥayātad-dun-yā. | Bal tu'ṡir⟦v⟧nal-ḥayātad-dun-yā. |

## Catatan kaki: resmi vs myquran

### Berbeda (118)

| Ayat | Resmi (dipakai) | myquran |
| --- | --- | --- |
| 2:35 | …alam surga (lihat surah Ṭāhā⟦ [20]⟧: 120). \| 16) Yaitu orang ya… | …alam surga (lihat surah Ṭāhā⟦/20⟧: 120). \| 16) Yaitu orang ya… |
| 2:37 | …disebut dalam surah al-A‘rāf⟦ (7)⟧: 23. | …disebut dalam surah al-A‘rāf⟦/7⟧: 23. |
| 2:104 | … ucapannya sehingga menjadi ⟦ru‘ūnah⟧ yang berarti ‘bodoh sekali’… | … ucapannya sehingga menjadi ⟦‘ru‘ūnah’⟧ yang berarti ‘bodoh sekali’… |
| 2:129 | …i antara arti hikmah adalah ⟦‘sunah’, ‘pemahaman yang mendalam atas ajaran agama, kebenaran’, ‘pembicaraan yang akurat’, ‘rasa takut kepada Allah Swt.’, ‘kenabian’, ‘risalah’, ‘akal’, dan ‘keserasian antara pengetahuan dan pengamalan’⟧. | …i antara arti hikmah adalah ⟦sunah, pemahaman yang mendalam atas ajaran agama, kebenaran, pembicaraan yang akurat, rasa takut kepada Allah Swt., kenabian, risalah, akal, dan keserasian antara pengetahuan dan pengamalan⟧. |
| 2:138 | ⟦39) Sibgah Allah berarti ‘celupan Allah Swt.’. Maksudnya adalah iman kepada Allah Swt. yang tidak disertai dengan kemusyrikan. Istilah itu digunakan karena iman menyatu dalam hati seperti menyatunya warna pada bahan yang dicelupkan dan pengaruh celupan itu tampak pada pakaian sebagaimana pengaruh iman tampak pada diri seorang mukmin.⟧ | ⟦⟧ |
| 2:144 | …lnya (lihat surah al-Baqarah⟦ [2]⟧: 105). | …lnya (lihat surah al-Baqarah⟦/2⟧: 105). |
| 2:158 | …lahannya, menambah nikmatnya⟦,⟧ dan sebagainya. | …lahannya, menambah nikmatnya⟦⟧ dan sebagainya. |
| 2:189 | …i pelepah kurma (surah Yāsīn⟦ [36]⟧: 39) menjelang pagi, pada m… | …i pelepah kurma (surah Yāsīn⟦/36⟧: 39) menjelang pagi, pada m… |
| 2:191 | …atatan kaki surah al-Baqarah⟦ [2]⟧: 102). | …atatan kaki surah al-Baqarah⟦/2⟧: 102). |
| 2:225 | … Allah Swt. Maha Penyantun (⟦ḥ⟧alīm) berarti tidak segera m… | … Allah Swt. Maha Penyantun (⟦h⟧alīm) berarti tidak segera m… |
| 3:28 | …impin’. Kata waliy dan auliy⟦ā⟧’ dalam Al-Qur’an diulang 41… | …impin’. Kata waliy dan auliy⟦a⟧’ dalam Al-Qur’an diulang 41… |
| 3:48 | …atatan kaki surah al-Baqarah⟦ (2)⟧: 129. | …atatan kaki surah al-Baqarah⟦/2⟧: 129. |
| 3:93 | …ukuman (lihat surah an-Nisā’⟦ [4]: 160 dan al-An‘ām [6]⟧: 146). | …ukuman (lihat surah an-Nisā’⟦/4: 160 dan al-An‘ām/6⟧: 146). |
| 3:97 | …atatan kaki surah al-Baqarah⟦ (2)⟧: 125. \| 109) Kriteria mampu… | …atatan kaki surah al-Baqarah⟦/2⟧: 125. \| 109) Kriteria mampu… |
| 3:142 | …atatan kaki surah al-Baqarah⟦ (2)⟧: 218. | …atatan kaki surah al-Baqarah⟦/2⟧: 218. |
| 3:153 | …erintah Rasul yang berujung ⟦⟧kekalahan pada Perang Uhud. | …erintah Rasul yang berujung ⟦pada ⟧kekalahan pada Perang Uhud. |
| 3:175 | …atatan kaki surah Āli ‘Imrān⟦ (3)⟧: 28. | …atatan kaki surah Āli ‘Imrān⟦/3⟧: 28. |
| 4:11 | …nafkah (lihat surah an-Nisā’⟦ [4]⟧: 34). | …nafkah (lihat surah an-Nisā’⟦/4⟧: 34). |
| 4:15 | …dengan turunnya surah an-Nūr⟦ (24)⟧: 2 tentang hukum dera. | …dengan turunnya surah an-Nūr⟦/24⟧: 2 tentang hukum dera. |
| 4:24 | …amanya (lihat surah an-Nisā’⟦ [4]⟧: 3). \| 153) Maksudnya adala… | …amanya (lihat surah an-Nisā’⟦/4⟧: 3). \| 153) Maksudnya adala… |
| 4:46 | …atatan kaki surah al-Baqarah⟦ (2)⟧: 104. | …atatan kaki surah al-Baqarah⟦/2⟧: 104. |
| 4:51 | …atatan kaki surah al-Baqarah⟦ [2]⟧: 256). | …atatan kaki surah al-Baqarah⟦/2⟧: 256). |
| 4:89 | …atatan kaki surah Āli ‘Imrān⟦ (3)⟧: 28. | …atatan kaki surah Āli ‘Imrān⟦/3⟧: 28. |
| 4:118 | …ah Swt. (lihat surah al-Ḥijr⟦ [15]: 40 dan Saba’ [34]⟧: 20). | …ah Swt. (lihat surah al-Ḥijr⟦/15: 40 dan Saba’/34⟧: 20). |
| 4:119 | …an Arab Jahiliah tentang baḥ⟦īrah, sā’ibah, waṣīlah, dan ḥām (lihat surah al-Mā’idah [5]⟧: 103). \| 167) Mengubah cipt… | …an Arab Jahiliah tentang baḥ⟦irah, sā’ibah, waṣīlah, dan ḥām (lihat surah al-Mā’idah/5⟧: 103). \| 167) Mengubah cipt… |
| 4:127 | 169) Lihat surah an-Nisā’⟦ (4)⟧: 2‒3. \| 170) Menurut adat A… | 169) Lihat surah an-Nisā’⟦/4⟧: 2‒3. \| 170) Menurut adat A… |
| 4:128 | … catatan kaki surah an-Nisā’⟦ (4)⟧: 34. Nusyuz dari pihak suam… | … catatan kaki surah an-Nisā’⟦/4⟧: 34. Nusyuz dari pihak suam… |
| 4:139 | …atatan kaki surah Āli ‘Imrān⟦ (3)⟧: 28. | …atatan kaki surah Āli ‘Imrān⟦/3⟧: 28. |
| 4:144 | …atatan kaki surah Āli ‘Imrān⟦ (3)⟧: 28. | …atatan kaki surah Āli ‘Imrān⟦/3⟧: 28. |
| 4:146 | …atatan kaki surah al-Baqarah⟦ (2)⟧: 160. | …atatan kaki surah al-Baqarah⟦/2⟧: 160. |
| 5:6 | … catatan kaki surah an-Nisā’⟦ (4)⟧: 43. | … catatan kaki surah an-Nisā’⟦/4⟧: 43. |
| 5:30 | …n malaikat (surah al-Baqarah⟦ [2]⟧: 30) mulai muncul pada anak… | …n malaikat (surah al-Baqarah⟦/2⟧: 30) mulai muncul pada anak… |
| 5:44 | … Allah Swt. ada tiga macam: ⟦(a) karena benci dan ingkarnya kepada hukum Allah Swt., orang yang semacam ini kafir (surah al-Mā’idah [5]: 44); (b) karena menuruti hawa nafsu dan merugikan orang lain, dinamakan zalim (surah al-Mā’idah [5]: 45); dan (⟧c) karena fasik, sebagaimana… | … Allah Swt. ada tiga macam: ⟦a) karena benci dan ingkarnya kepada hukum Allah Swt., orang yang semacam ini kafir (surah al-Mā’idah/5: 44); b) karena menuruti hawa nafsu dan merugikan orang lain, dinamakan zalim (surah al-Mā’idah/5: 45); dan ⟧c) karena fasik, sebagaimana… |
| 5:51 | …atatan kaki surah Āli ‘Imrān⟦ (3)⟧: 28. | …atatan kaki surah Āli ‘Imrān⟦/3⟧: 28. |
| 5:57 | …atatan kaki surah Āli ‘Imrān⟦ (3)⟧: 28. | …atatan kaki surah Āli ‘Imrān⟦/3⟧: 28. |
| 5:60 | …abat (lihat surah al-Baqarah⟦ [2]⟧: 65). | …abat (lihat surah al-Baqarah⟦/2⟧: 65). |
| 5:81 | …atatan kaki surah Āli ‘Imrān⟦ (3)⟧: 28. | …atatan kaki surah Āli ‘Imrān⟦/3⟧: 28. |
| 6:34 | … yang sudah tertulis di Lauh⟦ulm⟧ahfuz. Di antaranya adalah b… | … yang sudah tertulis di Lauh⟦ M⟧ahfuz. Di antaranya adalah b… |
| 6:38 | …sirkan kitab itu dengan Lauh⟦ulm⟧ahfuz sehingga kalimat ini m… | …sirkan kitab itu dengan Lauh⟦ M⟧ahfuz sehingga kalimat ini m… |
| 6:121 | …atatan kaki surah Āli ‘Imrān⟦ (3)⟧: 28. | …atatan kaki surah Āli ‘Imrān⟦/3⟧: 28. |
| 6:128 | …atatan kaki surah Āli ‘Imrān⟦ (3)⟧: 28. \| 261) Masing-masing t… | …atatan kaki surah Āli ‘Imrān⟦/3⟧: 28. \| 261) Masing-masing t… |
| 7:3 | …atatan kaki surah Āli ‘Imrān⟦ (3)⟧: 28. | …atatan kaki surah Āli ‘Imrān⟦/3⟧: 28. |
| 7:27 | …atatan kaki surah Āli ‘Imrān⟦ (3)⟧: 28. | …atatan kaki surah Āli ‘Imrān⟦/3⟧: 28. |
| 7:28 | 269) Maksud ⟦⟧melakukan kekejian di sini a… | 269) Maksud ⟦kata ⟧melakukan kekejian di sini a… |
| 7:30 | …atatan kaki surah Āli ‘Imrān⟦ (3)⟧: 28. | …atatan kaki surah Āli ‘Imrān⟦/3⟧: 28. |
| 7:54 | …askan dalam surah an-Nāzi‘āt⟦ (79)⟧: 27‒33. \| 275) Bersemayam d… | …askan dalam surah an-Nāzi‘āt⟦/79⟧: 27‒33. \| 275) Bersemayam d… |
| 7:160 | …atatan kaki surah al-Baqarah⟦ (2)⟧: 57. | …atatan kaki surah al-Baqarah⟦/2⟧: 57. |
| 7:186 | …atatan kaki surah al-Baqarah⟦ (2)⟧: 26. | …atatan kaki surah al-Baqarah⟦/2⟧: 26. |
| 7:200 | …erlindung dengan membaca “Aʻ⟦ū⟧żu billāhi minasy syaiṭānir … | …erlindung dengan membaca “Aʻ⟦u⟧żu billāhi minasy syaiṭānir … |
| 8:41 | … ganimah itu dibagi kepada: ⟦(1) Allah Swt. dan Rasul-Nya, (2) kerabat Rasul (Bani Hasyim dan Bani Muttalib), (3) anak yatim, (4) orang miskin, dan (⟧5) ibnusabil, yaitu orang ya… | … ganimah itu dibagi kepada: ⟦1) Allah Swt. dan Rasul-Nya, 2) kerabat Rasul (Bani Hasyim dan Bani Muṭṭalib), 3) anak yatim, 4) orang miskin, dan ⟧5) ibnusabil, yaitu orang ya… |
| 8:72 | …atatan kaki surah Āli ‘Imrān⟦ (3)⟧: 28. | …atatan kaki surah Āli ‘Imrān⟦/3⟧: 28. |
| 9:23 | …atatan kaki surah Āli ‘Imrān⟦ (3)⟧: 28. | …atatan kaki surah Āli ‘Imrān⟦/3⟧: 28. |
| 9:71 | …atatan kaki surah Āli ‘Imrān⟦ (3)⟧: 28. | …atatan kaki surah Āli ‘Imrān⟦/3⟧: 28. |
| 9:114 | …terdapat dalam surah Ibrāhīm⟦ (14): 41 dan Maryam (19)⟧: 47. | …terdapat dalam surah Ibrāhīm⟦/14: 41 dan Maryam/19⟧: 47. |
| 10:3 | … catatan kaki surah al-A‘rāf⟦ (7): 54⟧ \| 342) Bersemayam di atas ʻ… | … catatan kaki surah al-A‘rāf⟦/7: 54.⟧ \| 342) Bersemayam di atas ʻ… |
| 10:5 | … satu tahun (surah at-Taubah⟦ [9]⟧: 36). | … satu tahun (surah at-Taubah⟦/9⟧: 36). |
| 11:7 | … catatan kaki surah al-A‘rāf⟦ (7)⟧: 54. | … catatan kaki surah al-A‘rāf⟦/7⟧: 54. |
| 11:17 | 352) ⟦Saksi di sini dapat berart⟧i Jibril a.s., Al-Qur’an, at… | 352) ⟦Ada yang menafsirkan saksi sebaga⟧i Jibril a.s., Al-Qur’an, at… |
| 11:20 | …atatan kaki surah Āli ‘Imrān⟦ (3)⟧: 28. | …atatan kaki surah Āli ‘Imrān⟦/3⟧: 28. |
| 11:113 | …atatan kaki surah Āli ‘Imrān⟦ (3)⟧: 28. | …atatan kaki surah Āli ‘Imrān⟦/3⟧: 28. |
| 12:8 | …ng dimaksud saudara kandung ⟦⟧Yusuf a.s. adalah Bunyamin. | …ng dimaksud saudara kandung ⟦Nabi ⟧Yusuf a.s. adalah Bunyamin. |
| 12:20 | 367) Mereka khawatir ⟦⟧Yusuf a.s. akan ditemukan ol… | 367) Mereka khawatir ⟦Nabi ⟧Yusuf a.s. akan ditemukan ol… |
| 12:21 | …ang dari Mesir yang membeli ⟦⟧Yusuf a.s. itu adalah seoran… | …ang dari Mesir yang membeli ⟦Nabi ⟧Yusuf a.s. itu adalah seoran… |
| 13:2 | … catatan kaki surah al-A‘rāf⟦ (7)⟧: 54. | … catatan kaki surah al-A‘rāf⟦/7⟧: 54. |
| 13:14 | …uan atas kandungan kalimat l⟦ā⟧ ilāha illallāh dan juga dit… | …uan atas kandungan kalimat l⟦a⟧ ilāha illallāh dan juga dit… |
| 15:52 | …gkap, lihat surah aż-Żāriyāt⟦ (51)⟧: 27. | …gkap, lihat surah aż-Żāriyāt⟦/51⟧: 27. |
| 16:36 | …atatan kaki surah al-Baqarah⟦ (2)⟧: 26. | …atatan kaki surah al-Baqarah⟦/2⟧: 26. |
| 16:125 | …membedakan antara yang hak d⟦⟧an yang batil. | …membedakan antara yang hak d⟦eng⟧an yang batil. |
| 17:33 | … catatan kaki surah al-An‘ām⟦ (6): 151. \| 428) Yang dimaksud dengan kekuasaan di sini ialah kewenangan ahli waris korban pembunuhan atau pemerintah yang sah untuk menuntut kisas atau menerima diat (lihat surah al-Baqarah [2]: 178 dan an-Nisā’ [4]⟧: 92). | … catatan kaki surah al-An‘ām⟦/6: 151. \| 428) Yang dimaksud dengan kekuasaan di sini ialah kewenangan ahli waris korban pembunuhan atau pemerintah yang sah untuk menuntut kisas atau menerima diat (lihat surah al-Baqarah/2: 178 dan an-Nisā’/4⟧: 92). |
| 17:60 | …(lihat dalam surah aṣ-Ṣāffāt⟦ [37]: 62 dan ad-Dukhān [44]⟧: 43). | …(lihat dalam surah aṣ-Ṣāffāt⟦/37: 62 dan ad-Dukhān/44⟧: 43). |
| 17:76 | …ereka. Hijrah Nabi Muhammad ⟦saw. ⟧ke Madinah bukan karena peng… | …ereka. Hijrah Nabi Muhammad ⟦⟧ke Madinah bukan karena peng… |
| 17:97 | …atatan kaki surah Āli ‘Imrān⟦ (3)⟧: 28. | …atatan kaki surah Āli ‘Imrān⟦/3⟧: 28. |
| 18:50 | …atatan kaki surah Āli ‘Imrān⟦ (3)⟧: 28. | …atatan kaki surah Āli ‘Imrān⟦/3⟧: 28. |
| 18:102 | …atatan kaki surah Āli ‘Imrān⟦ (3)⟧: 28. | …atatan kaki surah Āli ‘Imrān⟦/3⟧: 28. |
| 19:55 | …at bahwa yang dimaksud ahlah⟦ū⟧ ialah keluarganya, sedangka… | …at bahwa yang dimaksud ahlah⟦u⟧ ialah keluarganya, sedangka… |
| 19:87 | …Nya, dan bertakwa kepada-Nya⟦.⟧ | …Nya, dan bertakwa kepada-Nya⟦⟧ |
| 20:5 | … catatan kaki surah al-A‘rāf⟦ (7)⟧: 54. | … catatan kaki surah al-A‘rāf⟦/7⟧: 54. |
| 20:40 | …isahkan dalam surah al-Qaṣaṣ⟦ (28)⟧: 15. \| 469) Nabi Musa a.s. … | …isahkan dalam surah al-Qaṣaṣ⟦/28⟧: 15. \| 469) Nabi Musa a.s. … |
| 20:77 | …at (lihat surah asy-Syu‘arā’⟦ [26]⟧: 63). | …at (lihat surah asy-Syu‘arā’⟦/26⟧: 63). |
| 20:80 | …atatan kaki surah al-Baqarah⟦ (2)⟧: 57. | …atatan kaki surah al-Baqarah⟦/2⟧: 57. |
| 20:88 | … catatan kaki surah al-A‘rāf⟦ (7)⟧: 148. | … catatan kaki surah al-A‘rāf⟦/7⟧: 148. |
| 20:115 | …sebut dalam surah al-Baqarah⟦ (2)⟧: 35. | …sebut dalam surah al-Baqarah⟦/2⟧: 35. |
| 20:133 | 487) Lihat surah al-Isrā’⟦ (17)⟧: 90‒93. | 487) Lihat surah al-Isrā’⟦/17⟧: 90‒93. |
| 21:78 | …i ganti kerusakan ladangnya.⟦⟧ | …i ganti kerusakan ladangnya.⟦ Akan tetapi, Nabi Sulaiman a.s. memutuskan bahwa pemilik kambing harus menanami ladang itu hingga kembali seperti semula. Pada saat yang sama, pemilik kambing wajib menyerahkan kambingnya untuk dimanfaatkan oleh pemilik ladang sampai tanaman itu tumbuh kembali.⟧ |
| 21:79 | 492) ⟦Berbeda dari putusan Nabi Daud a.s., Nabi Sulaiman a.s. memutuskan agar kambing-kambing itu diserahkan sementara kepada pemilik tanaman untuk diambil manfaatnya. Pemilik kambing diharuskan⟧ mengganti tanaman itu denga… | 492) ⟦Menurut riwayat Ibnu Abbas, ada sekawanan kambing yang merusak tanaman pada waktu malam. Pemilik tanaman mengadukan hal ini kepada Nabi Daud a.s. Ia memutuskan bahwa kambing-kambing itu harus diserahkan kepada pemilik tanaman sebagai ganti tanaman yang rusak. Akan tetapi, Nabi Sulaiman a.s. memutuskan agar kambing-kambing itu diserahkan sementara kepada pemilik tanaman untuk diambil manfaatnya. Pemilik kambing diharuskan pula⟧ mengganti tanaman itu denga… |
| 21:105 | …nabi setelah ditulis di Lauh⟦ulm⟧ahfuz. | …nabi setelah ditulis di Lauh⟦ M⟧ahfuz. |
| 22:29 | …-‘Atīq berarti ‘rumah tua’. ⟦Baitullah disebut⟧ demikian karena merupakan r… | …-‘Atīq berarti ‘rumah tua’. ⟦Dinamakan⟧ demikian karena merupakan r… |
| 22:33 | 502) Lihat surah al-Baqarah⟦ (2)⟧: 196. \| 503) Maksudnya, hew… | 502) Lihat surah al-Baqarah⟦/2⟧: 196. \| 503) Maksudnya, hew… |
| 22:52 | …gan ‘membaca’ dan umniyyatih⟦ī⟧ dengan ‘bacaannya.’ Maksudn… | …gan ‘membaca’ dan umniyyatih⟦i⟧ dengan ‘bacaannya.’ Maksudn… |
| 24:11 | …etelah perang dengan Bani Mu⟦staliq pada bulan Syakban 5 H. Perang itu diikuti kaum munafik dan turut pula ‘Aisyah r.a. dengan Nabi saw. berdasarkan undian yang diadakan di antara istri-istri beliau. Dalam perjalanan kembali, mereka berhenti pada suatu tempat. ‘Aisyah r.a. keluar dari sekedupnya untuk suatu keperluan, kemudian kembali. Tiba-tiba dia merasa kalungnya hilang, lalu dia pun mencarinya. Sementara itu, rombongan berangkat dengan persangkaan bahwa ‘Aisyah r.a. masih ada dalam sekedup. Setelah ‘Aisyah r.a. mengetahui sekedupnya sudah berangkat, dia duduk di tempatnya dan berharap sekedup itu akan kembali menjemputnya. Secara kebetulan, seorang sahabat Nabi bernama Safwan bin Mu‘attal lewat di tempat itu dan menemukan seseorang yang sedang tidur sendirian. Safwan terkejut seraya mengucapkan, “Innā lillāhi wa innā ilaihi rāji‘ūn, istri Rasul!” ‘Aisyah r.a. terbangun. Lalu, Safwan mempersilakan ‘Aisyah menaiki untanya. S⟧afwan berjalan menuntun unta… | …etelah perang dengan Bani Mu⟦ṣṭaliq pada bulan Syakban 5 H. Perang itu diikuti kaum munafik dan turut pula ‘Aisyah r.a. dengan Nabi saw. berdasarkan undian yang diadakan di antara istri-istri beliau. Dalam perjalanan kembali, mereka berhenti pada suatu tempat. ‘Aisyah r.a. keluar dari sekedupnya untuk suatu keperluan, kemudian kembali. Tiba-tiba dia merasa kalungnya hilang, lalu dia pun mencarinya. Sementara itu, rombongan berangkat dengan persangkaan bahwa ‘Aisyah r.a. masih ada dalam sekedup. Setelah ‘Aisyah r.a. mengetahui sekedupnya sudah berangkat, dia duduk di tempatnya dan berharap sekedup itu akan kembali menjemputnya. Secara kebetulan, seorang sahabat Nabi bernama Ṣafwan bin Mu‘aṭṭal lewat di tempat itu dan menemukan seseorang yang sedang tidur sendirian. Ṣafwan terkejut seraya mengucapkan, “Innā lillāhi wa innā ilaihi rāji‘ūn, istri Rasul!” ‘Aisyah r.a. terbangun. Lalu, Ṣafwan mempersilakan oleh ‘Aisyah menaiki untanya. Ṣ⟧afwan berjalan menuntun unta… |
| 25:59 | … catatan kaki surah al-A‘rāf⟦ (7)⟧: 54. | … catatan kaki surah al-A‘rāf⟦/7⟧: 54. |
| 26:18 | 538) ⟦⟧Musa a.s. tinggal bersama Fi… | 538) ⟦Nabi ⟧Musa a.s. tinggal bersama Fi… |
| 27:54 | …ini adalah penyimpangan seks⟦ual⟧, termasuk hubungan sejenis. | …ini adalah penyimpangan seks⟦⟧, termasuk hubungan sejenis. |
| 28:22 | … catatan kaki surah al-A‘rāf⟦ (7)⟧: 85. | … catatan kaki surah al-A‘rāf⟦/7⟧: 85. |
| 28:30 | ⟦562) Di tempat dan saat itulah Nabi Musa a.s. diangkat sebagai rasul.⟧ | ⟦⟧ |
| 28:31 | …upa terdapat pada surah Ṭāhā⟦ (20)⟧: 20. | …upa terdapat pada surah Ṭāhā⟦/20⟧: 20. |
| 28:58 | …g dan tidak dimakmurkan lagi⟦⟧ sehingga akhirnya kembali k… | …g dan tidak dimakmurkan lagi⟦,⟧ sehingga akhirnya kembali k… |
| 29:41 | …atatan kaki surah Āli ‘Imrān⟦ (3)⟧: 28. | …atatan kaki surah Āli ‘Imrān⟦/3⟧: 28. |
| 30:29 | …acatan kaki surah al-Baqarah⟦ (2)⟧: 26. | …acatan kaki surah al-Baqarah⟦/2⟧: 26. |
| 31:16 | 599) Allah Maha⟦ L⟧embut artinya ialah ilmu All… | 599) Allah Maha⟦l⟧embut artinya ialah ilmu All… |
| 32:4 | … catatan kaki surah al-A‘rāf⟦ (7)⟧: 54. | … catatan kaki surah al-A‘rāf⟦/7⟧: 54. |
| 33:56 | …at, seperti dengan perkataan⟦, “Allāhumma ṣalli ‘alā Muḥammad”. \| 621) Dengan mengucapkan perkataan seperti, “Assalāmu ‘alaika ayyuhan-nabi”,⟧ yang artinya ‘semoga kesela… | …at, seperti dengan perkataan⟦ Allāhumma ṣalli ‘alā Muhammad. \| 621) Dengan mengucapkan perkataan seperti Assalāmu ‘alaika ayyuhan-nabi⟧ yang artinya ‘semoga kesela… |
| 37:91 | ⟦648) Pertanyaan tersebut diajukan sebagai ejekan pada berhala-berhala yang diberi sajian makanan, tetapi tidak bisa memakannya.⟧ | ⟦⟧ |
| 39:53 | …syirik (lihat surah an-Nisā’⟦ [4]⟧: 48). | …syirik (lihat surah an-Nisā’⟦/4⟧: 48). |
| 44:3 | …runnya Al-Qur’an pada malam ⟦L⟧ailatulqadar adalah bahwa Al… | …runnya Al-Qur’an pada malam ⟦l⟧ailatulqadar adalah bahwa Al… |
| 48:15 | … akhir tahun keenam Hijriah.⟦⟧Kemudian, pada Muharam tahun… | … akhir tahun keenam Hijriah.⟦ ⟧Kemudian, pada Muharam tahun… |
| 48:27 | …ta Makkah dan Masjidilharam.⟦Sebagian mereka menggunduli rambut dan yang lain memendekkannya. Nabi mengatakan bahwa mimpi beliau itu akan terjadi. Kemudian, berita ini tersiar di kalangan kaum muslim, orang-orang munafik, serta orang-orang Yahudi dan Nasrani. Setelah Perjanjian Hudaibiah⟧tercapai dan kaum muslim gag… | …ta Makkah dan Masjidilharam.⟦ Sebagian mereka menggunduli rambut dan yang lain memendekkannya. Nabi mengatakan bahwa mimpi beliau itu akan terjadi. Kemudian, berita ini tersiar di kalangan kaum muslim, orang-orang munafik, serta orang-orang Yahudi dan Nasrani. Setelah Perjanjian Hudaibiah ⟧tercapai dan kaum muslim gag… |
| 51:7 | …) Yang dimaksud dengan żātil⟦ḥubuk(jalan-jalan yang kukuh) adalah garis edar bintang, planet, dan benda-benda angkasa lainnya. Ada pula yang mengartikan żātilḥubuk⟧dengan ‘memiliki ciptaan yan… | …) Yang dimaksud dengan żātil⟦ ḥubuk (jalan-jalan yang kukuh) adalah garis edar bintang, planet, dan benda-benda angkasa lainnya. Ada pula yang mengartikan żātil ḥubuk ⟧dengan ‘memiliki ciptaan yan… |
| 57:3 | 709) Maha⟦ Awal berarti telah ada sebelum segala sesuatu ada sehingga tidak ada yang mendahului-Nya; Maha Akhir berarti akan hidup selamanya setelah segala sesuatu musnah; Maha Zahir berarti wujud-Nya begitu nyata, baik melalui perenungan atas alam semesta yang Dia ciptakan maupunmelalui pembuktian logika dan rasa; dan Maha Batin ⟧berarti bahwa zat dan hakika… | 709) Maha⟦awalberarti telah ada sebelum segala sesuatu ada sehingga tidak ada yang mendahului-Nya; Mahaakhirberarti akan hidup selamanya setelah segala sesuatu musnah; Mahazahir berarti wujud-Nya begitu nyata, baik melalui perenungan atas alam semesta yang Dia ciptakan maupunmelalui pembuktian logika dan rasa; dan Mahabatin⟧berarti bahwa zat dan hakika… |
| 58:1 | …kenaan dengan Khaulah binti ⟦Sa‘labah yang dizihar oleh suaminya, Aus bin S⟧amit, dengan mengatakan, “Ka… | …kenaan dengan Khaulah binti ⟦Ṡa‘labah yang dizihar oleh suaminya, Aus bin aṣ-Ṣ⟧amit, dengan mengatakan, “Ka… |
| 59:6 | …jelaskan pada surah al-Anfāl⟦ (8)⟧: 41. | …jelaskan pada surah al-Anfāl⟦/8⟧: 41. |
| 60:4 | … kafir (lihat surah an-Nisā’⟦ [4]⟧: 48). | … kafir (lihat surah an-Nisā’⟦/4⟧: 48). |
| 70:18 | …dnya adalah orang-orang yang⟦⟧menyimpan hartanya, tidak ma… | …dnya adalah orang-orang yang⟦ ⟧menyimpan hartanya, tidak ma… |
| 70:30 | …tatan kaki surah al-Mu’minūn⟦ (23)⟧: 6. | …tatan kaki surah al-Mu’minūn⟦/23⟧: 6. |
| 70:37 | …nurut sebagian mufasir, pada⟦⟧suatu hari orang-orang musyr… | …nurut sebagian mufasir, pada⟦ ⟧suatu hari orang-orang musyr… |
| 71:14 | 729) Lihat surah al-Mu’minūn⟦ (23)⟧: 12‒14. | 729) Lihat surah al-Mu’minūn⟦/23⟧: 12‒14. |
| 75:14 | … tersebut dalam surah an-Nūr⟦ (24)⟧: 24. | … tersebut dalam surah an-Nūr⟦/24⟧: 24. |
| 86:11 | … kembali ke bumi, dan begitu⟦⟧seterusnya. | … kembali ke bumi, dan begitu⟦ ⟧seterusnya. |
