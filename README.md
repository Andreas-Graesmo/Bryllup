# Helene og Andreas, 12. juni 2027

Bryllupsnettside i én fil: `index.html`. Ingen byggesteg.

## Endre innhold
Klokkeslett, antrekk, toastmaster, svarfrist og RSVP-adresse ligger i `INFO` nederst i `index.html`.

## Bilde
Illustrasjonen nederst er `oss.webp`. Bakgrunnen i bildet er justert til kremfargen på siden (`#fbf7ee`). Endres bakgrunnsfargen, må bildet justeres også.

## RSVP og ønskeliste i Google-regneark
Må gjøres på en datamaskin.

1. Lag et nytt regneark på https://sheets.new og gi det et navn.
2. Velg Utvidelser > Apps Script. Bytt ut alt i filen med innholdet i `rsvp/Kode.gs`, og lagre.
3. Velg funksjonen `settOpp`, trykk Kjør, og gi tilgang. Google advarer om en ubekreftet app fordi skriptet er deres eget. Regnearket får fanene «RSVP» og «Ønsker», og en skjult fane «Reservasjoner».
4. Velg Distribuer > Ny distribusjon > Nettapp. Utfør som: deg selv. Hvem har tilgang: «Alle», ikke «Alle med Google-konto».
5. Kopier adressen som slutter på `/exec`, og lim den inn i `INFO.rsvpUrl` nederst i `index.html`.

Regnearket forblir privat. Hver gjest får sin egen rad, også de som er skrevet inn under «Andre du svarer for».

Endres `Kode.gs` senere, må det lages en ny versjon under Distribuer > Administrer distribusjoner. Da beholder adressen seg.

## Ønskeliste
Skriv én gave per rad i fanen «Ønsker». Bare «Gave» må fylles ut. Endringer vises neste gang siden lastes, uten ny publisering.

- **Antall:** hvor mange dere ønsker dere. Tomt felt betyr én. Gjester kan reservere noen av dem.
- **Lenke:** må starte med `https://`.
- **Kan reserveres:** skriv «Nei» for pengegaver og annet flere kan gi. Da vises gaven uten reservering. Tomt felt betyr ja.
- **ID:** fylles ut automatisk. Ikke endre den, for den knytter reservasjonene til gaven.

Reservasjonene er skjult på siden til noen trykker «Vis reservasjoner», og skjules igjen når siden lastes på nytt. Siden viser aldri hvem som har reservert.

Navnene ligger i fanen «Reservasjoner». Den skjules hver gang regnearket åpnes. Velg Bryllup > Vis reservasjoner i menyen når dere skal skrive takkekort.

Gjester kan angre i samme nettleser som de reserverte fra. Ellers slettes reservasjonen ved å slette raden i «Reservasjoner». Slett hele raden, ikke bare innholdet.
