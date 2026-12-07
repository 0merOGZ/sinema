# v5.7 planı

Aday listeden 6, 8, 9, 10, 15, 16, 17, 21, 22 ve 24 çıkarıldı. Kalan 15 madde aşağıda, aday listedeki numaralarıyla.

## A. Görsel

1. **Sade temada renk sadeliği:** satış ekranında seçili gün, salon ve tarife tek vurgu tonunda. Kırmızı yalnızca seçili seans, "Satış kapandı", uyarı ve iade için kalır.
2. **İki haneli özel koltuklarda ikon ile numara çakışması:** yataklı ya da engelli koltukta ikon üst kenarda küçük rozet olur, numara hafif aşağı kayar.
3. **Bugün → Yapılacaklar ikonu:** bekleyende boş daire, yalnızca tamamlananda ✓.
4. **Rapor → Günlere göre ciro grafiği:** üst köşesi yuvarlatılmış çubuklar, en yüksek gün vurgu renginde, hafta sonu ve halk günü ayrı tonda, çubuk üstünde kısa tutar (ör. ₺14,2B).
5. **Seans panosu:** logoya her zaman uygulanan ters çevirme kalkar, Ekran'daki "logoyu beyaza çevir" ayarı kullanılır. Film satırlarında küçük afiş olur, renkler Ekran temasıyla uyumlu olur.

## B. Kullanım kolaylığı

7. **Sürükleyerek koltuk seçimi:** fare basılıyken koltukların üstünden geçince çoklu seçim. Dolu işaretle modunda da çalışır.
11. **Kısayol kartı:** üst çubukta "?" düğmesi ve F12 ile bütün klavye kısayolları tek kartta.

## C. Tasarım

12. **Numaralı adım kartları:** Ekran'daki adım düzeni Tabela'ya da uygulanır; Ayarlar bölümleri numaralı başlık alır.
13. **Üst çubuk düzeni:** logo ve sinema adı ile sekmeler solda, durum kapsülleri (KOD, saat, Ayarlar, ?) sağda ayrı kümede.
14. **Durum rozetlerinde tek dil:** metin içindeki ✓ ▲ ▼ — işaretleri yerine aynı SVG ikon ve yumuşak zeminli hap.

## D. Bölümlendirme ve kod yapısı

18. **Ayarlar → Genel ikiye bölünür:** "İşletme ve satış" ile "Görünüm ve modüller".
19. **Büyük arayüz dosyaları bölünür:** ayarlar.js, ekran.js ve vizyon.js daha küçük dosyalara ayrılır. Kullanıcı farkı yok.

## E. Sinema işleyişi

20. **Bugün'de canlı salon durumu:** oynayan seansın yanında "Oynuyor · Mola 14:52 (6 dk)" ve "Bitiş / temizlik 15:48" rozetleri; reklam, mola, jenerik ve temizlik sürelerinden hesaplanır.
23. **Doluluk gişe ve harici diye ayrılır:** seans doluluğunda ve Bugün özetinde "48/120 (%40 · 20 gişe + 28 harici)". Harici = Dolu işaretle ile işaretlenen koltuklar.

## F. v5.6'dan devam

25. **Haftanın paylaşımlarını toplu üret:** Paylaşım programında "Bu haftanın hepsini üret". Bekleyen her madde sırayla kendi ayarıyla üretilir; görsel ve paylaşım metni bir klasöre kaydedilir. Afişi eksik maddeler atlanıp listelenir.
