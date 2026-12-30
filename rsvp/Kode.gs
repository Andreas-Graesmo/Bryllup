/** @OnlyCurrentDoc */
// Tar imot svar fra bryllupssiden og skriver én rad per gjest i regnearket.
// Leverer også ønskelisten og tar imot reservasjoner av gaver.
// Lim inn i Utvidelser > Apps Script i regnearket. Se README.md.

const ARK = 'RSVP';
const KOLONNER = ['Tidspunkt', 'Gjest', 'Kommer', 'Svart av', 'E-post', 'Allergier', 'Hilsen'];
const ONSKER = 'Ønsker';
const ONSKE_KOLONNER = ['Gave', 'Beskrivelse', 'Pris', 'Lenke', 'Antall', 'ID (fylles ut automatisk)', 'Kan reserveres (Ja/Nei)'];
const RESERVASJONER = 'Reservasjoner';
const RESERVASJON_KOLONNER = ['Tidspunkt', 'Gave', 'Antall', 'Reservert av', 'Gave-ID', 'Kode'];

function doPost(e) {
  const laas = LockService.getScriptLock();
  try {
    laas.waitLock(20000);
    const p = (e && e.parameter) || {};
    if (p.handling) return svar(onskeliste(p));

    const navn = rens(p.navn, 200);
    const epost = rens(p.epost, 200);
    const kommer = p.kommer === 'Ja' || p.kommer === 'Nei' ? p.kommer : '';
    if (!navn || !epost || !kommer) return svar({ ok: false, feil: 'Mangler navn, e-post eller svar' });

    const folge = kommer === 'Ja'
      ? String(p.folge || '').split(/\r?\n/).map(n => rens(n, 200)).filter(String).slice(0, 20)
      : [];
    const tid = new Date();
    const rader = [[tid, navn, kommer, navn, epost, rens(p.allergi, 1000), rens(p.hilsen, 3000)]]
      .concat(folge.map(n => [tid, n, kommer, navn, epost, '', '']));

    const ark = hentArk(ARK, KOLONNER);
    ark.getRange(ark.getLastRow() + 1, 1, rader.length, KOLONNER.length).setValues(rader);
    SpreadsheetApp.flush();
    return svar({ ok: true });
  } catch (feil) {
    console.error(feil);
    return svar({ ok: false, feil: 'Kunne ikke lagre svaret' });
  } finally {
    laas.releaseLock();
  }
}

// Alle svar inneholder oppdatert liste, slik at siden alltid viser det som står i regnearket.
function onskeliste(p) {
  const koder = String(p.koder || '').split(',').filter(String);
  let feil = '';
  if (p.handling === 'reserver') feil = reserver(p);
  else if (p.handling === 'angre') angre(String(p.kode || '').split(',').filter(String));
  else if (p.handling !== 'liste') feil = 'Ukjent handling';
  SpreadsheetApp.flush();

  const reservasjoner = hentReservasjoner();
  const onsker = hentOnsker().map(o => {
    const egne = reservasjoner.filter(r => r.id === o.id);
    const tatt = egne.reduce((sum, r) => sum + r.antall, 0);
    // Navn på andre som har reservert, sendes aldri til siden.
    const mine = egne.filter(r => koder.includes(r.kode)).map(r => ({ kode: r.kode, antall: r.antall }));
    return Object.assign({}, o, { ledig: Math.max(0, o.antall - tatt), mine: mine });
  });
  return { ok: !feil, feil: feil, onsker: onsker };
}

function reserver(p) {
  const navn = rens(p.navn, 200);
  const kode = String(p.kode || '');
  const antall = Number(p.antall);
  if (!navn || !/^k-[0-9a-f]{32}$/.test(kode) || !Number.isInteger(antall) || antall < 1) return 'Mangler navn eller antall.';

  const reservasjoner = hentReservasjoner();
  if (reservasjoner.some(r => r.kode === kode)) return '';   // samme forsøk sendt på nytt
  const onske = hentOnsker().find(o => o.id === p.id);
  if (!onske) return 'Gaven finnes ikke lenger på listen.';
  if (!onske.kanReserveres) return 'Denne gaven trenger ikke å reserveres.';
  const ledig = onske.antall - reservasjoner.filter(r => r.id === onske.id).reduce((sum, r) => sum + r.antall, 0);
  if (ledig < 1) return 'Noen andre rakk å reservere denne gaven først.';
  if (antall > ledig) return 'Det er bare ' + ledig + ' igjen av denne gaven.';

  const ark = hentArk(RESERVASJONER, RESERVASJON_KOLONNER);
  ark.getRange(ark.getLastRow() + 1, 1, 1, RESERVASJON_KOLONNER.length)
    .setValues([[new Date(), rens(onske.navn, 200), antall, navn, onske.id, kode]]);
  return '';
}

