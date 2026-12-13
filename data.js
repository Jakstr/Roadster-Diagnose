/* Roadster Diagnose – kunnskapsbase for smart roadster / roadster-coupé (452), 2003–2005.
   Samlet fra offentlige kilder (se KILDER nederst). Uoffisiell app. */

const UKN = "Vanlig reparasjonskostnad i England, omregnet til kroner (ca. 13 kr per pund).";

const SYMPTOM_GROUPS = [
  { id: "start", t: "Start, nøkkel og lås", items: [
    ["nostart_crank", "Motoren dreier rundt, men starter ikke"],
    ["nocrank", "Ingenting skjer når jeg vrir om (startmotor går ikke)"],
    ["key_icon", "Nøkkelsymbol i displayet og bilen starter ikke"],
    ["key_spin", "Tenningslåsen snurrer rundt uten motstand"],
    ["battery_flat", "Batteriet går flatt / svak start"],
    ["ind9", "Blinklysene blinker 9 ganger ved låsing/opplåsing"],
    ["remote_dead", "Fjernkontrollen låser ikke opp / låser ikke"],
    ["lock_random", "Sentrallåsen låser opp igjen av seg selv eller oppfører seg rart"],
    ["boot_noopen", "Bagasjeluka åpner ikke med knapp eller nøkkel"],
  ]},
  { id: "motor", t: "Motor og ytelse", items: [
    ["power_loss", "Kraftløs, men ingen varsellamper"],
    ["power_loss_cel", "Kraftløs med motorlampe / nødmodus"],
    ["misfire", "Rister eller hakker, særlig under belastning"],
    ["cel", "Motorlampa lyser"],
    ["hiss", "Susing/pipelyd når jeg gir gass"],
    ["black_smoke", "Svart røyk (særlig ved start)"],
    ["blue_smoke", "Blå/grå røyk fra eksosen"],
    ["white_smoke", "Hvit røyk med søtlig lukt"],
    ["oil_use", "Bruker mye olje"],
    ["oil_leak", "Oljeflekker under bilen / oljete motor"],
    ["rattle_start", "Rasling fra motoren ved kaldstart"],
    ["exhaust_tick", "Tikking eller blåselyd fra eksosmanifold, verst når kald"],
  ]},
  { id: "kjoling", t: "Kjøling og varme", items: [
    ["overheat", "Motoren blir for varm"],
    ["cold", "Motoren når aldri driftstemperatur"],
    ["weak_heat", "Lite varme fra kupévarmen"],
    ["coolant_loss", "Mister kjølevæske"],
    ["milky", "Grå/melkeaktig slam under oljelokket"],
    ["oil_in_coolant", "Olje i kjølevæsken"],
    ["battery_light", "Batterilampa lyser under kjøring"],
  ]},
  { id: "gir", t: "Girkasse og clutch", items: [
    ["three_lines", "Tre streker (– – –) i girdisplayet"],
    ["no_gear", "Får ikke i gir / N blinker"],
    ["jerky", "Rykkete girskift"],
    ["bunny", "Hopper og rykker i lav fart"],
    ["slam", "Smeller hardt i gir"],
    ["high_rev", "Høyt turtall før clutchen tar / sluring"],
    ["slow_shift", "Trege girskift"],
  ]},
  { id: "el", t: "Elektrisk og instrumenter", items: [
    ["six_dashes", "Seks blinkende streker i km-telleren (bensin/temp blinker)"],
    ["random_elec", "Tilfeldige elektriske feil – ting slår seg av/på selv"],
    ["speedo_dead", "Speedometer/instrument dødt, blankt eller feil"],
    ["fast_indicator", "Blinklys blinker raskt på én side"],
    ["rear_lights", "Baklys eller skiltlys virker ikke"],
    ["brake_lights", "Bremselys virker ikke / lyser hele tiden"],
    ["heater_fan", "Kupéviften virker ikke (eller bare på noen trinn)"],
    ["wiper", "Vindusviskerne virker ikke / stopper feil"],
    ["pas", "Tung styring / servostyring virker ikke"],
    ["ac", "AC kjøler ikke"],
  ]},
  { id: "vann", t: "Vann, tak og karosseri", items: [
    ["wet_carpet", "Vått teppe i fotbrønnen"],
    ["fog", "Dugg på rutene / fuktig lukt i kupeen"],
    ["boot_damp", "Fuktig bagasjerom"],
    ["light_condensation", "Kondens inni lyktene"],
    ["roof_leak", "Lekker rundt taket eller dørene"],
    ["roof_stuck", "Taket åpner eller lukker ikke"],
    ["roof_noise", "Klikking/knasing når taket går"],
    ["door_handle", "Døra åpner ikke innenfra"],
  ]},
  { id: "understell", t: "Understell, bremser og hjul", items: [
    ["knock_bumps", "Klunk over humper i lav fart"],
    ["knock_accel", "Klunk ved akselerasjon eller girskift"],
    ["twang", "Smell eller «ping» når jeg svinger"],
    ["low_side", "Bilen står lavt på én side"],
    ["abs_light", "ABS-lampa lyser"],
    ["brake_weak", "Dårlig bremseeffekt"],
    ["pull", "Trekker til siden / ujevn bremsing"],
    ["vibration", "Vibrasjon eller hakking i høy fart"],
    ["tyre_wear", "Ujevn dekkslitasje"],
  ]},
];

const SYS = {
  el: "Elektrisk", vann: "Vannlekkasje", gir: "Girkasse/clutch", motor: "Motor", turbo: "Turbo/innsug",
  kjol: "Kjøling", start: "Start/nøkkel", tak: "Tak", understell: "Understell", brems: "Bremser", lys: "Lys"
};

/* sev: 1 = kan vente, 2 = fiks snart, 3 = stopp/alvorlig
   diy: "Lett" | "Middels" | "Verksted"
   s: symptom -> vekt (1–3)
   steps: [tittel, detaljer] */
