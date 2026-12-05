# Roadster Diagnose

En uoffisiell feilsøkingsapp for smart roadster og roadster-coupé (452), 2003–2005.

## Funksjoner

- **Symptomvelger med flervalg** – 62 symptomer i 7 grupper. Velg alt som er galt.
- **Rangerte årsaker** – 53 kjente feil vurderes ut fra symptomene, kilometerstanden og testresultatene dine.
- **Steg-for-steg-tester** – merk hvert steg «OK» eller «Fant feil», og rangeringen justeres.
- **Sjekklister** – bruktbilsjekk, jakt på vannlekkasje, før EU-kontroll og forebyggende vedlikehold.
- **Display og varsellys** – tre streker, seks blinkende streker, nøkkelsymbol, 9 blink m.m.
- **Feilkoder** – søkbare OBD-koder koblet til sannsynlige årsaker.
- **Spesifikasjoner** – olje, batteri, dekktrykk og hvor ting sitter.
- **Rapport til verksted** – kopier alle funnene som tekst.

Alt lagres lokalt i nettleseren (localStorage).

## Kjøre appen

Den er en statisk side uten byggesteg. Åpne `index.html` i nettleseren, eller slå på GitHub Pages
(Settings → Pages → Deploy from branch → `main` / root).

## Filer

- `index.html` – grensesnitt, stil og logikk
- `data.js` – kunnskapsbasen (symptomer, årsaker, tester, koder, sjekklister, kilder)

Nye feil legges inn i `CAUSES` i `data.js`, med symptomvekter fra 1 til 3 og testene som steg.

## Ansvarsfraskrivelse

Ikke tilknyttet smart eller Mercedes-Benz. Informasjonen er samlet fra entusiastsider (Evilution, fq101),
kjøpsguider og britisk kontrollstatistikk – se «Kilder» i appen. Priser er britiske estimater.
Bremser, styring og sikkerhetsutstyr bør sjekkes av verksted.
