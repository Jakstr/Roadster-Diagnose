# Roadster Diagnose

En uoffisiell feilsøkingsapp for smart roadster og roadster-coupé (452), 2003–2005.

## Funksjoner

- **Symptomvelger** – 94 symptomer i lukkbare kategorier, hver med eget oppfølgingsspørsmål; 33 har i tillegg detaljspørsmål (side, hjørne, når) som peker mot riktig årsak.
- **Rangerte årsaker** – 75 kjente feil vurderes ut fra symptomene, kilometerstanden og testresultatene dine, med tips om hva som er lettest å sjekke først.
- **Steg-for-steg-tester** – merk hvert steg «OK» eller «Fant feil»; appen viser neste test, løsningen når du finner noe, og egne notater per feil.
- **Sjekklister** – bruktbilsjekk, vannlekkasje, EU-kontroll, vedlikehold, sesongstart og vinterlagring.
- **Søk i alt** – ett søkefelt i Informasjonsbasen finner feil, symptomer, deler, koder, momenter og væsker.
- **Display og varsellys** – tre streker, seks blinkende streker, nøkkelsymbol, 9 blink m.m.
- **Feilkoder** – søkbare OBD-koder koblet til sannsynlige årsaker.
- **Spesifikasjoner** – olje, batteri, dekktrykk og hvor ting sitter.
- **Servicelogg** – før inn service og reparasjoner; appen regner ut neste oljeskift m.m.
- **Innsiden, Motorrommet og Under bilen** – oversiktskart med områder og mulighet for egne bilder med punkter; hver del har sjekk, demontering, verktøy og guider.
- **Verktøy og deler + handleliste** – legg det du trenger for en jobb rett i handlelista.
- **Momenter og væsker** – kildebelagte tall for olje, kjølevæske, girolje og tiltrekkingsmomenter.
- **Reparasjonslogg** – hva var feil, hva løste det, kostnad, deler og bilder.
- **Min bil** – kallenavn, regnr., nøkkeltall (km, oljeskift, EU-kontroll, kostnader) og eget bilde.
- **Sikkerhetskopi** – lagre og gjenopprett som fil eller tekst, med påminnelse når kopien er gammel.
- **Angre** – sletting og tømming kan angres i noen sekunder.

Alt lagres lokalt i nettleseren (localStorage).

## Kjøre appen

Den er en statisk side uten byggesteg. Åpne `index.html` i nettleseren, eller slå på GitHub Pages
(Settings → Pages → Deploy from branch → `main` / root).

## Filer

- `index.html` – grensesnitt og logikk
- `style.css` – utseende og animasjoner
- `data.js` – kunnskapsbasen (symptomer, årsaker, tester, koder, sjekklister, verktøy, momenter, kilder)
- `interior.js` – komponentene i kupeen
- `scenes.js` – komponentene i motorrommet og under bilen

Nye feil legges inn i `CAUSES` i `data.js`, med symptomvekter fra 1 til 3 og testene som steg.

## Ansvarsfraskrivelse

Ikke tilknyttet smart eller Mercedes-Benz. Informasjonen er samlet fra entusiastsider (Evilution, fq101),
kjøpsguider og britisk kontrollstatistikk – se «Kilder» i appen. Priser er vanlige reparasjonskostnader i England, omregnet til kroner.
Bremser, styring og sikkerhetsutstyr bør sjekkes av verksted.