const CAUSES = [
  { id: "sam_water", t: "SAM-modulen er vannskadet", sys: "el", sev: 3, diy: "Middels",
    cost: "Rens: billig. Ny SAM + koding: ca. 12 000 kr.", cn: UKN,
    desc: "SAM (styreenheten for lys, låser, viskere m.m.) sitter i førerens fotbrønn rett under viskerbrettet. Vann renner langs ledningene og inn i kontaktene. Mange «tilfeldige» feil på en gang peker nesten alltid hit. Kan også få tørre loddepunkter.",
    s: { random_elec: 3, six_dashes: 3, wet_carpet: 3, lock_random: 2, wiper: 2, brake_lights: 2, speedo_dead: 1, nostart_crank: 1, fog: 1, heater_fan: 1, boot_noopen: 1 },
    steps: [
      ["Kjenn under teppene", "Løft teppet i begge fotbrønner og kjenn på baksiden/skummet. Fuktig = aktiv lekkasje. Stopp lekkasjen før du bytter noe (se «Lekkasje fra viskerbrett»)."],
      ["Koble fra batteriet", "Batteriet ligger foran under bagasjebunnplata (type 063). Ta minus først."],
      ["Finn og senk SAM", "SAM sitter i førerens fotbrønn (bytter side etter rattplassering). Lite slakk i ledningsnettet – løsne pluggene du ser, 10 mm mutter holder enheten."],
      ["Inspiser kontaktene", "Se i de to store multipluggene (kalt 40-pins, 30 aktive). Grønn irr, hvitt belegg eller vannmerker = vannskade. Evilution peker på N11-8 og N11-9 som utsatte kontakter."],
      ["Rens og tørk", "Bruk kontaktrens/isopropanol og myk børste. La tørke helt. Sjekk kretskortet for korrosjon og løse loddepunkter."],
      ["Test igjen", "Monter, koble til batteri og test lys, låser, viskere og instrument. Fortsatt feil eller seks blinkende streker → ny SAM må paringskodes mot ECU med MB Star hos spesialist."],
      ["Vanntett for framtiden", "Fiks scuttle-/viskerbrettlekkasjen og vurder å vanntette SAM (Evilution har guide)."],
    ],
    fix: "Stopp lekkasjen først, ellers dør en ny SAM også." },

  { id: "scuttle_leak", t: "Lekkasje fra viskerbrett/torpedo (scuttle)", sys: "vann", sev: 2, diy: "Middels",
    cost: "Rimelig – tetningsmasse, rens av avløp.",
    desc: "Den vanligste og mest skadelige lekkasjen på Roadster. Brettet under viskermotoren har dårlig tetning og et lite avløp som tettes av løv. Vannet renner ned langs ledninger til bremselysbryter og SAM.",
    s: { wet_carpet: 3, wiper: 2, random_elec: 2, fog: 2, brake_lights: 2, six_dashes: 1, pas: 1 },
    steps: [
      ["Se gjennom ristene", "Lys inn gjennom ventilasjonsristene foran frontruta. Løv og skitt i brettet = sannsynlig tett avløp."],
      ["Ta ut bagasjeforingen foran", "Avløpsrøret fra viskerbrettet kommer ut foran på skottet; det sees når foringen i frontbagasjerommet er fjernet."],
      ["Vanntest", "Hell vann sakte i viskerbrettet. Det skal renne fritt ut av avløpet. Treg drenering eller vann i fotbrønnen = feil."],
      ["Rens og tett", "Rens avløpet. Tett skjøtene mellom brettene under torpedoen med egnet tetningsmasse."],
      ["Sjekk viskermotoren", "Står den i vann over tid, kan den svikte – sjekk at den går på alle trinn."],
    ],
    fix: "Rens avløp jevnlig (høst!) og tett skjøtene." },

  { id: "ac_drain", t: "AC-/luftinntaksavløpet har løsnet", sys: "vann", sev: 1, diy: "Lett",
    cost: "Svært lav. Smart delenr. Q0009982V004000000.",
    desc: "Avløpene drenerer både kondens fra AC og vann fra luftinntaket. De sitter ofte ikke riktig, og vannet drypper i fotbrønnen.",
    s: { wet_carpet: 2, fog: 1 },
    steps: [
      ["Brett tilbake teppet", "Brett tilbake teppet og ta ut isoporblokka i fotbrønnen."],
      ["Finn avløpet", "Sjekk at røret går ned i hullet i gulvet."],
      ["Monter riktig", "Sett det på plass. En krage + slangeklemme holder det."],
      ["Sjekk andre side", "Gjør det samme på motsatt side."],
    ],
    fix: "Sett avløpet på plass og sikre det." },

  { id: "body_seals", t: "Lekkasje fra tak-, dør- eller speilpakninger", sys: "vann", sev: 2, diy: "Middels",
    cost: "Fra billig (pakningspleie) til dyrt (nytt tak-trekk ca. 5 000 kr).", cn: UKN,
    desc: "Roadster lekker mange steder: takpakninger, rundt speilene, dørpakninger, takavløpstuter og bak på taket. Fabrikken lakkerte tridion-rammen før tetningsmassen var tørr, så tettingen er ofte svak.",
    s: { roof_leak: 3, wet_carpet: 2, boot_damp: 2, fog: 1, light_condensation: 1 },
    steps: [
      ["Hagleslangetest med hjelper", "Én sitter inne med lommelykt, én spyler sakte del for del: frontrute, speil, dørkant, tak, bakre tak. Start lavt og jobb oppover."],
      ["Sjekk speilfester", "Vann kommer ofte inn rundt sidespeilene."],
      ["Sjekk takavløp", "Takets avløpstuter kan være løse eller tette."],
      ["Pleie pakninger", "Rens og behandle gummipakninger med silikon/gummipleie. Hengende dører gir dårlig tetning – sjekk justeringen."],
      ["Sjekk bagasjerommet", "Fukt i bagasjerommet foran eller bak – se etter rustvann og vannstriper."],
    ],
    fix: "Finn kilden med vanntest, fiks én om gangen." },

  { id: "roof_cables", t: "Takets drivkabler eller motor svikter", sys: "tak", sev: 1, diy: "Verksted",
    cost: "Nye drivkabler ca. 5 000 kr inkl. arbeid.", cn: UKN,
    desc: "Det elektriske stofftaket trekkes av kabler. Slitte kabler/drev gir klikking og et tak som stopper. Taket kan ikke skyves manuelt fordi låsene foran åpnes av kablene.",
    s: { roof_stuck: 3, roof_noise: 3 },
    steps: [
      ["Lytt etter motoren", "Hører du motor/relé når du trykker? Ingen lyd → sjekk sikring og bryter først."],
      ["Klikking uten bevegelse", "Klikking med lite bevegelse tyder på at drevet slurer på kabelen."],
      ["Sjekk skjevhet", "Går den ene siden før den andre? Da er en kabel skadet."],
      ["Nødlukking", "Det finnes ingen original manuell sveiv på Roadster; en nødløsning selges som ettermarkedsdel."],
    ],
    fix: "Bytt kabler/drev. Ikke tving taket." },

  { id: "gear_actuator", t: "Girmotor eller girposisjonssensor", sys: "gir", sev: 2, diy: "Middels",
    cost: "Varierer – reparasjon av aktuator er en vanlig tjeneste.",
    desc: "Tre streker i girdisplayet betyr kommunikasjons- eller skiftesystemfeil. Girvelgermotoren eller posisjonssensoren kan sette seg eller svikte.",
    s: { three_lines: 3, no_gear: 3, slow_shift: 2, jerky: 1 },
    steps: [
      ["Restart", "Skru av bilen, vent litt og start igjen. Av og til er det bare en glipp."],
      ["Løsne girene", "Med motoren av og håndbrekket løst: rugg bilen forsiktig fram og tilbake for å løsne girene."],
      ["Sjekk ledninger", "Under bilen: se etter løse plugger og gnagde ledninger, særlig ved intercoolerkanalen."],
      ["Smør girmotoren", "Girmotoren kan smøres (fq101 har guide)."],
      ["Bytt sensor/motor", "Fortsatt feil → girposisjonssensor eller girvelgermotor. Få testet med MB Star."],
    ],
    fix: "Smøring, ledningsreparasjon eller bytte av motor/sensor." },

  { id: "clutch_actuator", t: "Clutch-aktuatoren svikter", sys: "gir", sev: 2, diy: "Middels",
    cost: "Ny aktuator ca. 6 000 kr. Reparasjon/overhaling finnes billigere.", cn: UKN,
    desc: "Samme del som i fortwo 450, men sitter mye lavere på Roadster og tar mer juling. Mangler luftinntaket til intercooleren, kan det ha slått i aktuatoren.",
    s: { bunny: 3, three_lines: 2, no_gear: 2, slam: 2, jerky: 2, high_rev: 1, slow_shift: 1 },
    steps: [
      ["Inspiser under bilen", "Klosser foran, jekk opp bak. Aktuatoren sitter under girkassa. Se etter slagskader og om intercooler-luftinntaket mangler."],
      ["Sjekk pluggen", "Koble fra og se etter korrosjon/fukt i kontakten."],
      ["Se på den i gir", "Med hjelper: står den og hopper inn og ut når bilen er i gir? Det er et tydelig tegn."],
      ["Lyd", "Pipende/knirkende lyd kan tyde på at den trenger smøring/service."],
      ["Bytt eller overhal", "Tre bolter (E10-pipe). Gi bilen ca. 300 km til å lære seg. Ingen bedring → elektronisk innlæring med MB Star."],
    ],
    fix: "Service eller bytte av aktuator + innlæring." },

  { id: "clutch_adjust", t: "Clutchen trenger justering/innlæring", sys: "gir", sev: 1, diy: "Verksted",
    cost: "Ca. 1 300 kr hvis det tas separat.", cn: UKN,
    desc: "Clutchen trenger jevnlig justering. Dårlig justering gir rykk og «kaninhopp» i lav fart. Noen spesialister gjør det på hver service.",
    s: { bunny: 3, jerky: 3, high_rev: 2, slow_shift: 2 },
    steps: [
      ["Merk symptomet", "Er det verst i lav fart og ved start fra stillestående? Typisk feiljustering."],
      ["Manuell justering", "Aktuatoren kan justeres mekanisk (Evilution/fq101 har guider)."],
      ["Elektronisk innlæring", "Bite- og slippunkt læres inn med MB Star."],
      ["Smeller den i gir?", "Da er clutch eller aktuator på vei. Ikke kjør lenge slik – det kan sprekke clutchens festeplate."],
    ],
    fix: "Juster og lær inn clutchen." },

  { id: "clutch_worn", t: "Slitt clutch", sys: "gir", sev: 2, diy: "Verksted", km: 100000,
    cost: "Clutchbytte ca. 8 500 kr hos spesialist.", cn: UKN,
    desc: "Clutchen varer typisk 100 000–160 000 km. Slitasje gir høyt turtall før den tar og trege skift.",
    s: { high_rev: 3, slow_shift: 2, slam: 1, three_lines: 1 },
    steps: [
      ["Kilometerstand", "Over ca. 100 000 km på samme clutch? Da er slitasje sannsynlig."],
      ["Slure-test", "I høyt gir ved lavt turtall, gi full gass. Stiger turtallet uten at farten følger med = sluring."],
      ["Les slitasjeverdi", "MB Star kan vise clutchens adapsjons-/slitasjeverdier."],
    ],
    fix: "Ny clutch og innlæring." },

  { id: "brake_light_3lines", t: "Bremselys, jordfeil eller baklysledning gir girfeil", sys: "lys", sev: 1, diy: "Lett",
    cost: "Billig – pærer, kontakter, jordpunkt.",
    desc: "Girkassa bruker bremselyssignalet. Feil pære, LED-pærer, dårlig jord eller korrodert baklysledning (kjent på Roadster) kan gi tre streker og girproblemer.",
    s: { brake_lights: 3, three_lines: 2, rear_lights: 2, no_gear: 1 },
    steps: [
      ["Sjekk bremselysene", "Be noen se bak mens du trår på bremsen. Alle må lyse og slukke."],
      ["Riktig pæretype", "Bruk originale glødepærer. LED-pærer kan forstyrre signalet."],
      ["Baklyskontakter", "Ta ut lyktene og se etter grønn irr i kontaktene. Rens/bytt kontakt."],
      ["Jordpunkter", "Sjekk og rens jordpunktene bak."],
      ["Bremselysbryter", "Sitter under scuttle-lekkasjen – kan være vannskadet."],
    ],
    fix: "Rett pære, rene kontakter, god jord." },

  { id: "wastegate_clip", t: "Wastegate-armen har falt av (E-klips)", sys: "turbo", sev: 2, diy: "Lett",
    cost: "Noen kroner for ny E-klips.",
    desc: "Klipsen som holder wastegate-armen ruster fort. Faller armen av, går eksosen forbi turboen = nesten ingen boost.",
    s: { power_loss: 3, power_loss_cel: 2 },
    steps: [
      ["Få tilgang", "Fjern bakpanelene og åpne bagasjedekselet for å komme til toppen av motoren."],
      ["Finn aktuatoren", "Wastegate-aktuatoren sitter på turboen med slanger på. Følg armen fra den."],
      ["Sjekk klipsen", "Armen skal sitte på wastegate-spaken, holdt av en E-klips."],
      ["Fiks", "Trykk armen på plass og sett i ny E-klips (binders/hårnål duger midlertidig)."],
    ],
    fix: "Ny E-klips. Sjekk den ved hver service." },

  { id: "boost_leak", t: "Intercoolerslange løs eller sprukket (boost-lekkasje)", sys: "turbo", sev: 2, diy: "Lett",
    cost: "Slangeklemme / ny slange.",
    desc: "Slangene fra turbo til intercooler hopper av eller sprekker. Gir tap av kraft og ofte susing.",
    s: { power_loss: 3, hiss: 3, power_loss_cel: 1, oil_leak: 1 },
    steps: [
      ["Dra i slangene", "Med motoren av: dra i begge intercoolerslangene. Beveger de seg, har de løsnet – oftest ved turboen."],
      ["Se etter olje", "Oljefilm rundt en skjøt kan tyde på lekkasje der."],
      ["Klemmer", "Klemmene bruker 7 mm pipe. Stram eller bytt."],
      ["Lytt med motoren i gang", "Susing ved gass = lekkasje."],
    ],
    fix: "Sett på plass og sikre med god klemme." },

  { id: "breather", t: "Veivhusventilasjonsslangen har sprukket eller løsnet", sys: "motor", sev: 2, diy: "Lett",
    cost: "Billig slange.",
    desc: "Slangen kan sprekke eller hoppe av og lekke boost. Gir kraftløshet og kan gi oljesøl. Tetter seg ved dårlig olje.",
    s: { power_loss: 2, hiss: 1, oil_use: 1, oil_leak: 1 },
    steps: [
      ["Finn slangen", "Følg slangen fra ventildekselet mot innsuget."],
      ["Se etter sprekker", "Klem og bøy den – gamle slanger sprekker i bøyene."],
      ["Sjekk at den sitter", "Begge ender skal sitte fast."],
    ],
    fix: "Bytt slangen." },

  { id: "cycle_valve", t: "Cycle valve (omløpsventil) svikter", sys: "turbo", sev: 1, diy: "Middels",
    cost: "Originaldelen er utgått – kjøp ettermarked.",
    desc: "Ventilen slipper ut overskuddsboost. Kan svikte og gi kraftløshet.",
    s: { power_loss: 2, power_loss_cel: 1 },
    steps: [
      ["Test elektronisk", "Kan testes med Star/Winstar."],
      ["Få tilgang", "Fjern bakpanelene, åpne bagasjedekselet, løsne øvre og nedre intercoolerslange (7 mm)."],
      ["Sjekk slangene", "Sjekk vakuumslangene til wastegate-aktuator og ventiler (Evilution har fargekart)."],
      ["Bytt", "Bytt ventilen med en ettermarkedsdel."],
    ],
    fix: "Bytt ventilen." },

  { id: "turbo", t: "Slitt turbo (lager/pakninger)", sys: "turbo", sev: 3, diy: "Verksted", km: 150000,
    cost: "Høy – ny eller overhalt turbo.",
    desc: "Garrett-turboen har flytende oljelager. Svikter det, mister du boost og bruker mer olje. Turbo og eksosmanifold er kjente svake punkter.",
    s: { blue_smoke: 3, oil_use: 3, power_loss: 2, oil_leak: 1, hiss: 1 },
    steps: [
      ["Kald motor, av", "Ta av innsugsslangen ved turboen."],
      ["Sjekk aksialslark", "Kjenn på kompressorhjulet. Det skal snurre fritt og ikke berøre huset. Tydelig slark eller skraping = slitt."],
      ["Olje i slangene", "Mye olje i inntaks-/intercoolerslanger tyder på lekkende turbopakning."],
      ["Røyk på boost", "Blå røyk særlig ved gass etter tomgang peker mot turbo."],
    ],
    fix: "Bytt turbo og finn årsak (olje, ventilasjon)." },

  { id: "rings_bores", t: "Slitte sylindre/stempelringer", sys: "motor", sev: 3, diy: "Verksted", km: 150000,
    cost: "Høy – overhaling eller bruktmotor.",
    desc: "Slitte sylindre eller ringer gir røyk og oljeforbruk. For fet remap kan vaske olje av sylinderveggene og skade ringene.",
    s: { blue_smoke: 2, oil_use: 2, power_loss: 1, misfire: 1 },
    steps: [
      ["Mål oljeforbruk", "Fyll til max, kjør 1000 km, mål. Mercedes' grense for «overdrevet»: 1 liter per 1000 km."],
      ["Kompresjonstest", "Alle tre sylindre skal være jevne. Én lav = ringer, ventiler eller topplakk."],
      ["Lekkasjetest", "Luft ut av oljelokket = ringer. Ut av eksos/inntak = ventiler. Bobler i kjølevæske = topplakk."],
    ],
    fix: "Avhenger av funn." },

  { id: "headgasket", t: "Topplakkpakning / vridd topp", sys: "kjol", sev: 3, diy: "Verksted",
    cost: "Ca. 6 000–14 000 kr – og motoren kan være tapt hvis det oppdages sent.", cn: "Omregnet fra europeiske verkstedpriser i euro.",
    desc: "Har motoren gått varm (lite kjølevæske), kan toppen vri seg og pakningen slippe. Kjølevæske og olje blandes.",
    s: { overheat: 3, coolant_loss: 3, milky: 3, oil_in_coolant: 3, white_smoke: 3, misfire: 1, power_loss: 1 },
    steps: [
      ["IKKE kjør varm", "Overoppheting ødelegger motoren. Stopp og la den kjøle seg."],
      ["Sjekk oljelokket", "Grå/melkeaktig slam på innsiden av lokket = mistanke."],
      ["Sjekk kjølevæsken", "Oljefilm eller brunt slam i ekspansjonstanken."],
      ["Nivå over tid", "Merk nivået kald, kjør, sjekk kald igjen. Synker det uten synlig lekkasje = mistanke."],
      ["CO-test", "Test kjølevæsken for forbrenningsgass (CO₂-tester/blokktester)."],
      ["Kompresjonstest", "Lav kompresjon på to sylindre ved siden av hverandre er typisk."],
    ],
    fix: "Ny pakning + planing av toppen. Finn årsaken til overopphetingen." },

  { id: "thermostat_open", t: "Termostaten står åpen / feil tempgiver", sys: "kjol", sev: 1, diy: "Middels",
    cost: "Rimelig – ny termostat leveres med ny giver.",
    desc: "Normal driftstemp er 80–85 °C, og den skal nås etter 10–15 min vanlig kjøring. Står den lavt, særlig på motorvei, står termostaten åpen eller giveren er feil.",
    s: { cold: 3, weak_heat: 3 },
    steps: [
      ["Se temperaturen", "Du trenger tilleggsinstrumentene (dash pods) eller en OBD-leser for å se temp."],
      ["Kjør 15 min", "Under 80 °C etter 15 min kjøring = termostaten står åpen."],
      ["Kjenn på slangene", "Blir slangen til radiatoren (foran) varm med en gang fra kald motor? Da åpner termostaten for tidlig."],
      ["Bytt", "Giveren sitter på termostaten, og ny termostat kommer med ny giver."],
    ],
    fix: "Bytt termostat." },

  { id: "airlock", t: "Luftlås i kjølesystemet", sys: "kjol", sev: 2, diy: "Middels",
    cost: "Gratis–rimelig.",
    desc: "Radiatoren sitter foran og motoren bak, med lange rør imellom. Etter kjølevæskebytte eller lekkasje blir det lett luft i systemet.",
    s: { overheat: 2, weak_heat: 2, coolant_loss: 1 },
    steps: [
      ["Nylig arbeid?", "Er kjølevæske byttet eller tappet nylig? Da er luftlås mest sannsynlig."],
      ["Varme i kupeen", "Kald luft fra varmen på varm motor = luft i systemet."],
      ["Luft ut", "Følg en lufteprosedyre (fq101 har guide for kjølevæskebytte)."],
    ],
    fix: "Luft ut systemet ordentlig." },

  { id: "water_pump", t: "Vannpumpe svikter", sys: "kjol", sev: 3, diy: "Verksted",
    cost: "Middels – motoren må kanskje senkes.",
    desc: "Pumpa sitter foran på motoren og drives av generatorreima.",
    s: { overheat: 2, coolant_loss: 2 },
    steps: [
      ["Se etter lekkasje", "Kjølevæskespor/skorpe rundt pumpa (dreneringshull)."],
      ["Slark i hjulet", "Med reima av: rugg på pumpehjulet."],
      ["Sirkulasjon", "Varmer motoren seg, men radiatorslangen forblir kald selv med åpen termostat?"],
    ],
    fix: "Bytt pumpe (gjerne reim samtidig)." },

  { id: "aux_belt", t: "Generatorreima er røket eller slurer", sys: "kjol", sev: 3, diy: "Middels",
    cost: "Billig reim.",
    desc: "Reima driver både generator og vannpumpe. Røker den, kommer batterilampa OG motoren blir varm.",
    s: { battery_light: 3, overheat: 2, battery_flat: 1 },
    steps: [
      ["Stopp", "Batterilampe + stigende temp = stopp straks."],
      ["Se på reima", "Er den der? Sprekker, glatt overflate, feil stramming?"],
      ["Sjekk hjulene", "Snurr remskivene – lyd eller slark?"],
    ],
    fix: "Ny reim (og strammer ved behov)." },

  { id: "coil_pack", t: "Tennspole eller tennkabler", sys: "motor", sev: 2, diy: "Lett",
    cost: "Rimelig.",
    desc: "Svikt i tennspolen gir feiltenning, særlig under belastning. Motoren kan «hoste» for hver feiltenning.",
    s: { misfire: 3, power_loss_cel: 2, cel: 2, power_loss: 1 },
    steps: [
      ["Mørketest", "Med motoren i gang i stummende mørke: se etter gnister/overslag på spole og kabler."],
      ["Rens kontaktene", "Sjekk kabelendene for brennmerker og rens kontaktene mot spolen."],
      ["Sjekk ECU-pluggen", "Dårlig kontakt i pluggen til spolen gir også feil."],
      ["Les koder", "P0300–P0303 peker på feiltenning (sylinder 1–3)."],
    ],
    fix: "Bytt spole/kabler." },

  { id: "spark_plugs", t: "Slitte tennplugger", sys: "motor", sev: 1, diy: "Middels",
    cost: "Rimelig.",
    desc: "Motoren har to plugger per sylinder (6 totalt). Byttes på B-service. De tre nærmest bakskiltet er vanskelige å nå og krever at noe karosseri tas av – derfor blir de ofte glemt.",
    s: { misfire: 2, cel: 1, power_loss: 1, black_smoke: 1 },
    steps: [
      ["Sjekk historikk", "Når ble alle 6 pluggene byttet sist?"],
      ["Ta ut og se", "Sotet, oljete eller slitt elektrode? Sammenlign sylindrene."],
      ["Bytt alle 6", "Bytt alltid alle samtidig, med riktig type og tiltrekking."],
    ],
    fix: "Bytt alle seks plugger." },

  { id: "rich_running", t: "Går for fett (filter, sensor, remap, trykkregulator)", sys: "motor", sev: 1, diy: "Lett",
    cost: "Ofte billig.",
    desc: "Svart røyk ved start = for mye bensin. Årsaker: aggressiv remap, tett luftfilter/luftboks (løv!), feil IAT- eller MAP-sensor, eller defekt bensintrykkregulator.",
    s: { black_smoke: 3, cel: 1, power_loss: 1 },
    steps: [
      ["Luftfilter og boks", "Åpne luftboksen. Løv eller skitt?"],
      ["Remap?", "Er motoren remappet? Prøv et annet kart – overfeting kan vaske olje av sylinderveggene."],
      ["Sensorer", "Les koder: P0112/P0113 (IAT), P0105–P0108 (MAP)."],
      ["Trykkregulator", "Bensintrykkregulatoren er billig og enkel å bytte."],
    ],
    fix: "Avhenger av funn." },

  { id: "iat_sensor", t: "Innsugstemperaturføler (IAT)", sys: "motor", sev: 1, diy: "Lett",
    cost: "Billig.",
    desc: "P0112 = føleren leser for varmt (lav spenning). P0113 = for kaldt (høy spenning).",
    s: { cel: 2, black_smoke: 1, power_loss: 1 },
    steps: [
      ["Les koden", "P0112 eller P0113?"],
      ["Sjekk plugg og ledning", "Korrosjon eller brudd."],
      ["Mål", "Motstanden skal endre seg med temperatur."],
    ],
    fix: "Rens kontakt eller bytt føler." },

  { id: "timing_chain", t: "Slitt registerkjede", sys: "motor", sev: 3, diy: "Verksted", km: 100000,
    cost: "Ca. 6 500 kr i arbeid hos spesialist. Bruk ettermarkedsdeler – Mercedes leverer ikke lenger.", cn: UKN,
    desc: "Kjent problem. Forebyggende bytte anbefales sterkt.",
    s: { rattle_start: 3, cel: 1, misfire: 1 },
    steps: [
      ["Lytt ved kaldstart", "Rasling de første sekundene etter kaldstart."],
      ["Historikk", "Er kjeden noen gang byttet?"],
      ["Les koder", "Kamaksel-/veivakselkorrelasjon kan tyde på strukket kjede."],
    ],
    fix: "Bytt kjede, strammer og glidere." },

  { id: "manifold_crack", t: "Sprukket eksosmanifold", sys: "turbo", sev: 2, diy: "Verksted",
    cost: "Middels.",
    desc: "Eksosmanifolden på smart-turbomotoren er kjent for å sprekke.",
    s: { exhaust_tick: 3, power_loss: 1, cel: 1 },
    steps: [
      ["Lytt kaldt", "Tikking/blåsing ved kaldstart som roer seg når motoren blir varm."],
      ["Se etter sotspor", "Svarte striper rundt manifold/turbo-flens."],
    ],
    fix: "Ny manifold og pakninger." },

  { id: "oil_leak_common", t: "Oljelekkasje ved peilepinne eller filterhus", sys: "motor", sev: 1, diy: "Lett",
    cost: "Billig – o-ringer/pakninger.",
    desc: "De vanligste lekkasjepunktene er foten av peilepinnen og oljefilterhuset.",
    s: { oil_leak: 3, oil_use: 1 },
    steps: [
      ["Rengjør", "Vask motoren og kjør en tur."],
      ["Finn kilden", "Følg oljen oppover til høyeste våte punkt."],
      ["Bytt pakning", "O-ring på peilepinnerør eller filterhus."],
    ],
    fix: "Ny pakning/o-ring." },

  { id: "key_battery", t: "Lavt batteri i nøkkelen", sys: "start", sev: 1, diy: "Lett",
    cost: "Noen tikroner.",
    desc: "Når batteriet er svakt, blinker blinklysene 9 ganger raskt. Du har da omtrent 100 bruk igjen. Batteri: CR1225 (2 stk. på nøkler med infrarød).",
    s: { ind9: 3, remote_dead: 2 },
    steps: [
      ["Bekreft", "9 raske blink ved lås/opplås?"],
      ["Bytt batteri", "CR1225. Bytt gjerne på hver service."],
      ["Test begge nøkler", "Sjekk at begge nøklene virker."],
    ],
    fix: "Nytt CR1225." },

  { id: "key_sync", t: "Nøkkelen har mistet synkronisering", sys: "start", sev: 2, diy: "Verksted",
    cost: "Omkoding ca. 1 000 kr.", cn: UKN,
    desc: "Blinker blinklysene konstant eller tilfeldig, eller bilen slutter å reagere på fjernkontrollen, kan nøkkelen være ute av synk. Låses døra ikke opp, slås heller ikke startsperren av.",
    s: { remote_dead: 3, nostart_crank: 2, key_icon: 2, lock_random: 1 },
    steps: [
      ["Prøv reservenøkkelen", "Starter bilen med reservenøkkelen? Da er det den første nøkkelen."],
      ["Nytt batteri", "Utelukk flatt nøkkelbatteri først."],
      ["Omkoding", "Nøkkelen synkroniseres med MB Star (+ TAN-kode) hos smart-spesialist. Har du bare én nøkkel – skaff ny mens den gamle virker."],
    ],
    fix: "Omkoding hos spesialist." },

  { id: "immobiliser", t: "Startsperre/«nøkkelsymbol» – starter ikke", sys: "start", sev: 2, diy: "Verksted",
    cost: "Varierer.",
    desc: "Du vrir om, hører kanskje et klonk, instrumentet blinker kort og et nøkkelsymbol kommer opp. Bilen starter ikke.",
    s: { key_icon: 3, nostart_crank: 2, nocrank: 1 },
    steps: [
      ["Reservenøkkel", "Prøv den andre nøkkelen."],
      ["Batterispenning", "Mål bilbatteriet: ca. 12,6 V i hvile. Lav spenning gir rare startfeil."],
      ["Jordpunkter og plugger", "Sjekk jord og SAM/ECU-plugger for fukt."],
      ["Spesialist", "Startsperren kan ikke kobles ut – trenger MB Star."],
    ],
    fix: "Diagnose med MB Star." },

  { id: "ignition_switch", t: "Tenningslåsen er ødelagt", sys: "start", sev: 2, diy: "Verksted",
    cost: "Middels.",
    desc: "Nøkkelen vris rundt uten motstand og tenningen kommer ikke på.",
    s: { key_spin: 3 },
    steps: [
      ["Bekreft", "Snurrer nøkkelen fritt, kanskje med et lite «hakk»?"],
      ["Prøv andre nøkkel", "Utelukk slitt nøkkelblad."],
      ["Bytt", "Tenningslåsen må repareres eller byttes."],
    ],
    fix: "Reparer/bytt tenningslås." },

  { id: "battery_weak", t: "Svakt batteri eller dårlige poler", sys: "el", sev: 2, diy: "Lett",
    cost: "Nytt batteri (type 063).",
    desc: "Batteriet ligger foran under bagasjebunnplata. Mye kortkjøring tapper det. Lav spenning gir mange rare elektriske feil.",
    s: { battery_flat: 3, nocrank: 2, key_icon: 1, nostart_crank: 1, random_elec: 1 },
    steps: [
      ["Mål hvilespenning", "Etter natta: 12,6 V = fullt, under 12,2 V = svakt."],
      ["Mål ved start", "Bør ikke falle under ca. 9,6 V mens startmotoren går."],
      ["Ladespenning", "Med motoren i gang: ca. 13,8–14,4 V."],
      ["Poler", "Rens og stram polskoene. Sjekk at minuspolen sitter fast."],
      ["Starthjelp med forsiktighet", "Bruk bare 12 V-bil, aldri lastebil (24 V). Det finnes tilfeller av smart som er blitt helt immobilisert etter feil starthjelp – følg en riktig prosedyre."],
    ],
    fix: "Lad/bytt batteri, rens poler." },

  { id: "starter", t: "Startmotoren har satt seg", sys: "start", sev: 2, diy: "Middels",
    cost: "Middels.",
    desc: "Batteriet er bra, men motoren dreier ikke. Startmotoren kan ha satt seg.",
    s: { nocrank: 3 },
    steps: [
      ["Utelukk batteriet", "Mål spenning – godt batteri og lys virker?"],
      ["Lytt", "Ett klikk fra startmotoren uten at den drar = startmotor/solenoid."],
      ["Sjekk ledning", "Spenning på startsignalet når du vrir om?"],
    ],
    fix: "Reparer/bytt startmotor." },

  { id: "alternator", t: "Generator lader ikke", sys: "el", sev: 2, diy: "Middels",
    cost: "Middels.",
    desc: "Batterilampa lyser og batteriet tappes under kjøring.",
    s: { battery_light: 2, battery_flat: 2 },
    steps: [
      ["Sjekk reima først", "Reima driver også vannpumpa!"],
      ["Mål ladespenning", "Motoren i gang: under ca. 13,5 V = lader ikke."],
      ["Med last", "Slå på lys og vifte – spenningen skal holde seg."],
    ],
    fix: "Reparer/bytt generator." },

  { id: "boot_earth", t: "Jordfeil – bagasjeluka åpner ikke", sys: "el", sev: 1, diy: "Lett",
    cost: "Billig.",
    desc: "Vanlig Roadster-feil: åpner ikke bagasjeluka fra bryter eller nøkkel, er det ofte en dårlig jordforbindelse.",
    s: { boot_noopen: 3, lock_random: 1 },
    steps: [
      ["Lukk alle dører", "Sørg for at alle dører er helt lukket."],
      ["Lås med nøkkelen", "Lås og lås opp – reagerer låsene ellers?"],
      ["Finn jordpunktet", "Rens og stram jordpunktet for låsen/kabelnettet bak."],
    ],
    fix: "Rens/stram jord." },

  { id: "cluster", t: "Instrumentet (speedometer) svikter", sys: "el", sev: 1, diy: "Middels",
    cost: "Spesialistreparasjon ca. 2 000 kr.", cn: UKN,
    desc: "Instrumentet kan svikte av seg selv eller på grunn av SAM-feil. Tegn: blank kilometerteller, dødt speedometer, varsellamper som ikke virker. «3 lines on the speedo» er et eget kjent Roadster-problem.",
    s: { speedo_dead: 3, six_dashes: 1 },
    steps: [
      ["Utelukk SAM", "Har du flere elektriske feil samtidig? Sjekk SAM først."],
      ["Sjekk pluggen bak instrumentet", "Fukt/korrosjon."],
      ["Loddepunkter", "Kretskortet kan ha sprukne loddepunkter – kan repareres."],
    ],
    fix: "Reparer eller bytt instrument." },

  { id: "bulb_indicator", t: "Blinklyspære gått / dårlig kontakt / LED", sys: "lys", sev: 1, diy: "Lett",
    cost: "Billig.",
    desc: "Rask blinking på én side = vanligvis en pære som har gått på den siden. LED-pærer kan også gi dobbel blinkehastighet.",
    s: { fast_indicator: 3 },
    steps: [
      ["Se rundt bilen", "Slå på blinklys og sjekk alle pærer på den siden (foran, bak, side)."],
      ["Sjekk holderen", "Svak kontakt i pæreholderen."],
      ["LED?", "Legg inn motstand eller gå tilbake til vanlige pærer."],
    ],
    fix: "Ny pære/kontakt." },

  { id: "rear_light_connectors", t: "Korroderte baklyskontakter", sys: "lys", sev: 1, diy: "Lett",
    cost: "Billig.",
    desc: "Baklysets kontakter korroderer lett. Skiltlys som ikke virker er den hyppigste feilen på britisk EU-kontroll for Roadster.",
    s: { rear_lights: 3, brake_lights: 2, three_lines: 1 },
    steps: [
      ["Test alle lys", "Posisjon, brems, blink, rygge, tåke, skiltlys."],
      ["Ta ut lykta", "Se etter grønn irr og fukt."],
      ["Rens og beskytt", "Kontaktrens + dielektrisk fett. Bytt kontakt ved behov."],
    ],
    fix: "Rens/bytt kontakter." },

  { id: "heater_switch", t: "Vifte-/varmebryteren er defekt", sys: "el", sev: 1, diy: "Middels",
    cost: "Rimelig.",
    desc: "Varmebryteren på Roadster er et svakt punkt og kan svikte.",
    s: { heater_fan: 3 },
    steps: [
      ["Test alle trinn", "Virker bare noen trinn? Typisk bryter/motstand."],
      ["Sikring", "Sjekk viftesikringen."],
      ["Strøm til motoren", "Mål spenning på viftemotoren med bryteren på."],
    ],
    fix: "Reparer/bytt bryter." },

  { id: "pas_controller", t: "Styreenheten for servostyring er vannskadet", sys: "el", sev: 2, diy: "Middels",
    cost: "Middels.",
    desc: "Styreenheten sitter lavt i fotbrønnen under teppet. Vann trekker opp i skumbaksiden av teppet og inn i enheten.",
    s: { pas: 3, wet_carpet: 2 },
    steps: [
      ["Kjenn under teppet", "Vått teppe nær enheten?"],
      ["Sjekk pluggen", "Korrosjon i kontakten."],
      ["Tørk og fiks lekkasjen", "Deretter test. Fortsatt feil → reparasjon/bytte."],
    ],
    fix: "Stopp lekkasjen, reparer/bytt enhet." },

  { id: "ac_hoses", t: "AC-slanger har morknet", sys: "el", sev: 1, diy: "Verksted",
    cost: "Middels.",
    desc: "AC-slangene kan sprekke med alderen.",
    s: { ac: 3 },
    steps: [
      ["Går kompressoren?", "Hør etter klikk når AC slås på."],
      ["Se etter olje/UV-farge", "Oljete skjøter = lekkasje."],
      ["Trykktest", "Verksted med AC-maskin."],
    ],
    fix: "Bytt slange, fyll på." },

  { id: "abs_ring", t: "Sprukket ABS-ring bak", sys: "brems", sev: 2, diy: "Middels",
    cost: "Billig del.",
    desc: "Sprukne ABS-ringer bak kan gi hakking/feiltennings-lignende symptomer i høyere fart og ABS-lampe.",
    s: { abs_light: 2, vibration: 2, misfire: 1 },
    steps: [
      ["Se på ringene", "Løft bilen bak og se etter sprekker i ABS-ringene."],
      ["Les koder", "ABS-feil leses med MB Star (vanlige OBD-lesere ser bare motor-ECU)."],
    ],
    fix: "Bytt ABS-ring." },

  { id: "abs_unit", t: "Vann i ABS-enheten / ABS-føler", sys: "brems", sev: 2, diy: "Verksted",
    cost: "Middels–høy.",
    desc: "ABS-enheten er den samme som i fortwo 700cc og begynner å få samme feil: uttørkede pakninger slipper inn vann. Sjekk at lampa tennes og slukker ved start.",
    s: { abs_light: 3 },
    steps: [
      ["Oppstartstest", "ABS-lampa skal lyse kort ved tenning og slukke."],
      ["Følere", "Sjekk ledninger og plugger til hjulfølerne."],
      ["Enheten", "Sitter lett tilgjengelig under frontbagasjerommet – se etter korrosjon/fukt."],
    ],
    fix: "Reparasjon/bytte – diagnose med Star." },

  { id: "suspension_bushes", t: "Slitte bærearmsforinger/kuleledd", sys: "understell", sev: 2, diy: "Middels",
    cost: "Foringer billige, hel bærearm ca. 400–500 kr.", cn: UKN,
    desc: "Slitte foringer og kuleledd er den vanligste årsaken til at Roadster stryker på EU-kontroll i UK. Bærearmene ruster.",
    s: { knock_bumps: 3, tyre_wear: 2, pull: 1 },
    steps: [
      ["Brekkjern-test", "Løft bilen og sjekk slark i bærearmsforinger og kuleledd."],
      ["Rust", "Se etter rust på bærearmene foran."],
      ["Toppfeste", "Sjekk at toppfestemutteren er stram."],
    ],
    fix: "Bytt foringer/bærearm og hjulstill." },

  { id: "drop_links", t: "Stabilisatorstag (drop links)", sys: "understell", sev: 1, diy: "Lett",
    cost: "Billig.",
    desc: "Hyppig kilde til klunk og rasling.",
    s: { knock_bumps: 3 },
    steps: [
      ["Rist hjulet", "Bil på hjulene, rist på stabilisatorstaget – slark eller klunk?"],
      ["Kuleledd", "Ødelagt gummihette = snart slitt."],
    ],
    fix: "Bytt stagene (gjerne parvis)." },

  { id: "engine_mount", t: "Motorfeste", sys: "understell", sev: 2, diy: "Middels",
    cost: "Middels.",
    desc: "Et dårlig motorfeste gir mer klunk ved akselerasjon og girskift.",
    s: { knock_accel: 3, knock_bumps: 1 },
    steps: [
      ["Se mens noen gir gass", "Løfter motoren seg mye?"],
      ["Se på gummien", "Sprekker eller løs gummi."],
    ],
    fix: "Bytt motorfeste." },

  { id: "coil_spring", t: "Brukket fjær foran", sys: "understell", sev: 3, diy: "Middels",
    cost: "Rimelig. Sjekk med forhandler om service order SO38 gjelder.",
    desc: "Kjent feil. Gir «ping» i sving og bilen står lavt på én side.",
    s: { twang: 3, low_side: 3, knock_bumps: 1 },
    steps: [
      ["Mål høyde", "Mål fra hjulnav til hjulbue på begge sider."],
      ["Se på fjæren", "Snu hjulet og se etter et brukket stykke nederst."],
      ["Bytt parvis", "Bytt alltid begge."],
    ],
    fix: "Nye fjærer, begge sider." },

  { id: "splash_plate", t: "Bøyd skvettplate ved ABS-ring", sys: "brems", sev: 1, diy: "Lett",
    cost: "Gratis.",
    desc: "Platen kan komme borti skiva når du svinger og gi en «ping»-lyd.",
    s: { twang: 2 },
    steps: [
      ["Ta av hjulet", "Se etter skrapespor mellom plate og skive."],
      ["Bøy tilbake", "Juster platen forsiktig vekk fra skiva."],
    ],
    fix: "Juster platen." },

  { id: "brakes", t: "Bremser: tromler, væske, rør", sys: "brems", sev: 3, diy: "Middels",
    cost: "Varierer.",
    desc: "Bremser er den største feilkategorien på EU-kontroll (UK). Trommelbremsene bak blir ofte glemt fordi de slites sakte. Rustne bremserør er også vanlig.",
    s: { brake_weak: 3, pull: 2, abs_light: 1 },
    steps: [
      ["Bremsevæske", "Nivå og alder – bytt hvert 2. år."],
      ["Åpne tromlene", "Sko, sylindere (lekkasje), justering."],
      ["Skiver og klosser foran", "Mål tykkelse, se etter riller."],
      ["Bremserør", "Se etter rust langs hele bilen."],
      ["Bremsetest", "Rullebremsetest hos verksted viser ubalanse."],
    ],
    fix: "Bytt slitedeler, væske og rustne rør." },

  { id: "door_cable", t: "Utløserkabelen i døra", sys: "el", sev: 1, diy: "Middels",
    cost: "Billig del.",
    desc: "Kablene til dørhåndtaket er skjøre.",
    s: { door_handle: 3 },
    steps: [
      ["Åpne utenfra", "Virker det utenfra? Da er det innvendig kabel/håndtak."],
      ["Ta av dørpanelet", "Sjekk kabelen og festene."],
    ],
    fix: "Ny kabel." },

  { id: "light_cond", t: "Lyktene tar inn fukt", sys: "lys", sev: 1, diy: "Lett",
    cost: "Billig.",
    desc: "Kondens i front- og baklykter er vanlig.",
    s: { light_condensation: 3, rear_lights: 1 },
    steps: [
      ["Sjekk pakninger", "Pakning mellom lykt og karosseri, og lokket bak på lykta."],
      ["Tørk ut", "Ta ut lykta, tørk og tett."],
    ],
    fix: "Tett lykta." },

  { id: "wiper_motor", t: "Viskermotoren er vannskadet", sys: "el", sev: 1, diy: "Middels",
    cost: "Middels.",
    desc: "Tettes viskerbrettet, står viskermotoren i vann.",
    s: { wiper: 2 },
    steps: [
      ["Sikring og SAM", "Viskerne styres via SAM – utelukk den."],
      ["Strøm til motoren", "Mål på pluggen."],
    ],
    fix: "Rens/bytt motor, rens brettet." },
];

