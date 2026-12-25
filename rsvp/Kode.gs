/** @OnlyCurrentDoc */
// Tar imot svar fra bryllupssiden og skriver én rad per gjest i regnearket.
// Lim inn i Utvidelser > Apps Script i regnearket. Se README.md.

const ARK = 'RSVP';
const KOLONNER = ['Tidspunkt', 'Gjest', 'Kommer', 'Svart av', 'E-post', 'Allergier', 'Hilsen'];

function doPost(e) {
  const laas = LockService.getScriptLock();
  try {
    laas.waitLock(20000);
    const p = (e && e.parameter) || {};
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

    const ark = hentArk();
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

function hentArk() {
  const bok = SpreadsheetApp.getActiveSpreadsheet();
  let ark = bok.getSheetByName(ARK);
  if (!ark) {
    ark = bok.insertSheet(ARK);
    ark.getRange(1, 1, 1, KOLONNER.length).setValues([KOLONNER]).setFontWeight('bold');
    ark.setFrozenRows(1);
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

// Kjør denne én gang fra Apps Script for å gi tilgang og lage arket.
function settOpp() {
  hentArk();
}
