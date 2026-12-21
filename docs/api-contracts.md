# API contract policy

No supported miner API has been selected or verified in milestone M00.
Consequently, the project intentionally defines no real endpoint, credential,
request, response, unit, model, or firmware compatibility matrix.

## Synthetic fixtures

During implementation, fixtures may define the smallest response shapes needed
to test normalization, errors, and lifecycle behavior. Every synthetic fixture
must be treated as a **hypothesis**:

- name it clearly as synthetic in the file or test;
- avoid representing it as captured vendor traffic;
- do not include real credentials or user-identifiable values;
- document what behavior is intended to be simulated;
- include negative cases for malformed, partial, stale, and contradictory data;
- tie it to a verification item before the corresponding behavior is released.

Example descriptions should use neutral values and should not imply a real URL,
vendor schema, or supported command.

## Verification requirements

Before a protocol contract is considered supported, contributors must record:

1. manufacturer and product/model;
2. firmware and protocol version, when available;
3. official or independently attributable protocol evidence;
4. exact endpoint, authentication, request, and response behavior;
5. units, ranges, and missing/unknown-value semantics;
6. rate limits, timeout behavior, and safe retry conditions;
7. effects and rollback behavior of every supported command;
8. redaction requirements and secrets involved; and
9. automated tests plus real-hardware observations.

Contradictions between documentation, firmware behavior, and tests block release
until resolved and documented. Tests against synthetic fixtures alone do not
prove device compatibility.

## Normalized contract

The client boundary should expose immutable, typed values to the coordinator.
Vendor field names should not leak into entities. Each normalized value requires
an explicit unit and availability rule. Unknown is distinct from zero.

## Error taxonomy

At minimum, client errors need to distinguish authentication failure,
unreachable endpoint, timeout, malformed payload, unsupported behavior, and
transient device/server failure. Logs must provide diagnostic context without
including authentication material.

## Change control

Protocol contract changes need:

- focused unit tests and regression fixtures;
- release notes for user-visible behavior;
- migration logic if persisted config or entity identity changes; and
- compatibility retesting on affected devices.

Unsupported models and firmware must fail clearly rather than silently relying
on a guessed schema.