const DISPLAY = [
  { code: "– – –", t: "Tre streker i girdisplayet", m: "Girkassekommunikasjon eller skiftesystemfeil. Kan være en glipp – start bilen på nytt.", causes: ["gear_actuator", "clutch_actuator", "brake_light_3lines", "clutch_worn"], sym: ["three_lines"] },
  { code: "– – – – – –", t: "Seks blinkende streker i km-telleren", m: "Ofte sammen med blinkende bensin- og temperaturmåler. Kommunikasjonsfeil mellom ECU og SAM – SAM kan være vannskadet eller ute av paring.", causes: ["sam_water", "cluster"], sym: ["six_dashes"] },
  { code: "🔑", t: "Nøkkelsymbol – bilen starter ikke", m: "Klonk, instrumentet blinker kort, nøkkelsymbol kommer opp. Startsperre/nøkkel/spenning.", causes: ["immobiliser", "key_sync", "battery_weak"], sym: ["key_icon"] },
  { code: "9×", t: "Blinklys blinker 9 ganger ved lås/opplås", m: "Batteriet i nøkkelen er svakt. Ca. 100 bruk igjen.", causes: ["key_battery"], sym: ["ind9"] },
  { code: "∞", t: "Blinklys blinker konstant/tilfeldig, bilen reagerer ikke", m: "Nøkkelen kan ha mistet synkronisering – trenger STAR.", causes: ["key_sync"], sym: ["remote_dead"] },
  { code: "⇆⇆", t: "Blinklys blinker dobbelt så fort", m: "Pære gått på den siden, dårlig kontakt eller LED-pærer.", causes: ["bulb_indicator"], sym: ["fast_indicator"] },
  { code: "ABS", t: "ABS-lampa lyser", m: "Skal lyse kort ved start og så slukke. Lyser den hele tiden: føler, ABS-ring eller vann i ABS-enheten.", causes: ["abs_unit", "abs_ring"], sym: ["abs_light"] },
  { code: "🔋", t: "Batterilampa lyser under kjøring", m: "Reima (driver også vannpumpa!) eller generator. Følg med på temperaturen.", causes: ["aux_belt", "alternator"], sym: ["battery_light"] },
  { code: "▬", t: "Én strek i speedometeret etter starthjelp", m: "Evilution beskriver tilfeller der ECU er skadet etter feil starthjelp. Ta kontakt med spesialist.", causes: ["battery_weak"], sym: [] },
  { code: "🔧 / 🔧🔧", t: "Serviceindikator", m: "Én nøkkel = A-service, to = B-service. Dobbelttrykk på displayknappen midt øverst på dashbordet for å se neste service. Negative tall = forfalt.", causes: [], sym: [] },
  { code: "ⓘ", t: "Motorlampe", m: "Les koder med OBD-leser (K-line). Billige lesere ser bare motor-ECU – smart brukte mange egne koder, så koden er bare et hint. Symptomene teller mer.", causes: ["coil_pack", "iat_sensor", "wastegate_clip"], sym: ["cel"] },
];

