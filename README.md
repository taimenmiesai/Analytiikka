# Taimenmies – mittaristo

Visuaalinen mittaristo blogille [taimenmies.blogspot.com](https://taimenmies.blogspot.com).
Sivu hakee tiedot suoraan blogin julkisesta syötteestä aina kun se avataan, joten luvut ovat aina ajan tasalla.

## Mitä mittaristo näyttää

| Osio | Sisältö |
|---|---|
| Tunnusluvut | Kirjoituksia yhteensä, tänä vuonna, keskimäärin kuukaudessa, kommentit, päivät edellisestä julkaisusta |
| Tavoitteet | Toteuma vs. kuukausi- ja vuositavoite, ja onko tahti aikataulussa |
| Julkaisutahti | Kirjoitukset kuukausittain (oletuksena 24 kk) |
| Katselukerrat | Bloggerin tilastoista käsin syötetyt kuukausiluvut |
| Suosituimmat aiheet | Kirjoituksia per tunniste (label) |
| Julkaisupäivät | Millä viikonpäivällä kirjoitukset julkaistaan |
| Kommentoiduimmat | Eniten kommentteja keränneet kirjoitukset |
| Viimeisimmät | Uusimmat kirjoitukset linkkeineen |

## Muokkaaminen

Kaikki muokattava on tiedostossa **`asetukset.js`**: otsikko, pääväri, tavoitteet, kaavioiden pituudet,
näytettävät osiot (`true` / `false`) ja katselukerrat. Muokkaa tiedostoa suoraan GitHubissa
(kynä-kuvake) ja tallenna, niin mittaristo päivittyy.

### Katselukerrat

Blogger ei jaa kävijätilastoja julkisesti, joten ne lisätään käsin:
Blogger → **Tilastot** → katso kuukauden katselukerrat → lisää rivi `asetukset.js`-tiedoston kohtaan `kavijat`:

```js
kavijat: [
  { kuukausi: "2026-10", katselukerrat: 1840 },
  { kuukausi: "2026-11", katselukerrat: 2105 },
],
```

## Käyttöönotto

- **Paikallisesti:** avaa `index.html` selaimessa (tuplaklikkaus riittää).
- **Verkossa (GitHub Pages):** repositorion Settings → Pages → Source: *Deploy from a branch* → `main` / root.
  Mittaristo löytyy sen jälkeen osoitteesta `https://taimenmiesai.github.io/Analytiikka/`.

## Tiedostot

- `asetukset.js` – asetukset (muokkaa tätä)
- `index.html` – sivun rakenne
- `app.js` – tietojen haku ja kaaviot
- `tyyli.css` – ulkoasu (vaalea ja tumma teema)
