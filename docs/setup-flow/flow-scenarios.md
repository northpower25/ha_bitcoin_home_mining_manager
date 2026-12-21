# Flow-Szenarien

## Vollständige Ersteinrichtung

Der Assistent prüft Mempool, Miner und OCEAN-Konto. Beim Miner stehen lokale
Suche und manuelle Adresse gleichwertig bereit. Vor Abschluss werden gefundene
Worker und eine eindeutige automatische Zuordnung angezeigt. Fehlende oder
mehrdeutige Daten lassen eine manuelle Auswahl oder das Auslassen der Beziehung
zu.

## Einzelne Komponente

Miner, Pool-Konto und Mempool-Quelle können einzeln hinzugefügt werden.
OCEAN-Konten benötigen eine vorhandene Mempool-Quelle. Doppelte stabile
Identitäten werden abgelehnt.

## Discovery ohne Treffer

Der Lauf meldet `no_miners_found`. Der Benutzer kann Netzwerk korrigieren,
erneut suchen oder zum manuellen Hostpfad wechseln. Treffer sind keine
heuristischen Annahmen, sondern validierte Firmwareantworten.

## Bereits konfigurierter Miner

Ein Treffer wird in der Auswahl als konfiguriert gekennzeichnet. Die bestehende
stabile Identität wird nicht als zweites Gerät übernommen.

## Poolwechsel und Konflikt

Automatische Daten überschreiben eine manuelle Zuordnung nicht. Wird derselbe
Worker von mehreren Minern beansprucht, bleiben die Vorschläge als Konflikt
bestehen und benötigen eine ausdrückliche Auswahl.