/* Generiske OBD-II-definisjoner + kjente smart-koder. */
const CODES = [
  ["P0105", "MAP-sensor (manifoldtrykk) – krets", ["rich_running", "boost_leak"]],
  ["P0106", "MAP-sensor – område/ytelse", ["rich_running", "boost_leak"]],
  ["P0107", "MAP-sensor – lav spenning", ["rich_running"]],
  ["P0108", "MAP-sensor – høy spenning", ["rich_running"]],
  ["P0112", "Innsugstemperatur (IAT) leser for varmt / lav spenning", ["iat_sensor"], "Bekreftet for 450/Roadster (Evilution)"],
  ["P0113", "Innsugstemperatur (IAT) leser for kaldt / høy spenning", ["iat_sensor"], "Bekreftet for 450/Roadster (Evilution)"],
  ["P0115", "Kjølevæsketemperaturføler – krets", ["thermostat_open"]],
  ["P0116", "Kjølevæsketemperatur – område/ytelse", ["thermostat_open"]],
  ["P0117", "Kjølevæsketemperatur – lav spenning", ["thermostat_open"]],
  ["P0118", "Kjølevæsketemperatur – høy spenning", ["thermostat_open"]],
  ["P0120", "Gasspjeldposisjonsføler – krets", []],
  ["P0130", "Lambdasonde (før katalysator) – krets", ["rich_running"]],
  ["P0136", "Lambdasonde (etter katalysator) – krets", []],
  ["P0171", "For mager blanding", ["boost_leak", "breather"]],
  ["P0172", "For fet blanding", ["rich_running"]],
  ["P0234", "Turbo – overtrykk", ["wastegate_clip", "cycle_valve"]],
  ["P0299", "Turbo – for lavt trykk", ["wastegate_clip", "boost_leak", "turbo"]],
  ["P0300", "Tilfeldig feiltenning", ["coil_pack", "spark_plugs"]],
  ["P0301", "Feiltenning sylinder 1", ["coil_pack", "spark_plugs", "headgasket"]],
  ["P0302", "Feiltenning sylinder 2", ["coil_pack", "spark_plugs", "headgasket"]],
  ["P0303", "Feiltenning sylinder 3", ["coil_pack", "spark_plugs", "headgasket"]],
  ["P0325", "Bankesensor – krets", []],
  ["P0335", "Veivakselsensor – krets", []],
  ["P0340", "Kamakselsensor – krets", ["timing_chain"]],
  ["P0420", "Katalysator – lav virkningsgrad", []],
  ["P0500", "Hastighetsføler", ["abs_ring"]],
  ["P0560", "Systemspenning", ["battery_weak", "alternator"]],
  ["U1414", "Usannsynlige signaler fra komponent «Terminal 58d» (instrumentbelysning)", ["sam_water"], "Kjent på 450/Roadster (Evilution)"],
  ["U1503", "LIN-buss-feil", ["sam_water"], "Kjent på 450/Roadster (Evilution)"],
];

const SPECS = [
  ["Modell", "smart roadster og roadster-coupé (W452). Produsert 2003–2005; 43 091 bygget."],
  ["Motor", "Mercedes M160, 698 cc, 3-sylindret turbo, bakmontert."],
  ["Effekt", "61 hk (45 kW), 82 hk (60 kW), Brabus 101 hk (74 kW)."],
  ["Girkasse", "6-trinns automatisert manuell (clutch- og giraktuator, egen girkasse-ECU)."],
  ["Diagnose", "K-line OBD. Billige lesere leser bare motor-ECU. SAM, girkasse, ABS osv. krever MB Star."],
  ["Motorolje", "5W-40 (0W-40 også oppgitt), helsyntetisk. Ca. 3 liter – sjekk alltid med peilepinne."],
  ["Oljeskift", "Eksperter anbefaler ca. hver 11 000 km (7 000 miles) eller årlig."],
  ["Oljeforbruk", "Mercedes' grense for «overdrevet»: 1 liter per 1000 km."],
  ["Driftstemperatur", "80–85 °C, nås etter 10–15 min vanlig kjøring."],
  ["Tennplugger", "2 per sylinder (6 stk). Byttes på B-service. De bakerste er vanskelige å nå."],
  ["Registerkjede", "Kjent slitasjepunkt – forebyggende bytte anbefales."],
  ["Clutch", "Levetid ca. 100 000–160 000 km. Trenger jevnlig justering/innlæring."],
  ["Batteri", "Type 063. Under bagasjebunnplata foran."],
  ["Nøkkelbatteri", "CR1225 (2 stk. på nøkler med infrarød)."],
  ["SAM", "I førerens fotbrønn (bytter side etter rattplassering)."],
  ["Dekktrykk", "Står på innsiden av tanklokket. Én tabell oppgir 29 psi (2,0 bar) foran og bak på standardhjul."],
  ["Hjulbolter", "En tabell oppgir 120 Nm – kontroller mot instruksjonsboka."],
  ["Fjæring", "MacPherson foran, De Dion-aksel bak."],
  ["Bremser", "Skiver foran, tromler bak."],
  ["Reservehjul", "Nei – tetningsmiddel og kompressor bak et panel i passasjerens fotbrønn."],
  ["Panser", "Utløserhendel under hanskerommet på passasjersiden."],
  ["Utetempføler", "I venstre luftinntak for motoren, ved bensinfilteret."],
];

const CHECKLISTS = [
  { id: "kjop", t: "Bruktbil-sjekk", d: "Før du kjøper en Roadster.", items: [
    "Kjenn under teppene i begge fotbrønner – skal være knusktørre",
    "Sjekk bagasjerommene foran og bak for fukt og rustvann",
    "Test elektrisk tak helt åpent og lukket – ingen klikking",
    "Se etter kondens i front- og baklykter",
    "Test alle lys, inkludert bremselys og skiltlys",
    "Test begge nøklene (lås, opplås, start)",
    "Kaldstart: lytt etter rasling (registerkjede)",
    "Se etter røyk ved start og på gass",
    "Sjekk under oljelokket – ingen grå slam",
    "Sjekk kjølevæske – ren, riktig nivå",
    "Prøvekjør: jevne girskift, ingen rykk i lav fart",
    "Ingen tre streker i girdisplayet under prøvetur",
    "ABS-lampa tennes og slukker ved start",
    "Sjekk at instrument, km-teller og varsellamper virker",
    "Varme, vifte (alle trinn) og AC virker",
    "Døra åpner innenfra på begge sider",
    "Klunk over humper? Se på stabilisatorstag og foringer",
    "Står bilen rett? (brukket fjær)",
    "Sjekk at tetningsmiddel og kompressor finnes",
    "Er motoren remappet? Spør og sjekk",
    "Servicehistorikk: olje, plugger, clutchjustering, registerkjede",
    "Brabus: se etter bøyde 17\"-felger",
    "Få girkassa sjekket av spesialist med MB Star",
  ]},
  { id: "lekkasje", t: "Jakt på vannlekkasje", d: "Steg for steg for å finne hvor vannet kommer fra.", items: [
    "Tørk innvendig helt før du begynner",
    "Rens viskerbrettets avløp og hell vann i brettet",
    "Ta ut bagasjeforingen foran og se at avløpsrøret drenerer",
    "Sjekk AC-avløpene i begge fotbrønner",
    "Spyl rundt sidespeilene med hjelper inne",
    "Spyl langs dørpakningene",
    "Spyl langs taket og bak på taket",
    "Sjekk takets avløpstuter",
    "Sjekk lyktepakninger",
    "Når kilden er funnet: tett, tørk og sjekk SAM-kontaktene",
  ]},
  { id: "eu", t: "Før EU-kontroll", d: "Basert på de vanligste stryk-årsakene for Roadster.", items: [
    "Bærearmsforinger og kuleledd – ingen slark",
    "Bremser: bremseeffekt og balanse",
    "Dekk: mønsterdybde og skader",
    "Bremsesylindere/tromler bak – ingen lekkasje",
    "Fjærer – ingen brudd eller kraftig rust",
    "Spylervæske virker",
    "Bremseskiver og tromler – ikke for slitt",
    "Alle posisjonslys og skiltlys virker",
    "Bremserør – ingen rust",
    "Katalysator – ingen motorlampe, utslipp OK",
  ]},
  { id: "forebygg", t: "Forebyggende vedlikehold", d: "Det som sparer deg for de dyreste feilene.", items: [
    "Rens viskerbrettavløpet hver høst",
    "Kjenn under teppene en gang i måneden",
    "Vanntett SAM-kontaktene",
    "Bytt olje (5W-40) ca. hver 11 000 km eller årlig",
    "Sjekk oljenivå hver 2. tank",
    "Sjekk wastegate E-klipsen",
    "Sjekk at intercoolerslangene sitter",
    "Clutchjustering/innlæring ved service",
    "Bytt alle 6 tennplugger på B-service",
    "Vurder forebyggende bytte av registerkjede",
    "Bremsevæske hvert 2. år",
    "Bytt nøkkelbatterier (CR1225) på service",
    "Hold kjølevæskenivået – overoppheting dreper motoren",
    "Pleie gummipakninger med silikon",
  ]},
];

const SOURCES = [
  ["Evilution – smart-guider (452 Roadster)", "https://www.evilution.co.uk"],
  ["fq101 – Roadster FAQ", "https://fq101.co.uk/faq/roadster-faq"],
  ["fq101 – Høyt oljeforbruk", "https://fq101.co.uk/articles/25-high-oil-consumption"],
  ["fq101 – Bytte av clutch-aktuator", "https://fq101.co.uk/how-to-guides/roadster/gearbox/348-replacing-the-clutch-actuator"],
  ["fq101 – Lekkasjer i skottet", "https://fq101.co.uk/how-to-guides/roadster/exterior/300-bulkhead-leaks"],
  ["fq101 – Uttak av SAM (452)", "https://fq101.co.uk/how-to-guides/roadster/interior/315-452-sam-removal"],
  ["Classics World – Smart Roadster kjøpsguide", "https://classicsworld.co.uk/guides/smart-roadster-buyers-guide/"],
  ["CarGarages – Roadster MOT-statistikk (DVSA)", "https://www.cargarages.co.uk/car-problems/smart/roadster"],
  ["Haynes – Batterisjekk Roadster", "https://haynes.com/en-gb/tips-tutorials/battery-check/smart-roadster-2004-2007"],
  ["Cararac – Motorolje Roadster", "https://cararac.com/engine_oil/smart/roadster.html"],
  ["Puretyre – Dekktrykk 452", "https://www.puretyre.co.uk/?p=6336"],
  ["Sinspeed – Clutch-/giraktuator", "https://www.sinspeed.co.uk/?p=4500"],
  ["Mercedes-Benz redningskort 452", "https://rk.mb-qr.com/en/card/pdf/80/smart_smart_roadster__Cabrio_2003_2d_GD_EN_452.1v2.0.pdf"],
];

/* ===================== Utvidelser v2 ===================== */

/* Grader brukeren kan velge for hvert symptom (vektfaktor) */
const LEVELS = [["Litt", 0.6], ["Tydelig", 1], ["Kraftig", 1.4]];

const addSym = (g, list) => SYMPTOM_GROUPS.find(x => x.id === g).items.push(...list);
addSym("start", [
  ["hot_start", "Starter dårlig når motoren er varm"],
  ["stall", "Motoren stopper / dør på tomgang"],
]);
addSym("motor", [
  ["rough_idle", "Ujevn eller hoppende tomgang"],
  ["power_high_rpm", "Kraftløs bare på høyt turtall"],
  ["fuel_smell", "Bensinlukt"],
  ["high_fuel", "Høyt bensinforbruk"],
]);
addSym("kjoling", [
  ["fan", "Kjøleviften går ikke – eller går hele tiden"],
]);
addSym("gir", [
  ["gear_wet", "Girfeilen er verst i fuktig vær eller etter vask"],
  ["reverse_hard", "Vanskelig å få i revers"],
  ["actuator_squeak", "Pipende/knirkende lyd under bilen ved girskift"],
]);
addSym("el", [
  ["pods_dead", "Tilleggsinstrumentene (klokke/turteller) virker ikke"],
  ["window", "Vinduet går tregt eller ikke i det hele tatt"],
  ["door_lock_one", "Sentrallåsen virker ikke på én dør"],
  ["washer", "Spylervæsken kommer ikke ut"],
]);
addSym("understell", [
  ["hum_speed", "Brumming som øker med farten"],
  ["click_turn", "Klikking i sving med fullt rattutslag"],
  ["steering_play", "Slark i rattet / bilen vandrer"],
  ["handbrake", "Håndbrekket holder dårlig"],
]);

