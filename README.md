# Helene og Andreas, 12. juni 2027

Bryllupsnettside i én fil: `index.html`. Ingen byggesteg.

## Endre innhold
Klokkeslett, antrekk, toastmaster, svarfrist, ønskeliste og RSVP-adresse ligger i `INFO` nederst i `index.html`.

## Eget bilde
Legg bildet i mappen og bytt `<svg class="bilde">…</svg>` med `<img class="bilde" src="bilde.jpg" alt="Helene og Andreas">`.

## RSVP til Google-regneark
Må gjøres på en datamaskin.

1. Lag et nytt regneark på https://sheets.new og gi det et navn.
2. Velg Utvidelser > Apps Script. Bytt ut alt i filen med innholdet i `rsvp/Kode.gs`, og lagre.
3. Velg funksjonen `settOpp`, trykk Kjør, og gi tilgang. Google advarer om en ubekreftet app fordi skriptet er deres eget. Regnearket får fanen «RSVP».
4. Velg Distribuer > Ny distribusjon > Nettapp. Utfør som: deg selv. Hvem har tilgang: «Alle», ikke «Alle med Google-konto».
5. Kopier adressen som slutter på `/exec`, og lim den inn i `INFO.rsvpUrl` nederst i `index.html`.

Regnearket forblir privat. Hver gjest får sin egen rad, også de som er skrevet inn under «Andre du svarer for».

Endres `Kode.gs` senere, må det lages en ny versjon under Distribuer > Administrer distribusjoner. Da beholder adressen seg.
