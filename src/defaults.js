// Varsayılan şablon — ilk kurulumda ve "örnek salonlar" seçilince kullanılır.
// Sinemaya özel bir şablon (salon planları, fiyatlar, marka) için ozel/defaults.js dosyası
// oluşturun: paketleme sırasında bu dosyanın yerine geçer ve git'e eklenmez.
(() => {
  // cells: "1" koltuk, "0" koridor/boşluk; sıralar arkadan öne (son satır perdeye en yakın)
  const row = (r, cells) => ({ r, cells });
  const block = (names, cells) => names.map(n => row(n, cells));
  window.DEF = {
    halls: [
      // örnek: en arka sıra (J) çift koltuk, I sırası yataklı
      { id: "h1", no: 1, name: "Salon 1", width: 17, dir: "LTR", stairs: "L",
        rows: block(["J", "I", "H", "G", "F", "E", "D", "C", "B", "A"], "11111111011111111"), gaps: ["E"], blocked: [], vip: ["H8", "H9"], dis: ["A1", "A2"],
        bed: ["I1", "I2", "I3", "I4", "I5", "I6", "I7", "I8", "I9", "I10", "I11", "I12", "I13", "I14", "I15", "I16"],
        pairs: [["J1", "J2"], ["J3", "J4"], ["J5", "J6"], ["J7", "J8"], ["J9", "J10"], ["J11", "J12"], ["J13", "J14"], ["J15", "J16"]],
        times: ["11:00", "13:30", "16:00", "18:30", "21:00"] },
      { id: "h2", no: 2, name: "Salon 2", width: 14, dir: "RTL", stairs: "R",
        rows: block(["H", "G", "F", "E", "D", "C", "B", "A"], "11111111111111"), gaps: [], blocked: [], vip: [], dis: ["A1"],
        times: ["11:15", "13:45", "16:15", "18:45", "21:15"] },
      { id: "h3", no: 3, name: "Salon 3", width: 11, dir: "RTL", stairs: "R",
        rows: block(["F", "E", "D", "C", "B", "A"], "11111111111"), gaps: [], blocked: [], vip: [], dis: [],
        times: ["12:00", "14:15", "16:30", "18:45", "21:00"] },
      { id: "h4", no: 4, name: "Salon 4", width: 14, dir: "LTR", stairs: "B",
        rows: [...block(["I", "H", "G", "F", "E"], "11111111111111"), ...block(["D", "C", "B", "A"], "00111111111100")], gaps: ["D"], blocked: [], vip: [], dis: [],
        times: ["11:30", "14:00", "16:30", "19:00", "21:30"] },
      { id: "h5", no: 5, name: "Salon 5", width: 11, dir: "LTR", stairs: "L",
        rows: block(["F", "E", "D", "C", "B", "A"], "11111111111"), gaps: [], blocked: [], vip: [], dis: [],
        times: ["12:30", "15:00", "17:30", "20:00"] },
    ],
    brand: { appName: "Sinema Bilet", cinema: "ÖRNEK SİNEMA", branch: "MERKEZ ŞUBE", welcome: "SİNEMAMIZA HOŞ GELDİNİZ", footer: "İyi seyirler!" },
    ticketTypes: [{ id: "tam", name: "Tam" }, { id: "ogr", name: "Öğrenci" }, { id: "ind", name: "İndirim" }],
    tariffs: [
      { id: "HI", name: "Hafta içi", short: "HI", prices: { tam: 200, ogr: 180, ind: 160 } },
      { id: "HS", name: "Hafta sonu", short: "HS", prices: { tam: 230, ogr: 200, ind: 180 } },
      { id: "HG", name: "Halk günü", short: "HG", prices: { tam: 150, ogr: 150, ind: 150 } }],
    dayTariff: { 0: "HS", 1: "HI", 2: "HI", 3: "HG", 4: "HI", 5: "HS", 6: "HS" },
    seatTypes: { vip: { name: "VIP", extra: 0 }, bed: { name: "Yataklı", extra: 60 }, pair: { name: "Çift koltuk", extra: 20 }, dis: { name: "Engelli", extra: 0 } },
    mola: { on: true, min: 10, show: true, noMolaAfter: "21:00" },
    ticket: { width: 7, font: 100, logo: false, topPad: 2, botPad: 4 },
    print: { method: "app", printer: "", silent: true },
  };
})();