const addW = (id, w) => Object.assign(CAUSES.find(c => c.id === id).s, w);
addW("gear_actuator", { gear_wet: 2, reverse_hard: 2 });
addW("clutch_actuator", { gear_wet: 2, actuator_squeak: 3, reverse_hard: 1 });
addW("brake_light_3lines", { gear_wet: 2 });
addW("clutch_adjust", { reverse_hard: 1 });
addW("coil_pack", { rough_idle: 1, gear_wet: 1 });
addW("boost_leak", { rough_idle: 1 });
addW("breather", { rough_idle: 1 });
addW("rich_running", { high_fuel: 2 });
addW("thermostat_open", { high_fuel: 1 });
addW("sam_water", { gear_wet: 1, window: 1, door_lock_one: 1, washer: 1 });
addW("cluster", { pods_dead: 1 });

CAUSES.push(
  { id: "fuel_pump", t: "Bensinpumpe eller bensintrykk", sys: "motor", sev: 2, diy: "Middels",
    cost: "Middels – pumpe eller trykkregulator.",
    desc: "For lite bensintrykk gir dårlig start, stopp og kraftløshet på høyt turtall. Bensintrykkregulatoren er billig og enkel å bytte.",
    s: { nostart_crank: 2, stall: 2, power_high_rpm: 2, hot_start: 1 },
    steps: [
      ["Lytt etter pumpa", "Slå på tenningen uten å starte. Du skal høre pumpa summe et par sekunder."],
      ["Sikring og relé", "Ingen lyd → sjekk sikring og relé for bensinpumpa."],
      ["Mål bensintrykket", "Trykkmåler på bensinrøret. Lavt eller fallende trykk = pumpe, filter eller regulator."],
      ["Bytt regulator først", "Billigst og enklest – mye brukt løsning."],
    ], fix: "Bytt det som måles feil – ofte regulator eller filter." },
  { id: "fuel_filter", t: "Tett bensinfilter", sys: "motor", sev: 1, diy: "Middels",
    cost: "Billig del.",
    desc: "Bensinfilteret sitter ved venstre luftinntak for motoren. Tett filter sulter motoren når den trenger mest bensin.",
    s: { power_high_rpm: 3, power_loss: 1, stall: 1 },
    steps: [
      ["Når ble det byttet?", "Mangler det i servicehistorikken, bytt det."],
      ["Finn filteret", "Ved venstre motorluftinntak, ved siden av utetemperaturføleren."],
      ["Bytt", "Avlast trykket først, ha klut klar og ingen åpen flamme."],
    ], fix: "Nytt filter." },
  { id: "throttle_body", t: "Skittent gasspjeld / tomgangsstyring", sys: "motor", sev: 1, diy: "Lett",
    cost: "En boks gasspjeldrens.",
    desc: "Oljedamp fra veivhusventilasjonen legger seg i gasspjeldet og gir ujevn tomgang og stopp.",
    s: { rough_idle: 3, stall: 2 },
    steps: [
      ["Ta av slangen", "Løsne intercoolerslangen til gasspjeldhuset (7 mm klemme)."],
      ["Se inn", "Svart, klissent belegg rundt spjeldet?"],
      ["Rens", "Gasspjeldrens på klut – ikke spray inn i elektronikken."],
      ["La den lære", "Kjør en tur; tomgangen kan trenge litt tid på å stabilisere seg."],
    ], fix: "Rens gasspjeldet." },
  { id: "lambda", t: "Lambdasonde", sys: "motor", sev: 1, diy: "Middels",
    cost: "Middels.",
    desc: "En treg eller defekt lambdasonde gir feil blanding, høyt forbruk og motorlampe.",
    s: { high_fuel: 2, cel: 2, rough_idle: 1, black_smoke: 1 },
    steps: [
      ["Les koder", "P0130–P0141 peker mot lambdasonde."],
      ["Live-data", "En god sonde før katalysator svinger raskt mellom ca. 0,1 og 0,9 V på varm motor."],
      ["Sjekk pluggen", "Korrosjon eller smeltet ledning nær eksosen."],
    ], fix: "Bytt sonde." },
  { id: "crank_sensor", t: "Veivakselsensor", sys: "motor", sev: 2, diy: "Middels",
    cost: "Rimelig del.",
    desc: "Sensoren forteller ECU hvor motoren står. Typisk feil: dør når den blir varm og vil ikke starte før den er kald igjen.",
    s: { hot_start: 3, stall: 2, nostart_crank: 2, cel: 1 },
    steps: [
      ["Mønster", "Starter kald, dør varm, starter igjen etter avkjøling? Klassisk sensorfeil."],
      ["Turtallsviser ved start", "Viser turtelleren 0 mens motoren dreier rundt? Da mangler signalet."],
      ["Les koder", "P0335."],
      ["Plugg og ledning", "Se etter oljesøl og brudd."],
    ], fix: "Bytt sensor." },
  { id: "fuel_leak", t: "Bensinlekkasje", sys: "motor", sev: 3, diy: "Verksted",
    cost: "Varierer.",
    desc: "Bensinlukt skal tas på alvor – brannfare.",
    s: { fuel_smell: 3, high_fuel: 1 },
    steps: [
      ["Ikke kjør", "Sterk lukt i motorrommet: parker utendørs og ikke start."],
      ["Se etter våte punkter", "Slanger, klemmer, filter og innsprøytingsskinne."],
      ["Tanklokk", "Svak lukt rundt bilen kan være tanklokkets pakning."],
    ], fix: "Fiks lekkasjen før bilen brukes." },
  { id: "cooling_fan", t: "Kjølevifte, relé eller tempbryter", sys: "kjol", sev: 2, diy: "Middels",
    cost: "Rimelig–middels.",
    desc: "Viften foran må gå når motoren blir varm i kø. Det finnes også en egen vifte for intercooleren i motorrommet.",
    s: { fan: 3, overheat: 2 },
    steps: [
      ["La motoren gå varm", "Står stille på tomgang: viften skal starte før temperaturen stiger mye."],
      ["Sikring og relé", "Sjekk viftesikring og relé."],
      ["Strøm til viften", "Mål på pluggen når den burde gå; ingen strøm = styring, strøm men stopp = vifte."],
      ["Går den hele tiden?", "Feil føler eller relé som henger."],
    ], fix: "Bytt vifte, relé eller føler." },
  { id: "wheel_bearing", t: "Slitt hjullager", sys: "understell", sev: 2, diy: "Verksted",
    cost: "Middels.",
    desc: "Brumming som øker med farten og endrer seg i sving.",
    s: { hum_speed: 3, abs_light: 1 },
    steps: [
      ["Svingtest", "Blir lyden høyere når du svinger til én side, er det ofte lageret på motsatt side."],
      ["Løft og rist", "Bilen opp, rist hjulet kl. 12/6 – slark?"],
      ["Snurr hjulet", "Ru eller knasende følelse."],
    ], fix: "Nytt lager." },
  { id: "cv_joint", t: "Drivakselledd (homokinetisk ledd)", sys: "understell", sev: 2, diy: "Verksted",
    cost: "Middels.",
    desc: "Klikking ved fullt rattutslag og gass. På Roadster sitter drivakslene bak.",
    s: { click_turn: 3, knock_accel: 1 },
    steps: [
      ["Mansjetter", "Sprukket gummimansjett = fett ute, skitt inn."],
      ["Test", "Fullt utslag, rolig gass i sirkel – klikk?"],
    ], fix: "Bytt ledd/aksel og mansjett." },
  { id: "track_rod", t: "Styrestagsender og styring", sys: "understell", sev: 3, diy: "Middels",
    cost: "Rimelig del + hjulstilling.",
    desc: "Slark i styringen gir vandring og ujevn dekkslitasje.",
    s: { steering_play: 3, tyre_wear: 2, knock_bumps: 1 },
    steps: [
      ["Rist hjulet kl. 3/9", "Med bilen løftet. Slark = styrestag eller styrestagsende."],
      ["Gummihetter", "Sprukne hetter på kuleleddene."],
      ["Hjulstilling", "Alltid hjulstilling etter bytte."],
    ], fix: "Bytt slitte deler og hjulstill." },
  { id: "handbrake", t: "Håndbrekk og trommelbremser bak", sys: "brems", sev: 2, diy: "Middels",
    cost: "Rimelig.",
    desc: "Trommelbremsene bak blir ofte glemt. Feiljustering og fastrustede vaiere gir svakt håndbrekk.",
    s: { handbrake: 3, brake_weak: 1 },
    steps: [
      ["Bakketest", "Holder håndbrekket bilen i en bratt bakke?"],
      ["Åpne tromlene", "Slitte sko, fastrustede mekanismer, lekkende hjulsylinder."],
      ["Juster vaiere", "Etter at tromlene er i orden."],
    ], fix: "Service på tromler og justering." },
  { id: "window_reg", t: "Vindusheis eller vindusmotor", sys: "el", sev: 1, diy: "Middels",
    cost: "Middels.",
    desc: "Tregt vindu skyldes ofte tørre skinner eller en motor som er sliten.",
    s: { window: 3 },
    steps: [
      ["Lytt", "Går motoren uten at ruta beveger seg = heis/vaier. Ingen lyd = strøm/bryter."],
      ["Smør skinnene", "Silikonspray i rutekanalene."],
      ["Mål bryteren", "Strøm ut fra bryteren når du trykker?"],
    ], fix: "Smør, eller bytt heis/motor." },
  { id: "lock_motor", t: "Låsemotor i døra", sys: "el", sev: 1, diy: "Middels",
    cost: "Rimelig.",
    desc: "Virker låsen på bare én dør, er det oftest den dørens låsemotor eller ledning i dørhengselet.",
    s: { door_lock_one: 3 },
    steps: [
      ["Lytt i døra", "Hører du et lite «tikk» uten bevegelse?"],
      ["Ledninger i hengselet", "Bøy døra opp og igjen og se etter knekte ledninger."],
    ], fix: "Ny låsemotor eller ledningsreparasjon." },
  { id: "pods", t: "Tilleggsinstrumentene (dash pods)", sys: "el", sev: 1, diy: "Lett",
    cost: "Billig – ofte bare plugg.",
    desc: "Klokke og turteller er egne instrumenter med egen plugg.",
    s: { pods_dead: 3 },
    steps: [
      ["Sjekk pluggen", "Ta forsiktig ut instrumentene og se etter løs eller korrodert plugg."],
      ["Strøm", "Mål strøm og jord i pluggen med tenning på."],
    ], fix: "Fest/rens plugg eller bytt instrument." },
  { id: "washer_pump", t: "Spylerpumpe eller tett spyledyse", sys: "el", sev: 1, diy: "Lett",
    cost: "Billig.",
    desc: "Spyler som ikke virker er en hyppig stryk-grunn på EU-kontroll.",
    s: { washer: 3 },
    steps: [
      ["Lytt", "Summer pumpa når du spyler? Ja → tette dyser/slange. Nei → pumpe/strøm."],
      ["Rens dysene", "Bruk en nål."],
      ["Frost", "Bruk vinterspylervæske."],
    ], fix: "Rens dyser eller bytt pumpe." },
);

/* Guider og videoer. Nettsider = sider om temaet; YouTube = søk (åpnes i ny fane). */
const EVI = "https://www.evilution.co.uk/mod/";
const LINKS = {
  sam_water: [["Vanntetting av SAM-enheten", EVI + "waterproofing-the-sam-unit.htm"], ["Vann i SAM – inspeksjon", "https://www.evilution.co.uk/?p=516"], ["Uttak av SAM (452)", "https://fq101.co.uk/how-to-guides/roadster/interior/315-452-sam-removal"]],
  scuttle_leak: [["Roadster scuttle tray leak", EVI + "roadster-scuttle-tray-leak.htm"], ["Lekkasjer i skottet", "https://fq101.co.uk/how-to-guides/roadster/exterior/300-bulkhead-leaks"], ["Oversikt over Roadster-lekkasjer", "https://evilution.co.uk/?p=1032"]],
  ac_drain: [["Roadster AC-avløp", EVI + "roadster-ac-drain.htm"]],
  body_seals: [["Oversikt over Roadster-lekkasjer", "https://evilution.co.uk/?p=1032"]],
  roof_cables: [["Manuell overstyring av taket", EVI + "roadster-roof-override.htm"]],
  gear_actuator: [["Tre streker – årsaksliste (452)", "https://evilution.co.uk/mod/roadster-3-lines-on-the-speedo.htm"], ["Roadster FAQ: tre streker", "https://fq101.co.uk/faq/roadster-faq"], ["Reparasjon av giraktuator", "https://www.sinspeed.co.uk/?p=4500"]],
  clutch_actuator: [["Bytte av clutch-aktuator (Roadster)", "https://fq101.co.uk/how-to-guides/roadster/gearbox/348-replacing-the-clutch-actuator"], ["Innstilling av clutch-aktuator", EVI + "roadster-clutch-actuator-setting.htm"], ["Service på clutch-aktuatoren", EVI + "servicing-the-clutch-actuator.htm"]],
  clutch_adjust: [["Clutchjustering", EVI + "clutch-adjustments.htm"], ["Innstilling av clutch-aktuator", EVI + "roadster-clutch-actuator-setting.htm"]],
  clutch_worn: [["Clutchjustering og slitasje", EVI + "clutch-adjustments.htm"]],
  brake_light_3lines: [["Tre streker – årsaksliste (452)", "https://evilution.co.uk/mod/roadster-3-lines-on-the-speedo.htm"]],
  wastegate_clip: [["Wastegate-arm og E-klips", "https://evilution.co.uk/?p=589"], ["Roadster FAQ: mistet kraft", "https://fq101.co.uk/faq/roadster-faq"]],
  boost_leak: [["Roadster FAQ: mistet kraft", "https://fq101.co.uk/faq/roadster-faq"], ["Slangekart for wastegate-aktuator", EVI + "roadster-wastegate-actuator-hoses.htm"]],
  breather: [["Årsaker til oljeforbruk", "https://evilution.co.uk/?p=571"]],
  cycle_valve: [["Bytte av cycle valve (Roadster)", EVI + "roadster-cycle-valve-change.htm"], ["Slangekart for wastegate-aktuator", EVI + "roadster-wastegate-actuator-hoses.htm"]],
  turbo: [["Høyt oljeforbruk", "https://fq101.co.uk/articles/25-high-oil-consumption"], ["Årsaker til oljeforbruk", "https://evilution.co.uk/?p=571"]],
  rings_bores: [["Kompresjonstest", "https://www.evilution.co.uk/?p=1042"], ["Høyt oljeforbruk", "https://fq101.co.uk/articles/25-high-oil-consumption"]],
  headgasket: [["Test av topplakkpakning", "https://evilution.co.uk/?p=1016"], ["Bytte av topplakkpakning (Roadster)", "https://club.autodoc.co.uk/manuals/engine/head-gasket/smart/roadster"]],
  thermostat_open: [["Roadster FAQ: når ikke driftstemp", "https://fq101.co.uk/faq/roadster-faq"]],
  airlock: [["Roadster FAQ: overoppheting", "https://fq101.co.uk/faq/roadster-faq"]],
  water_pump: [["Roadster FAQ: overoppheting", "https://fq101.co.uk/faq/roadster-faq"]],
  aux_belt: [["Roadster FAQ: overoppheting", "https://fq101.co.uk/faq/roadster-faq"]],
  coil_pack: [["Feilsøking av feiltenning", "https://evilution.co.uk/?p=1185"]],
  spark_plugs: [["Bytte av tennplugger (Roadster)", "https://club.autodoc.co.uk/manuals/engine/spark-plug/smart/roadster"]],
  rich_running: [["Roadster FAQ: svart røyk", "https://fq101.co.uk/faq/roadster-faq"]],
  oil_leak_common: [["Høyt oljeforbruk og lekkasjer", "https://fq101.co.uk/articles/25-high-oil-consumption"]],
  manifold_crack: [["Sprukne manifolder", "https://evilution.co.uk/?p=1084"]],
  key_battery: [["Batteri i Roadster-nøkkel", EVI + "roadster-key-fob-battery.htm"], ["Nøkkel blinker 9 ganger", "https://evilution.co.uk/?p=1057"]],
  key_sync: [["Nøkkel blinker 9 ganger / mistet synk", "https://evilution.co.uk/?p=1057"]],
  immobiliser: [["Nøkkelsymbol – bilen starter ikke", EVI + "key-icon-car-wont-start.htm"]],
  ignition_switch: [["Tenningslåsen snurrer", "https://evilution.co.uk/357"]],
  battery_weak: [["Uttak av batteri (Roadster)", EVI + "battery-removal-roadster.htm"], ["Starthjelp – gjør det riktig", "https://www.evilution.co.uk/?p=1029"], ["Batterisjekk (Haynes)", "https://haynes.com/en-gb/tips-tutorials/battery-check/smart-roadster-2004-2007"]],
  starter: [["Dyttestart av smart", "https://evilution.co.uk/?p=1001"]],
  pas_controller: [["Vannskadet servostyringsenhet", "https://evilution.co.uk/?p=536"]],
  abs_unit: [["Vann i ABS-enheten (Roadster)", "https://evilution.co.uk/mod/roadster-abs-unit-water-ingress.htm"]],
  coil_spring: [["Roadster FAQ: «ping» i sving", "https://fq101.co.uk/faq/roadster-faq"]],
  splash_plate: [["Roadster FAQ: «ping» i sving", "https://fq101.co.uk/faq/roadster-faq"]],
  suspension_bushes: [["Roadster FAQ: klunk over humper", "https://fq101.co.uk/faq/roadster-faq"]],
  drop_links: [["Roadster FAQ: klunk over humper", "https://fq101.co.uk/faq/roadster-faq"]],
  engine_mount: [["Roadster FAQ: klunk over humper", "https://fq101.co.uk/faq/roadster-faq"]],
  bulb_indicator: [["Roadster FAQ: blinklys blinker raskt", "https://fq101.co.uk/faq/roadster-faq"]],
  rear_light_connectors: [["Roadster MOT-statistikk", "https://www.cargarages.co.uk/car-problems/smart/roadster"]],
  brakes: [["Roadster MOT-statistikk", "https://www.cargarages.co.uk/car-problems/smart/roadster"]],
  fuel_filter: [["Roadster FAQ: utetempføler ved bensinfilteret", "https://fq101.co.uk/faq/roadster-faq"]],
};

