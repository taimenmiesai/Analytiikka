/* Mittariston logiikka. Asetukset ovat tiedostossa asetukset.js. */
(function () {
  "use strict";

  const A = window.ASETUKSET || {};
  const BLOGI = (A.blogi || "").replace(/\/+$/, "");
  const SIVU = 150; // Bloggerin syöte palauttaa enintään 150 kirjoitusta kerralla
  const VIIKONPAIVAT = ["Ma", "Ti", "Ke", "To", "Pe", "La", "Su"];
  const kaaviot = {};

  const $ = (id) => document.getElementById(id);
  const muoto = new Intl.NumberFormat("fi-FI");
  const pvmMuoto = new Intl.DateTimeFormat("fi-FI", { day: "numeric", month: "numeric", year: "numeric" });
  const kkMuoto = new Intl.DateTimeFormat("fi-FI", { month: "short", year: "2-digit" });

  // ---------- Asetukset sivulle ----------
  if (A.korostusvari) document.documentElement.style.setProperty("--korostus", A.korostusvari);
  if (A.otsikko) { $("otsikko").textContent = A.otsikko; document.title = A.otsikko; }
  $("alaotsikko").textContent = A.alaotsikko || BLOGI;
  const osioPaalla = (nimi) => !A.osiot || A.osiot[nimi] !== false;

  // ---------- Datan haku (JSONP, toimii ilman palvelinta) ----------
  function haeSivu(alku) {
    return new Promise((ok, virhe) => {
      const nimi = "_blogger_" + Math.random().toString(36).slice(2);
      const s = document.createElement("script");
      const aikaraja = setTimeout(() => siivoa(new Error("Aikakatkaisu")), 15000);
      function siivoa(err, data) {
        clearTimeout(aikaraja);
        delete window[nimi];
        s.remove();
        err ? virhe(err) : ok(data);
      }
      window[nimi] = (data) => siivoa(null, data);
      s.onerror = () => siivoa(new Error("Syötteen lataus epäonnistui"));
      s.src = `${BLOGI}/feeds/posts/summary?alt=json-in-script&orderby=published` +
        `&max-results=${SIVU}&start-index=${alku}&callback=${nimi}`;
      document.head.appendChild(s);
    });
  }

  async function haeKaikki() {
    const kirjoitukset = [];
    for (let alku = 1; ; alku += SIVU) {
      const data = await haeSivu(alku);
      const merkinnat = (data.feed && data.feed.entry) || [];
      merkinnat.forEach((e) => kirjoitukset.push(jasenna(e)));
      if (merkinnat.length < SIVU) break;
    }
    return kirjoitukset;
  }

  function jasenna(e) {
    const linkki = (e.link || []).find((l) => l.rel === "alternate");
    return {
      otsikko: (e.title && e.title.$t) || "(nimetön)",
      url: linkki ? linkki.href : BLOGI,
      julkaistu: new Date(e.published.$t),
      tunnisteet: (e.category || []).map((c) => c.term),
      kommentit: e["thr$total"] ? Number(e["thr$total"].$t) : 0,
    };
  }

  // ---------- Laskenta ----------
  const kkAvain = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;

  function laske(posts) {
    const nyt = new Date();
    posts.sort((a, b) => b.julkaistu - a.julkaistu);
    const vuosi = nyt.getFullYear();
    const tamaKk = kkAvain(nyt);

    const perKk = new Map();
    const perTunniste = new Map();
    const perPaiva = [0, 0, 0, 0, 0, 0, 0];
    let kommentitYht = 0;
    posts.forEach((p) => {
      const k = kkAvain(p.julkaistu);
      perKk.set(k, (perKk.get(k) || 0) + 1);
      p.tunnisteet.forEach((t) => perTunniste.set(t, (perTunniste.get(t) || 0) + 1));
      perPaiva[(p.julkaistu.getDay() + 6) % 7]++;
      kommentitYht += p.kommentit;
    });

    const vanhin = posts.length ? posts[posts.length - 1].julkaistu : nyt;
    const kuukausia = Math.max(1, (nyt.getFullYear() - vanhin.getFullYear()) * 12 + nyt.getMonth() - vanhin.getMonth() + 1);
    const tanaVuonna = posts.filter((p) => p.julkaistu.getFullYear() === vuosi).length;
    const viimeisin = posts[0] ? posts[0].julkaistu : null;

    return {
      posts, perKk, perTunniste, perPaiva, kommentitYht, kuukausia, tanaVuonna, viimeisin,
      tallaKk: perKk.get(tamaKk) || 0,
      paiviaViimeisesta: viimeisin ? Math.floor((nyt - viimeisin) / 864e5) : null,
      vuodenOsuus: (Date.now() - new Date(vuosi, 0, 1)) / (new Date(vuosi + 1, 0, 1) - new Date(vuosi, 0, 1)),
    };
  }

  // ---------- Piirto ----------
  function tyyli(nimi) { return getComputedStyle(document.documentElement).getPropertyValue(nimi).trim(); }

  function nayta(id, paalla) { const el = $(id); if (el) el.hidden = !paalla; }

  function luku(nimi, arvo, lisa) {
    return `<div class="luku"><div class="nimi">${nimi}</div><div class="arvo">${arvo}</div>` +
      (lisa ? `<div class="lisa">${lisa}</div>` : "") + `</div>`;
  }

  function piirraLuvut(t) {
    const ka = t.posts.length / t.kuukausia;
    $("osio-tunnusluvut").innerHTML = [
      luku("Kirjoituksia yhteensä", muoto.format(t.posts.length), `${t.kuukausia} kuukauden ajalta`),
      luku(`Vuonna ${new Date().getFullYear()}`, muoto.format(t.tanaVuonna), `tässä kuussa ${t.tallaKk}`),
      luku("Keskimäärin / kk", ka.toLocaleString("fi-FI", { maximumFractionDigits: 1 }), "koko historian ajalta"),
      luku("Kommentteja", muoto.format(t.kommentitYht),
        t.posts.length ? `${(t.kommentitYht / t.posts.length).toLocaleString("fi-FI", { maximumFractionDigits: 1 })} / kirjoitus` : ""),
      luku("Edellisestä julkaisusta", t.paiviaViimeisesta === null ? "–" : `${t.paiviaViimeisesta} pv`,
        t.viimeisin ? pvmMuoto.format(t.viimeisin) : ""),
    ].join("");
  }

  function tavoite(nimi, arvo, tavoiteArvo, odotettu) {
    const pros = Math.min(100, Math.round((arvo / tavoiteArvo) * 100));
    const ok = arvo >= odotettu;
    const huom = arvo >= tavoiteArvo ? "Tavoite saavutettu" :
      ok ? "Aikataulussa" : `Aikataulusta jäljessä noin ${Math.ceil(odotettu - arvo)}`;
    return `<div class="tavoite"><div class="rivi"><span>${nimi}</span><b>${arvo} / ${tavoiteArvo}</b></div>` +
      `<div class="palkki" role="progressbar" aria-valuenow="${pros}" aria-valuemin="0" aria-valuemax="100"><span style="width:${pros}%"></span></div>` +
      `<div class="huom ${ok ? "ok" : "kesken"}">${huom}</div></div>`;
  }

  function piirraTavoitteet(t) {
    const tv = A.tavoitteet || {};
    const osat = [];
    const nyt = new Date();
    if (tv.kirjoituksiaKuukaudessa) {
      const kkOsuus = nyt.getDate() / new Date(nyt.getFullYear(), nyt.getMonth() + 1, 0).getDate();
      osat.push(tavoite("Kirjoituksia tässä kuussa", t.tallaKk, tv.kirjoituksiaKuukaudessa, tv.kirjoituksiaKuukaudessa * kkOsuus));
    }
    if (tv.kirjoituksiaVuodessa) {
      osat.push(tavoite(`Kirjoituksia vuonna ${nyt.getFullYear()}`, t.tanaVuonna, tv.kirjoituksiaVuodessa, tv.kirjoituksiaVuodessa * t.vuodenOsuus));
    }
    $("tavoitteet").innerHTML = osat.join("");
    return osat.length > 0;
  }

  function perusAsetukset(vaaka) {
    const teksti2 = tyyli("--teksti-2"), ruudukko = tyyli("--ruudukko");
    const arvoAkseli = { beginAtZero: true, ticks: { color: teksti2, precision: 0, callback: (v) => muoto.format(v) }, grid: { color: ruudukko }, border: { display: false } };
    const nimiAkseli = { ticks: { color: teksti2, autoSkip: true, maxRotation: 0 }, grid: { display: false }, border: { color: ruudukko } };
    return {
      responsive: true, maintainAspectRatio: false, indexAxis: vaaka ? "y" : "x",
      interaction: { mode: "index", intersect: false },
      plugins: { legend: { display: false }, tooltip: { displayColors: false } },
      scales: vaaka ? { x: arvoAkseli, y: nimiAkseli } : { x: nimiAkseli, y: arvoAkseli },
    };
  }

  function pylvas(id, nimet, arvot, yksikko, vaaka) {
    if (kaaviot[id]) kaaviot[id].destroy();
    const o = perusAsetukset(vaaka);
    o.plugins.tooltip.callbacks = { label: (c) => `${muoto.format(c.parsed[vaaka ? "x" : "y"])} ${yksikko}` };
    kaaviot[id] = new Chart($(id), {
      type: "bar",
      data: { labels: nimet, datasets: [{ data: arvot, backgroundColor: tyyli("--korostus"), borderRadius: 4, borderSkipped: "start", maxBarThickness: 28 }] },
      options: o,
    });
  }

  function viivat(id, nimet, sarjat, yksikko) {
    if (kaaviot[id]) kaaviot[id].destroy();
    const o = perusAsetukset(false);
    o.plugins.legend = { display: sarjat.length > 1, position: "top", align: "start",
      labels: { color: tyyli("--teksti"), usePointStyle: true, pointStyle: "line", boxWidth: 24 } };
    o.plugins.tooltip.displayColors = true;
    o.plugins.tooltip.callbacks = { label: (c) => ` ${c.dataset.label}: ${muoto.format(c.parsed.y)}` };
    kaaviot[id] = new Chart($(id), {
      type: "line",
      data: { labels: nimet, datasets: sarjat.map((s) => ({
        label: s.nimi, data: s.arvot, borderColor: s.vari, backgroundColor: s.vari,
        borderWidth: 2, pointRadius: 3, pointHoverRadius: 6, pointBackgroundColor: s.vari, tension: 0.25,
      })) },
      options: o,
    });
  }

  function viimeisetKuukaudet(n) {
    const nyt = new Date();
    return Array.from({ length: n }, (_, i) => new Date(nyt.getFullYear(), nyt.getMonth() - (n - 1 - i), 1));
  }

  function piirraTahti(t) {
    const kkt = viimeisetKuukaudet(A.kuukausiaKaaviossa || 24);
    pylvas("k-tahti", kkt.map((d) => kkMuoto.format(d)), kkt.map((d) => t.perKk.get(kkAvain(d)) || 0), "kirjoitusta");
  }

  // ---------- Kävijätiedot (kavijadata.js) ----------
  const GA = window.KAVIJADATA || {};
  const kkNimi = (avain) => { const [v, k] = avain.split("-").map(Number); return kkMuoto.format(new Date(v, k - 1, 1)); };

  function muutos(nyt, ennen) {
    if (!ennen) return "";
    const p = Math.round(((nyt - ennen) / ennen) * 100);
    return `<span class="muutos ${p >= 0 ? "ylos" : "alas"}">${p >= 0 ? "+" : ""}${p} %</span> vs. vuotta aiemmin`;
  }

  function piirraKavijat() {
    const rivit = (GA.kuukausittain || []).filter((r) => r && r.kuukausi).sort((a, b) => a.kuukausi.localeCompare(b.kuukausi));
    const el = $("kavijat-sisalto");
    if (!rivit.length) {
      $("kavijat-luvut").innerHTML = "";
      el.innerHTML = `<p class="tyhja">Ei kävijätietoja. Lisää kuukausittaiset luvut tiedostoon <code>kavijadata.js</code>.</p>`;
      return;
    }
    $("kavijat-lahde").textContent = `${GA.lahde || "Google Analytics"} · päivitetty ${pvmMuoto.format(new Date(GA.paivitetty || Date.now()))}`;

    const viim = rivit[rivit.length - 1];
    const [vv, kk] = viim.kuukausi.split("-");
    const vuottaAiemmin = rivit.find((r) => r.kuukausi === `${Number(vv) - 1}-${kk}`);
    const v12 = rivit.slice(-12), e12 = rivit.slice(-24, -12);
    const summa = (a, k) => a.reduce((s, r) => s + (Number(r[k]) || 0), 0);
    $("kavijat-luvut").innerHTML = [
      luku(`Katselukerrat, ${kkNimi(viim.kuukausi)}`, muoto.format(viim.katselukerrat || 0),
        vuottaAiemmin ? muutos(viim.katselukerrat, vuottaAiemmin.katselukerrat) : ""),
      luku(`Käyttäjät, ${kkNimi(viim.kuukausi)}`, muoto.format(viim.kayttajat || 0),
        vuottaAiemmin ? muutos(viim.kayttajat, vuottaAiemmin.kayttajat) : ""),
      luku("Katselukerrat, 12 kk", muoto.format(summa(v12, "katselukerrat")),
        e12.length === 12 ? muutos(summa(v12, "katselukerrat"), summa(e12, "katselukerrat")) : ""),
      luku("Käyttäjät, 12 kk", muoto.format(summa(v12, "kayttajat")), "kuukausilukujen summa"),
    ].join("");

    el.innerHTML = `<div class="kaavio"><canvas id="k-kavijat" aria-label="Katselukerrat ja käyttäjät kuukausittain"></canvas></div>`;
    viivat("k-kavijat", rivit.map((r) => kkNimi(r.kuukausi)), [
      { nimi: "Katselukerrat", arvot: rivit.map((r) => Number(r.katselukerrat) || 0), vari: tyyli("--korostus") },
      { nimi: "Käyttäjät", arvot: rivit.map((r) => Number(r.kayttajat) || 0), vari: tyyli("--sarja-2") },
    ]);
  }

  function piirraLuetuimmat() {
    const rivit = (GA.luetuimmat || []).slice(0, A.luetuimpia || 10);
    $("luetuimmat-jakso").textContent = GA.luetuimmatJakso ? `Katselukerrat, ${GA.luetuimmatJakso}` : "";
    lista("luetuimmat", rivit.map((r) => ({ otsikko: r.otsikko, url: BLOGI + r.polku, katselukerrat: r.katselukerrat })),
      (p) => muoto.format(p.katselukerrat));
    return rivit.length > 0;
  }

  function piirraLahteet() {
    const rivit = GA.lahteet || [];
    if (!rivit.length) return false;
    $("lahteet-jakso").textContent = GA.lahteetJakso ? `Istunnot, ${GA.lahteetJakso}` : "";
    pylvas("k-lahteet", rivit.map((r) => r.lahde), rivit.map((r) => r.istunnot), "istuntoa", true);
    return true;
  }

  function piirraGA() {
    if (osioPaalla("kavijat")) { nayta("osio-kavijat", true); piirraKavijat(); }
    if (osioPaalla("luetuimmat")) nayta("osio-luetuimmat", piirraLuetuimmat());
    if (osioPaalla("lahteet")) { nayta("osio-lahteet", true); if (!piirraLahteet()) nayta("osio-lahteet", false); }
  }

  function piirraTunnisteet(t) {
    const top = [...t.perTunniste.entries()].sort((a, b) => b[1] - a[1]).slice(0, A.tunnisteitaKaaviossa || 10);
    if (!top.length) return false;
    pylvas("k-tunnisteet", top.map((x) => x[0]), top.map((x) => x[1]), "kirjoitusta", true);
    return true;
  }

  function linkki(p) {
    const a = document.createElement("a");
    a.href = p.url; a.target = "_blank"; a.rel = "noopener"; a.textContent = p.otsikko;
    return a;
  }

  function lista(id, rivit, meta) {
    const ol = $(id);
    ol.replaceChildren(...rivit.map((p) => {
      const li = document.createElement("li");
      const m = document.createElement("span");
      m.className = "meta"; m.textContent = meta(p);
      li.append(linkki(p), m);
      return li;
    }));
  }

  function piirra(t) {
    if (osioPaalla("tunnusluvut")) { piirraLuvut(t); nayta("osio-tunnusluvut", true); }
    if (osioPaalla("tavoitteet")) nayta("osio-tavoitteet", piirraTavoitteet(t));
    if (osioPaalla("julkaisutahti")) { nayta("osio-julkaisutahti", true); piirraTahti(t); }
    if (osioPaalla("tunnisteet")) { nayta("osio-tunnisteet", true); if (!piirraTunnisteet(t)) nayta("osio-tunnisteet", false); }
    if (osioPaalla("viikonpaivat")) { nayta("osio-viikonpaivat", true); pylvas("k-viikko", VIIKONPAIVAT, t.perPaiva, "kirjoitusta"); }
    if (osioPaalla("kommentoiduimmat")) {
      const kom = t.posts.filter((p) => p.kommentit > 0).sort((a, b) => b.kommentit - a.kommentit).slice(0, A.kommentoiduimpia || 5);
      nayta("osio-kommentoiduimmat", kom.length > 0);
      lista("kommentoiduimmat", kom, (p) => `${p.kommentit} kommenttia`);
    }
    if (osioPaalla("viimeisimmat")) {
      nayta("osio-viimeisimmat", true);
      lista("viimeisimmat", t.posts.slice(0, A.viimeisimpia || 6), (p) => pvmMuoto.format(p.julkaistu));
    }
  }

  // ---------- Käynnistys ----------
  let tiedot = null;
  async function lataa() {
    const tila = $("tila"), nappi = $("paivita");
    nappi.disabled = true;
    tila.hidden = false; tila.className = "tila"; tila.textContent = "Haetaan blogin tietoja…";
    try {
      tiedot = laske(await haeKaikki());
      piirra(tiedot);
      tila.hidden = true;
      $("paivitetty").textContent = "Päivitetty " + new Date().toLocaleTimeString("fi-FI", { hour: "2-digit", minute: "2-digit" });
    } catch (e) {
      tila.className = "tila virhe";
      tila.textContent = `Blogin tietoja ei saatu haettua (${e.message}). Tarkista osoite asetukset.js-tiedostosta ja yritä uudelleen.`;
    } finally {
      nappi.disabled = false;
    }
  }

  $("paivita").addEventListener("click", lataa);
  // Piirrä kaaviot uudelleen, jos vaalea/tumma teema vaihtuu
  window.matchMedia("(prefers-color-scheme: dark)").addEventListener("change", () => { piirraGA(); if (tiedot) piirra(tiedot); });
  if (window.Chart) { piirraGA(); lataa(); }
  else { $("tila").className = "tila virhe"; $("tila").textContent = "Kaaviokirjaston lataus epäonnistui. Tarkista nettiyhteys."; }
})();
