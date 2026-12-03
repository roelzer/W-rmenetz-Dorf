/**
 * NR30: Alle Spielertexte zum Rohrverlust stehen in dieser einen Tabelle (Wortlaute V1–V6 der Fachprüfung vom 2026-11-30,
 * docs/pruefberichte/20261130-fachpruefer-texte-nr25-29-30.md). Sichtbar werden sie nur bei `VERLUST_FREIGEGEBEN`; das
 * prüft der Aufrufer, weil er ohne Freigabe die ganze Zeile weglässt.
 * Verboten (Gegenprüfung 6, V8): Verlust „unabhängig von der Last“, „x % je 100 m“, Aussagen über echte Preise,
 * „größeres Rohr verliert x-mal mehr“, „Doppelrohr nur bis 90er“, „verstärkt“.
 */
const TEXTE = {
  // V1–V3: ein Etikett für Haus, Trassenstück und Netz, ohne „Davon“ (25 Zeichen)
  HAUS: { fach: true, text: 'Rohrverlust (vereinfacht)' },
  STUECK: { fach: true, text: 'Rohrverlust (vereinfacht)' },
  NETZ: { fach: true, text: 'Rohrverlust (vereinfacht)' },
  NETZ_KW: { fach: true, text: 'Rohrverlust (vereinfacht)' },
  // V6: der zweite Satz nur, wenn im Netz Leitungen ohne Verlustmerkmal liegen – sonst wäre er falsch
  HINWEIS_VEREINFACHT: { fach: true, text: 'Vereinfacht nach Herstellerdaten (ENERPIPE Technische Information 10/26).' },
  HINWEIS_ALT: { fach: true, text: 'Ohne Leitungen aus älteren Spielständen.' },
} as const satisfies Record<string, { text: string; fach: true }>;

export type VerlustTextId = 'HAUS' | 'STUECK' | 'NETZ' | 'NETZ_KW' | 'HINWEIS_VEREINFACHT';
export type VerlustWerte = ({ pct: number; kw?: undefined } | { kw: number; pct?: undefined } | { pct?: undefined; kw?: undefined }) & { /** Netz enthält Leitungen ohne Verlustmerkmal (V6). */ alt?: boolean };

/**
 * Wert einer Verlustzeile (N5, V5): bis unter 0,5 (auch 0; die Aufrufer zeigen bei 0 keine Zeile) „unter 1 %“ bzw. „unter 1 kW“, sonst ganzzahlig gerundet mit
 * Tausenderpunkt – dieselbe Rundung wie `zahl()` in ui/dom.ts, die der Kern nicht importieren darf. Nie gekappt (V1).
 */
export function verlustWert(werte: VerlustWerte): string {
  const [wert, einheit] = werte.pct !== undefined ? [werte.pct, '%'] : [werte.kw as number, 'kW'];
  return wert < 0.5 ? `unter 1 ${einheit}` : `${Math.round(wert).toLocaleString('de-DE')} ${einheit}`;
}

/** Etikett bzw. Hinweis; mit `pct` oder `kw` die ganze Zeile „Etikett: Wert“. */
export function verlustText(id: VerlustTextId, werte: VerlustWerte = {}): string {
  if (id === 'HINWEIS_VEREINFACHT') return werte.alt ? `${TEXTE.HINWEIS_VEREINFACHT.text} ${TEXTE.HINWEIS_ALT.text}` : TEXTE.HINWEIS_VEREINFACHT.text;
  const etikett = TEXTE[id].text;
  return werte.pct === undefined && werte.kw === undefined ? etikett : `${etikett}: ${verlustWert(werte)}`;
}