/* Engelske søkeord for YouTube (mest innhold finnes på engelsk) */
const YT = {
  sam_water: "smart roadster SAM unit water damage", scuttle_leak: "smart roadster water leak scuttle", ac_drain: "smart roadster ac drain leak",
  body_seals: "smart roadster water leak", roof_cables: "smart roadster roof cable repair", gear_actuator: "smart gear actuator repair three lines",
  clutch_actuator: "smart roadster clutch actuator", clutch_adjust: "smart clutch actuator adjustment", clutch_worn: "smart roadster clutch replacement",
  brake_light_3lines: "smart roadster brake light bulb", wastegate_clip: "smart roadster wastegate clip", boost_leak: "smart roadster intercooler pipe",
  breather: "smart 450 breather pipe", cycle_valve: "smart roadster cycle valve", turbo: "smart roadster turbo replacement",
  rings_bores: "smart 700cc compression test", headgasket: "smart roadster head gasket", thermostat_open: "smart roadster thermostat",
  airlock: "smart roadster coolant bleed", water_pump: "smart roadster water pump", aux_belt: "smart roadster alternator belt",
  coil_pack: "smart roadster coil pack", spark_plugs: "smart roadster spark plugs", rich_running: "smart roadster air filter",
  iat_sensor: "smart roadster intake air temperature sensor", timing_chain: "smart 700cc timing chain", manifold_crack: "smart turbo exhaust manifold crack",
  oil_leak_common: "smart roadster oil change", key_battery: "smart roadster key battery", key_sync: "smart roadster key not working",
  immobiliser: "smart roadster won't start key symbol", ignition_switch: "smart ignition barrel", battery_weak: "smart roadster battery replacement",
  starter: "smart roadster starter motor", alternator: "smart roadster alternator", boot_earth: "smart roadster boot won't open",
  cluster: "smart roadster speedo repair", bulb_indicator: "smart roadster indicator bulb", rear_light_connectors: "smart roadster rear light",
  heater_switch: "smart roadster heater fan not working", pas_controller: "smart roadster power steering", ac_hoses: "smart roadster air conditioning",
  abs_ring: "smart roadster abs ring", abs_unit: "smart roadster abs", suspension_bushes: "smart roadster wishbone",
  drop_links: "smart roadster drop link", engine_mount: "smart roadster engine mount", coil_spring: "smart roadster front spring",
  splash_plate: "smart roadster brake disc backing plate", brakes: "smart roadster rear brakes drum", door_cable: "smart roadster door handle",
  light_cond: "smart roadster headlight", wiper_motor: "smart roadster wiper motor", fuel_pump: "smart roadster fuel pump",
  fuel_filter: "smart roadster fuel filter", throttle_body: "smart roadster throttle body clean", lambda: "smart roadster lambda sensor",
  crank_sensor: "smart crankshaft sensor", fuel_leak: "smart roadster fuel leak", cooling_fan: "smart roadster radiator fan",
  wheel_bearing: "smart roadster wheel bearing", cv_joint: "smart roadster driveshaft", track_rod: "smart roadster track rod end",
  handbrake: "smart roadster handbrake adjustment", window_reg: "smart roadster window regulator", lock_motor: "smart roadster door lock",
  pods: "smart roadster dash pods", washer_pump: "smart roadster washer pump",
};
const ytUrl = id => "https://www.youtube.com/results?search_query=" + encodeURIComponent(YT[id] || "smart roadster 452 repair");

CODES.find(c => c[0] === "P0335")[2].push("crank_sensor");
CODES.find(c => c[0] === "P0130")[2].push("lambda");
CODES.find(c => c[0] === "P0136")[2].push("lambda");
CODES.find(c => c[0] === "P0120")[2].push("throttle_body");

/* ===================== v3: Akutthjelp og service ===================== */

/* «Kan jeg kjøre?» – v: "stopp" | "forsiktig" | "ok" */
const DRIVE = {
  3: ["stopp", "Ikke kjør før det er sjekket", "Feilen kan gi motorhavari, eller bremsene, styringen eller hjulopphenget kan svikte."],
  2: ["forsiktig", "Kan som regel kjøres forsiktig", "Kjør rolig og kort, følg med på varsellamper og temperatur, og fiks det snart."],
  1: ["ok", "Kan kjøres", "Ikke akutt, men ta det ved neste anledning."],
};

const ROADSIDE = [
  { id: "starter-ikke", t: "Bilen starter ikke", v: "forsiktig",
    d: "Finn ut hva som faktisk skjer når du vrir om nøkkelen.",
    steps: [
      ["Se på displayet", "Nøkkelsymbol = startsperre/nøkkel. Prøv reservenøkkelen."],
      ["Blinker blinklysene 9 ganger?", "Nøkkelbatteriet er flatt. Bytt til CR1225 eller bruk reservenøkkelen."],
      ["Dreier motoren rundt?", "Nei, bare klikk eller ingenting → batteri eller startmotor. Ja, men tenner ikke → bensin eller sensor."],
      ["Lytt etter bensinpumpa", "Slå på tenningen: du skal høre summing i et par sekunder."],
      ["Starthjelp", "Bare fra en vanlig 12 V-bil. Feil starthjelp kan skade styreenheten."],
    ],
    causes: ["immobiliser", "key_battery", "battery_weak", "starter", "fuel_pump", "crank_sensor"] },
  { id: "overoppheting", t: "Motoren blir varm", v: "stopp",
    d: "Stopp så snart det er trygt. Overoppheting kan ødelegge motoren på få minutter.",
    steps: [
      ["Stopp og skru av motoren", "Kjør inn til siden på et trygt sted og sett på varselblinken."],
      ["Ikke åpne ekspansjonstanken varm", "Kjølevæsken står under trykk og kan sprute."],
      ["Lyser batterilampa også?", "Da har trolig reima røket – den driver vannpumpa. Ikke kjør videre."],
      ["Sjekk nivået når den er kald", "Lavt nivå? Se etter lekkasje under bilen og langs rørene i midten."],
      ["Ring veihjelp", "Har motoren kokt, bør bilen fraktes. Sjekk oljelokket for grå slam."],
    ],
    causes: ["aux_belt", "water_pump", "headgasket", "airlock", "cooling_fan"] },
  { id: "girfeil", t: "Tre streker eller får ikke gir", v: "forsiktig",
    d: "Ofte en kortvarig glipp – prøv dette før du ringer etter hjelp.",
    steps: [
      ["Skru av og vent", "Tenning av, vent 30 sekunder, start på nytt."],
      ["Fot på bremsen", "Girkassa trenger bremsesignalet. Sjekk at bremselysene virker."],
      ["Løsne girene", "Motor av, håndbrekk løst: rugg bilen forsiktig fram og tilbake."],
      ["Etter regn?", "Fukt i plugger og ledninger rundt girmotoren gir ofte feilen. La bilen tørke."],
    ],
    causes: ["gear_actuator", "clutch_actuator", "brake_light_3lines"] },
  { id: "kraftlos", t: "Mistet kraft plutselig", v: "forsiktig",
    d: "Ofte en løs slange eller klips – mange fikser det i veikanten.",
    steps: [
      ["Varsellamper og temperatur?", "Normal temperatur og ingen lamper: som regel trygt å kjøre rolig hjem."],
      ["Sjekk wastegate-klipsen", "Armen på turboen kan ha falt av – en binders duger midlertidig."],
      ["Kjenn på intercoolerslangene", "Har en hoppet av? Trykk den på og stram klemmen."],
      ["Lukter det brent eller røyker det?", "Stopp – kan være turbo eller oljelekkasje."],
    ],
    causes: ["wastegate_clip", "boost_leak", "breather", "turbo"] },
  { id: "batterilampe", t: "Batterilampa lyser under kjøring", v: "stopp",
    d: "Generatorreima driver også vannpumpa.",
    steps: [
      ["Se på temperaturen", "Stiger den, stopp med en gang."],
      ["Slå av strømtyver", "Vifte, setevarme og lys der det er trygt."],
      ["Se på reima", "Når bilen står: er reima hel og på plass?"],
    ],
    causes: ["aux_belt", "alternator"] },
  { id: "lyd", t: "Smell eller ny lyd fra hjulene", v: "forsiktig",
    d: "Kjør sakte til et trygt sted og se på bilen.",
    steps: [
      ["Står bilen rett?", "Lav på én side = brukket fjær. Kjør sakte, ikke på motorvei."],
      ["Klunk over humper", "Stabilisatorstag eller foringer – ikke akutt, men sjekk snart."],
      ["Slark i rattet", "Stopp – styringen kan være i ferd med å svikte."],
    ],
    causes: ["coil_spring", "drop_links", "suspension_bushes", "track_rod", "wheel_bearing"] },
];

const SERVICE_TYPES = ["Oljeskift", "A-service", "B-service", "Clutchjustering", "Tennplugger", "Bremsevæske", "Bremser", "Registerkjede", "Kjølevæske", "Batteri", "Dekk", "EU-kontroll", "Reparasjon", "Annet"];
/* Intervaller for «neste service»: [navn, typer som nullstiller, km, måneder] */
const INTERVALS = [
  ["Oljeskift", ["Oljeskift", "A-service", "B-service"], 11000, 12],
  ["Clutchjustering", ["Clutchjustering", "B-service"], 20000, 24],
  ["Tennplugger", ["Tennplugger", "B-service"], 30000, 24],
  ["Bremsevæske", ["Bremsevæske", "B-service"], null, 24],
];

/* ===================== v4: Svaralternativer per symptom ===================== */
/* [spørsmål, [lett, middels, kraftig]] – vektes med LEVELS (0,6 / 1 / 1,4) */
const OFTEN = ["Hvor ofte?", ["Av og til", "Ofte", "Hver gang"]];
const LEVEL_TEXT = {
  nostart_crank: OFTEN, nocrank: OFTEN, key_icon: OFTEN, key_spin: OFTEN, lock_random: OFTEN, boot_noopen: OFTEN,
  battery_flat: ["Hvor fort?", ["Etter noen uker", "Etter noen dager", "Over natta"]],
  ind9: ["Hvor lenge har det vart?", ["Nettopp begynt", "Noen uker", "Lenge"]],
  remote_dead: ["Hvor dårlig?", ["Må trykke flere ganger", "Bare helt inntil bilen", "Virker ikke"]],
  hot_start: ["Hvor ille?", ["Litt treg", "Må prøve flere ganger", "Starter ikke før den er kald"]],
  stall: ["Hvor ofte?", ["Av og til", "Ofte", "Ved nesten hver stopp"]],
  power_loss: ["Hvor mye kraft mangler?", ["Litt slappere", "Tydelig treg", "Knapt fremdrift"]],
  power_loss_cel: ["Hvor mye kraft mangler?", ["Litt slappere", "Tydelig treg", "Knapt fremdrift"]],
  misfire: ["Når skjer det?", ["Bare ved hard gass", "Ofte ved belastning", "Hele tiden, også tomgang"]],
  cel: ["Hvordan lyser den?", ["Kom og gikk", "Lyser fast", "Blinker"]],
  hiss: ["Hvor høy er lyden?", ["Svak", "Tydelig", "Høy"]],
  black_smoke: ["Hvor mye røyk?", ["Litt ved kaldstart", "Ved gass", "Mye hele tiden"]],
  blue_smoke: ["Hvor mye røyk?", ["Litt ved start", "Ved gass", "Mye hele tiden"]],
  white_smoke: ["Hvor mye røyk?", ["Litt ved kaldstart", "Også når motoren er varm", "Store skyer"]],
  oil_use: ["Hvor mye olje?", ["Under 0,5 l per 1000 km", "0,5–1 l per 1000 km", "Over 1 l per 1000 km"]],
  oil_leak: ["Hvor mye?", ["Noen dråper", "Flekk under bilen", "Drypper hele tiden"]],
  rattle_start: ["Hvor lenge rasler den?", ["Et sekund eller to", "Flere sekunder", "Hele tiden"]],
  exhaust_tick: ["Når høres det?", ["Bare kald motor", "Også varm motor", "Høy blåsing hele tiden"]],
  rough_idle: ["Hvor ujevn?", ["Litt ujevn", "Tydelig hopping", "Nesten stopper"]],
  power_high_rpm: ["Hvor ille?", ["Litt slapp på toppen", "Tydelig treg", "Stopper opp"]],
  fuel_smell: ["Hvor sterk?", ["Svak, av og til", "Tydelig rundt bilen", "Sterk inne i bilen"]],
  high_fuel: ["Hvor mye mer enn før?", ["Litt høyere", "Tydelig høyere", "Nesten dobbelt"]],
  overheat: ["Hvor varm blir den?", ["Litt over normalt", "Nær rødt", "Koker eller damper"]],
  cold: ["Hvor kald?", ["Litt lav", "Lav på motorvei", "Kald hele tiden"]],
  weak_heat: ["Hvor varm luft?", ["Lunken", "Nesten kald", "Helt kald"]],
  coolant_loss: ["Hvor fort forsvinner den?", ["Litt over uker", "Må fylle ofte", "Tømmes fort"]],
  milky: ["Hvor mye slam?", ["Litt på lokket", "Tydelig slam", "Mye – også på peilepinnen"]],
  oil_in_coolant: ["Hvor mye?", ["Tynn hinne", "Tydelig oljefilm", "Brunt slam"]],
  battery_light: ["Hvordan lyser den?", ["Blinker kort", "Kommer og går", "Lyser fast"]],
  fan: OFTEN,
  three_lines: ["Hvor ofte?", ["Én gang", "Av og til", "Nesten hver tur"]],
  no_gear: OFTEN, slam: OFTEN, reverse_hard: OFTEN,
  jerky: ["Hvor kraftig?", ["Litt ujevnt", "Tydelige rykk", "Kraftige rykk"]],
  bunny: ["Hvor ille?", ["Litt ved start", "Tydelig i kø", "Vanskelig å kjøre sakte"]],
  high_rev: ["Når skjer det?", ["Bare ved full gass i høyt gir", "Ofte", "Hele tiden"]],
  slow_shift: ["Hvor treg?", ["Litt treg", "Tydelig pause", "Svært treg"]],
  gear_wet: ["Hvor mye verre?", ["Litt verre", "Tydelig verre", "Skjer bare da"]],
  actuator_squeak: ["Hvor høy er lyden?", ["Svak", "Tydelig", "Høy"]],
  six_dashes: ["Hvor ofte?", ["Én gang", "Av og til", "Hele tiden"]],
  random_elec: ["Hvor mye?", ["Én ting av og til", "Flere ting", "Alt mulig, ofte"]],
  speedo_dead: ["Hvor ille?", ["Hopper eller blinker", "Faller ut av og til", "Helt dødt"]],
  fast_indicator: OFTEN,
  rear_lights: ["Hvor mange?", ["Av og til", "Ett lys", "Flere lys"]],
  brake_lights: ["Hvor mange?", ["Av og til", "Ett lys", "Alle"]],
  heater_fan: ["Hvor mye virker?", ["Noen trinn mangler", "Bare høyeste trinn", "Ingen trinn"]],
  wiper: ["Hvor ille?", ["Stopper på feil sted", "Går ujevnt", "Virker ikke"]],
  pas: ["Hvor tung?", ["Litt tung", "Tydelig tung", "Ingen hjelp"]],
  ac: ["Hvor dårlig?", ["Litt svak", "Svak", "Ingen kjøling"]],
  pods_dead: ["Hvor ille?", ["Blinker av og til", "Én virker ikke", "Begge er døde"]],
  window: ["Hvor ille?", ["Litt tregt", "Veldig tregt", "Går ikke"]],
  door_lock_one: OFTEN, door_handle: OFTEN, click_turn: OFTEN,
  washer: ["Hvor ille?", ["Svak stråle", "Bare én dyse", "Ingenting"]],
  wet_carpet: ["Hvor vått?", ["Fuktig under teppet", "Vått", "Står vann"]],
  fog: ["Hvor ille?", ["Litt dugg", "Mye dugg", "Lukter muggent"]],
  boot_damp: ["Hvor vått?", ["Fuktig", "Vått", "Står vann"]],
  light_condensation: ["Hvor mye?", ["Litt dugg", "Dråper", "Står vann i lykta"]],
  roof_leak: ["Når lekker det?", ["Bare i kraftig regn", "I vanlig regn", "Renner inn"]],
  roof_stuck: ["Hvor ille?", ["Går tregt", "Stopper halvveis", "Går ikke"]],
  roof_noise: ["Hvor høy er lyden?", ["Svak klikking", "Tydelig knasing", "Høy og ujevn"]],
  knock_bumps: ["Hvor høy er lyden?", ["Svak", "Tydelig", "Høyt smell"]],
  knock_accel: ["Hvor høy er lyden?", ["Svak", "Tydelig", "Høyt smell"]],
  twang: ["Hvor ofte?", ["Én gang", "Av og til", "I hver sving"]],
  low_side: ["Hvor mye?", ["Knapt synlig", "Tydelig", "Dekket nær hjulbuen"]],
  abs_light: ["Hvordan lyser den?", ["Kom og gikk", "Lyser fast", "Lyser og bremsene føles rare"]],
  brake_weak: ["Hvor ille?", ["Litt dårligere", "Lang pedal", "Pedalen går nesten i bunn"]],
  pull: ["Hvor mye?", ["Litt ved bremsing", "Tydelig", "Rykker kraftig"]],
  vibration: ["Hvor kraftig?", ["Svak", "Tydelig", "Rister"]],
  tyre_wear: ["Hvor mye?", ["Litt ujevn", "Tydelig på én kant", "Nesten slitt ut"]],
  hum_speed: ["Hvor høy er lyden?", ["Svak", "Tydelig", "Høy"]],
  steering_play: ["Hvor mye?", ["Litt slark", "Vandrer litt", "Må rette opp hele tiden"]],
  handbrake: ["Hvor godt holder det?", ["Holder på flatt", "Glipper i bakke", "Holder ikke"]],
};
const levelQ = id => (LEVEL_TEXT[id] || ["Hvor ille?", LEVELS.map(l => l[0])]);
const lvlName = (id, l) => levelQ(id)[1][l - 1];

