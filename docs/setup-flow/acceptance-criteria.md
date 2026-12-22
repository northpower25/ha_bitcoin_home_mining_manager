# Abnahme- und Migrationskriterien

## Funktional

- Komponentenweise Flows verwenden echte Validierungsaufrufe.
- Discovery ist asynchron, auf private IPv4-Netze begrenzt und validiert die
  unterstützte Miner-API.
- Eine fehlgeschlagene Suche behält die manuelle Eingabe als Fallback.
- Miner-, Pool-, Worker- und Zuordnungsdaten werden als Diagnose-Entitäten
  sichtbar, soweit die Firmware sie liefert.
- OCEAN-Worker werden bei erfolgreicher Kontoaktualisierung dynamisch ergänzt.
- Manuelle Zuordnungen haben Vorrang; Konflikte werden nicht willkürlich
  aufgelöst.
- Reconfigure kann Host, Mempool-Endpunkt, OCEAN-Quelle und Energieprofile
  atomar aktualisieren, ohne Identitäten zu ersetzen.

## Migration und Bestandsschutz

Version 2 fügt bei Legacy-Einträgen weiterhin nur den fehlenden Providertyp ein.
Miner-ID, Config-Entry-ID, Geräteidentität und bestehende Entity-Unique-IDs
werden nicht umgeschrieben. Neue Diagnose-Entitäten erhalten additive
Unique-IDs. Worker-Beziehungen werden separat in
`bitcoin_home_mining_manager.worker_mappings` versioniert und bleiben über
Neustarts erhalten. Migrationen mit unbekannter zukünftiger Version werden
abgelehnt.

## Automatisierte Abnahme

Unit- und Home-Assistant-Tests prüfen Validierung, Discovery, Duplikate,
Timeouts, Einzel-Setup, manuelle Beziehungen, Mehrdeutigkeiten, Lebenszyklus
und Persistenz. Hardware, konkrete Firmwareversionen und reale
Miner-APIs sind weiterhin nicht durch synthetische Fixtures verifiziert.

## Manuelle Home-Assistant-Abnahme

1. Integration in Home Assistant 2024.12 oder neuer auf Python 3.13 laden.
2. Alle vier Einstiegsmöglichkeiten nacheinander prüfen.
3. Ein privates kleines Testnetz mit einem AxeOS-Gerät durchsuchen.
4. Ohne Treffer die manuelle Eingabe und eine erneute Suche testen.
5. Ein OCEAN-Konto hinzufügen und die Worker-Zuordnung prüfen.
6. Miner- und Worker-Gerät sowie Diagnose-Entitäten betrachten.
7. Home Assistant neu starten und die gespeicherte Beziehung prüfen.
8. Poolwechsel, IP-Wechsel, Konflikt und Reconfigure mit dem realen Gerät prüfen.
9. Die sechs Referenzbilder mit den nativen Dialogen visuell vergleichen.

Die letzten beiden Schritte benötigen ein reales Gerät, einen realen Poolzugang
und die Bereitstellung einer Home-Assistant-Testinstanz.
