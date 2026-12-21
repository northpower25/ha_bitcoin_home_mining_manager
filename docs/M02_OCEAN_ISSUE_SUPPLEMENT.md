# M02 OCEAN API-Analyse und Ergänzung zu Issue #11

> Phase A wurde mit dem aktuellen
> [Vertragsbericht](M02_PHASE_A_CONTRACT_REPORT.md) ausgewertet. Ergebnis ist
> **NO-GO für Phase B**, bis eine anonymisierbare Live-Test-Wallet, reale
> Antworten und die Prüfung der Nutzungsbedingungen vorliegen. Der bestehende
> Adapter und die Parser bleiben vom Home-Assistant-Polling getrennt.

> Historische Analyse: Der frühere Status `CONTRACT_UNVERIFIED` / `UNSUPPORTED`
> ist durch den [aktuellen Provider-Vertrag](providers/OCEAN_API_CONTRACT.md)
> überholt. Der implementierte Adapter ist nicht in Home Assistant eingebunden;
> Live-Kompatibilität bleibt ungeprüft.

Dieses Dokument ist eine **konzeptionelle Ergänzung** zu
[Issue #11](https://github.com/northpower25/ha_bitcoin_home_mining_manager/issues/11).
Es autorisiert keine produktive Worker-/Account-Implementierung und ändert
Issue #11 nicht. Die Analyse wurde gegen
[`Djobleezy/DeepSea-Dashboard` an Commit `8b8571ff`](https://github.com/Djobleezy/DeepSea-Dashboard/tree/8b8571ff3d807ddacb64098f4b3fe2ce36d99b57)
durchgeführt.

## Bewertungsstatus

- **Quellcode belegt:** Der Aufruf oder die Verarbeitung ist in DeepSea
  beziehungsweise einem ausdrücklich genannten OCEAN-Client nachgewiesen.
- **Live unbestätigt:** Es lag keine erfolgreich abgerufene, reale OCEAN-Antwort
  vor. Das jeweilige Serververhalten, Schema und die Nutzungsbedingungen sind
  deshalb nicht als dauerhaft garantiert zu behandeln.
- **DeepSea-abgeleitet:** Die Information wird von DeepSea berechnet, lokal
  gespeichert, aus HTML gewonnen oder angereichert und ist keine direkte
  OCEAN-Messung.
- **Offen:** Keine belastbare Primär- oder Live-Quelle liegt vor.

Beispiele und neue Fixtures bleiben **synthetisch**, bis anonymisierte,
vollständige Antworten direkt von dem beabsichtigten Dienst erfasst und auf
Lizenz, Datenschutz und Stabilität geprüft wurden.

## 1. API-Analyse

### Quellen und Hosts

DeepSea unterscheidet in seinem Client ausdrücklich die folgenden Quellen:

1. OCEAN-JSON-API: `https://api.ocean.xyz/v1`
2. OCEAN-HTML-Seiten: `https://ocean.xyz/stats/<wallet>` und
   `https://ocean.xyz/template/workers/payouts/rows`
3. Externe Bitcoin-Netzwerkdaten: zuerst `https://mempool.guide`, ersatzweise
   `https://mempool.space`
4. DeepSea-interne FastAPI-Routen und lokal gespeicherte Snapshots

Der Nachweis für Hosts und die Dual-Source-Strategie steht in
[`ocean_client.py:1-28,49-58`](https://github.com/Djobleezy/DeepSea-Dashboard/blob/8b8571ff3d807ddacb64098f4b3fe2ce36d99b57/backend/app/services/ocean_client.py#L1-L58).
Das ist ein Quellcode-Nachweis, aber kein Live-Vertrag.

### API-Matrix

Alle nachfolgenden OCEAN-Aufrufe sind `GET`. DeepSea setzt
`User-Agent: DeepSea-Dashboard/2.0`; ein Authentifizierungsheader ist im
Client nicht vorhanden. Das belegt ausschließlich, dass DeepSea die
untersuchten Aufrufe ohne sichtbare Authentifizierung erwartet. Es belegt
weder einen offiziellen Supportzuspruch noch Regeln der OCEAN-Nutzungsbedingungen.
Siehe
[`ocean_client.py:143-167`](https://github.com/Djobleezy/DeepSea-Dashboard/blob/8b8571ff3d807ddacb64098f4b3fe2ce36d99b57/backend/app/services/ocean_client.py#L143-L167).

| Quelle | Endpunkt/Parameter | Verarbeitete Antwortfelder | Herkunft/Einstufung | Verifizierungsstatus |
| --- | --- | --- | --- | --- |
| OCEAN JSON | `/v1/user_hashrate/{wallet}`; `wallet` als Pfadsegment | `result.hashrate_60s`, `hashrate_600s`, fallback `hashrate_10800s`/`7200s`/`3600s`, `hashrate_86400s`, `active_worker_count` | Direkt von OCEAN; DeepSea konvertiert die als H/s angenommenen Werte zu TH/s | Quellcode belegt, Live unbestätigt; Feldnamen/Fenster können sich ändern |
| OCEAN JSON | `/v1/user_hashrate_full/{wallet}`; `wallet` als Pfadsegment | `result.workers` oder alternative Container; Schlüssel sind Workernamen, Werte derzeit ein einelementiges Array mit `hashrate_60s` und einem von `hashrate_10800s`, `hashrate_7200s`, `hashrate_3600s`, `hashrate_300s` | Worker-Hashrates direkt von OCEAN; Online/Offline wird von DeepSea aus Hashrate `> 0` abgeleitet | Quellcode belegt, Live unbestätigt; mehrere Einträge pro Worker werden als mehrdeutig verworfen |
| OCEAN JSON | `/v1/statsnap/{wallet}`; `wallet` als Pfadsegment | `result.unpaid`, `estimated_earn_next_block`, `estimated_total_earn_next_block`, `lastest_share_ts` oder `latest_share_ts` | Direktes Konto-Snapshot; Zeitformat in DeepSea als Unix-Sekunden behandelt | Quellcode belegt, **Betragseinheit offen**; nicht als Satoshi oder BTC festlegen |
| OCEAN JSON | `/v1/pool_stat` | `result.active_workers` oder `workers`, `network_difficulty`, `current_estimated_block_reward` | Direkt von OCEAN | Quellcode belegt, Live unbestätigt |
| OCEAN JSON | `/v1/pool_hashrate` | `result.pool_60s` oder `pool_300s` | Direkt von OCEAN, in DeepSea als H/s angenommen und angezeigt als TH/s/PH/s | Quellcode belegt, Live unbestätigt |
| OCEAN JSON | `/v1/blocks/{page}/{page_size}/0`; `page` ist bei DeepSea nullbasiert, Standard 20 | `blocks` beziehungsweise `result.blocks`; verwendet: `height`, `ts`/`time`/`timestamp` | Direkt von OCEAN; Bedeutung des letzten Segments `0` ist offen | Quellcode belegt, weitere Blockfelder/Pagination und Filtersemantik offen |
| OCEAN JSON | `/v1/earnpay/{wallet}/{start}/{end}`; Daten als `YYYY-MM-DD` | `result.payouts[].ts`, `total_satoshis_net_paid`, `on_chain_txid`, optional `lightning_txid` | On-chain-Auszahlungen direkt von OCEAN; DeepSea wandelt Satoshi in BTC und berechnet Fiat-Werte extern | Quellcode belegt, Live unbestätigt; DeepSea-Annahme: Diese Route liefert keine Lightning-Auszahlungen vollständig |
| OCEAN HTML | `/stats/{wallet}?wactive=off&wpage={page}` | Workername, Status, letzter Share, zwei Hashrate-Spalten aus Tabellenzellen | HTML-Scraping, nicht Original-JSON-API; Status und Einheit stammen aus UI-Text | DeepSea-Code belegt, explizit fragil; nicht als stabilen API-Vertrag dokumentieren |
| OCEAN HTML | `/template/workers/payouts/rows?user={wallet}&page={page}` | Tabellenzeilen für On-chain- und Lightning-Auszahlungen | HTML-Scraping; von DeepSea mit JSON-Auszahlungen zusammengeführt und dedupliziert | DeepSea-Code belegt, Live/Pagination unbestätigt |
| DeepSea FastAPI | `GET /api/metrics` | Aggregierter `DashboardMetrics`-Cache | OCEAN plus externe und berechnete DeepSea-Werte; liefert beim Fehlen sichere Null-Defaults | Internes DeepSea-Schema, **kein OCEAN-Endpunkt** |
| DeepSea FastAPI | `GET /api/metrics/history?hours=1..168`; optional `X-DeepSea-Wallet` und muss dann der konfigurierten Wallet entsprechen | Lokal gespeicherte metrische Snapshots | SQLite-Historie von DeepSea | Intern, **nicht OCEAN bereitgestellt** |
| DeepSea FastAPI | `GET /api/workers?status=all|online|offline&sort_by=...&descending=...` | Gefilterte/sortierte Worker, Summen, angereicherte Leistungs- und Ertragswerte | DeepSea-Cache und lokale Berechnung | Intern, **kein OCEAN-Endpunkt** |
| DeepSea FastAPI | `GET /api/earnings?days=1..365` | Auszahlungen, Gesamtwerte und monatliche Summen | OCEAN/HTML plus DeepSea-Aggregation und optionalem externem Preis | Intern, **kein OCEAN-Endpunkt** |
| mempool.guide / mempool.space | `/api/v1/mining/hashrate/3d`, `/api/v1/prices`, `/api/blocks/tip/height` | Netzwerkhashrate, Difficulty, Preise, Höhe | Externe Quelle, nicht OCEAN | DeepSea-Quellcode belegt; in diesem Repository für M01/M02 separat konfigurierbar |

Konkrete DeepSea-Verarbeitung:

- Konto-Hashrates und `statsnap`:
  [`ocean_client.py:255-343`](https://github.com/Djobleezy/DeepSea-Dashboard/blob/8b8571ff3d807ddacb64098f4b3fe2ce36d99b57/backend/app/services/ocean_client.py#L255-L343)
- Poolstatistik und Blockpagination:
  [`ocean_client.py:345-452`](https://github.com/Djobleezy/DeepSea-Dashboard/blob/8b8571ff3d807ddacb64098f4b3fe2ce36d99b57/backend/app/services/ocean_client.py#L345-L452)
- Auszahlungsvertrag und HTML-Ergänzung:
  [`ocean_client.py:454-758`](https://github.com/Djobleezy/DeepSea-Dashboard/blob/8b8571ff3d807ddacb64098f4b3fe2ce36d99b57/backend/app/services/ocean_client.py#L454-L758)
- Worker-JSON und HTML-Fallback:
  [`ocean_client.py:760-975`](https://github.com/Djobleezy/DeepSea-Dashboard/blob/8b8571ff3d807ddacb64098f4b3fe2ce36d99b57/backend/app/services/ocean_client.py#L760-L975)
- Externe Netzwerkdaten:
  [`ocean_client.py:981-1035`](https://github.com/Djobleezy/DeepSea-Dashboard/blob/8b8571ff3d807ddacb64098f4b3fe2ce36d99b57/backend/app/services/ocean_client.py#L981-L1035)
- DeepSea-Metriken und lokale Historie:
  [`routers/metrics.py:23-66`](https://github.com/Djobleezy/DeepSea-Dashboard/blob/8b8571ff3d807ddacb64098f4b3fe2ce36d99b57/backend/app/routers/metrics.py#L23-L66)
- DeepSea-Workerfilter und -summen:
  [`routers/workers.py:16-52`](https://github.com/Djobleezy/DeepSea-Dashboard/blob/8b8571ff3d807ddacb64098f4b3fe2ce36d99b57/backend/app/routers/workers.py#L16-L52)
- DeepSea-Earningsabfrage und Monatsaggregation:
  [`routers/earnings.py:19-80`](https://github.com/Djobleezy/DeepSea-Dashboard/blob/8b8571ff3d807ddacb64098f4b3fe2ce36d99b57/backend/app/routers/earnings.py#L19-L80)

### Datentypen, Einheiten und fehlende Belege

DeepSea akzeptiert Hashrates vor der Konvertierung als Zahlen oder numerische
Strings und behandelt sie als H/s. Die Konvertierung zu TH/s ist dezimal
(`1 TH/s = 10^12 H/s`). Diese Annahme ist aus
[`ocean_client.py:275-291`](https://github.com/Djobleezy/DeepSea-Dashboard/blob/8b8571ff3d807ddacb64098f4b3fe2ce36d99b57/backend/app/services/ocean_client.py#L275-L291)
und
[`models.py:339-354`](https://github.com/Djobleezy/DeepSea-Dashboard/blob/8b8571ff3d807ddacb64098f4b3fe2ce36d99b57/backend/app/models.py#L339-L354)
ersichtlich. Ein anderer, nicht offizieller OCEAN-MDK-Kontext verwendet für die
Darstellung eine binäre Umrechnung. **Die produktive Integration darf deshalb
bis zu einer OCEAN-Primärdokumentation oder Live-Antwort keine alternative
Einheitenannahme verbergen.** Intern bleiben Raw-Werte H/s und die dokumentierte
Quellannahme Teil der Herkunftsinformation.

Die in DeepSea sichtbaren JSON-Formen werden wie folgt verarbeitet:

- Konto- und Pool-Hashrates: Zahl oder numerischer String, H/s-Annahme.
- Aktive Worker und Blockhöhe: in Integer konvertierbar.
- Netzwerk-Difficulty, geschätzte Blockbelohnung und DeepSea-Anzeigewerte:
  in Gleitkommazahlen konvertierbar; das finale Python-Modell ist damit
  nicht identisch mit einem offiziell garantierten OCEAN-JSON-Typ.
- Share- und Blockzeit: Unix-Sekunden oder, bei Blöcken, alternativ ein
  ISO-ähnlicher Zeitstring.
- Workerbestand: Objekt mit Workernamen als Schlüsseln; aktuell erwarteter
  Wert pro Worker ist ein einelementiges Array von Objekten. DeepSea toleriert
  alternativ eine Liste und lehnt doppelte/mehrdeutige Einträge ab.
- Auszahlungen: `result.payouts` als Liste von Objekten;
  `total_satoshis_net_paid` wird als Integer und Zeit als Unix-Sekunde oder
  ISO-ähnlicher Wert gelesen.

Weitere offene Punkte:

- Die Einheit von `statsnap.unpaid`, `estimated_earn_next_block` und
  `estimated_total_earn_next_block` ist widersprüchlich beziehungsweise nicht
  durch eine offizielle Spezifikation belegt. Nicht automatisch als BTC oder
  Satoshi publizieren.
- DeepSea nennt das erste vorhandene Feld aus `10800s`, `7200s` oder `3600s`
  `hashrate_3hr`. Der Name beschreibt daher **nicht sicher** immer 10.800
  Sekunden.
- Worker-Status ist bei der JSON-Verarbeitung eine lokale Ableitung
  `hashrate_60s != 0 oder längere Hashrate != 0`. Nur der HTML-Fallback
  übernimmt einen dargestellten Status.
- Akzeptierte oder abgelehnte Shares, Best Share und ein offiziell stabiler
  Verbindungszustand sind in den untersuchten DeepSea-Abfragen nicht belegt.
- Blockhöhe und Zeit können aus der ersten Blockseite stammen. Das Schema
  weiterer Blockbelohnungsfelder ist nicht ausreichend belegt.
- DeepSea erzeugt aus externem BTC-Preis Fiat-Werte. Diese dürfen nicht als
  OCEAN-Daten klassifiziert werden.

### Pagination, Historie und Aggregation

- Die Blockroute verwendet nullbasierte Seiten und eine Seitengröße. Die
  Bedeutung des letzten Pfadsegments `0`, maximale Seitengröße und Gesamtzahl
  sind offen.
- DeepSea begrenzt Worker-Scraping auf 100 Seiten und 12 Sekunden. Wird das
  Ergebnis inkonsistent oder unvollständig, verwirft DeepSea den gesamten
  Snapshot.
- DeepSea paddet das Datumsfenster für `earnpay` jeweils um einen Tag und
  filtert anschließend exakt. Ergebnisse sind auf 500 Einträge begrenzt.
  Unvollständige oder übergroße Ergebnisse werden als `partial` kenntlich
  gemacht.
- DeepSea kopiert keine OCEAN-Hashrate-Historie mit mehreren Zeitpunkten in
  einer Antwort. `/api/metrics/history` verwendet lokale SQLite-Snapshots.
- OCEAN-Hashrate-Fenster sind Server-Aggregationen in einer Momentaufnahme;
  DeepSea speichert diese lokal über Zeit. Diese beiden Datenmodelle dürfen
  nicht verwechselt werden.

### Fehler-, Timeout- und Rate-Limit-Verhalten

Das Folgende ist eine **DeepSea-Client-Policy**, keine belegte Servergarantie:

| Situation | Verhalten im DeepSea-Client |
| --- | --- |
| HTTP 429, 500, 502, 503, 504 | Bis zu drei Versuche; exponentielles Backoff 0,5/1/2 s, maximal 4 s |
| `Retry-After` bei 429 | Nur ganzzahlige Sekunden, auf maximal 10 s begrenzt |
| Netzwerkausnahme | Bis zu drei Versuche, danach `None` |
| Andere HTTP-Fehler | Kein Wiederholungsversuch; `None` |
| Ungültiges JSON/unerwartetes Schema | Methode liefert leeren Wert, leere Liste oder `None`; konkrete Korrelationen liefern dadurch `unavailable`/keine Daten |
| Allgemeiner OCEAN-Timeout | 10 s; Worker und Auszahlungen überschreiben auf 15 s |
| Auszahlung API plus HTML | Jede Quelle erhält ein Budget von 6 s; teilweise vorhandene Quellen können zu `partial` führen |
| Worker-HTML | Gesamtbudget 12 s und maximal 100 Seiten; unvollständiger Fleet-Snapshot wird verworfen |

Quelle:
[`ocean_client.py:173-249`](https://github.com/Djobleezy/DeepSea-Dashboard/blob/8b8571ff3d807ddacb64098f4b3fe2ce36d99b57/backend/app/services/ocean_client.py#L173-L249).

Eine Drittquelle, der OCEAN-MDK-Client, nennt einen Mindestabstand von 1.000 ms.
Das ist weder eine belegte Requests-pro-Zeitraum-Quote noch ein offizielles
SLA. Bis eine solche Regel aus Primärquellen oder Antwortheadern hervorgeht,
bleiben 1.000 ms ein Eingangsparameter für konservative Gestaltung und kein
verifiziertes OCEAN-Limit.

Unbekannte Wallets oder Worker haben keinen in einer offiziellen Spezifikation
belegten Fehlercode. DeepSea unterscheidet nicht zuverlässig zwischen „leer
weil unbekannt“, „keine Messwerte“ und „Dienstfehler“, wenn seine Parser einen
leeren Wert zurückgeben. Die Home-Assistant-Implementierung muss diese
Zustände daher erst durch typisierte Fehler und verifizierte Live-Antworten
trennt.

## 2. Wallet- und Worker-Zuordnung

In den untersuchten OCEAN-Pfadaufrufen wird die Bitcoin-Adresse als
`{wallet}` verwendet. `user_hashrate_full` liefert die Worker als benannte
Einträge einer Wallet-Antwort. Eine separate, nachgewiesene
OCEAN-Workerabfrage pro Worker ist damit nicht belegt. Die OCEAN-Statistikseite
verwendet hingegen für den untersuchten Worker-Suffix die Form:

```text
bc1qusz2ts0y6a52h9szujymrmtg50cj5vutz0tgg7
bc1qusz2ts0y6a52h9szujymrmtg50cj5vutz0tgg7.nerdqaxe
```

Das Beispiel passt zur DeepSea-HTML-Logik, die Aggregationslinks unter
`/stats/{wallet}` von Workerlinks unter `/stats/{wallet}.{worker}` unterscheidet
([`ocean_client.py:903-922`](https://github.com/Djobleezy/DeepSea-Dashboard/blob/8b8571ff3d807ddacb64098f4b3fe2ce36d99b57/backend/app/services/ocean_client.py#L903-L922)).
Es beweist weder, dass die Adresse aktuell diesem Worker gehört, noch dass
`nerdqaxe` ein physisches Gerät eindeutig bezeichnet.

Folgende Zuordnung ist vorzusehen:

```text
pool_id + account_id/wallet scope + worker_id
```

- Ein Account kann mehrere Worker besitzen.
- Eine OCEAN-Adresse kann von mehreren physischen Minern verwendet werden.
- Derselbe Workername kann unter verschiedenen Wallets und Pools vorkommen.
- Eine Adresse allein darf nicht mit einem Miner gleichgesetzt werden.
- Eine Mapping-Änderung erfolgt nur explizit/manuell oder mit einer eindeutig
  belegten ID. Ähnliche Hashrate darf keinen automatischen Match erzeugen.
- Für die Diagnose dürfen vollständige Bitcoin-Adressen und Workerkennungen
  nicht exportiert werden.

## 3. Datenherkunft und Gap-Analyse

### Datenmodell

| Vorschlag | OCEAN-Herkunft | Klassifizierung | Status vor Implementierung |
| --- | --- | --- | --- |
| Konto-Hashrate 60 s | `user_hashrate.hashrate_60s` | direkt von OCEAN | Einheit/Feld verifiziert durch Quellcode, Live-Schema offen |
| Konto-Hashrate 600 s | `user_hashrate.hashrate_600s` | direkt von OCEAN | wie oben |
| Konto-Hashrate länger | `10800s`, `7200s` oder `3600s` | direkt von OCEAN | tatsächliches Fenster dynamisch erhalten, nicht als `3h` umetikettieren |
| Konto-Hashrate 24 h | `user_hashrate.hashrate_86400s` | direkt von OCEAN | wie oben |
| Aktive Worker am Account | `active_worker_count` | direkt von OCEAN | Live-Schema offen |
| Worker gesamt/Hashrate | `pool_stat`/`pool_hashrate` | direkt von OCEAN | Live-Schema offen |
| Blockhöhe/-zeit | `blocks` | direkt von OCEAN | zusätzliche Felder offen |
| Unbezahlter Betrag | `statsnap.unpaid` | direkt von OCEAN | **Betragseinheit offen** |
| Auszahlung | `earnpay`, plus optional HTML | direkt von OCEAN beziehungsweise externe HTML-Quelle | Satoshi im untersuchten API-Feld; Vollständigkeit/Lizenz/TOS offen |
| Workername | `user_hashrate_full` oder Tabellenzelle | direkt von OCEAN/API beziehungsweise HTML | Live-Schema offen |
| Worker-Hashrate | `user_hashrate_full` oder Tabellenzellen | direkt von OCEAN | Zeitfenster explizit bewahren |
| Letzter Worker-Share | nur HTML-Feld im untersuchten DeepSea-Pfad | externe HTML-Quelle | kein verifizierter JSON-Vertrag |
| Worker-Online-Status | Hashrate `> 0` oder HTML-Status | abgeleitet | kein direkt garantierter Status |
| Worker-Effizienz, Modell, Leistung | lokale DeepSea-Anreicherungs- und Konfigurationslogik | DeepSea-abgeleitet | nicht von OCEAN übernehmen |
| Worker-Tagesertrag | DeepSea-Verteilung/Schätzung | abgeleitet | nicht als gemessener Betrag verwenden |
| Fiat-Ertrag, Gewinn, Kosten | BTC-Preis und lokale Eingaben | externe Quelle/berechnet | nicht OCEAN |
| Accepted/rejected Shares | nicht in untersuchten Quellen belegt | nicht verfügbar | offen lassen, nicht synthetisieren |
| Best Share | nicht in untersuchten Quellen belegt | nicht verfügbar | offen lassen |
| OCEAN-Auszahlungstransaktion | `on_chain_txid`; HTML kann Lightning ergänzen | direkt/HTML | nicht jede On-chain-Zahlung an eine Adresse als Poolauszahlung interpretieren |

### Gap gegenüber Issue #11

Issue #11 definiert die Architektur- und Datenmodellebene bereits korrekt und
erlaubt Workerzugriff nur nach Verifikation. Erhalten bleiben insbesondere:

- getrennte Pool-, Account/Worker- und lokale Miner-Ebenen;
- unabhängige Config Entries;
- mehrere Wallets und Worker;
- explizites Worker-Mapping und konservative Korrelation;
- Read-only-Betrieb, Redaction, Offline-Tests und keine Live-Abhängigkeit der
  regulären CI;
- Wiederverwendung des Mempool-HTTP-Clients.

Neu präzisiert werden diese Lücken:

1. **Verifizierte Aufrufhinweise:** DeepSea-Quellcode belegt konkrete
   OCEAN-Pfade, aber keine offizielle Stabilitätsgarantie.
2. **Endpunkt-Trennung:** `/api/metrics`, `/api/workers` und `/api/earnings`
   gehören zu DeepSeas FastAPI und sind keine wiederverwendbaren OCEAN-Routen.
3. **Wallet-Fleet-Modell:** Die untersuchte JSON-API nimmt für Worker die
   Wallet-Adresse und liefert eine Wallet-Snapshot mit Workern. Eine separate
   Worker-ID-API ist offen.
4. **Einheiten:** Vor allem `statsnap`-Beträge sind offen; die Hashrateannahme
   H/s muss als Quelle dokumentiert werden.
5. **Servergrenzen:** Quote, Burst-Limit, maximale Zeiträume, SLA und offizielle
   Fehlercodes sind nicht belegt.
6. **Schemafehler:** Leere Antwort und unbekannte Wallet sind noch nicht
   formal getrennt.
7. **Nutzungsbedingungen:** Öffentlich lesbar bedeutet nicht zwangsläufig
   dauerhaft erlaubt; insbesondere HTML-Scraping benötigt eine TOS-/Risikoprüfung.

Kein bestehendes Issue-#11-Kriterium wird durch diese Ergänzung gelockert. Die
aktuelle Repository-Umsetzung bleibt eine Pool-Level-Integration über Mempool;
der Worker-/Account-Provider bleibt ausdrücklich nicht unterstützt.

## 4. Architekturvorschlag

### Einbindung in die vorhandene Provider-Struktur

1. `OceanPoolProvider` bleibt für öffentliches Pool-Level über den vorhandenen
   Mempool-Provider zuständig. Es entsteht kein zweites Mempool-HTTP-System.
2. Der spätere `OceanWorkerProvider` erhält einen eigenen, strikt typisierten
   OCEAN-HTTP-Lifecycle über Home Assistants vorhandene `aiohttp`-Session. Er
   besitzt keinen Redis-, SQLite-, Docker-, FastAPI- oder Frontend-Anteil.
3. Pro Wallet existiert höchstens eine Coordinator-Abfragekette. In-Flight
   Requests derselben Wallet werden zusammengeführt; verschiedene Wallets
   bleiben voneinander unabhängig.
4. Konto- und Worker-Snapshots werden aus derselben Wallet-Antwort gebildet,
   soweit der verifizierte Vertrag dies vorgibt. Doppelte parallele Abfragen
   derselben Wallet vermeiden.
5. Lokale Miner- und Pool-Coordinatoren teilen weder Messwerte noch
   Fehlerzustand. Ein OCEAN-Fehler darf M00-Snapshots nicht verändern.
6. Zuordnung erfolgt explizit über `pool_id`, Account-Scope, Worker-ID und die
   vorhandene lokale Miner-ID. Die Korrelation liest Modelle, sendet aber
   selbst keine Requests und autorisiert keine Schreiboperation.
7. Unbekannte oder neue JSON-Felder werden toleriert; benötigte, aber
   malformed bekannte Felder ergeben einen Updatefehler und niemals `0`.

### Polling und Fehlerzustände

Als **vorläufige Planung**, nicht als verifiziertes API-Limit:

- Wallet-Abruf: 60 Sekunden; bestehende Pool-Level-Intervalle bleiben 900/300/
  3600 Sekunden für Info/Blöcke/Historie.
- Ein Request-Timeout in der Größenordnung von 10 Sekunden; ein nachgewiesen
  langsamer Vertrag kann einen begrenzten abweichenden Wert rechtfertigen.
- Maximal drei Versuche bei transienten 429/5xx/Netzwerkfehlern, mit begrenztem
  exponentiellem Backoff. Normale 4xx werden nicht blind wiederholt.
- Numerisches oder HTTP-Datum-`Retry-After` respektieren und begrenzen.
- Keine Backoff-Verzögerung oder Retry-Schleife darf den Coordinator-Exit bei
  Home-Assistant-Unload und Cancel verhindern.
- `last_success_at` dauerhaft im Coordinatorzustand halten und in
  datenschutzsicherer Diagnostik ausgeben.

Zustandsmodell:

| Zustand | Bedeutung |
| --- | --- |
| `fresh` | Letzter erfolgreicher Abruf liegt innerhalb der verifizierten bzw. konfigurierten Frist |
| `stale` | Ein älterer erfolgreicher Messwert existiert, aber die Frist ist überschritten oder eine Aktualisierung schlägt fehl |
| `unavailable` | Noch kein erfolgreicher Wert oder laufend kein verwertbarer Vertrag/Endpoint |
| gemessene Null-Hashrate | Der Dienst hat für einen bekannten Worker/Konto tatsächlich einen numerischen Nullwert geliefert; nicht mit `unavailable` vermischen |
| `invalid` | Bekanntes Feld ist boolean, nicht endlich, negativ oder typfalsch |

Stale Werte dürfen in Diagnose und internen Modellen erhalten bleiben. Entities
sind dabei standardmäßig unavailable, sofern nicht ausdrücklich ein
verifizierter HA-Stale-Vertrag einen letzten Wert beibehält.

## 5. Entity-Matrix

### Bereits produktiv über Mempool

| Entity | Einheit | State class | Quelle | Verfügbarkeit |
| --- | --- | --- | --- | --- |
| OCEAN Pool-Hashrate | intern H/s, Anzeige EH/s | `measurement` | Mempool `/mining/pool/ocean` | aktuell und bekannt |
| OCEAN Netzwerkanteil | `%` | `measurement` | Mempool | aktuell und bekannt |
| Blöcke 24 h / 7 d | Blöcke | `measurement` | Mempool | aktuell und bekannt |
| Letzte Blockhöhe | — | `measurement` | Mempool | aktuell und bekannt |
| Letzte Blockzeit | UTC-Zeitstempel | —, Timestamp-Device-Class | Mempool | aktuell und bekannt |
| Pool verfügbar | an/aus | —, Connectivity | Coordinator | Coordinator-Erfolg |

Die sechs Sensoren und die Verfügbarkeitssemantik sind in
[`ENTITY_CONTRACTS.md`](ENTITY_CONTRACTS.md) dokumentiert.

### Vorgeschlagen, bis zur Verifikation blockiert

| Entity | Einheit | State class | Herkunft | Verfügbarkeitsregel |
| --- | --- | --- | --- | --- |
| Account-Hashrate pro belegtem Fenster | H/s | `measurement` | direkt OCEAN | nur das tatsächlich gelieferte Fenster; fehlend ist `unavailable` |
| Aktive Worker | Worker | `measurement` | direkt OCEAN | numerischer Nullwert bleibt gültig |
| Account letzter Share | UTC-Zeitstempel | — | direkt OCEAN, Zeiteinheit offen | erst nach Zeitstempelprüfung |
| Unbezahltes Guthaben | offen: Satoshi oder BTC | `measurement` | direkt OCEAN | gesperrt, bis Einheit offiziell/verifiziert |
| Bestätigte Auszahlungssumme eines Fensters | Satoshi | `total_increasing` nur bei monotonom belegt | OCEAN/HTML; Aggregation | getrennt nach Kanal und als Zeitraum kennzeichnen |
| Worker-Hashrate pro belegtem Fenster | H/s | `measurement` | direkt OCEAN | Worker-Snapshot vollständig und valide |
| Worker letzter Share | UTC-Zeitstempel | — | HTML bis JSON belegt | nur bei verifizierter Quelle |
| Worker online | binär | —, Connectivity | abgeleitet | niemals Null-Hashrate als Serververfügbarkeit missverstehen |
| Akzeptierte/abgelehnte Shares | Shares | `total_increasing` | nicht verfügbar | keine Entity bis OCEAN-Felder und Counter-Regeln belegt |
| Best Share | Schwierigkeitseinheit offen | `measurement` | nicht verfügbar | keine Entity |

Unique IDs sollen stabile, hash-/scope-basierte interne IDs verwenden und
keine vollständige Wallet oder Workerkennungen in HA-Entity-Namen oder
Diagnostik aufnehmen. Ein Wechsel der Identitätskonvention benötigt eine
getestete Config-Entry-/Entity-Migration.

## 6. Testkonzept

Alle normalen Tests bleiben offline, deterministisch und ohne echte Wallet- oder
Minerzuordnung. JSON und HTML-Fixtures sind anonymisiert und ausdrücklich
synthetisch beziehungsweise als anonymisierte reale Erfassung gekennzeichnet.
Ihre Herkunft darf nicht vermischt werden.

### Adapter, Parser und Coordinator

- Gültige Wallet mit einem Worker; mehrere Worker; gültige leere Fleet.
- Unbekannte Wallet gegen unbekannten Worker aus formal unterschiedlichen,
  gemockten HTTP-Antworten; 404, 400 und semantisch leere Antwort trennen.
- Leere, teilweise und vollständig unerwartete Schemas.
- Workerobjekt versus Liste sowie einelementige Arrays; doppelte oder
  mehrdeutige Workerfelder kontrolliert ablehnen.
- Numerische Strings, echte Null, fehlend, boolean, negativ, nicht endlich und
  falsche Einheiten.
- H/s zu TH/s/EH/s ohne binäre/dezimale Fehlannahme.
- Tatsächliche 60-/300-/600-/3.600-/7.200-/10.800-/86.400-s-Fenster behalten.
- Unix-Sekunden, ISO-Zeiten, ungültige und naive Zeitstempel.
- HTTP 429 mit und ohne `Retry-After`, 4xx ohne blindes Retry, 5xx und Timeout.
- Begrenzte Wiederholungen, exponentielles Backoff und sichtbare Cancellation.
- Wiederherstellung nach API-Ausfall; alter Wert wird `stale`, nicht `0`.
- Eine Requestkette pro Wallet trotz parallel ausgelöster Consumer.

### Zuordnung und Home Assistant

- Ein Miner/ein Worker; mehrere Miner mit gemeinsamer Wallet; mehrere Wallets.
- Gleicher Workername in verschiedenen Wallets/Pools.
- Manuelles Mapping, nicht zulässige automatische Hashrate-Korrelation,
  Workerumbenennung, Poolwechsel, orphaned und stale Mappings.
- OCEAN-Ausfall lässt lokale Miner-Snapshots und -Entitäten unverändert.
- Worker-/Account-Ausfall betrifft nur die jeweilige Wallet.
- Entity-Unique-IDs stabil und ohne rohe Wallet-Adressen.
- Setup, Reload, Options, Unload und Cancellation schließen den Client und
  stoppen Backoff/Tasks.
- Diagnostik enthält weder Wallet, Workername, Credentials, vollständige
  Konfiguration noch Raw-Payload.

Ein Live-Smoke-Test ist separat, opt-in und nie Pflicht der normalen CI. Er
dokumentiert Datum, Dienst, Git-Commit, anonymisierte Antwort, Python- und
Home-Assistant-Version und ersetzt keine automatisierte Offline-Abdeckung.

## 7. Lizenz und Quellen

DeepSea-Dashboard steht unter MIT-Lizenz mit Copyright `DJObleezy`.
Das Zielprojekt steht ebenfalls unter MIT. Diese Analyse bevorzugt eine
eigenständige, konservative Implementierung aus dem dokumentierten
API-Verhalten. Es wird kein DeepSea-Code direkt übernommen.

Bei einer späteren wesentlichen Codeübernahme aus DeepSea sind mindestens der
MIT-Text, Copyright-Hinweis und die Herkunft im abgeleiteten Code oder der
Distribution beizubehalten. Der OCEAN-MDK-Quellcode steht unter Apache 2.0; eine
Übernahme daraus erfordert zusätzlich die Apache-2.0-Pflichten einschließlich
Lizenz und NOTICE-Prüfung. Vor jeder Übernahme ist die jeweils exakte Commit- und
Lizenzversion erneut zu prüfen.

Primär untersuchte Quellen:

- [DeepSea `LICENSE`](https://github.com/Djobleezy/DeepSea-Dashboard/blob/8b8571ff3d807ddacb64098f4b3fe2ce36d99b57/LICENSE)
- [DeepSea OCEAN-Client](https://github.com/Djobleezy/DeepSea-Dashboard/blob/8b8571ff3d807ddacb64098f4b3fe2ce36d99b57/backend/app/services/ocean_client.py)
- [DeepSea Metrics-Route](https://github.com/Djobleezy/DeepSea-Dashboard/blob/8b8571ff3d807ddacb64098f4b3fe2ce36d99b57/backend/app/routers/metrics.py)
- [DeepSea Worker-Route](https://github.com/Djobleezy/DeepSea-Dashboard/blob/8b8571ff3d807ddacb64098f4b3fe2ce36d99b57/backend/app/routers/workers.py)
- [DeepSea Earnings-Route](https://github.com/Djobleezy/DeepSea-Dashboard/blob/8b8571ff3d807ddacb64098f4b3fe2ce36d99b57/backend/app/routers/earnings.py)
- [OCEAN-MDK-Client](https://github.com/OCEAN-xyz/mdk-wrk-minerpool-ocean/blob/e0a4f7fc8efc35a0d00cdf77a524ee30cb226071/src/lib/ocean.minerpool.api.js#L27-L67)
- [OCEAN-MDK-Lizenz](https://github.com/OCEAN-xyz/mdk-wrk-minerpool-ocean/blob/e0a4f7fc8efc35a0d00cdf77a524ee30cb226071/LICENSE)

## 8. Direkt in Issue #11 einfügbarer Abschnitt

```markdown
### Ergänzung: Quellcodegestützte OCEAN-API-Klärung

Die Worker-/Account-Implementierung bleibt bis zu einer Primärquellen- und
Live-Vertragsprüfung `CONTRACT_UNVERIFIED` / `UNSUPPORTED`. DeepSea-Dashboard
belegt in `backend/app/services/ocean_client.py` (Commit `8b8571ff`) den Client
zu `https://api.ocean.xyz/v1` sowie folgende GET-Pfade:
`/user_hashrate/{wallet}`, `/user_hashrate_full/{wallet}`,
`/statsnap/{wallet}`, `/pool_stat`, `/pool_hashrate`,
`/blocks/{page}/{page_size}/0` und
`/earnpay/{wallet}/{start}/{end}`. DeepSea setzt dabei einen User-Agent, aber
keinen Authentifizierungsheader. Dies ist ein Quellcode-Nachweis, kein
offizieller oder dauerhaft garantierter Live-Vertrag.

DeepSeas `/api/metrics`, `/api/workers`, `/api/metrics/history` und
`/api/earnings` sind interne FastAPI-Routen. `/api/workers` enthält lokale
Anreicherungen und Berechnungen; `/api/metrics/history` nutzt SQLite; externe
BTC-/Netzwerkwerte stammen aus mempool.guide/mempool.space. Diese Werte dürfen
nicht als direkt von OCEAN kommend klassifiziert werden.

Die Wallet wird als Account-Scope der APIs verwendet. Eine Wallet-Antwort kann
mehrere Worker enthalten; eine gesonderte, stabile Worker-API ist nicht
belegt. Die Kennung `wallet.worker` ist in DeepSeas Statistikseitenlogik
beobachtet; eine Stratum-/Login-Konvention ist separat zu verifizieren und
stellt keine Gleichsetzung der Wallet mit einem physischen Miner her.
Die stabile Identität lautet daher konzeptionell
`pool + Account-Scope + Worker-ID + explizites lokales Mapping`.

Vor Freigabe sind insbesondere die Einheiten der `statsnap`-Beträge, offizielles
Rate-Limit/SLA, Fehlercodes für unbekannte Wallets, maximales Zeitfenster,
vollständiges Worker-/Blockschema, HTTP-TOS und ein anonymisierter Live-Vertrag
zu bestätigen. Leere Antworten, unbekannte Daten, Fehler, `stale` und eine
tatsächlich gemessene Hashrate von null bleiben getrennt.

Vorgesehene Architektur: vorhandenen Mempool-Provider für Pool-Level
wiederverwenden; getrennten, read-only OCEAN-Worker-Provider mit Home
Assistants `aiohttp`-Session; ein deduplizierter Coordinator pro Wallet;
unabhängige lokale Miner-Coordinatoren; kein Redis, SQLite, Docker, FastAPI
oder DeepSea-Frontend. Vorläufiges Wallet-Polling: 60 s, abhängig von
nachgewiesenen Limits; 10-s-Timeout, höchstens begrenzte Retries,
`Retry-After`-Beachtung und sichtbare Cancellation.

Akzeptanzkriterien der Ergänzung:

- [ ] Jeder genannte OCEAN-Aufruf ist durch Primärquelle oder commit-feste
      Clientstelle belegt; Live-Status ist separat ausgewiesen.
- [ ] Original-OCEAN-API, DeepSea-FastAPI, externe Quellen und lokale
      Berechnungen sind getrennt dokumentiert.
- [ ] Jeder Account-/Worker-Wert besitzt Herkunft, Einheit, Zeitfenster und
      Qualitätsregel.
- [ ] Wallet und Worker werden getrennt modelliert; mehrere Wallets/Worker
      bleiben möglich, Hashrate erzeugt keinen automatischen Match.
- [ ] Unbekannt, leer, `unavailable`, `stale`, `invalid` und gemessene Null
      sind testbar getrennt.
- [ ] 429, 5xx, Timeout, Cancellation, Backoff und Wiederherstellung sind
      offline getestet; keine parallelen Polls derselben Wallet.
- [ ] OCEAN-Ausfall beeinflusst lokale Miner-Daten und M00/M01 nicht.
- [ ] Entity-Einheiten, State Classes, Unique IDs und Diagnostik-Redaction sind
      spezifiziert.
- [ ] Normale CI bleibt offline; optionale Live-Smoke-Tests sind separat.
- [ ] Lizenz-/NOTICE-Pflichten sind vor jeglicher Codeübernahme dokumentiert.
- [ ] Keine produktive Worker-Implementierung wird ohne ausdrückliche
      Freigabe nach bestätigtem Vertrag aktiviert.
```
