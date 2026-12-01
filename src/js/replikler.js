/* ===== Fiş repliği: her koltuk fişinin altında rastgele, kısa bir film repliği (Ayarlar → Fiş & Mola → Fiş repliği)
   REPLIKLER varsayılan havuzdur; kullanıcı ekler / silerse kendi listesi ST().quotes'a yazılır ===== */
const REPLIKLER = [
  ["Güç seninle olsun.", "Yıldız Savaşları"], ["Ben senin babanım.", "İmparator'un Saldırısı"], ["Yap ya da yapma. Denemek yok.", "İmparator'un Saldırısı"],
  ["Bu aradığınız droidler değil.", "Yıldız Savaşları"], ["Seni seviyorum. – Biliyorum.", "İmparator'un Saldırısı"], ["Bu bir tuzak!", "Jedi'ın Dönüşü"],
  ["İçimde kötü bir his var.", "Yıldız Savaşları"], ["Geri döneceğim.", "Terminatör"], ["Hasta la vista, baby.", "Terminatör 2"],
  ["Yaşamak istiyorsan benimle gel.", "Terminatör"], ["Gelecek belli değil.", "Terminatör 2"], ["Houston, bir sorunumuz var.", "Apollo 13"],
  ["Hayat bir kutu çikolata gibidir.", "Forrest Gump"], ["Koş Forrest, koş!", "Forrest Gump"], ["Benimle mi konuşuyorsun?", "Taksi Şoförü"],
  ["Ona reddedemeyeceği bir teklif yapacağım.", "Baba"], ["Dostlarını yakın tut, düşmanlarını daha da yakın.", "Baba II"], ["Toto, artık Kansas'ta değiliz.", "Oz Büyücüsü"],
  ["Ev gibisi yok.", "Oz Büyücüsü"], ["Daha büyük bir tekneye ihtiyacımız olacak.", "Jaws"], ["Ölü insanlar görüyorum.", "Altıncı His"],
  ["Ben dünyanın kralıyım!", "Titanik"], ["Sonsuzluğa ve ötesine!", "Oyuncak Hikâyesi"], ["Yüzmeye devam et.", "Kayıp Balık Nemo"],
  ["Hakuna Matata!", "Aslan Kral"], ["Geçmiş acıtabilir.", "Aslan Kral"], ["Kim olduğunu hatırla.", "Aslan Kral"],
  ["Neden bu kadar ciddisin?", "Kara Şövalye"], ["Adım Bond. James Bond.", "Dr. No"], ["Çalkalanmış, karıştırılmamış.", "Goldfinger"],
  ["Kıymetlimiz.", "Yüzüklerin Efendisi"], ["Geçemezsin!", "Yüzük Kardeşliği"], ["Tek yüzük hepsine hükmedecek.", "Yüzüklerin Efendisi"],
  ["Ben Groot.", "Galaksinin Koruyucuları"], ["Ben Demir Adam'ım.", "Demir Adam"], ["Bütün gün bunu yapabilirim.", "Kaptan Amerika"],
  ["Ben kaçınılmazım.", "Avengers: Endgame"], ["Seni 3000 kere seviyorum.", "Avengers: Endgame"], ["Avengers, toplanın!", "Avengers: Endgame"],
  ["Wakanda sonsuza dek!", "Kara Panter"], ["Büyük güç, büyük sorumluluk getirir.", "Örümcek Adam"], ["Ben Batman'im.", "Batman"],
  ["Yarın başka bir gün.", "Rüzgâr Gibi Geçti"], ["Paris hep bizim olacak.", "Kazablanka"], ["Bu, güzel bir dostluğun başlangıcı.", "Kazablanka"],
  ["Çal onu, Sam.", "Kazablanka"], ["Kaşık yok.", "Matrix"], ["Tavşan deliği ne kadar derin, görelim.", "Matrix"],
  ["Carpe diem. Günü yakala.", "Ölü Ozanlar Derneği"], ["Ey Kaptan! Kaptanım!", "Ölü Ozanlar Derneği"], ["İnşa edersen gelirler.", "Düşler Tarlası"],
  ["E.T. ev... telefon.", "E.T."], ["Bana parayı göster!", "Jerry Maguire"], ["Gerçeği kaldıramazsın!", "Birkaç İyi Adam"],
  ["Burası Sparta!", "300"], ["Hepimiz burada biraz deliyiz.", "Alice Harikalar Diyarında"], ["Yollar mı? Gittiğimiz yerde yola gerek yok.", "Geleceğe Dönüş"],
  ["Hayat bir yolunu bulur.", "Jurassic Park"], ["Sihirli kelimeyi söylemedin!", "Jurassic Park"], ["Ohana aile demektir.", "Lilo ve Stitch"],
  ["Bırak gitsin!", "Karlar Ülkesi"], ["Her şey harika!", "Lego Filmi"], ["Macera seni bekliyor!", "Yukarı Bak"],
  ["Sincap!", "Yukarı Bak"], ["Herkes yemek yapabilir!", "Ratatuy"], ["Yağmurdaki gözyaşları gibi.", "Blade Runner"],
  ["Kuzular sustu mu, Clarice?", "Kuzuların Sessizliği"], ["Ne güzel bir gün!", "Mad Max: Fury Road"], ["Bebeği kimse köşeye sıkıştıramaz.", "Kirli Dans"],
  ["Hepimiz ara sıra biraz çıldırırız.", "Sapık"], ["Wilson!", "Yeni Hayat"], ["Önemli olan düşüş değil, iniş.", "Nefret"],
  ["Hayatta yaptıklarımız sonsuzlukta yankılanır.", "Gladyatör"], ["Eğlenmiyor musunuz?", "Gladyatör"], ["Hıza ihtiyacım var!", "Top Gun"],
  ["Kimse mükemmel değildir.", "Bazıları Sıcak Sever"], ["Ben Spartaküs'üm!", "Spartaküs"], ["Rosebud...", "Yurttaş Kane"],
  ["Adrian!", "Rocky"], ["Önemli olan ne kadar sert vurduğun değil.", "Rocky Balboa"], ["Sevmek, asla özür dilememektir.", "Aşk Hikâyesi"],
  ["Kemerlerinizi bağlayın, sarsıntılı bir gece olacak.", "Perde Açılıyor"], ["İşte Johnny!", "Cinnet"], ["Ben senin en büyük hayranınım.", "Misery"],
  ["Sen bir büyücüsün, Harry.", "Harry Potter"], ["Her zaman.", "Harry Potter"], ["Mutluluk en karanlık zamanda bile bulunur.", "Harry Potter"],
  ["Kimi arayacaksın? Hayalet Avcıları!", "Hayalet Avcıları"], ["Talih hep sizden yana olsun.", "Açlık Oyunları"], ["Üzgünüm Dave, korkarım bunu yapamam.", "2001: Bir Uzay Destanı"],
  ["Uzayda kimse çığlığını duyamaz.", "Yaratık"], ["Ben hayvan değilim, ben bir insanım!", "Fil Adam"], ["Sevgi neydi? Sevgi emekti.", "Selvi Boylum Al Yazmalım"],
  ["Merhaba. Adım Inigo Montoya.", "Prenses Gelin"], ["Sadece sevgi dünyayı kurtarabilir.", "Wonder Woman"], ["Kendimi bildim bileli gangster olmak istedim.", "Sıkı Dostlar"],
  ["Hayat çok hızlı akıp gidiyor.", "Ferris Bueller'le Bir Gün"], ["Bugün bizim bağımsızlık günümüz!", "Kurtuluş Günü"], ["Sevgi, zamanı ve mekânı aşar.", "Yıldızlararası"],
  ["Biraz daha büyük hayal etmekten korkma.", "Başlangıç"],
];
const REPLIK_MAX = 60, REPLIK_FILM_MAX = 40;
const quotePool = () => Array.isArray(ST().quotes) ? ST().quotes : REPLIKLER;
/** havuzu düzenlemeden önce: varsayılan listeyi ayara kopyalar (kendi listesi yoksa) */
const ownQuotes = () => { if (!Array.isArray(ST().quotes)) ST().quotes = REPLIKLER.map(r => [...r]); return ST().quotes; };
let replikSon = -1;
/** rastgele replik { q, f } (art arda aynısı gelmez); ayar kapalıysa null */
function randomReplik() {
  const P = quotePool(); if (ST().quoteOnTicket === false || !P.length) return null;
  let i; do { i = Math.floor(Math.random() * P.length); } while (i === replikSon && P.length > 1);
  replikSon = i; return { q: P[i][0], f: P[i][1] || "" };
}
