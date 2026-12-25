# Andreas og Helene, 12. juni 2027

Bryllupsnettside i én fil: `index.html`. Ingen byggesteg.

## Endre innhold
Klokkeslett, antrekk, kontaktperson, svarfrist, ønskeliste og RSVP-adresse ligger i `INFO` nederst i `index.html`.

## Eget bilde
Legg bildet i mappen og bytt `<svg class="bilde">…</svg>` med `<img class="bilde" src="bilde.jpg" alt="Andreas og Helene">`.

## RSVP
Skjemaet sender feltene `navn`, `epost`, `kommer`, `folge`, `allergi` og `hilsen` som POST til `INFO.rsvpUrl`. Til adressen er fylt inn, sier siden fra om at svaret ikke ble sendt.