/* ===================== v5: SAM-oversikt (452 Roadster) ===================== */
/* Sammendrag med egne ord. Full pin-tabell: fq101 (lenket i appen). */
const SAM_CONN = [
  { id: "N11-1", pins: 8, kind: "Strøm", d: "Strømforsyning til vinduer, kupévifte, setevarme, tennspoler, viskere, tåkelys foran, ESP, radio og startrelé.", causes: ["coil_pack", "heater_switch", "window_reg", "wiper_motor"] },
  { id: "N11-2", pins: 8, kind: "Strøm", d: "Bakrutevarme og speilvarme, instrument, knapper for varselblink og sentrallås, takmotor og et girvalg-signal til motorstyringen.", causes: ["cluster", "roof_cables", "lock_motor"] },
  { id: "N11-3", pins: 12, kind: "Strøm", d: "Kollisjonssignal, speil- og takbrytere, lys og frontlykter, bensinpumpe og nivågiver, bremselys og strøm til motorstyringen.", causes: ["brake_light_3lines", "fuel_pump", "rear_light_connectors"] },
  { id: "N11-4", pins: 2, kind: "Strøm", d: "Tenningsstrøm (nøkkel i posisjon 1) og strøm til girsystemet.", causes: ["gear_actuator", "clutch_actuator"] },
  { id: "N11-5", pins: 12, kind: "Strøm", d: "Viskerrelé, blinklys, posisjons- og skiltlys, kupélys og signaler mellom ESP og motorstyringen.", causes: ["bulb_indicator", "rear_light_connectors", "wiper_motor"] },
  { id: "N11-6", pins: 2, kind: "Strøm", d: "Startmotor og forvarming av katalysatoren.", causes: ["starter"] },
  { id: "N11-7", pins: 3, kind: "Strøm", d: "Servostyring, ESP/antispinn og startsignalet fra tenningslåsen.", causes: ["pas_controller", "ignition_switch"] },
  { id: "N11-8", pins: 30, kind: "Signal", d: "Svake signal- og bryterledninger: bagasjeluke, viskerhendel, dørbrytere, kollisjonssignal fra airbag, CAN-buss, horn, mikrobrytere for tak og bagasjerom og håndbrekkbryter. Pinne 1–20 i grå plugg, 31–40 i svart. Mange plasser er ubrukt.", causes: ["boot_earth", "sam_water"], note: "Evilution oppgir CAN low på pinne 39 (hvit/svart) og CAN high på pinne 40 (brun/rød) – bussen mellom SAM, motorstyring og servostyring." },
  { id: "N11-9", pins: 30, kind: "Signal", d: "Signaler fra hendlene og varselblinkknappen: blinklys, tåkelys, cruise control, lys, AC-trinn, bakrutevarme, spyler og en LIN-buss. Samme grå/svarte deling som N11-8.", causes: ["bulb_indicator", "washer_pump", "sam_water"], note: "LIN-bussen her er grunnen til at feilkoden U1503 kan dukke opp ved vannskade." },
  { id: "N11-10", pins: 8, kind: "Strøm", d: "Jord, AC-kompressor, kjølevifte, sentrallås, horn, intercoolervifte og bagasjeluke-magnet. Ledningene er skjøtet i denne pluggen.", causes: ["cooling_fan", "ac_hoses", "boot_earth"] },
  { id: "N11-11", pins: 1, kind: "Hovedstrøm", d: "Hovedforsyningen fra batteriet – en tykk 16 mm²-kabel.", causes: ["battery_weak"] },
  { id: "R", pins: 9, kind: "Ekstra", d: "Ekstra sikringsplasser på siden av SAM (R1–R9). På Roadster brukes bare R9, til setevarme.", causes: [] },
];

/* ===================== v7: Flere symptomer, feil og detaljspørsmål ===================== */
addSym("start", [
  ["alarm", "Alarmen går av seg selv / bilen vil ikke låse"],
  ["stall_stop", "Motoren dør når jeg stopper i gir"],
]);
addSym("motor", [
  ["high_idle", "Høyt turtall på tomgang"],
  ["boost_low", "Turbotrykkmåleren viser lite trykk"],
  ["boost_high", "Turbotrykket går for høyt / motoren kutter"],
  ["surge", "Bilen rykker eller hakker i jevn fart"],
]);
addSym("gir", [
  ["creep", "Bilen kryper eller drar når den står i gir"],
]);
addSym("el", [
  ["fuel_gauge", "Drivstoffmåleren viser feil"],
  ["interior_light", "Kupélyset slukker ikke / tennes ikke"],
  ["mirrors", "Sidespeilene kan ikke justeres"],
  ["seat_heat", "Setevarmen virker ikke"],
]);
addSym("understell", [
  ["pedal_pulse", "Bremsepedalen vibrerer når jeg bremser"],
  ["brake_squeal", "Bremsene piper eller skraper"],
]);

addW("boost_leak", { boost_low: 3, high_idle: 2, surge: 1 });
addW("wastegate_clip", { boost_low: 3 });
addW("cycle_valve", { boost_low: 2, boost_high: 2 });
addW("turbo", { boost_low: 2 });
addW("breather", { high_idle: 1 });
addW("throttle_body", { high_idle: 2, stall_stop: 2 });
addW("lambda", { surge: 2 });
addW("clutch_adjust", { creep: 3, stall_stop: 2 });
addW("clutch_actuator", { creep: 2 });
addW("sam_water", { alarm: 2, interior_light: 1 });
addW("brakes", { brake_squeal: 2 });
addW("fuel_pump", { fuel_gauge: 1 });
addW("key_sync", { alarm: 1 });

CAUSES.push(
  { id: "wastegate_hose", t: "Vakuumslange til wastegate-aktuatoren", sys: "turbo", sev: 2, diy: "Lett",
    cost: "Billig slange.",
    desc: "Wastegate-aktuatoren styres via tynne vakuumslanger. Sprekker, løse eller feilkoblede slanger gir for lavt eller for høyt turtrykk. Evilution har et fargekart over riktig kobling.",
    s: { boost_high: 3, boost_low: 2, power_loss: 1, cel: 1 },
    steps: [
      ["Følg slangene", "Fra wastegate-aktuatoren på turboen til ventilen(e)."],
      ["Sjekk for sprekker", "Bøy slangene forsiktig – gammel gummi sprekker i endene."],
      ["Riktig kobling", "Sammenlign med slangekartet for Roadster."],
    ], fix: "Bytt slanger og koble riktig." },
  { id: "fuel_sender", t: "Nivågiveren i tanken", sys: "el", sev: 1, diy: "Middels",
    cost: "Middels.",
    desc: "Drivstoffmåleren får signal fra en nivågiver i tanken (koblet via SAM-kontakt N11-3). Slitt giver gir hopping eller feil visning.",
    s: { fuel_gauge: 3 },
    steps: [
      ["Fyll helt opp", "Viser den fullt? Kjør og se om nålen faller jevnt."],
      ["Hopper visningen?", "Hopping i svinger tyder på slitt motstandsbane i giveren."],
      ["Sjekk pluggen", "Korrosjon ved giveren eller i SAM-pluggen."],
    ], fix: "Bytt nivågiver eller rens plugg." },
  { id: "door_switch", t: "Dørbryter / mikrobryter", sys: "el", sev: 1, diy: "Lett",
    cost: "Billig.",
    desc: "Mikrobryterne i dører, tak og bagasjerom forteller SAM om noe står åpent. En defekt bryter kan holde kupélyset på, hindre låsing eller utløse alarmen.",
    s: { interior_light: 3, alarm: 3, lock_random: 1 },
    steps: [
      ["Se på kupélyset", "Slukker det når du trykker inn bryteren i dørkarmen for hånd?"],
      ["Én dør om gangen", "Åpne og lukk hver dør og bagasjeluka – reagerer lyset på alle?"],
      ["Rens og test", "Rens bryteren og pluggen. Bytt bryteren hvis den henger."],
    ], fix: "Rens eller bytt bryteren." },
  { id: "mirror_motor", t: "Speilmotor eller speilbryter", sys: "el", sev: 1, diy: "Middels",
    cost: "Rimelig–middels.",
    desc: "Speilene justeres med vippebryteren bak girspaken, og bare med tenningen på.",
    s: { mirrors: 3 },
    steps: [
      ["Tenningen på?", "Speilene virker bare med tenning."],
      ["Begge eller ett?", "Ingen av dem → bryter eller strøm (SAM N11-3). Bare ett → motoren i det speilet."],
      ["Hør etter motoren", "Summer det uten bevegelse, er det mekanisk."],
    ], fix: "Bytt bryter eller speilmotor." },
  { id: "seat_heater", t: "Setevarme: sikring, bryter eller element", sys: "el", sev: 1, diy: "Middels",
    cost: "Rimelig–middels.",
    desc: "Setevarmen har egen sikring på R-plassene på siden av SAM (R9 på Roadster).",
    s: { seat_heat: 3 },
    steps: [
      ["Sjekk sikringen", "R9 på siden av SAM."],
      ["Begge seter?", "Virker ingen: sikring eller strøm. Virker ett: bryter eller varmeelement i setet."],
      ["Mål elementet", "Plugg under setet – brudd betyr nytt element."],
    ], fix: "Bytt sikring, bryter eller element." },
  { id: "brake_discs", t: "Skjeve eller slitte bremseskiver", sys: "brems", sev: 2, diy: "Middels",
    cost: "Rimelig: skiver og klosser.",
    desc: "Skjeve skiver gir vibrerende pedal og ratt ved bremsing. Slitte klosser piper eller skraper.",
    s: { pedal_pulse: 3, brake_squeal: 2, vibration: 1, pull: 1 },
    steps: [
      ["Kjenn etter", "Vibrerer pedalen mest ved bremsing fra høy fart? Typisk skjev skive."],
      ["Se på skivene", "Kant ytterst, riller eller blå varmeflekker."],
      ["Mål klossene", "Skraping = metall mot metall – bytt straks."],
    ], fix: "Nye skiver og klosser, parvis." },
);
LINKS.wastegate_hose = [["Slangekart for wastegate-aktuator", "https://www.evilution.co.uk/mod/roadster-wastegate-actuator-hoses.htm"]];
LINKS.door_switch = [["SAM-kontaktene (N11-8)", "#sam"]];
LINKS.seat_heater = [["SAM-kontaktene (R-plassene)", "#sam"]];
Object.assign(YT, { wastegate_hose: "smart roadster wastegate actuator hose", fuel_sender: "smart roadster fuel gauge sender", door_switch: "smart roadster interior light stays on",
  mirror_motor: "smart roadster mirror motor", seat_heater: "smart roadster heated seats not working", brake_discs: "smart roadster front brake discs pads" });
Object.assign(LEVEL_TEXT, {
  alarm: OFTEN, stall_stop: OFTEN, creep: ["Hvor mye?", ["Litt", "Tydelig", "Må holde bremsen hardt"]],
  high_idle: ["Hvor høyt?", ["Litt over normalt", "Rundt 1500 o/min", "Over 2000 o/min"]],
  boost_low: ["Hvor lavt?", ["Litt lavere enn før", "Halvparten", "Nesten ingenting"]],
  boost_high: ["Hvor ofte?", ["Av og til", "Ofte", "Hver gang ved full gass"]],
  surge: ["Hvor kraftig?", ["Svakt", "Tydelig", "Kraftige rykk"]],
  fuel_gauge: ["Hvordan?", ["Hopper litt", "Viser feil", "Står fast / død"]],
  interior_light: OFTEN, mirrors: ["Hvor mye virker?", ["Går tregt", "Bare ett speil", "Ingen"]],
  seat_heat: ["Hvor mye virker?", ["Svak varme", "Bare ett sete", "Ingen"]],
  pedal_pulse: ["Hvor kraftig?", ["Svakt", "Tydelig", "Rister i rattet"]],
  brake_squeal: ["Hva hører du?", ["Svak piping", "Høy piping", "Metallisk skraping"]],
});

