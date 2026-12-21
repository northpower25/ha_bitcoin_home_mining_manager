# Referenzbilder und native Umsetzung

Die im Auftrag verlinkten Screenshots werden als Ablaufreferenz behandelt. Sie
sind keine Binärdateien im Repository und werden nicht als automatisierte
visuelle Tests behauptet.

| Referenzmerkmal | Native Umsetzung |
| --- | --- |
| Schrittweiser Wizard | Je ein ConfigFlow-Schritt mit eindeutigem `step_id` |
| Zurück/Weiter | Home-Assistant-eigene Flow-Navigation |
| Erkannte Geräte vor Übernahme | Select-Liste mit Modell, Host und Konfigurationsstatus |
| Optionaler einzelner Schritt | Nur ausgewählte Schritte werden aufgerufen |
| Zusammenfassung | Bestätigungsformular mit Komponenten- und Beziehungs-Platzhaltern |
| Konflikte | Fehlermeldung und ausdrückliche Select-Auswahl |
| Frei gestaltete Grafiken/Karten | Nicht als Custom-Frontend verfügbar; durch native Formularfelder ersetzt |
| Pixelgenaue Screenshot-Layouttreue | Nicht automatisiert testbar; manuelle Abnahme erforderlich |

Funktionale Weboberflächen- oder Screenshot-Abnahme konnte in der
Entwicklungsumgebung ohne laufende Home-Assistant-Testinstanz nicht durchgeführt
werden.
