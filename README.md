# Son Kare

1960’ların İstanbul’unda geçen, Türkçe ve tek oyunculu bir dedektiflik oyunu. İlk açılışta rehberli **İlk Baskı** dosyası gelir. On vakanın tamamına Vaka defteri üzerinden ulaşılabilir. İlerleme tarayıcıda dosya başına kaydedilir.

## Çalıştırma

Node.js 20.19+ (20.x) ya da 22.12+ ve npm gerekir.

```sh
npm ci
npm run dev
```

Üretim derlemesi `dist/` dizinine çıkar. Oyun, yazı tipleri ve çizimler yerel dosyalardan yüklenir.

```sh
npm run build
npm run preview -- --port 3000 --strictPort
```

## Denetimler

`npm run check` tür denetimini, `npm test` ise kural, çözüm tekliği ve tahminsiz çıkarım testlerini çalıştırır. Üretim önizlemesi açıkken `npm run test:browser` dokunma, klavye, kayıt ve ekran boyutu senaryolarını Chromium’da sınar. Sistem Chromium’u yoksa `npx playwright install chromium` kullanılabilir. Gerekirse tarayıcı yolunu `SON_KARE_CHROMIUM`, önizleme adresini `SON_KARE_TEST_URL` ile belirt.

## Yeni vaka ekleme

[src/game/cases.json](src/game/cases.json) dizisine benzersiz kimlikli bir kayıt ekle. `plan` ve `zemin` aynı boyutta kare dizgeler olmalı. Oda kodları 1’den başlar ve her oda kenardan bağlantılı olmalı. Eşya kodları ve ifade koşulları [src/game/rules.ts](src/game/rules.ts) içinde tanımlanır. `supheliler` dizisindeki her kayıt kişi adıyla başlar, ardından birlikte sağlanacak koşullar gelir. Gerekliyse `bosOdaYok` değerini `true` yap.

Beklenen konumları, katili ve odayı [tests/rules.test.ts](tests/rules.test.ts) dosyasındaki test verisine ekle. Testler aynı yerleşimi önce bağımsız çözüm sayacıyla, sonra gerekçeli eleme adımlarıyla doğrular. Vaka verisi, kural motoru, çıkarımlar ve kayıt kodu `src/game/`, arayüz `src/ui/` dizinindedir.
