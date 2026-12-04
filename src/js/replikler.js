/* ===== Fiş repliği: her koltuk fişinin altında rastgele, kısa bir film repliği (Ayarlar → Fiş & Mola → Fiş repliği)
   REPLIKLER varsayılan havuzdur: [replik, film, kategori]. Küfür, cinsellik ve sürprizi bozan (spoiler) replik yoktur.
   Kategoriler dengeli seçilir: önce açık kategorilerden biri, sonra o kategoriden bir replik.
   Kullanıcı ekler / silerse kendi listesi ST().quotes'a yazılır ===== */
const REPLIK_KAT = { pop: "En popüler", aks: "Aksiyon & macera", pun: "Punchline", kom: "Komedi", kisa: "Kısa & absürt", yer: "Yerli" };
const REPLIKLER = [
  /* ---- en popüler: klasikler ve aile filmleri ---- */
  ["Güç seninle olsun.", "Yıldız Savaşları", "pop"], ["Bu aradığınız droidler değil.", "Yıldız Savaşları", "pop"], ["İçimde kötü bir his var.", "Yıldız Savaşları", "pop"],
  ["Yap ya da yapma. Denemek yok.", "İmparator'un Saldırısı", "pop"], ["Seni seviyorum. – Biliyorum.", "İmparator'un Saldırısı", "pop"], ["Bu bir tuzak!", "Jedi'ın Dönüşü", "pop"],
  ["Houston, bir sorunumuz var.", "Apollo 13", "pop"], ["Hayat bir kutu çikolata gibidir.", "Forrest Gump", "pop"], ["Koş Forrest, koş!", "Forrest Gump", "pop"],
  ["Ona reddedemeyeceği bir teklif yapacağım.", "Baba", "pop"], ["Dostlarını yakın tut, düşmanlarını daha da yakın.", "Baba II", "pop"],
  ["Toto, artık Kansas'ta değiliz.", "Oz Büyücüsü", "pop"], ["Ev gibisi yok.", "Oz Büyücüsü", "pop"], ["Sarı tuğlalı yolu izle.", "Oz Büyücüsü", "pop"],
  ["Daha büyük bir tekneye ihtiyacımız olacak.", "Jaws", "pop"], ["Ölü insanlar görüyorum.", "Altıncı His", "pop"], ["Ben dünyanın kralıyım!", "Titanik", "pop"],
  ["Sonsuzluğa ve ötesine!", "Oyuncak Hikâyesi", "pop"], ["Yüzmeye devam et.", "Kayıp Balık Nemo", "pop"], ["Hakuna Matata!", "Aslan Kral", "pop"],
  ["Geçmiş acıtabilir.", "Aslan Kral", "pop"], ["Kim olduğunu hatırla.", "Aslan Kral", "pop"], ["Hayatın döngüsü.", "Aslan Kral", "pop"],
  ["Adım Bond. James Bond.", "Dr. No", "pop"], ["Çalkalanmış, karıştırılmamış.", "Goldfinger", "pop"], ["Kıymetlimiz.", "Yüzüklerin Efendisi", "pop"],
  ["Tek yüzük hepsine hükmedecek.", "Yüzüklerin Efendisi", "pop"], ["Büyük güç, büyük sorumluluk getirir.", "Örümcek Adam", "pop"], ["Ben Batman'im.", "Batman", "pop"],
  ["Yarın başka bir gün.", "Rüzgâr Gibi Geçti", "pop"], ["Paris hep bizim olacak.", "Kazablanka", "pop"], ["Bu, güzel bir dostluğun başlangıcı.", "Kazablanka", "pop"],
  ["Çal onu, Sam.", "Kazablanka", "pop"], ["Kaşık yok.", "Matrix", "pop"], ["Uyan, Neo.", "Matrix", "pop"], ["Kırmızı hap mı, mavi hap mı?", "Matrix", "pop"],
  ["Carpe diem. Günü yakala.", "Ölü Ozanlar Derneği", "pop"], ["Ey Kaptan! Kaptanım!", "Ölü Ozanlar Derneği", "pop"], ["İnşa edersen gelirler.", "Düşler Tarlası", "pop"],
  ["E.T. ev... telefon.", "E.T.", "pop"], ["Hayat bir yolunu bulur.", "Jurassic Park", "pop"], ["Hoş geldiniz... Jurassic Park'a.", "Jurassic Park", "pop"],
  ["Ohana aile demektir.", "Lilo ve Stitch", "pop"], ["Bırak gitsin!", "Karlar Ülkesi", "pop"], ["Macera seni bekliyor!", "Yukarı Bak", "pop"],
  ["Herkes yemek yapabilir!", "Ratatuy", "pop"], ["Sen bir büyücüsün, Harry.", "Harry Potter", "pop"], ["Mutluluk en karanlık zamanda bile bulunur.", "Harry Potter", "pop"],
  ["Expecto Patronum!", "Harry Potter", "pop"], ["Haylazlık tamamlandı.", "Harry Potter", "pop"], ["Talih hep sizden yana olsun.", "Açlık Oyunları", "pop"],
  ["Sevgi, zamanı ve mekânı aşar.", "Yıldızlararası", "pop"], ["Biraz daha büyük hayal etmekten korkma.", "Başlangıç", "pop"],
  ["Bir yıldıza dilek dilediğinde...", "Pinokyo", "pop"], ["Ayna ayna, söyle bana...", "Pamuk Prenses", "pop"], ["İkinci yıldızdan sağa, sabaha kadar dümdüz.", "Peter Pan", "pop"],
  ["Misafirimiz olun!", "Güzel ve Çirkin", "pop"], ["Deniz altında!", "Küçük Deniz Kızı", "pop"], ["Gerekli olanlar yeter.", "Orman Çocuğu", "pop"],
  ["Sen hiç böyle bir dost görmedin.", "Aladdin", "pop"], ["Hayatım ne zaman başlayacak?", "Karmakarışık", "pop"], ["Ben Olaf, sıcak sarılmaları severim.", "Karlar Ülkesi", "pop"],
  ["Beni hatırla.", "Coco", "pop"], ["Aslan harekette.", "Narnia Günlükleri", "pop"], ["Biz müzik yapanlarız, düş kuranlarız.", "Charlie'nin Çikolata Fabrikası", "pop"],
  ["Önemli olan trene binmeye karar vermektir.", "Kutup Ekspresi", "pop"], ["Kibar ve iyi olursak dünya da iyi olur.", "Paddington", "pop"],
  ["Uzayda kimse çığlığını duyamaz.", "Yaratık", "pop"], ["Üzgünüm Dave, korkarım bunu yapamam.", "2001: Bir Uzay Destanı", "pop"], ["Merhaba. Adım Inigo Montoya.", "Prenses Gelin", "pop"],
  ["Yollar mı? Gittiğimiz yerde yola gerek yok.", "Geleceğe Dönüş", "pop"], ["Hepimiz burada biraz deliyiz.", "Alice Harikalar Diyarında", "pop"], ["Yağmurdaki gözyaşları gibi.", "Blade Runner", "pop"],
  ["Elementer, sevgili Watson.", "Sherlock Holmes", "pop"],
  ["Günaydın prenses!", "Hayat Güzeldir", "pop"],
  ["Olmak ya da olmamak, işte bütün mesele bu.", "Hamlet", "pop"],
  ["Krallığım bir at için!", "III. Richard", "pop"],
  ["Romeo, Romeo! Neredesin Romeo?", "Romeo ve Juliet", "pop"],
  ["Bütün dünya bir sahnedir.", "Nasıl Hoşunuza Giderse", "pop"],

  /* ---- aksiyon & macera ---- */
  ["Geri döneceğim.", "Terminatör", "aks"], ["Yaşamak istiyorsan benimle gel.", "Terminatör", "aks"], ["Gelecek belli değil.", "Terminatör 2", "aks"],
  ["Neden bu kadar ciddisin?", "Kara Şövalye", "aks"], ["Geçemezsin!", "Yüzük Kardeşliği", "aks"], ["Bütün gün bunu yapabilirim.", "Kaptan Amerika", "aks"],
  ["Ben kaçınılmazım.", "Avengers: Endgame", "aks"], ["Avengers, toplanın!", "Avengers: Endgame", "aks"], ["Wakanda sonsuza dek!", "Kara Panter", "aks"],
  ["Burası Sparta!", "300", "aks"], ["Hayatta yaptıklarımız sonsuzlukta yankılanır.", "Gladyatör", "aks"], ["Eğlenmiyor musunuz?", "Gladyatör", "aks"],
  ["Adım Maximus.", "Gladyatör", "aks"], ["Hıza ihtiyacım var!", "Top Gun", "aks"], ["Düşünme, sadece yap.", "Top Gun: Maverick", "aks"],
  ["Önemli olan uçak değil, pilot.", "Top Gun: Maverick", "aks"], ["Görevin, eğer kabul edersen...", "Görevimiz Tehlike", "aks"],
  ["Bu mesaj beş saniye içinde kendini imha edecek.", "Görevimiz Tehlike", "aks"], ["Yılanlar. Neden hep yılanlar?", "Kutsal Hazine Avcıları", "aks"],
  ["X asla ama asla yeri işaret etmez.", "Indiana Jones ve Son Macera", "aks"], ["Yardım et Obi-Wan Kenobi, tek umudum sensin.", "Yıldız Savaşları", "aks"],
  ["Yol budur.", "The Mandalorian", "aks"], ["Bir ordumuz var. – Bizim de bir Hulk'umuz var.", "Avengers", "aks"], ["Sırrım bu: ben her zaman kızgınım.", "Avengers", "aks"],
  ["Dormammu, pazarlık etmeye geldim.", "Doctor Strange", "aks"], ["Bazen yürümeden önce koşman gerekir.", "Demir Adam", "aks"], ["Örümcek hissim karıncalanıyor!", "Örümcek Adam", "aks"],
  ["Bu bir kuş! Bu bir uçak!", "Süpermen", "aks"], ["Hiç ay ışığında şeytanla dans ettin mi?", "Batman", "aks"], ["Cila sür, cila sil.", "Karate Kid", "aks"],
  ["Canımızı alabilirler ama özgürlüğümüzü asla!", "Cesur Yürek", "aks"], ["Hayatımı çeyrek mil çeyrek mil yaşarım.", "Hızlı ve Öfkeli", "aks"],
  ["Benim için aile her şeydir.", "Hızlı ve Öfkeli", "aks"], ["Otobotlar, harekete geçin!", "Transformers", "aks"], ["Bugün kıyameti iptal ediyoruz!", "Pasifik Savaşı", "aks"],
  ["Yaşa. Öl. Tekrarla.", "Yarının Sınırında", "aks"], ["Baharat akmalı.", "Dune", "aks"], ["Okyanus beni seçti.", "Moana", "aks"],
  ["Gönüllü olarak katılıyorum!", "Açlık Oyunları", "aks"], ["Goonie'ler asla pes etmez!", "The Goonies", "aks"], ["Biz Vikingleriz. Bu mesleki bir risk.", "Ejderhanı Nasıl Eğitirsin", "aks"],
  ["Kaptan Jack Sparrow, lütfen.", "Karayip Korsanları", "aks"], ["Ne güzel bir gün!", "Mad Max: Fury Road", "aks"], ["Hiçbir şey bitmedi!", "Rambo", "aks"], ["Adrian!", "Rocky", "aks"], ["Kimi arayacaksın? Hayalet Avcıları!", "Hayalet Avcıları", "aks"],
  ["Ben Güç'le biriyim, Güç benimle.", "Rogue One", "aks"],
  ["İsyanlar umut üzerine kurulur.", "Rogue One", "aks"],
  ["Sıkı tutunun.", "Jurassic Park", "aks"],
  ["Bu bir müzeye ait!", "Son Macera", "aks"],
  ["Dost canlısı mahalle Örümcek Adam'ı.", "Örümcek Adam", "aks"],
  ["Ben Themyscira'lı Diana'yım.", "Wonder Woman", "aks"],
  ["Güç ve onur!", "Gladyatör", "aks"],
  ["Mordor'a öylece yürüyerek gidilmez.", "Yüzük Kardeşliği", "aks"],
  ["Bir maceraya çıkıyorum!", "Hobbit", "aks"],
  ["Bir kez Narnia kralı olan, hep kral kalır.", "Narnia Günlükleri", "aks"],
  ["Kurallar daha çok bir rehber gibidir.", "Karayip Korsanları", "aks"],
  ["Ormanda bekle, zarlar beş ya da sekiz gelene dek.", "Jumanji", "aks"],
  ["Akıntıları çaprazlamayın!", "Hayalet Avcıları", "aks"],

  /* ---- punchline: kısa ve vurucu ---- */
  ["Hasta la vista, baby.", "Terminatör 2", "pun"], ["Şanslı hissediyor musun?", "Kirli Harry", "pun"], ["Seni bulacağım.", "Takip", "pun"],
  ["Belirli becerilerim var.", "Takip", "pun"], ["Bu işler için fazla yaşlıyım.", "Cehennem Silahı", "pun"], ["Kişisel değil, sadece iş.", "Baba", "pun"],
  ["Asla bana ihtimalleri söyleme!", "İmparator'un Saldırısı", "pun"], ["Evet... Sanırım geri döndüm.", "John Wick", "pun"], ["Gerçeği kaldıramazsın!", "Birkaç İyi Adam", "pun"],
  ["Benimle mi konuşuyorsun?", "Taksi Şoförü", "pun"], ["Bana parayı göster!", "Jerry Maguire", "pun"], ["Beni 'merhaba'da kazanmıştın.", "Jerry Maguire", "pun"],
  ["Kung fu biliyorum.", "Matrix", "pun"], ["Tavşan deliği ne kadar derin, görelim.", "Matrix", "pun"], ["Aptal, aptalın yaptığıdır.", "Forrest Gump", "pun"],
  ["Nasıl istersen.", "Prenses Gelin", "pun"], ["Deli gibi kızgınım, artık buna katlanmayacağım!", "Şebeke", "pun"], ["Bay DeMille, yakın çekimime hazırım.", "Sunset Bulvarı", "pun"],
  ["Ya yaşamakla meşgul ol ya da ölmekle.", "Esaretin Bedeli", "pun"], ["Umut iyi bir şeydir.", "Esaretin Bedeli", "pun"], ["Senin suçun değil.", "Can Dostum", "pun"],
  ["Neden düşeriz? Kalkmayı öğrenmek için.", "Batman Başlıyor", "pun"], ["Ya kahraman ölürsün ya da kötüye dönüşecek kadar yaşarsın.", "Kara Şövalye", "pun"],
  ["Korku, aklı öldürendir.", "Dune", "pun"], ["Kaza diye bir şey yoktur.", "Kung Fu Panda", "pun"], ["Dün tarihtir, yarın sırdır, bugün bir armağandır.", "Kung Fu Panda", "pun"],
  ["Seni görüyorum.", "Avatar", "pun"], ["Uzun ve verimli yaşa.", "Uzay Yolu", "pun"], ["Uzay: son sınır.", "Uzay Yolu", "pun"],
  ["İnancının eksikliğini rahatsız edici buluyorum.", "Yıldız Savaşları", "pun"], ["Boyut önemli değil.", "İmparator'un Saldırısı", "pun"], ["Korku karanlık tarafa giden yoldur.", "Gizli Tehlike", "pun"],
  ["Gezinenlerin hepsi kaybolmuş değildir.", "Yüzüklerin Efendisi", "pun"], ["Ama benden haberin var.", "Karayip Korsanları", "pun"], ["Herkes maske takabilir.", "Örümcek-Evrene Geçiş", "pun"],
  ["Ben kötüyüm ve bu iyi bir şey.", "Oyunbozan Ralph", "pun"], ["Bazı insanlar için erimeye değer.", "Karlar Ülkesi", "pun"], ["Sende bir dost var.", "Oyuncak Hikâyesi", "pun"],
  ["Görüşemezsek diye: tünaydın, iyi akşamlar, iyi geceler!", "Truman Show", "pun"], ["Dövüş Kulübü hakkında konuşmazsın.", "Dövüş Kulübü", "pun"],
  ["Kuzular sustu mu, Clarice?", "Kuzuların Sessizliği", "pun"], ["Hepimiz ara sıra biraz çıldırırız.", "Sapık", "pun"], ["Önemli olan düşüş değil, iniş.", "Nefret", "pun"],
  ["Kimse mükemmel değildir.", "Bazıları Sıcak Sever", "pun"], ["Ben Spartaküs'üm!", "Spartaküs", "pun"], ["Ben senin en büyük hayranınım.", "Misery", "pun"],
  ["Kemerlerinizi bağlayın, sarsıntılı bir gece olacak.", "Perde Açılıyor", "pun"], ["İşte Johnny!", "Cinnet", "pun"], ["Sevmek, asla özür dilememektir.", "Aşk Hikâyesi", "pun"],
  ["Kendimi bildim bileli gangster olmak istedim.", "Sıkı Dostlar", "pun"], ["Bebeği kimse köşeye sıkıştıramaz.", "Kirli Dans", "pun"], ["Ben hayvan değilim, ben bir insanım!", "Fil Adam", "pun"],
  ["Sadece sevgi dünyayı kurtarabilir.", "Wonder Woman", "pun"], ["Bugün bizim bağımsızlık günümüz!", "Kurtuluş Günü", "pun"],
  ["Bir hayalin varsa onu korumalısın.", "Umudunu Kaybetme", "pun"],
  ["Asla vazgeçme, asla teslim olma!", "Galaxy Quest", "pun"],
  ["Herkes her şey olabilir.", "Zootropolis", "pun"],
  ["Bu uçmak değil, stille düşmek.", "Oyuncak Hikâyesi", "pun"],
  ["Kupa sadece boş bir kap.", "Arabalar", "pun"],
  ["Gizli malzeme yok.", "Kung Fu Panda", "pun"],
  ["Perdenin arkasındaki adama aldırmayın!", "Oz Büyücüsü", "pun"],
  ["Dikkatle bakıyor musunuz?", "Prestij", "pun"],
  ["Önemli olan ne kadar sert vurduğun değil.", "Rocky Balboa", "pun"],

  /* ---- komedi ---- */
  ["Devler soğan gibidir; katmanları vardır.", "Şrek", "kom"], ["Daha varmadık mı?", "Şrek 2", "kom"], ["Gülümseyin ve el sallayın, çocuklar.", "Madagaskar", "kom"],
  ["Hareket et, hareket et!", "Madagaskar", "kom"], ["Çok kabarık!", "Çılgın Hırsız", "kom"], ["Yani bir şansım var diyorsun!", "Salak ile Avanak", "kom"],
  ["Pekâlâ o zaman!", "Ace Ventura", "kom"], ["Bu hızlı tırmandı.", "O Bir Haber Spikeri", "kom"], ["Ben biraz önemli biriyim.", "O Bir Haber Spikeri", "kom"],
  ["Aşırı, aşırı, gülünç derecede yakışıklıyım.", "Zoolander", "kom"], ["Çarşamba günleri pembe giyeriz.", "Kötü Kızlar", "kom"], ["Bunu moda yapmaya çalışma, olmayacak.", "Kötü Kızlar", "kom"],
  ["Hiç olmaz!", "Clueless", "kom"], ["Ne yani, zor mu?", "Legally Blonde", "kom"], ["Hepsi bu.", "Şeytan Marka Giyer", "kom"],
  ["Çiçekli mi? Bahar için mi? Çığır açıcı.", "Şeytan Marka Giyer", "kom"], ["Noel Baba! Onu tanıyorum!", "Elf", "kom"], ["Noel neşesi, yüksek sesle şarkı söyleyerek yayılır.", "Elf", "kom"],
  ["Ciddi olamazsın! – Ciddiyim. Ve bana Shirley deme.", "Airplane!", "kom"], ["Sadece bir sıyrık.", "Monty Python ve Kutsal Kâse", "kom"], ["Ve şimdi bambaşka bir şey.", "Monty Python", "kom"],
  ["Schwartz seninle olsun.", "Uzay Topları", "kom"], ["Köpeğiniz ısırır mı?", "Pembe Panter Vuruyor", "kom"], ["Dostum kendini bilir.", "Büyük Lebowski", "kom"],
  ["Dum-dum, ver bana sakız!", "Müzede Bir Gece", "kom"], ["Bir ara verdik!", "Friends", "kom"], ["Pivot! Pivot!", "Friends", "kom"],
  ["Efsanevi!", "Ben Annenizle Nasıl Tanıştım", "kom"], ["Bekleyin... bekleyin...", "Ben Annenizle Nasıl Tanıştım", "kom"], ["Bazinga!", "The Big Bang Theory", "kom"],
  ["Havalı, havalı, havalı. Hiç şüphe yok.", "Brooklyn Nine-Nine", "kom"], ["Ay caramba!", "Simpsonlar", "kom"], ["Hazırım! Hazırım!", "Sünger Bob", "kom"],
  ["Scooby-Doo, neredesin?", "Scooby-Doo", "kom"], ["N'aber doktor?", "Bugs Bunny", "kom"], ["İşte bu kadar millet!", "Looney Tunes", "kom"],
  ["Pazartesileri sevmem.", "Garfield", "kom"], ["Bu Romalılar deli!", "Asteriks", "kom"], ["Ben sadece Ken'im.", "Barbie", "kom"],
  ["Yine mi aynı gün?", "Bugün Aslında Dündü", "kom"], ["Ni diyen şövalyeler!", "Monty Python ve Kutsal Kâse", "kom"], ["Teşekkür etme, rica ederim!", "Moana", "kom"],
  ["Her şey harika!", "Lego Filmi", "kom"], ["Sincap!", "Yukarı Bak", "kom"], ["Wilson!", "Yeni Hayat", "kom"], ["Sihirli kelimeyi söylemedin!", "Jurassic Park", "kom"],
  ["Hayat çok hızlı akıp gidiyor.", "Ferris Bueller'le Bir Gün", "kom"], ["Bir başkası!", "Thor", "kom"], ["O, iş yerinden bir arkadaş!", "Thor: Ragnarok", "kom"],
  ["Sabah da waffle yapacağım!", "Şrek", "kom"],
  ["Sana çorba yok!", "Seinfeld", "kom"],
  ["Sus ve paramı al!", "Futurama", "kom"],
  ["Yine başımıza güzel bir iş açtın!", "Laurel ve Hardy", "kom"],

  /* ---- kısa & absürt ---- */
  ["Adım Jeff.", "22 Jump Street", "kisa"], ["Muz!", "Minyonlar", "kisa"], ["Ben Groot.", "Galaksinin Koruyucuları", "kisa"], ["Kaçoww!", "Arabalar", "kisa"],
  ["Benim! Benim! Benim!", "Kayıp Balık Nemo", "kisa"], ["Sunum!", "Megamind", "kisa"], ["Skadoosh!", "Kung Fu Panda", "kisa"], ["Hayal edilemez!", "Prenses Gelin", "kisa"],
  ["Peynir, Gromit!", "Wallace ve Gromit", "kisa"], ["Sıkı tutun, örümcek maymun.", "Alacakaranlık", "kisa"], ["Kucaklaşma zamanı!", "Troller", "kisa"],
  ["Selam, ben Baymax.", "Büyük Kahraman 6", "kisa"], ["Kedicik!", "Sevimli Canavarlar", "kisa"], ["Eeeva!", "WALL-E", "kisa"], ["Bruno'dan bahsetmiyoruz!", "Encanto", "kisa"],
  ["Yabba dabba du!", "Taş Devri", "kisa"], ["Kawabanga!", "Ninja Kaplumbağalar", "kisa"], ["Hulk ezer!", "Avengers", "kisa"], ["Vingardium Leviosa!", "Harry Potter", "kisa"],
  ["Bibbidi-bobbidi-bu!", "Külkedisi", "kisa"], ["1,21 gigavat!", "Geleceğe Dönüş", "kisa"], ["Büyük Scott!", "Geleceğe Dönüş", "kisa"], ["Hobbitleri Isengard'a götürüyorlar!", "İki Kule", "kisa"],
  ["Sıfırdan kahramana!", "Herkül", "kisa"], ["Seni bir adam yapacağım!", "Mulan", "kisa"], ["D'oh!", "Simpsonlar", "kisa"], ["Pençe! Pençe!", "Oyuncak Hikâyesi", "kisa"], ["Ben hızım.", "Arabalar", "kisa"], ["Mufasa! Mufasa!", "Aslan Kral", "kisa"],
  ["Na na na na na na na na, Batman!", "Batman (dizi)", "kisa"],
  ["Bip bip!", "Looney Tunes", "kisa"],
  ["Ha-ha!", "Simpsonlar", "kisa"],
  ["Pika pika!", "Pokémon", "kisa"],
  ["Shazam!", "Shazam!", "kisa"],
  ["Hodor.", "Taht Oyunları", "kisa"],
  ["Tamam mı? Tamam.", "Aynı Yıldızın Altında", "kisa"],
  ["Unagi!", "Friends", "kisa"],
  ["Mmm... çörek.", "Simpsonlar", "kisa"],

  /* ---- yerli ---- */
  ["Sevgi neydi? Sevgi emekti.", "Selvi Boylum Al Yazmalım", "yer"], ["Komutan Logar, bir cisim yaklaşıyor!", "G.O.R.A.", "yer"], ["Her şey çok güzel olacak.", "Her Şey Çok Güzel Olacak", "yer"],
  ["Yıktın perdeyi, eyledin viran!", "Karagöz ile Hacivat", "yer"], ["Yâr bana bir eğlence!", "Karagöz ile Hacivat", "yer"], ["Hay hak!", "Karagöz ile Hacivat", "yer"],
  ["Ye kürküm ye!", "Nasreddin Hoca", "yer"], ["Ya tutarsa!", "Nasreddin Hoca", "yer"], ["Kazanın doğurduğuna inandın da öldüğüne mi inanmıyorsun?", "Nasreddin Hoca", "yer"],
  ["Damdan düşen hâlini damdan düşen bilir.", "Nasreddin Hoca", "yer"], ["İlim kavuktaysa, buyur kavuğu sen giy!", "Nasreddin Hoca", "yer"], ["Sen de haklısın.", "Nasreddin Hoca", "yer"],
  ["Kedi buysa et nerede? Et buysa kedi nerede?", "Nasreddin Hoca", "yer"], ["Nereye gittiğimi eşeğe sorun!", "Nasreddin Hoca", "yer"], ["Dünyanın ortası, eşeğimin bastığı yer!", "Nasreddin Hoca", "yer"],
];
const REPLIK_MAX = 60, REPLIK_FILM_MAX = 40;
const quotePool = () => Array.isArray(ST().quotes) ? ST().quotes : REPLIKLER;
/** havuzu düzenlemeden önce: varsayılan listeyi ayara kopyalar (kendi listesi yoksa) */
const ownQuotes = () => { if (!Array.isArray(ST().quotes)) ST().quotes = REPLIKLER.map(r => [...r]); return ST().quotes; };
/** açık kategoriler (Ayarlar → Fiş repliği); kategorisi olmayan (kendi eklenen eski) replikler her zaman havuzda */
const quoteCats = () => Array.isArray(ST().quoteCats) && ST().quoteCats.length ? ST().quoteCats : Object.keys(REPLIK_KAT);
let replikSon = -1;
/** rastgele replik { q, f } — kategoriler dengeli: önce kategori, sonra replik (art arda aynısı gelmez); ayar kapalıysa null */
function randomReplik() {
  const P = quotePool(); if (ST().quoteOnTicket === false || !P.length) return null;
  const on = new Set(quoteCats()), by = {};
  P.forEach((r, i) => { const c = r[2] || "diger"; if (r[2] && !on.has(r[2])) return; (by[c] = by[c] || []).push(i); });
  const cats = Object.keys(by); if (!cats.length) return null;
  let i, n = 0; do { const L = by[cats[Math.floor(Math.random() * cats.length)]]; i = L[Math.floor(Math.random() * L.length)]; } while (i === replikSon && P.length > 1 && ++n < 8);
  replikSon = i; return { q: P[i][0], f: P[i][1] || "" };
}
/** kendi listesi olanlara: varsayılan havuzdaki yeni replikleri ekler (aynı metin iki kez girmez); eklenen sayıyı döner */
function mergeDefaultQuotes() {
  const L = ownQuotes(), have = new Set(L.map(r => r[0].toLocaleLowerCase("tr-TR"))); let n = 0;
  for (const r of REPLIKLER) if (!have.has(r[0].toLocaleLowerCase("tr-TR"))) { L.push([...r]); n++; }
  for (const r of L) if (!r[2]) { const d = REPLIKLER.find(x => x[0] === r[0]); if (d) r[2] = d[2]; }
  return n;
}
