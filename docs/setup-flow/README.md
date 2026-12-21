# Setup-Flow-Referenz

Diese Dokumentation beschreibt den nativen Home-Assistant-ConfigFlow für die
vollständige Ersteinrichtung sowie das getrennte Hinzufügen von Miner,
Miningpool-Konto und Mempool-Quelle.

Die Integration verwendet Formulare, Select-Selektoren, Text-Selektoren und
Bestätigungsformulare. Back- und Next-Navigation, Dialogbreite, Karten,
Zwischenanimationen und frei gestaltete Übersichten werden von Home Assistant
bereitgestellt beziehungsweise begrenzt; ein benutzerdefiniertes Frontend ist
nicht vorgesehen.

Die angefügten Design-Screenshots dokumentieren die gewünschte Abfolge. Eine
pixelgenaue Nachbildung ist mit Home-Assistant-ConfigFlow-Formularen nicht
garantiert. Abweichungen und die nächstliegende native Alternative stehen in
[`flow-reference/`](flow-reference/).

## Ablauf

1. Einrichtungtyp auswählen.
2. Kontextbezogen Mempool-Endpunkt, Miner und/oder Pool-Konto konfigurieren.
3. Den Miner über eine begrenzte private IPv4-Suche oder manuell hinzufügen.
4. Gefundene Miner und Verbindungsdaten prüfen.
5. OCEAN-Konto und aktuelle Worker über die Pool-API validieren.
6. Eindeutige Miner-Worker-Beziehung prüfen oder manuell korrigieren.
7. Komponenten und Beziehungen in einer Zusammenfassung bestätigen.

Komponenten werden weiterhin als getrennte Config Entries gespeichert. Damit
bleiben bestehende Geräte-, Entity- und Historieidentitäten erhalten.

## Discovery-Grenzen

Die implementierte Suche akzeptiert ausschließlich private IPv4-Netze mit
maximal 254 Hosts. Sie validiert jeden Treffer über die unterstützte schreib-
geschützte Firmware-API und begrenzt Timeout und Parallelität. Ohne bestätigten
Vendorspezifikationsnachweis werden weder OUI-basiertes DHCP-Matching noch
angenommene mDNS-Dienstnamen aktiviert. In diesen Fällen bleibt die manuelle
Eingabe die sichere und funktionierende Alternative.
