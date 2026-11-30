import { describe, expect, it } from 'vitest';
import { START_PREISSTUFE } from '../src/core/katalog';
import { berechneNetz } from '../src/core/netz';
import { kleinsteLeitung, zaehltFuerVorschau } from '../src/core/rohrvorschau';
import type { Netz, Objekt } from '../src/core/typen';
import { dorf, neu, quelle } from './hilfen';

// NR29 (Bauplan docs/bauplaene/NR25-29-30.md, P2): Bauvorschlag für die nächste Leitung.
// Katalogwerte von Hand: d25 15 kW, d32 25 kW, d40 40 kW, d50 60 kW, d63 120 kW, d160 900 kW; EFH 15.000 kWh/a ÷ 1.500 h = 10 kW.
// Netze mit tests/hilfen.ts: Heizzentrale bei (10|10) belegt x 10–11, y 10–11. Feldnummer = y·24 + x.
const netzAus = (objekte: Objekt[]): Netz => berechneNetz(objekte, [quelle('kessel')], START_PREISSTUFE);

describe('NR29 rohrvorschau: gemeinsame Regeln mit NR24', () => {
  it('kleinsteLeitung: kleinste Größe, die die Last × Spreizungsfaktor trägt; genau auf der Grenze reicht sie', () => {
    const netz = netzAus(dorf());
    expect(kleinsteLeitung({ ...netz, spreizung_faktor: 1 }, 15)).toBe('d25');
    expect(kleinsteLeitung({ ...netz, spreizung_faktor: 1 }, 15.5)).toBe('d32');
    expect(kleinsteLeitung({ ...netz, spreizung_faktor: 1 }, 0)).toBe('d25');
    expect(kleinsteLeitung({ ...netz, spreizung_faktor: 2 }, 30)).toBe('d25');
    expect(kleinsteLeitung({ ...netz, spreizung_faktor: 1 }, 900)).toBe('d160');
    expect(kleinsteLeitung({ ...netz, spreizung_faktor: 1 }, 900.5)).toBeNull();
  });

  it('zaehltFuerVorschau: Kunde und Haus ohne Station ja; gekündigt, im Neubau nein', () => {
    expect(zaehltFuerVorschau(neu('efh', 1, 1))).toBe(true);
    expect(zaehltFuerVorschau(neu('efh', 1, 1, { ohne_station: true }))).toBe(true);
    expect(zaehltFuerVorschau(neu('efh', 1, 1, { gekuendigt: true }))).toBe(false);
    expect(zaehltFuerVorschau(neu('efh', 1, 1, { ohne_station: true, gekuendigt: true }))).toBe(false);
    expect(zaehltFuerVorschau(neu('efh', 1, 1, { ohne_station: true, bau: { art: 'neu', start_ms: 0, ende_ms: 1 } }))).toBe(false);
  });
});
