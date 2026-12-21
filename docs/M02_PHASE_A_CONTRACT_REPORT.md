# M02 Phase A: OCEAN-Vertragsbericht

## Entscheidung

**NO-GO für Phase B.** Die vorhandenen Offline-Adapter, Parser und Tests bilden
eine belastbare synthetische Grundlage. Eine Produktfreigabe für Account- oder
Worker-Entities ist jedoch nicht zulässig, weil in der Validierungsumgebung
weder der Live-OCEAN-Host noch die Nutzungsbedingungen erreichbar waren. Es
wurde außerdem keine reale, anonymisierbare Test-Wallet bereitgestellt.

Der maschinenlesbare, aus synthetischen Fixtures erzeugte Bericht liegt unter
[`reports/M02_OCEAN_CONTRACT_REPORT.json`](reports/M02_OCEAN_CONTRACT_REPORT.json).
Er enthält weder vollständige Wallet-Adressen noch Workerkennungen,
Antwortwerte oder rohe Antwortkörper.

## Prüfumfang und Evidenzklassen

- **OCEAN-MDK:** commit-feste, offizielle Client-Implementierung als
  Quellcodebeleg für die drei JSON-Endpunkte, das `{error, result}`-Envelope,
  Hashrate-Fenster und mindestens 1.000 ms Abstand zwischen Aufrufen.
- **DeepSea:** commit-feste Analyse eines Drittanbieter-Clients; bestätigt
  Endpunktpfade, aber kein offizielles API-Versprechen.
- **`johnny9/ocean-xyz-account`:** commit `8d782fc5d13f31ee8ed0645aa3eeaa6efbe5f0cd`
  verwendet ausschließlich einen `POST` auf
  `https://ocean.xyz/data/csv/{account}/earnings` und parst Earnings-CSV-Spalten
  (`Time`, `Block`, `Share Log %`, `Share Count`, `Earnings (BTC)` und
  `Pool Fees (BTC)`). Das Projekt bestätigt damit keinen der drei JSON-Endpunkte,
  keine Worker-Identität, keine Hashrate und keine JSON-Fehlerbehandlung.
  Seine `f64`-Betragsdarstellung ist für die vorhandene ganzzahlige
  Satoshi-Konvertierung ungeeignet. Das Repository enthielt zudem keine
  nachweisbare Lizenzdatei, daher wurde kein Code übernommen.
- **Synthetische Fixtures:** belegen ausschließlich Parser-, Typ-, Einheiten-,
  Redaktions- und Fehlerbehandlung. Sie sind keine Live-Kompatibilitäts- oder
  Schema-Stabilitätsaussage.
- **Live:** nicht verifiziert; DNS-Auflösung des OCEAN-Hosts schlug in der
  Prüfungsumgebung fehl.

Die Analyse der externen Quellen ist zusätzlich historisch und mit konkreten
Verweisen in
[M02_OCEAN_ISSUE_SUPPLEMENT.md](M02_OCEAN_ISSUE_SUPPLEMENT.md) beschrieben.

## Endpunktentscheidungen

| Endpunkt | Quellcodebeleg | Synthetischer Test | Live | Entscheidung |
| --- | --- | --- | --- | --- |
| `GET /v1/user_hashrate/{account}` | MDK vorhanden | positiv | nicht durchgeführt | **NO-GO** |
| `GET /v1/statsnap/{account}` | MDK vorhanden | positiv | nicht durchgeführt | **NO-GO** |
| `GET /v1/user_hashrate_full/{account}` | MDK vorhanden | positiv | nicht durchgeführt | **NO-GO** |
| `POST /data/csv/{account}/earnings` | nur Drittanbieter | kein Produktionsvertrag | nicht durchgeführt | **NO-GO** |

Für die JSON-Endpunkte bleiben insbesondere HTTP-Statusverteilung,
`Retry-After`, reale Rate-Limits, Timeouts, leere Antworten, reale Nullwerte,
zusätzliche Antwortfelder und reale Unix-Zeitstempel blockiert. Die Implementierung
erhält kein stilles HTML- oder CSV-Fallback.

## Entity-Entscheidungen

