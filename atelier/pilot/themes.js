"use strict";
const interests = {
  bauen: [
    "Dinge bauen",
    /radio|prototyp|app\b|produkt|test|bau[et]|design|entwick|programm|erfind|software|techni|gerät|bedien|werkzeug|ausprobier|webseite/i,
  ],
  daten: [
    "Daten & Forschung",
    /daten|zahlen|virus|wissenschaft|analyse|messung|prognose|forecast|modell|vorhersag|forsch|zeitreih|statistik|diagramm|method|validier/i,
  ],
  menschen: [
    "Menschen verbinden",
    /vernetz|verbinde|kennenlern|kontakt|netzwerk|empfehl|gemeinschaft|kennen|vorstellen|gruppe|nachbarschaft/i,
  ],
  wege: [
    "Neue Arbeit",
    /geld|unternehmen|selbstständig|beruf|stärke|fähigkeiten|neuorient|job|arbeit|bewerb|stelle\b|anrufen|zutrauen|freiberuf|geschäft/i,
  ],
  handwerk: [
    "Handwerk",
    /fahrr|räd|werkstatt|repar|tischler|schreiner|werkzeug|teil|holz|raum\b|räume|handwerk/i,
  ],
  kultur: [
    "Musik & Kultur",
    /musik|kunst|klang|orgel|instrument|tanz|gitarre|theater|konzert|band\b|chor|kultur|lied/i,
  ],
  sprache: [
    "Sprache & Lernen",
    /lese|text|lehre|brief|schreib|kompliziert|erklär|buch|lernen|schule|unterricht|kind|stimm|sprache|zeitung/i,
  ],
  alltag: [
    "Alltag & Teilhabe",
    /barriere|rollstuhl|pflege|alltag|strecke|route|senior|stadt|eltern|familie|vater|großeltern|mutter|inklus/i,
  ],
};
