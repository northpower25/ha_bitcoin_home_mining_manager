# Setup-Flow-Referenz

Diese Dokumentation beschreibt die nativen Home-Assistant-ConfigFlows für das
getrennte Hinzufügen von Miner, Miningpool-Konto, Mempool-Quelle und Energie-
Tarif.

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

1. Einrichtungstyp auswählen.
2. Kontextbezogen genau eine Mempool-Quelle, einen Miner, ein Pool-Konto oder
   einen Energie-Tarif konfigurieren.
3. Die Miner-API, Mempool-API, Pool-API oder Tarifquelle validieren.
4. Identitäten, Abhängigkeiten und Duplikate prüfen.
5. Die Konfiguration atomar als genau einen Config Entry speichern.

Komponenten werden als getrennte Config Entries gespeichert. Eine geführte
Multi-Entry-Ersteinrichtung ist bis zur Abnahme einer offiziell unterstützten
Koordination zurückgestellt; siehe [SETUP_FLOW.md](../SETUP_FLOW.md) und
[CONFIG_ENTRY_CONTRACTS.md](../CONFIG_ENTRY_CONTRACTS.md).

## Discovery-Grenzen

Die implementierte Suche akzeptiert ausschließlich private IPv4-Netze mit
maximal 254 Hosts. Sie validiert jeden Treffer über die unterstützte schreib-
geschützte Firmware-API und begrenzt Timeout und Parallelität. Ohne bestätigten
Vendorspezifikationsnachweis werden weder OUI-basiertes DHCP-Matching noch
angenommene mDNS-Dienstnamen aktiviert. In diesen Fällen bleibt die manuelle
Eingabe die sichere und funktionierende Alternative.