/* Detaljspørsmål: [spørsmål, [[svar, {årsak: bonuspoeng}], ...]] */
const DETAILS = {
  low_side: ["Hvilket hjørne?", [["Venstre foran", {coil_spring:2}], ["Høyre foran", {coil_spring:2}], ["Venstre bak", {}], ["Høyre bak", {}]]],
  wet_carpet: ["Hvor er det vått?", [["Førersiden", {sam_water:1, pas_controller:1, scuttle_leak:1}], ["Passasjersiden", {ac_drain:2}], ["Begge sider", {scuttle_leak:1, body_seals:1}]]],
  overheat: ["Når blir den varm?", [["I kø / stillestående", {cooling_fan:3}], ["I jevn fart", {water_pump:1, headgasket:1}], ["Etter kjølevæskebytte", {airlock:3}]]],
  coolant_loss: ["Hvor blir den av?", [["Synlig lekkasje under bilen", {water_pump:2}], ["Ingen synlig lekkasje", {headgasket:3}], ["Vet ikke", {}]]],
  fast_indicator: ["Hvilken side?", [["Venstre", {}], ["Høyre", {}], ["Begge", {}]]],
  rear_lights: ["Hvilket lys?", [["Skiltlys", {rear_light_connectors:2}], ["Baklys", {rear_light_connectors:1}], ["Blinklys bak", {bulb_indicator:2}], ["Bremselys", {brake_light_3lines:2}]]],
  pull: ["Hvilken vei?", [["Mot venstre", {}], ["Mot høyre", {}], ["Bare ved bremsing", {brakes:2, brake_discs:1}]]],
  knock_bumps: ["Hvor kommer lyden fra?", [["Foran", {suspension_bushes:1, drop_links:1, coil_spring:1}], ["Bak", {engine_mount:2}], ["Vet ikke", {}]]],
  hum_speed: ["Endrer lyden seg i sving?", [["Høyere i venstresving", {wheel_bearing:2}], ["Høyere i høyresving", {wheel_bearing:2}], ["Ingen endring", {}]]],
  click_turn: ["I hvilken retning?", [["Venstresving", {cv_joint:1}], ["Høyresving", {cv_joint:1}], ["Begge", {cv_joint:1}]]],
  twang: ["I hvilken retning?", [["Venstresving", {}], ["Høyresving", {}], ["Begge", {splash_plate:1}]]],
  window: ["Hvilket vindu?", [["Førersiden", {window_reg:1}], ["Passasjersiden", {window_reg:1}], ["Begge", {sam_water:2}]]],
  door_lock_one: ["Hvilken dør?", [["Førersiden", {}], ["Passasjersiden", {}]]],
  door_handle: ["Hvilken dør?", [["Førersiden", {}], ["Passasjersiden", {}]]],
  mirrors: ["Hvilket speil?", [["Venstre", {}], ["Høyre", {}], ["Begge", {}]]],
  abs_light: ["Når lyser den?", [["Hele tiden", {abs_unit:1}], ["Først etter litt kjøring", {abs_ring:2}], ["Etter regn eller vask", {abs_unit:2}]]],
  three_lines: ["Når skjer det?", [["Ved start", {gear_actuator:1}], ["Under kjøring", {clutch_actuator:1}], ["Etter regn eller vask", {gear_actuator:1, clutch_actuator:1, brake_light_3lines:1}], ["Når jeg bremser", {brake_light_3lines:3}]]],
  nostart_crank: ["Hva skjer?", [["Hoster, men tar ikke", {spark_plugs:1, coil_pack:1}], ["Ingen tegn til tenning", {fuel_pump:2, crank_sensor:1}], ["Bare når motoren er varm", {crank_sensor:3}]]],
  nocrank: ["Hva hører du?", [["Ett klikk", {starter:3}], ["Rask klikking", {battery_weak:3}], ["Ingenting, lysene er svake", {battery_weak:3}], ["Ingenting, lysene er sterke", {immobiliser:1, starter:1}]]],
  power_loss: ["Hvordan kom det?", [["Plutselig", {wastegate_clip:2, boost_leak:2}], ["Gradvis over tid", {turbo:1, rings_bores:1, fuel_filter:1}], ["Bare på høyt turtall", {fuel_filter:2, fuel_pump:1}]]],
  misfire: ["Når er det verst?", [["Kald motor", {coil_pack:1, spark_plugs:1}], ["I regn eller fukt", {coil_pack:3}], ["I høy fart", {abs_ring:2}]]],
  blue_smoke: ["Når kommer røyken?", [["Ved start etter stillstand", {turbo:1}], ["Ved gass etter tomgang", {turbo:2}], ["Hele tiden", {rings_bores:2}]]],
  black_smoke: ["Er noe endret nylig?", [["Motoren er remappet", {rich_running:2}], ["Byttet sensor eller filter", {iat_sensor:1}], ["Ingenting", {}]]],
  battery_flat: ["Når går det flatt?", [["Når bilen står ubrukt", {battery_weak:2}], ["Også ved daglig bruk", {alternator:2}], ["Etter regn", {sam_water:2}]]],
  heater_fan: ["Hva virker?", [["Ingen trinn", {heater_switch:1}], ["Bare høyeste trinn", {heater_switch:3}], ["Vifta støyer", {}]]],
  roof_stuck: ["Hvordan oppfører det seg?", [["Går ikke i det hele tatt", {}], ["Stopper halvveis", {roof_cables:2}], ["Går skjevt", {roof_cables:3}]]],
  speedo_dead: ["Hva er dødt?", [["Bare speedometeret", {abs_ring:1}], ["Hele instrumentet", {cluster:2}], ["Sammen med andre elektriske feil", {sam_water:3}]]],
  oil_leak: ["Hvor sitter oljen?", [["Ved peilepinnen", {oil_leak_common:2}], ["Rundt turboen", {turbo:1, boost_leak:1}], ["Under motoren", {oil_leak_common:1}]]],
  pas: ["Når er den tung?", [["Etter regn", {pas_controller:3}], ["Kommer og går", {pas_controller:1}], ["Hele tiden", {}]]],
  tyre_wear: ["Hvor slites dekket?", [["Innerkanten", {track_rod:1, suspension_bushes:1}], ["Ytterkanten", {track_rod:1}], ["Midten", {}], ["Flekkvis", {suspension_bushes:1}]]],
  brake_lights: ["Hvilke lys?", [["Ett lys", {rear_light_connectors:1}], ["Alle lyser ikke", {brake_light_3lines:2}], ["Lyser hele tiden", {brake_light_3lines:2}]]],
  boost_low: ["Hvordan kom det?", [["Plutselig", {wastegate_clip:2, boost_leak:2}], ["Gradvis", {turbo:2}], ["Etter arbeid i motorrommet", {wastegate_hose:2, boost_leak:1}]]],
  seat_heat: ["Hvilket sete?", [["Førersetet", {}], ["Passasjersetet", {}], ["Begge", {}]]],
};

/* ===================== v8: Verktøy og deler per jobb ===================== */
const JACK = "Jekk og bukker";
const TOOLS = {
  sam_water: { tools: ["10 mm pipe", "Kontaktrens", "Isopropanol og myk børste", "Multimeter"], parts: ["Tetningsmasse til viskerbrettet"] },
  scuttle_leak: { tools: ["Vannkanne eller hageslange", "Lommelykt"], parts: ["Tetningsmasse"] },
  ac_drain: { tools: [], parts: ["Slangeklemme", "Krage til AC-avløp (Q0009982V004000000)"] },
  body_seals: { tools: ["Hageslange", "Lommelykt"], parts: ["Gummipleie / silikon"] },
  roof_cables: { tools: [], parts: ["Drivkabler til taket"] },
  gear_actuator: { tools: [JACK, "Kontaktrens"], parts: ["Fett til girmotoren", "Girposisjonssensor (ved behov)"] },
  clutch_actuator: { tools: [JACK, "Torx E10- og E12-piper"], parts: ["Clutch-aktuator (ny eller overhalt)", "Luftinntak til intercooler (hvis det mangler)"] },
  brake_light_3lines: { tools: ["Kontaktrens", "Dielektrisk fett"], parts: ["Bremselyspærer (glødepærer, ikke LED)"] },
  wastegate_clip: { tools: ["Tang"], parts: ["E-klips til wastegate-armen"] },
  wastegate_hose: { tools: [], parts: ["Vakuumslange"] },
  boost_leak: { tools: ["7 mm pipe"], parts: ["Slangeklemmer", "Intercoolerslange (ved sprekk)"] },
  breather: { tools: [], parts: ["Veivhusventilasjonsslange"] },
  cycle_valve: { tools: ["7 mm pipe"], parts: ["Cycle valve (ettermarked)"] },
  turbo: { tools: ["Lommelykt"], parts: [] },
  rings_bores: { tools: ["Kompresjonsmåler", "Lekkasjetester"], parts: [] },
  headgasket: { tools: ["CO₂-/blokktester", "Kompresjonsmåler"], parts: ["Kjølevæske 4,2 l ferdigblandet"] },
  thermostat_open: { tools: [], parts: ["Termostat med temperaturgiver", "Kjølevæske"] },
  airlock: { tools: [], parts: ["Kjølevæske ferdigblandet"] },
  water_pump: { tools: [JACK], parts: ["Vannpumpe", "Generatorreim"] },
  aux_belt: { tools: [JACK], parts: ["Generatorreim"] },
  coil_pack: { tools: ["Kontaktrens"], parts: ["Tennspole", "Tennkabler"] },
  spark_plugs: { tools: ["Dyp 16 mm pipe", "To lange forlengere", "Momentnøkkel"], parts: ["6 tennplugger"] },
  rich_running: { tools: [], parts: ["Luftfilter", "Bensintrykkregulator"] },
  timing_chain: { tools: [], parts: ["Registerkjedesett (kjede, strammer, glidere)"] },
  manifold_crack: { tools: [], parts: ["Eksosmanifold", "Pakninger"] },
  oil_leak_common: { tools: [], parts: ["O-ring til peilepinnerør eller filterhus"] },
  key_battery: { tools: ["Liten skrutrekker"], parts: ["CR1225-batteri (2 stk)"] },
  ignition_switch: { tools: ["Spesialverktøy for SE Drive-bolter (450 589 03 09 00)"], parts: [] },
  battery_weak: { tools: ["Multimeter", "Polbørste"], parts: ["Batteri type 063"] },
  alternator: { tools: ["Multimeter", JACK], parts: [] },
  fuel_filter: { tools: ["Klut og oppsamlingskar"], parts: ["Bensinfilter"] },
  fuel_pump: { tools: ["Bensintrykkmåler"], parts: ["Bensintrykkregulator"] },
  throttle_body: { tools: ["7 mm pipe"], parts: ["Gasspjeldrens"] },
  lambda: { tools: ["Lambdanøkkel"], parts: ["Lambdasonde"] },
  coil_spring: { tools: ["Fjærkompressor", JACK], parts: ["Fjærer foran (parvis)"] },
  suspension_bushes: { tools: [JACK, "Brekkjern"], parts: ["Bærearm eller foringer"] },
  drop_links: { tools: [JACK], parts: ["Stabilisatorstag (parvis)"] },
  track_rod: { tools: [JACK], parts: ["Styrestagsende"] },
  brakes: { tools: [JACK, "Bremseblødesett"], parts: ["Bremsevæske", "Bremseklosser og -sko"] },
  brake_discs: { tools: [JACK, "Momentnøkkel"], parts: ["Bremseskiver og klosser (parvis)"] },
  handbrake: { tools: [JACK], parts: ["Bremsesko bak"] },
  abs_ring: { tools: [JACK], parts: ["ABS-ring"] },
  cv_joint: { tools: [JACK], parts: ["Mansjettsett"] },
  rear_light_connectors: { tools: ["Kontaktrens", "Dielektrisk fett"], parts: [] },
  bulb_indicator: { tools: [], parts: ["Blinklyspære"] },
  seat_heater: { tools: ["Multimeter"], parts: ["Sikring"] },
  pods: { tools: ["Torx-sett"], parts: [] },
  washer_pump: { tools: ["Nål"], parts: ["Spylerpumpe (ved behov)"] },
};

/* ===================== v8: Væsker og momenter ===================== */
const FLUIDS = [
  ["Motorolje", "Ca. 3 liter helsyntetisk 5W-40 (0W-40 er også oppgitt). Sjekk alltid med peilepinnen.", "cararac.com / Evilution"],
  ["Kjølevæske", "4,2 liter ferdigblandet (bensinmotor). Bruk en type som tåler aluminium, f.eks. BASF G05-23/50. Bytt hvert 3. år.", "Evilution / fq101"],
  ["Girkasse", "1,4 liter ATF Dexron II (MB 235.71) – samme som fortwo 450.", "Evilution"],
  ["Bremsevæske", "Se lokket på beholderen for riktig type. Bytt hvert 2. år.", ""],
];
const TORQUES = [
  ["Hjulbolter", "120 Nm", "Roadster har høyere moment enn fortwo. Bruk bolter med radius-sete, ikke koniske.", "Evilution"],
  ["Bunnpanne-bolter (14 stk)", "12 Nm, deretter 9 Nm", "Første og endelig tiltrekking.", "fq101"],
  ["Oljefilterhus, bolter (3 stk)", "12 Nm", "", "fq101"],
  ["Peilepinnerør, bolt", "12 Nm, deretter 9 Nm", "", "fq101"],
  ["Oljepumpe, tannhjul", "20 Nm", "", "fq101"],
  ["Topplokkbolt til registerdeksel (2 stk)", "27 Nm", "Topplokkbolter skal alltid være nye.", "fq101 / Evilution"],
];

/* ---- tillegg: kjølelekkasje og sesong-sjekklister ---- */
addSym("kjoling", [["coolant_puddle", "Søt lukt, damp eller grønne/rosa dråper under bilen"]]);
CAUSES.push(
  { id: "coolant_leak", t: "Lekkasje fra radiator, kjølerør eller slanger", sys: "kjol", sev: 3, diy: "Middels",
    cost: "Ca. 500–4 000 kr – slangeklemme er billig, ny radiator eller rør koster mer.", cn: UKN,
    desc: "Radiatoren sitter foran og motoren bak, med lange kjølerør og slanger under bilen. Mange skjøter og mye veisalt gir mange steder å lekke.",
    s: { coolant_loss: 3, coolant_puddle: 3, overheat: 2, weak_heat: 1 },
    steps: [
      ["Kald motor", "Åpne aldri ekspansjonstanken på varm motor – kjølevæsken står under trykk."],
      ["Merk nivået", "Merk nivået i ekspansjonstanken kald. Kjør en tur og sjekk igjen når den er kald."],
      ["Papp under bilen", "Legg papp under bilen over natta. Dråpene viser omtrent hvor lekkasjen er."],
      ["Følg rørene", "Bilen på bukker: se og kjenn langs kjølerør og slanger fra radiatoren foran til motoren bak. Se etter fukt, skorpe og rust."],
      ["Sjekk lokket", "Et slitt lokk på ekspansjonstanken slipper ut damp. Se etter tørkede spor rundt tanken."],
      ["Trykktest", "Et verksted kan trykkteste systemet og finne små lekkasjer raskt."],
    ],
    fix: "Stram eller bytt slangeklemmer, bytt sprukne slanger, rustne rør, lokket eller radiatoren. Lufte systemet etterpå." },
);
YT.coolant_leak = "smart roadster coolant leak pipes";
CHECKLISTS.push(
  { id: "sesong", t: "Sesongstart", d: "Når bilen tas fram etter vinteren.", items: [
    "Lad batteriet eller sjekk spenningen (over 12,4 V i hvile)",
    "Sjekk dekktrykk og se etter sprekker i dekkene",
    "Kjenn etter fukt i fotbrønner og bagasjerom",
    "Sjekk oljenivå og kjølevæskenivå (kald motor)",
    "Se under bilen etter flekker etter vinteren",
    "Test bremsene forsiktig – rust på skivene slipes bort etter noen oppbremsinger",
    "Test alle lys, blinklys og bremselys",
    "Kjør taket helt opp og ned et par ganger",
    "Test vindusviskere og spylervæske",
    "Synkroniser nøkkelen hvis låsen ikke svarer",
  ]},
  { id: "lagring", t: "Vinterlagring", d: "Før bilen settes bort for vinteren.", items: [
    "Vask bilen og la den tørke helt, også under",
    "Fyll tanken for å unngå kondens",
    "Bytt olje før lagring hvis det nærmer seg",
    "Pump dekkene litt hardere enn vanlig",
    "Koble til vedlikeholdslader – eller koble fra batteriet",
    "Ikke trekk håndbrekket hvis bilen står lenge – bruk klosser",
    "Sett i et tørt rom, gjerne med luftavfukter, og bruk et pustende trekk",
    "Legg merke til kilometerstand og dato i serviceloggen",
  ]},
);
