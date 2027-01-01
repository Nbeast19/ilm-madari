[![Ilm madari](promo/cover.png)](https://nbeast19.github.io/ilm-madari/)

# Ilm madari

[Open the library](https://nbeast19.github.io/ilm-madari/) · [Install on your device](https://nbeast19.github.io/ilm-madari/promo/) · [16-second introduction in Uzbek](https://nbeast19.github.io/ilm-madari/promo/ilm-madari.mp4) · [Sources](MANBALAR.md)

Read 114 surahs and 37 Hadith collections. Explore a graph of 12,841 narrators, compare readings, save bookmarks and write notes. English is the default interface. Select **UZ** or **عربي** to switch. The Quran and Hadith texts remain in Arabic. The original lessons are in Arabic or English.

## Install

- **iPhone or iPad** — Open the library in Safari. Tap Share → Add to Home Screen. Enable Open as Web App when available, then Add.
- **Android** — Open the library in Chrome. Choose Install app or Add to Home screen from the browser menu.
- **Mac** — Requires macOS 13 or later and Apple Command Line Tools. [Review the installer](mac/install.command), then run the following in Terminal. It compiles a local WebKit app, signs it locally and tests the packaged files before placing the result in ~/Applications. No administrator password is needed.

```bash
work=$(mktemp -d) &&
git clone --depth 1 https://github.com/Nbeast19/ilm-madari.git "$work/ilm-madari" &&
bash "$work/ilm-madari/mac/install.command"
```

The Mac app includes 151 PDFs. It is built locally and has no Apple notarization. To update, close the app and repeat the install. The installer moves the previous app into ~/Library/Application Support/Ilm madari/Backups.

**Offline reading** — In the installed web app, open the menu, choose Offline library and save the books while connected. Wait for the confirmation. Browser storage may be cleared by the operating system. Use an internet connection for PDFs on mobile, external commentary and the external game. Notes belong to the current browser or app. Download a copy in Notebook before clearing local data. They do not sync between devices.

**Research limits** — A graph path can combine several reports. It does not establish a single chain. Latin spellings are generated search aids and can contain errors. Verify names, numbering, quotations and grading with the original sources. See [attributions](MANBALAR.md) and [NASA images](space/SOURCES.md).

## O‘zbekcha

[Ilm madarini ochish](https://nbeast19.github.io/ilm-madari/) · [Mac o‘rnatuvchisi](https://nbeast19.github.io/ilm-madari/promo/#mac)

Tilni o‘zgartirish uchun **UZ** tugmasini bosing. Telefonda saytni bosh ekranga qo‘shing. O‘rnatilgan ilovada menyudan **Oflayn kutubxona** va **Oflayn saqlash**ni tanlang. Qaydlar shu qurilmada qoladi. Daftarim bo‘limidan ularni yuklab olish mumkin. Mac ilovasida 151 ta PDF ham oflayn ochiladi.

Tarmoq turli rivoyatlardagi aloqalarni birlashtiradi. Ikki roviy orasidagi yo‘lni bitta hadis sanadi deb qabul qilmang. Avtomatik yozilgan lotincha ismlarni arabcha asliga solishtiring.

## العربية

[افتح المكتبة](https://nbeast19.github.io/ilm-madari/) · [تثبيت التطبيق](https://nbeast19.github.io/ilm-madari/promo/)

اختر العربية من قائمة اللغات. أضف الموقع إلى الشاشة الرئيسية، ثم احفظ الكتب من قائمة التطبيق للقراءة دون إنترنت. الملاحظات محلية ويمكن تصديرها من الدفتر. يتضمن تطبيق ماك ١٥١ ملفًا للدروس.

تجمع الشبكة علاقات من روايات متعددة. المسار بين راويين ليس بالضرورة سندًا واحدًا. راجع الأسماء والنصوص في مصادرها الأصلية.

## Development

Serve this directory over localhost or HTTPS for service worker support. To check native build inputs, run `shasum -a 256 --check mac/checksums.sha256`. Update the checksums when changing those files. Increment the shell cache version in sw.js after changing the interface and update the data cache name in both sw.js and install.js when replacing the edition.


## 2.0

[37 books](https://nbeast19.github.io/ilm-madari/#hadis) · [27 authors](https://nbeast19.github.io/ilm-madari/#imom) · [Travel map](https://nbeast19.github.io/ilm-madari/#safar) · [Network](https://nbeast19.github.io/ilm-madari/#tarmoq)

Select an imam to watch transmission links appear in stages, or a narrator to highlight teachers and students. Select a layer for a closer view. **Replay** repeats the animation. **Spread** zooms in. **List** and **Details** open only on request. Drag in 3D to rotate and pinch to zoom.

**O‘zbekcha.** Imomni tanlasangiz, kitoblaridagi aloqalar bosqichma-bosqich chiziladi. Roviyni bossangiz, ustoz va shogirdlari ajraladi. Qatlamni tanlang yoki **Yoyish** bilan yaqinlashtiring. **Takrorlash** animatsiyani qayta boshlaydi. **Ro‘yxat** va **Batafsil** alohida ochiladi.

**العربية.** اختر إمامًا لمشاهدة روابط كتبه بالتدريج، أو راويًا لتمييز شيوخه وتلاميذه. اضغط على الطبقة لتقريبها. «أعد الحركة» يكرّر العرض. لا تظهر القائمة والتفاصيل إلا عند طلبهما.

The 280,404 positions include repetitions. The 299,553 chains and the itineraries are study aids. Verify them before quoting. Search is local. Arabic texts stay in their original language. Data attribution and license details are in [MANBALAR.md](MANBALAR.md).
