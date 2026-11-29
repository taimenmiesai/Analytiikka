# Taimenmies – mittaristo

Visuaalinen mittaristo blogille [taimenmies.blogspot.com](https://taimenmies.blogspot.com).
Sivu hakee tiedot suoraan blogin julkisesta syötteestä aina kun se avataan, joten luvut ovat aina ajan tasalla.

## Mitä mittaristo näyttää

| Osio | Sisältö |
|---|---|
| Tunnusluvut | Kirjoituksia yhteensä, tänä vuonna, keskimäärin kuukaudessa, kommentit, päivät edellisestä julkaisusta |
| Tavoitteet | Toteuma vs. kuukausi- ja vuositavoite, ja onko tahti aikataulussa |
| Julkaisutahti | Kirjoitukset kuukausittain (oletuksena 24 kk) |
| Kävijät | Katselukerrat ja käyttäjät kuukausittain Google Analyticsista, muutos vuotta aiempaan |
| Luetuimmat kirjoitukset | 10 luetuinta kirjoitusta viimeisen 12 kk ajalta |
| Mistä lukijat tulevat | Istunnot liikenteen lähteittäin (haku, suora, some…) |
| Suosituimmat aiheet | Kirjoituksia per tunniste (label) |
| Julkaisupäivät | Millä viikonpäivällä kirjoitukset julkaistaan |
| Kommentoiduimmat | Eniten kommentteja keränneet kirjoitukset |
| Viimeisimmät | Uusimmat kirjoitukset linkkeineen |

## Muokkaaminen

Kaikki muokattava on tiedostossa **`asetukset.js`**: otsikko, pääväri, tavoitteet, kaavioiden pituudet,
näytettävät osiot (`true` / `false`) ja katselukerrat. Muokkaa tiedostoa suoraan GitHubissa
(kynä-kuvake) ja tallenna, niin mittaristo päivittyy.

### Kävijätilastot (Google Analytics)

Kävijäluvut ovat tiedostossa **`kavijadata.js`**. Ne haetaan Google Analytics 4:stä Porter Metricsin kautta
(pyydä Claudea päivittämään luvut). Tiedostoa voi muokata myös käsin: yksi rivi per kuukausi, esim.

```js
{ kuukausi: "2026-12", katselukerrat: 5200, kayttajat: 4100, istunnot: 4600 },
```

## Käyttöönotto

- **Paikallisesti:** avaa `index.html` selaimessa (tuplaklikkaus riittää).
- **Verkossa (GitHub Pages):** repositorion Settings → Pages → Source: *Deploy from a branch* → `main` / root.
  Mittaristo löytyy sen jälkeen osoitteesta `https://taimenmiesai.github.io/Analytiikka/`.

## Tiedostot

- `asetukset.js` – asetukset (muokkaa tätä)
- `kavijadata.js` – Google Analyticsin kävijäluvut
- `index.html` – sivun rakenne
- `app.js` – tietojen haku ja kaaviot
- `tyyli.css` – ulkoasu (vaalea ja tumma teema)
