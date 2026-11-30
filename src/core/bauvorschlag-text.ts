import type { BauVorschlag } from './bauvorschlag';
import { KATALOG, type TypId } from './katalog';

/**
 * NR29: Kennzeile des Bauvorschlags. Wortlaut verbindlich nach Fachprüfung (docs/pruefberichte/20261130-fachpruefer-texte-nr25-29-30.md,
 * K1–K6): „Strangende“ nur ohne Kürzung, weil die Leitungsgrenze sonst den Weg abgeschnitten hat. Höchstens eine Warnung,
 * Vorrang Zuleitung > gesperrte Größe > Kürzung – die Zuleitung muss zuerst ersetzt werden (Regel W1).
 */
export function bauVorschlagText(v: (BauVorschlag & { frei_ab_stufe: Map<TypId, number> }) | null): { zeile: string; warnung: string | null } {
  if (v === null) return { zeile: '', warnung: null };
  const n = v.haeuser.length, haeuser = n === 1 ? '1 Haus' : `${n} Häuser`;
  const zeile = !v.gekuerzt ? `Vorschlag: ${haeuser} bis zum Strangende` : n === 0 ? 'Vorschlag: Stück Richtung nächstes Haus' : `Vorschlag: ${haeuser}, gekürzt`;
  let gesperrt: [TypId, number] | null = null;
  for (const e of v.frei_ab_stufe) if (!gesperrt || e[1] > gesperrt[1]) gesperrt = e;
  const warnung = !v.zuleitung_reicht ? 'Die Leitung zur Heizzentrale ist zu dünn – erst ersetzen.'
    : gesperrt ? `${KATALOG[gesperrt[0]].name} gibt es ab Heizzentrale Stufe ${gesperrt[1]}.`
      : v.gekuerzt ? 'Mehr Leitungen lässt die Heizzentrale nicht zu.' : null;
  return { zeile, warnung };
}
