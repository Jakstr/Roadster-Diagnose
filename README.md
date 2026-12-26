# Roadster Diagnose

En uoffisiell feilsøkingsapp for smart roadster og roadster-coupé (452), 2003–2005.

## Funksjoner

- **Verksted i 3D** – 18 jobber med 131 steg. Modellen kan snus og zoomes, delen du jobber med lyser oransje, og nye deler er grønne. Appen husker hvor du er, og ferdige jobber kan føres rett i loggen.
- **Gjennomsiktig bil** – kupé, motorrom og underside med nummererte punkter for hver del.
- **Koblet sammen** – feil og deler lenker til jobben som retter dem, og jobbene lenker tilbake. Verktøyet kan legges i handlelista.
- **Aksentfargen følger bilen** – velg lakkfarge på Min bil.
- **Symptomvelger** – symptomer i lukkbare kategorier med søk på vanlige ord, hvert med oppfølgingsspørsmål og ofte et detaljspørsmål.
- **Rangerte årsaker** – 81 kjente feil vurderes ut fra symptomene, svarene, kilometerstanden og testresultatene dine.
- **«Stemmer noe av dette også?»** – appen spør etter symptomene som best skiller de øverste årsakene. «Nei» trekker en årsak ned.
- **Steg-for-steg-tester** – tester merkes «OK» eller «Fant feil», handlinger merkes «Gjort». Bare tester kan utelukke en feil.
- **Sikringer og pærer** – alle sikringene i SAM, søkbare og koblet til feilene de kan gi, og riktig pære til hvert lys.
- **Sjekklister** – bruktbilsjekk, vannlekkasje, EU-kontroll og vedlikehold.
- **Vinterlagring og sesongstart** – hva du gjør før bilen settes bort, månedssjekk mens den står, og sammenligning av batteri og dekktrykk når den tas fram.
- **Søk i alt** – ett søkefelt i Informasjonsbasen finner feil, symptomer, deler, koder, momenter og væsker.
- **Display og varsellys** – tre streker, seks blinkende streker, nøkkelsymbol, 9 blink m.m.
- **Feilkoder** – søkbare OBD-koder koblet til sannsynlige årsaker.
- **Spesifikasjoner** – olje, batteri, dekktrykk og hvor ting sitter.
- **Servicelogg** – før inn service og reparasjoner; appen regner ut neste oljeskift m.m. Oppføringer kan redigeres.
- **Kupeen, Motorrommet og Under bilen** – områder med mulighet for egne bilder med punkter; hver del har sjekk, demontering, verktøy og guider.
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

- `index.html` – skallet
- `data.js` – kunnskapsbasen: symptomer, årsaker, sikringer, pærer, koder, momenter, sjekklister og kilder
- `interior.js`, `scenes.js` – delene i kupeen, motorrommet og under bilen
- `jobber.js` – jobbene i verkstedet, steg for steg, og hvilke feil og deler de hører til
- `core.js` – lagring, rangering, serviceberegning, aksentfarge, hjelpefunksjoner og ikoner
- `drawings.js` – SAM-tegningen og reservekart når 3D ikke er tilgjengelig
- `views.js`, `verksted.js`, `sesong.js` – sidene
- `visning.js` – styrer 3D-visningen: kamera, avspilling og punkter
- `kit3d.js`, `bil3d.js`, `modeller1.js`, `modeller2.js` – 3D-verktøykassen, bilen og modellene (three.js r128 fra cdnjs)
- `bilder/` – stillbilder av modellene, brukt i lister og til 3D er lastet
- `app.js` – ruter og hendelser
- `style.css` – utseende

Alt om én feil ligger samlet i `CAUSES` i `data.js`: symptomvekter (1–3), sikringer, steg, verktøy, deler og lenker.
Legg nye steg sist, fordi lagrede testsvar følger rekkefølgen. Det samme gjelder stegene i `jobber.js`.

## Ansvarsfraskrivelse

Ikke tilknyttet smart eller Mercedes-Benz. Informasjonen er samlet fra entusiastsider (Evilution, fq101),
kjøpsguider og britisk kontrollstatistikk – se «Kilder» i appen. Priser er vanlige reparasjonskostnader i England, omregnet til kroner.
Bremser, styring og sikkerhetsutstyr bør sjekkes av verksted.