function angre(koder) {
  const ark = hentArk(RESERVASJONER, RESERVASJON_KOLONNER);
  hentReservasjoner().filter(r => koder.includes(r.kode)).reverse().forEach(r => ark.deleteRow(r.rad));
}

function hentReservasjoner() {
  return lesRader(hentArk(RESERVASJONER, RESERVASJON_KOLONNER), RESERVASJON_KOLONNER.length)
    .map((r, i) => ({ rad: i + 2, antall: Number(r[2]) || 0, id: r[4], kode: r[5] }))
    .filter(r => r.id && r.kode);
}

// Gir nye og kopierte rader en egen ID, slik at rader kan flyttes og gaver kan få nytt navn.
function hentOnsker() {
  const ark = hentArk(ONSKER, ONSKE_KOLONNER);
  const brukt = {};
  const onsker = [];
  lesRader(ark, ONSKE_KOLONNER.length).forEach((r, i) => {
    if (!r[0].trim()) return;
    let id = r[5];
    if (!id || brukt[id]) {
      id = 'g-' + Utilities.getUuid();
      ark.getRange(i + 2, 6).setValue(id);
    }
    brukt[id] = true;
    onsker.push({ id: id, navn: r[0].trim(), beskrivelse: r[1].trim(), pris: r[2].trim(), lenke: r[3].trim(),
      antall: Math.max(1, Math.floor(Number(r[4])) || 1),
      kanReserveres: r[6].trim().toLowerCase() !== 'nei' });   // tomt felt betyr ja
  });
  return onsker;
}

function lesRader(ark, bredde) {
  const antall = ark.getLastRow() - 1;
  return antall > 0 ? ark.getRange(2, 1, antall, bredde).getDisplayValues() : [];
}

function hentArk(navn, kolonner) {
  const bok = SpreadsheetApp.getActiveSpreadsheet();
  let ark = bok.getSheetByName(navn);
  if (!ark) {
    ark = bok.insertSheet(navn);
    ark.getRange(1, 1, 1, kolonner.length).setValues([kolonner]).setFontWeight('bold');
    ark.setFrozenRows(1);
    if (navn === RESERVASJONER) ark.hideSheet();   // så dere ikke ser hvem som gir hva ved et uhell
  } else if (ark.getLastColumn() < kolonner.length) {
    // Regneark laget med en eldre versjon får de nye kolonnene til høyre.
    ark.getRange(1, 1, 1, kolonner.length).setValues([kolonner]).setFontWeight('bold');
  }
  return ark;
}

// Kutter lange tekster og hindrer at innhold blir tolket som formler.
function rens(verdi, maks) {
  const t = String(verdi || '').trim().slice(0, maks);
  return /^[=+\-@]/.test(t) ? "'" + t : t;
}

function svar(data) {
  return ContentService.createTextOutput(JSON.stringify(data)).setMimeType(ContentService.MimeType.JSON);
}

// Lager menyen «Bryllup» i regnearket og skjuler reservasjonene hver gang det åpnes.
function onOpen() {
  SpreadsheetApp.getUi().createMenu('Bryllup')
    .addItem('Vis reservasjoner', 'visReservasjoner')
    .addItem('Skjul reservasjoner', 'skjulReservasjoner')
    .addToUi();
  skjulReservasjoner();
}

function visReservasjoner() {
  hentArk(RESERVASJONER, RESERVASJON_KOLONNER).showSheet().activate();
}

function skjulReservasjoner() {
  const ark = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(RESERVASJONER);
  if (ark) ark.hideSheet();
}

// Kjør denne én gang fra Apps Script for å gi tilgang og lage arkene.
function settOpp() {
  hentArk(ARK, KOLONNER);
  hentArk(ONSKER, ONSKE_KOLONNER);
  hentArk(RESERVASJONER, RESERVASJON_KOLONNER);
}
