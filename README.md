# Bitcoin Home Mining Manager

Bitcoin Home Mining Manager is a planned custom integration for [Home
Assistant](https://www.home-assistant.io/) that aims to coordinate Bitcoin
mining equipment in a home environment. The repository is currently in its
foundation milestone: this version contains project, contribution, and
automation metadata only. It does **not** yet contain an installable Home
Assistant integration.

## Compatibility targets

- Home Assistant **2024.12.0 or newer**
- Python **3.13 or newer**

These are project targets, not a compatibility guarantee. Actual Home Assistant
support must be confirmed by tests against each supported release and by
installing the completed integration in Home Assistant.

## Scope

The intended integration may eventually provide device discovery, monitoring,
and managed controls for compatible miners. No vendor, endpoint, authentication
method, response schema, or control command is assumed at this stage. Any API
fixtures included during development are synthetic contracts for local tests;
they do not claim to represent a real device and must be verified against real
hardware and vendor documentation.

See [the architecture notes](docs/architecture.md) and
[API contract policy](docs/api-contracts.md) for the implementation boundaries.

## Status

- [x] Project documentation and repository policy
- [x] Development and contribution workflow
- [ ] Verified device protocol
- [ ] Home Assistant config flow
- [ ] Entities and services
- [ ] End-to-end compatibility testing

Until the config flow and integration package exist, there is nothing to
install through HACS or Home Assistant.

## Development

Python 3.13 is required. A test environment can be prepared with:

```bash
python -m venv .venv
. .venv/bin/activate
python -m pip install --upgrade pip
python -m pip install -e '.[test]'
```

Run the available checks with:

```bash
ruff check .
ruff format --check .
pytest
```

In the current documentation-only milestone, no tests exist yet, so the test
step is skipped by CI. Once `tests/` is added, pytest will exercise it. Refer to
[docs/development.md](docs/development.md) before contributing.

## Safety

Mining equipment can draw substantial power and produce considerable heat.
The integration must never bypass electrical, fire, ventilation, firmware, or
manufacturer safeguards. Control behavior needs conservative defaults,
explicit user intent, failure handling, and hardware validation. Fail closed:
unknown states must not be interpreted as permission to energize equipment.

## Releases and compatibility

Planned changes are tracked in [CHANGELOG.md](CHANGELOG.md). Home Assistant
versions listed as supported in a release have to be backed by the corresponding
automated and hardware validation evidence.

## License

Licensed under the [MIT License](LICENSE).
