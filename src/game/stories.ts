// Each setting supplies its own room names, props and leads. The person's name
// always appears in the nominative so the text works for every member of the cast.
export const settings = [
  {
    rooms: ['Stüdyo', 'Reji', 'Plak Arşivi', 'Bekleme Salonu', 'Santral'],
    props: 'PMRDB',
    leads: [
      ['Açık Mikrofon', 'Harbiye’de gece haberlerini okuyan {ad} son cümlesini bitiremedi. Açık kalan mikrofondan bir vapur düdüğü duyuldu.',
        'Düdük sesi bir efekt plağından geliyordu. {katil} o sesi telefonda bir tanığa dinletip iskelede olduğuna inandırmıştı.'],
      ['Sessiz Dakika', 'Radyoevinde bant tam bir dakika boyunca sessiz. Spiker {ad} o sırada öldürüldü. Bandın iki ucunda da taze tutkal var.',
        'Çöp kutusundaki bant parçası yerine eklenince kayıp dakika geri geldi. Kayıtta {katil} yayın başlamadan önceki son tehdidini savuruyordu.'],
      ['İstek Saati', 'Dinleyici mektuplarının hepsinde aynı şarkı yazılıydı. Programı sunan {ad} o gece ilk kez isteği geri çevirdi.',
        'Zarflardaki pulların arkasından birer rakam çıktı. Şarkı çalınca {katil} bu rakamlarla kasayı açacak, suçu da programcıya yıkacaktı.'],
    ],
  },
  {
    rooms: ['Matbaa', 'Dizgi Odası', 'Yazıhane', 'Depo', 'Arşiv'],
    props: 'RMDCR',
    leads: [
      ['Kurşun Harfler', 'Cağaloğlu’nda dizgici {ad} avucunda üç kurşun harfle bulundu. Sabah gazetesinin manşetinde tam üç harf eksikti.',
        'Üç harf yan yana gelince “ZAM” yazıyordu. {katil} sabaha kadar haberi saklayıp depodaki kâğıtları eski fiyattan almak istemişti.'],
      ['Gece Baskısı', 'Gece baskısını durduran {ad} kapıları kilitledi. Sabah, içerideki tek telefonun ahizesinde taze mürekkep vardı.',
        'Mürekkep, ertesi günün sahte manşetinde kullanılan mor boyayla aynıydı. {katil} kalıbı değiştirip ikinci bir matbaayı aramıştı.'],
      ['Tek Nüsha', 'Muhabir {ad} son yazısını matbaaya elden götürdü. Polis geldiğinde yazının tek nüshası hâlâ sıcaktı.',
        'Sayfa ışığa tutulunca bir önceki baskının izi okundu. {katil} kendi adının geçtiği satırı değiştirip yazıyı yeniden basmıştı.'],
    ],
  },
  {
    rooms: ['Fuaye', 'Salon', 'Gişe', 'Balkon', 'Makine Odası'],
    props: 'PDBCM',
    leads: [
      ['Kesik Şerit', 'Atlas’ta perde bir an karardı. Işıklar yandığında {ad} ölmüştü. Filmden kesilen iki metre şerit hâlâ kayıp.',
        'Kayıp şerit film kutusunun çift tabanından çıktı. Şeritte {katil} bir haber çekiminin arka planında çalıntı tabloyu arabaya yüklerken görünüyordu.'],
      ['Çifte Bilet', 'Suareye tek başına gelen {ad} iki bilet aldı. İkisinin de koçanında aynı koltuk numarası var.',
        'İkinci biletin arkası karbon kâğıdıyla kararmıştı. {katil} sahte bilet destesini satarken gerçek koçanı da vermişti.'],
      ['Tersine Film', 'Beyoğlu’nda makinist {ad} son bobini ters sarmış. Film geriye doğru oynatılınca perdede bir adres belirdi.',
        'Adresteki bodrumda çalıntı haber filmleri bulundu. {katil} her kopyadan birkaç kare kesmiş, makaralardaki kurşun mühürleri unutmuştu.'],
    ],
  },
  {
    rooms: ['Resepsiyon', 'Lobi', 'Oda 16', 'Oda 23', 'Kış Bahçesi'],
    props: 'BDMCP',
    leads: [
      ['Pirinç Anahtar', 'Pera’daki otelde {ad} hesabı sabah kapattı. Gece yarısı otelin bütün anahtarları bir zarfla polise gönderildi.',
        'Zarfın dibinde anahtarların balmumu kalıpları vardı. {katil} oteldeki bütün kilitlerin birer yedeğini yaptırmıştı.'],
      ['Boş Valiz', 'Otelde ölü bulunan {ad} dün ağır bir valizle gelmişti. Komi valizi açtığında içinden yalnızca terazi fişi çıktı.',
        'Fişte yazan ağırlık otelin kayıp gümüş takımıyla birebir tuttu. {katil} takımı parça parça çamaşır arabasına aktarmıştı.'],
      ['Hat Meşgul', 'Santral görevlisi {ad} son konuşmayı deftere kırmızı kalemle işlemişti. Aranan numara otelin kendi numarasıydı.',
        'Kırmızı kalem otelden çıkan aramaları gösteriyordu. {katil} aynı numaraya bağlı ikinci bir telefon hattını bitişik binaya çektirmişti.'],
    ],
  },
  {
    rooms: ['Atölye', 'Vitrin', 'Ofis', 'Depo', 'Avlu'],
    props: 'RCDMB',
    leads: [
      ['On Üç Vuruş', 'Kapalıçarşı’da bütün saatler aynı anda on üç kez çaldı. Saatçi {ad} o akşam dükkânı kapatmaya fırsat bulamadı.',
        'On üçüncü vuruş duvarın arkasından geldi. {katil} kasayı açan düzeneği saatlerin gürültüsüyle örtmeye çalışmıştı.'],
      ['Mavi Mine', 'Kuyumcu {ad} son siparişi teslim etmeden öldürüldü. Paketin ipine bir parça mavi mine takılmış.',
        'Mine parçası kayıp bir broşun kenarına tam oturdu. {katil} broşu eritmek için hurda altınların arasına saklamıştı.'],
      ['Eksik Dişli', 'Galata’da usta {ad} bir cep saatini onarmak için geceye kaldı. Sabah çırak, saatin içinde katlanmış bir fotoğraf buldu.',
        'Fotoğrafta {katil} çalındığı bildirilen saatleri tezgâha dizerken görülüyordu. Çırak büyüteçle camdaki yansımayı da seçti.'],
    ],
  },
  {
    rooms: ['Sahne', 'Kulis', 'Fuaye', 'Balkon', 'Kostüm Odası'],
    props: 'PDBRM',
    leads: [
      ['Son Replik', 'Kadıköy’deki provada {ad} suflörden bir cümleyi tekrarlamasını istedi. Suflör o gece tiyatroya hiç gelmemişti.',
        'Sahne altındaki makarada aynı cümle defalarca kayıtlıydı. {katil} provanın sürdüğüne kapıdaki bekçiyi böyle inandırmıştı.'],
      ['Siyah Eldiven', 'Prömiyerde {ad} selam vermeye çıkmadı. Perde kapanırken ön sıraya tek bir siyah eldiven düştü.',
        'Eldivenin astarında gişe anahtarı bulundu. {katil} öteki eldiveni hâlâ cebinde taşıyordu.'],
      ['Yedek Oyuncu', 'Afişte başrolü oynayan {ad} için bir yedek görünmüyordu. Oysa aynı kostümden iki tane dikilmişti.',
        'Terzinin prova defterinde ikinci kostümün ölçüleri duruyordu. {katil} o kostümle sahne kapısından başrol oyuncusu kılığında çıkmıştı.'],
    ],
  },
  {
    rooms: ['Okuma Salonu', 'Arşiv', 'Cilt Atölyesi', 'Hol', 'Yazıhane'],
    props: 'RRDMB',
    leads: [
      ['İade Tarihi', 'Beyazıt’ta kütüphaneci {ad} son kitabı teslim aldı. İade kartındaki bütün imzalar aynı elden çıkmış.',
        'İmzalar tek bir dolma kalemle atılmıştı. {katil} hayalî okurlar adına nadir kitapları yıllardır dışarı çıkarıyordu.'],
      ['Kayıp Cilt', 'Sahaf {ad} bir ansiklopedinin son cildini arıyordu. Sabah polis raflarda aynı cildin on iki kopyasını buldu.',
        'On iki cildin sırtında aynı numara, içlerinde on iki ayrı tapu vardı. {katil} yanlış cildi götürmüştü.'],
      ['Kenar Notu', 'Araştırmacı {ad} eski bir şehir rehberini açık bırakmıştı. Sayfa kenarına kurşun kalemle o geceki nöbet listesi yazılmış.',
        'İsimlerin baş harfleri rehberdeki bir sokağı gösteriyordu. {katil} kayıp el yazmalarını o sokaktaki bir ciltçiye bırakmıştı.'],
    ],
  },
  {
    rooms: ['Bilet Ofisi', 'Bekleme Salonu', 'Emanet Odası', 'Büfe', 'Santral'],
    props: 'DCMRB',
    leads: [
      ['Tek Yön', 'Haydarpaşa’da gişe memuru {ad} son yolcuya bir bilet kesti. Biletin üzerinde yıllar önce kapanan bir istasyonun adı var.',
        'Eski istasyonun mührü hâlâ geçerliydi. {katil} o mühürle yük vagonlarını boş bir hatta yönlendiriyordu.'],
      ['Emanet Fişi', 'Sirkeci’de yolcu {ad} trene binemedi. Paltosunun astarına dikilmiş emanet fişini iki ayrı kişi sordu.',
        'İki fişin yırtık kenarları birbirine uydu. {katil} emaneti tek başına alabilmek için kayıp yarıyı arıyordu.'],
      ['Sıfırıncı Peron', 'Garın hoparlöründen {ad} için bir anons yapıldı. Buluşma yeri olarak verilen peron hiçbir planda görünmüyor.',
        'Demiryolcuları eski posta tüneline sıfırıncı peron derdi. {katil} anonsu tünelin ucundaki yedek mikrofondan yapmıştı.'],
    ],
  },
  {
    rooms: ['Sergi Salonu', 'Atölye', 'Avlu', 'Ofis', 'Depo'],
    props: 'BMCRD',
    leads: [
      ['Islak İmza', 'Nişantaşı’ndaki sergide ressam {ad} kendi tablosunu tanımadı. Yirmi yıllık tuvalde imza henüz kurumamıştı.',
        'Verniğin altında asıl imza belirdi. {katil} imzayı kendi eliyle kapatmış, boyanın açılışa yetişeceğini sanmıştı.'],
      ['Boş Çerçeve', 'Açılışta kürsüye çıkan {ad} bir tablonun satıldığını duyurdu. Alıcı boş çerçeveyi alıp tuvali orada bıraktı.',
        'Çerçevenin iç çıtasında bir banka makbuzu bulundu. {katil} sahte satışın tek belgesini alıcıyla birlikte binadan çıkarmaya çalışmıştı.'],
      ['Çifte Portre', 'Ressam {ad} son modelini hatırlamadığını söylemişti. Gece, portrenin altında bir başka yüz ortaya çıktı.',
        'İlk portrede {katil} kayıp kolyeyi takıyordu. Yeniden boyanan tuvalin ince bir çatlağından tek bir inci görünmüştü.'],
    ],
  },
  {
    rooms: ['Dans Salonu', 'Sahne', 'Vestiyer', 'Teras', 'Kulis'],
    props: 'PMBDB',
    leads: [
      ['Yarım Vals', 'Tarabya’da orkestra şefi {ad} valsi yarıda kesti. Nota kâğıdına toplu iğneyle bir vapur bileti tutturulmuştu.',
        'Biletin üzerindeki delikler nota satırlarına denk geliyordu. {katil} kasanın şifresini nota adlarıyla kâğıda işlemişti.'],
      ['Kırmızı Karanfil', 'Gazino kapanırken {ad} son müşteriyi uğurladı. Sabah polis her masada sapı kesilmiş bir karanfil buldu.',
        'Kesik saplar vestiyerdeki bir bastonun içinden çıktı. {katil} masaları tek tek dolaşıp tanıkların sayısını böyle tutmuştu.'],
      ['Dördüncü Tango', 'Beyoğlu’nda piyanist {ad} aynı tangoyu dördüncü kez çaldı. Her tekrarda bir masa daha boşaldı.',
        'Tango, oyun masalarını toplama işaretiydi. {katil} son masadaki hesap defterini almaya dönünce piyanist çalmayı bıraktı.'],
    ],
  },
]
