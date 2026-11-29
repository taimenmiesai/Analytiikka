/*
 * ============================================================
 *  MITTARISTON ASETUKSET – muokkaa vain tätä tiedostoa
 * ============================================================
 *  Tallenna muutokset ja päivitä selainikkuna, niin mittaristo
 *  näyttää uudet asetukset. Tekstit lainausmerkkeihin, numerot
 *  ilman. Pilkku jokaisen rivin perään (paitsi viimeisen).
 */
window.ASETUKSET = {
  // Blogin osoite (ilman lopun kauttaviivaa)
  blogi: "https://taimenmies.blogspot.com",

  // Sivun otsikko ja alaotsikko
  otsikko: "Taimenmies – mittaristo",
  alaotsikko: "Blogin julkaisut, aiheet ja kommentit yhdellä silmäyksellä",

  // Pääväri (mikä tahansa CSS-väri, esim. "#257de0" tai "seagreen")
  korostusvari: "#257de0",

  // Tavoitteet, joihin toteumaa verrataan
  tavoitteet: {
    kirjoituksiaKuukaudessa: 4,
    kirjoituksiaVuodessa: 40,
  },

  // Kuinka monta kuukautta julkaisutahti-kaavio näyttää
  kuukausiaKaaviossa: 24,

  // Kuinka monta suosituinta tunnistetta (labelia) näytetään
  tunnisteitaKaaviossa: 10,

  // Listojen pituudet
  kommentoiduimpia: 5,
  viimeisimpia: 6,

  // Näytettävät osiot: vaihda false, jos haluat piilottaa osion
  osiot: {
    tunnusluvut: true,
    tavoitteet: true,
    julkaisutahti: true,
    kavijat: true,
    tunnisteet: true,
    viikonpaivat: true,
    kommentoiduimmat: true,
    viimeisimmat: true,
  },

  /*
   * KÄVIJÄMÄÄRÄT (valinnainen)
   * Blogger ei jaa kävijätilastoja julkisesti, joten ne lisätään käsin.
   * Katso luvut: Blogger → Tilastot (Stats) → Katselukerrat kuukausittain.
   * Lisää yksi rivi per kuukausi, esim.:
   *   { kuukausi: "2026-10", katselukerrat: 1840 },
   */
  kavijat: [
    // { kuukausi: "2026-09", katselukerrat: 1520 },
    // { kuukausi: "2026-10", katselukerrat: 1840 },
  ],
};