| Entity/Feld | Entscheidung | Grund |
| --- | --- | --- |
| Account-Hashrate, 60-s-Fenster | **NO-GO** | nur synthetisch und quellcodegestützt |
| Aktive Workeranzahl | **NO-GO** | keine reale Zählersemantik |
| Unpaid-Betrag in Satoshi | **NO-GO** | BTC-Dezimalquelle nicht live bestätigt |
| Worker-Hashrate, 60-s-Fenster | **NO-GO** | keine Live-Workerantwort |
| Worker-Aktivität aus 10-min-Hashrate | **NO-GO** | lediglich MDK-Heuristik, kein Statusvertrag |
| Paid-to-date, Shares, Payout-Historie | **NO-GO** | kein bestätigter Vertragsumfang |

Fehlende Werte bleiben `unavailable` beziehungsweise `unknown`; eine gemessene
Null wird nicht mit unbekannten Daten gleichgesetzt. Unbestätigte Beträge,
Shares und Statusfelder werden nicht als Home-Assistant-Entities aktiviert.

## Optionales Read-only-Prüfwerkzeug

Das Werkzeug arbeitet außerhalb des Home-Assistant-Runtime-Pfads. Der
Normalbetrieb und die normale CI führen keine Live-Anfrage aus.

Synthetische Analyse:

```bash
python tools/ocean_contract_probe.py \
  --fixtures tests/fixtures/ocean \
  --output /tmp/ocean-contract-report.json
```

Expliziter Live-Versuch:

```bash
export OCEAN_TEST_WALLET='<eigene Test-Wallet>'
python tools/ocean_contract_probe.py \
  --output /tmp/ocean-contract-report.json
```

Alternativ kann `--wallet` verwendet werden. `--terms-reviewed` darf erst nach
separater Prüfung der aktuellen Nutzungsbedingungen gesetzt werden. Das Tool
ruft jeden Endpunkt höchstens einmal auf, serialisiert keine ID in den Report,
speichert weder Rohkörper noch Wallet-/Workerwerte und enthält keinen HTML- oder
CSV-Fallback. HTTP 429, `Retry-After`, Timeouts und andere Transportfehler werden
als maschinenlesbarer Zustand berichtet.

## Freigabekriterium für Phase B

Phase B darf erst nach einer separaten Freigabe beginnen, wenn alle folgenden
Punkte erfüllt sind:

1. eine vom Betreiber bereitgestellte Test-Wallet wurde live geprüft;
2. Status, Envelope, Datentypen, Einheiten, Fenster, Zeitstempel, Nullwerte,
   leere Antworten und 429-/Timeout-Verhalten sind erfasst;
3. Wallet- und Workerkennungen sind in allen Artefakten anonymisiert;
4. OCEAN-Nutzungsbedingungen und die geplante Polling-Häufigkeit wurden geprüft;
5. je Endpunkt und Entity liegt eine dokumentierte Go-Entscheidung vor; und
6. die bestehende Trennung der M00-, M01- und lokalen Miner-Pfade bleibt
   unverändert.

Bis dahin ist `phase_b_enabled` im Contract-Report `false`; der vorhandene
OCEAN-Account-/Worker-Adapter bleibt vom Home-Assistant-Polling getrennt.

## Phase-B-Folgeentscheidung

Die in diesem Phase-A-Bericht enthaltene Entscheidung wurde für die
Implementierungsarbeiten durch Issue #19 und den datenschutzbereinigten
Live-Bericht teilweise überholt. Dieser belegte HTTP 200 für
`user_hashrate`, `user_hashrate_full` und `statsnap`, sieben beobachtete
Hashrate-Fenster sowie numerische Snapshot-Zeitstempel. Die
`error`-Eigenschaft war in erfolgreichen Antworten nicht verpflichtend.

Freigegeben sind deshalb ausschließlich die bestätigten Hashrate- und
Workerfelder. `statsnap.unpaid` bleibt wegen einer nicht unabhängig bestätigten
Betragseinheit blockiert; ebenso Shares, Payout-Historien, Best-Share,
Lightning-Daten und jede Schreibfunktion. Nutzungsbedingungen und produktive
Aktivierung erfordern weiterhin eine separate Entscheidung. Die zuvor in den
Issues #11 und #17 festgelegten Sicherheits-, Datenschutz- und Evidenzanforderungen
werden dadurch nicht abgeschwächt.
