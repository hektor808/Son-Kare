# Son Kare

1960’ların İstanbul’unda geçen, Türkçe ve tek oyunculu bir dedektiflik oyunu. İlk açılışta rehberli **İlk Baskı** dosyası gelir. Vaka defterinden on hikâye dosyasına ve **Sonsuz vaka** moduna ulaşılabilir. İlerleme tarayıcıda kaydedilir.

## Portreler

İfadelerin altındaki **Portreler** düğmesiyle açık dosyadaki kişileri inceleyebilirsin. Telefonda ifade kartındaki yüze de dokunabilirsin. **Tüm kadro** seçeneği 112 portreyi alfabetik sırayla gösterir. Küçük resimlerle veya sağ ve sol ok tuşlarıyla gezinmek plandaki seçimini değiştirmez.

## Sonsuz vaka

Üst menüde **∞ Sonsuz vaka** düğmesini aç, zorluğu seç ve **Yeni vaka üret** düğmesine bas. Çözümden sonra **Sonraki vaka** aynı seviyede yeni bir dosya açar. Kolay 4×4, Orta 5×5, Zor ve Ekstrem 6×6 plan kullanır. Ekstrem vakalarda en az bir adım iki kişinin olası konumlarını veya bir odanın doluluk koşulunu birlikte değerlendirmeyi gerektirir.

Her zorlukta son dosya ve toplam çözüm sayısı saklanır. Yarım kalan dosyanı **Devam et** ile açabilirsin. Onun yerine yenisini üretmek için onay gerekir. Sıfırlayıp tekrar çözdüğün dosya ikinci kez sayılmaz. Sonsuz vakalar asıl on dosyanın ilerlemesini etkilemez.

Üretim tarayıcıda bir Web Worker içinde çalışır. Haricî servis veya API anahtarı gerekmez. [Üreteç](src/game/generator.ts) bağlantılı odalar kurar, bir yerleşimden yola çıkarak eşyaları ve ifadeleri seçer. Her şüphelinin başlangıçta en az iki aday karesi vardır. Dosya ancak `deduce` tahminsiz bir çözüm bulursa ve `countSolutions` tüm yerleşimin tek olduğunu doğrularsa açılır.

[Hikâyeler](src/game/stories.ts) on mekâna ait otuz giriş ve kapanıştan seçilir. Aynı seviyede son on başlık ve bir önceki kat planı tekrar kullanılmaz. Bulmacalar her seferinde yeniden üretilir. Hata ayıklarken kayıtlı `raw.id` içindeki tireden sonraki kısmı 36 tabanından sayıya çevirerek aynı sürümde `generateCase(level, seed)` ile dosyayı yeniden oluşturabilirsin.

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

Yeni bir kişinin kare WebP çizimini [portre dizinine](src/ui/portraits/) ekle. Dosya adını [portraitFor](src/game/cast.ts) belirler. Örneğin İrfan için `irfan.webp` kullanılır. Kişinin Sonsuz vaka modunda da görünmesi için adını aynı modüldeki `names` dizisine ekle.
