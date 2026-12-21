"""Optional read-only OCEAN JSON contract probe.

This tool is intentionally outside the Home Assistant runtime. Normal tests do
not call OCEAN; live use is opt-in and requires an explicitly supplied wallet.
"""

from __future__ import annotations

import argparse
import json
import os
import re
import ssl
import sys
from collections.abc import Callable, Mapping
from dataclasses import dataclass
from decimal import Decimal, InvalidOperation
from pathlib import Path
from time import sleep
from typing import Any
from urllib.error import HTTPError, URLError
from urllib.parse import quote
from urllib.request import Request, urlopen

DEFAULT_BASE_URL = "https://api.ocean.xyz"
DEFAULT_REQUEST_SPACING_SECONDS = 1.0
MAX_RESPONSE_BYTES = 1_000_000
_ENDPOINTS = (
    ("account_hashrate", "/v1/user_hashrate/{account}"),
    ("account_stats", "/v1/statsnap/{account}"),
    ("workers", "/v1/user_hashrate_full/{account}"),
)
_SCHEMA_FIELDS = frozenset(
    {
        "error",
        "result",
        "hashrate_60s",
        "hashrate_300s",
        "hashrate_600s",
        "hashrate_1800s",
        "hashrate_3600s",
        "hashrate_43200s",
        "hashrate_86400s",
        "active_worker_count",
        "unpaid",
        "estimated_total_earn_next_block",
        "snap_ts",
        "workers",
    }
)
_HASHRATE_FIELD = re.compile(r"^hashrate_([1-9][0-9]*)s$")
_MIN_PLAUSIBLE_UNIX_SECONDS = 1_000_000_000
_MAX_PLAUSIBLE_UNIX_SECONDS = 2_200_000_000


@dataclass(frozen=True, slots=True)
class ProbeResponse:
    """One bounded, privacy-preserving probe response."""

    status: int
    headers: Mapping[str, str]
    payload: object | None
    transport_error: str | None = None


def _fetch_json(url: str, timeout: float) -> ProbeResponse:
    request = Request(  # noqa: S310 - only an HTTPS or explicitly selected URL is used
        url,
        headers={
            "Accept": "application/json",
            "User-Agent": "ha-bhmm-contract-probe/1",
        },
        method="GET",
    )
    context = ssl.create_default_context()
    try:
        with urlopen(request, timeout=timeout, context=context) as response:  # noqa: S310
            raw = response.read(MAX_RESPONSE_BYTES + 1)
            if len(raw) > MAX_RESPONSE_BYTES:
                return ProbeResponse(
                    response.status,
                    _safe_headers(response.headers),
                    None,
                    "response_too_large",
                )
            try:
                payload = json.loads(raw)
            except (UnicodeDecodeError, json.JSONDecodeError):
                return ProbeResponse(
                    response.status,
                    _safe_headers(response.headers),
                    None,
                    "invalid_json",
                )
            return ProbeResponse(
                response.status, _safe_headers(response.headers), payload
            )
    except HTTPError as err:
        return ProbeResponse(err.code, _safe_headers(err.headers), None, "http_error")
    except TimeoutError:
        return ProbeResponse(0, {}, None, "timeout")
    except (OSError, URLError):
        return ProbeResponse(0, {}, None, "connection_error")


def _safe_headers(headers: Mapping[str, str]) -> dict[str, str]:
    safe = {}
    content_type = headers.get("content-type")
    if content_type is not None:
        media_type = content_type.partition(";")[0].strip().lower()
        safe["content-type"] = (
            media_type
            if media_type in {"application/json", "text/json"}
            else "redacted"
        )
    retry_after = headers.get("retry-after")
    if retry_after is not None:
        safe["retry-after"] = (
            retry_after if retry_after.strip().isdigit() else "redacted"
        )
    if headers.get("cache-control") is not None:
        safe["cache-control"] = "present"
    return safe


def _shape(value: object) -> object:
    if value is None:
        return "null"
    if isinstance(value, bool):
        return "boolean"
    if isinstance(value, str):
        return "string"
    if isinstance(value, int):
        return "integer"
    if isinstance(value, float):
        return "number"
    if isinstance(value, list):
        return {"array_item": _shape(value[0])} if value else "empty_array"
    if isinstance(value, dict):
        if "workers" in value and isinstance(value["workers"], dict):
            workers = value["workers"]
            worker_shapes = [_shape(record) for record in workers.values()][:1]
            shape = {
                key: _shape(item)
                for key, item in value.items()
                if key != "workers" and key in _SCHEMA_FIELDS
            }
            additional = len(value) - len(shape) - 1
            if additional:
                shape["additional_field_count"] = additional
            shape["workers"] = {
                "container": "object",
                "worker_count": len(workers),
                "record_shape": worker_shapes[0] if worker_shapes else "empty",
            }
            return shape
        shape = {
            str(key): _shape(item)
            for key, item in value.items()
            if key in _SCHEMA_FIELDS
        }
        additional = len(value) - len(shape)
        if additional:
            shape["additional_field_count"] = additional
        return shape
    return type(value).__name__


def _result(payload: object) -> tuple[dict[str, Any] | None, list[str]]:
    if not isinstance(payload, dict):
        return None, ["envelope_not_object"]
    result = payload.get("result")
    errors = []
    if payload.get("error") not in (None, False, ""):
        errors.append("api_error_present")
    if not isinstance(result, dict):
        errors.append("result_not_object")
        return None, errors
    return result, errors


def _decimal_value(value: object) -> Decimal | None:
    if value is None or value == "":
        return None
    if isinstance(value, bool):
        raise ValueError
    number = Decimal(str(value))
    if not number.is_finite() or number < 0:
        raise ValueError
    return number


def _semantic_errors(name: str, result: dict[str, Any] | None) -> list[str]:
    if result is None:
        return ["result_not_object"]
    errors: list[str] = []
    try:
        if name == "account_hashrate":
            for field in _hashrate_fields(result):
                if result.get(field) is not None and (
                    _decimal_value(result.get(field)) is None
                ):
                    errors.append(f"{field}_invalid")
            count = result.get("active_worker_count")
            if count is not None and (
                isinstance(count, bool) or not isinstance(count, int) or count < 0
            ):
                errors.append("active_worker_count_invalid")
        elif name == "account_stats":
            estimate = result.get("estimated_total_earn_next_block")
            if (
                not isinstance(result.get("unpaid"), str)
                or _decimal_value(result.get("unpaid")) is None
            ):
                errors.append("unpaid_invalid")
            if not isinstance(estimate, str) or _decimal_value(estimate) is None:
                errors.append("estimated_total_earn_next_block_invalid")
        else:
            snap_ts = _decimal_value(result.get("snap_ts"))
            if (
                snap_ts is None
                or snap_ts % 1
                or not _MIN_PLAUSIBLE_UNIX_SECONDS
                <= snap_ts
                <= _MAX_PLAUSIBLE_UNIX_SECONDS
            ):
                errors.append("snap_ts_invalid")
            workers = result.get("workers")
            if not isinstance(workers, dict):
                errors.append("workers_invalid")
            elif workers:
                for worker_id, worker_records in workers.items():
                    if not isinstance(worker_id, str) or not worker_id.strip():
                        errors.append("worker_id_invalid")
                    if (
                        not isinstance(worker_records, list)
                        or len(worker_records) != 1
                        or not isinstance(worker_records[0], dict)
                    ):
                        errors.append("worker_record_invalid")
                        continue
                    record = worker_records[0]
                    fields = _hashrate_fields(record)
                    if not fields or any(
                        record.get(field) is not None
                        and _decimal_value(record.get(field)) is None
                        for field in fields
                    ):
                        errors.append("worker_record_invalid")
    except (InvalidOperation, TypeError, ValueError):
        errors.append("numeric_contract_invalid")
    return errors


def _hashrate_fields(value: Mapping[str, object]) -> tuple[str, ...]:
    """Return every observed, syntactically valid hashrate window."""
    return tuple(
        sorted(
            (key for key in value if _HASHRATE_FIELD.fullmatch(key)),
            key=lambda key: int(_HASHRATE_FIELD.fullmatch(key).group(1)),
        )
    )


def analyze_response(name: str, response: ProbeResponse) -> dict[str, object]:
    """Analyze one response without retaining values or identifiers."""
    result, envelope_errors = _result(response.payload)
    expected = {
        "account_hashrate": (
            "hashrate_60s",
            "hashrate_3600s",
            "hashrate_86400s",
            "active_worker_count",
        ),
        "account_stats": (
            "unpaid",
            "estimated_total_earn_next_block",
        ),
        "workers": ("snap_ts", "workers"),
    }[name]
    schema = _shape(response.payload) if response.payload is not None else None
    missing = [field for field in expected if result is None or field not in result]
    window_source = result
    worker_container = "not_observed"
    if name == "workers" and result is not None:
        workers = result.get("workers")
        if isinstance(workers, dict):
            worker_container = "object"
            records = next(iter(workers.values()), None)
            if isinstance(records, list) and records and isinstance(records[0], dict):
                window_source = records[0]
    hashrate_windows = (
        sorted(
            key.removeprefix("hashrate_")
            for key in window_source
            if _HASHRATE_FIELD.fullmatch(key)
        )
        if isinstance(window_source, dict)
        else []
    )
    result_fields = _shape(result) if result is not None else None
    semantic_errors = _semantic_errors(name, result)
    observed = (
        response.status == 200
        and not response.transport_error
        and not (envelope_errors or missing or semantic_errors)
    )
    return {
        "http_status": response.status,
        "headers": _safe_headers(response.headers),
        "transport_error": response.transport_error,
        "envelope_errors": envelope_errors,
        "missing_expected_fields": missing,
        "semantic_errors": semantic_errors,
        "schema": schema,
        "result_fields": result_fields,
        "hashrate_windows": hashrate_windows,
        "null_fields": (
            sorted(
                key
                for key, value in result.items()
                if key in _SCHEMA_FIELDS and value is None
            )
            if result is not None
            else []
        ),
        "worker_container": worker_container,
        "worker_identity_rule": (
            "opaque_exact_object_key"
            if worker_container == "object"
            else "not_observed"
        ),
        "timestamp": (
            "unix_seconds"
            if result is not None
            and (
                isinstance(result.get("snap_ts"), (int, float))
                or (
                    isinstance(result.get("snap_ts"), str)
                    and result["snap_ts"].isdigit()
                )
            )
            else "not_observed"
        ),
        "amount_fields": (
            ["unpaid", "estimated_total_earn_next_block"]
            if name == "account_stats" and result is not None
            else []
        ),
        "amount_unit": (
            "unconfirmed_decimal_amount"
            if name == "account_stats"
            and result is not None
            and isinstance(result.get("unpaid"), str)
            else "not_observed"
        ),
        "contract_shape_observed": observed,
        "data_fields_releasable": (
            observed
            and all(
                value is not None
                for field, value in (window_source or {}).items()
                if _HASHRATE_FIELD.fullmatch(field)
            )
            and (
                name != "account_hashrate"
                or result is not None
                and result.get("active_worker_count") is not None
            )
        ),
    }


def build_report(
    responses: Mapping[str, ProbeResponse],
    *,
    source: str,
    base_url: str = DEFAULT_BASE_URL,
    terms_reviewed: bool = False,
) -> dict[str, object]:
    """Build a machine-readable report without account or worker values."""
    endpoints = {
        name: analyze_response(name, responses[name]) for name, _ in _ENDPOINTS
    }
    live = source == "live"
    endpoint_decisions = {
        name: {
            "decision": (
                "GO_FOR_PHASE_B_REVIEW"
                if live and endpoints[name]["contract_shape_observed"]
                else "NO_GO"
            ),
            "reason": (
                "One bounded live response matched the currently implemented shape."
                if live and endpoints[name]["contract_shape_observed"]
                else (
                    "Live contract evidence is missing."
                    if not live
                    else "The live response did not match the required contract shape."
                )
            ),
        }
        for name, _ in _ENDPOINTS
    }
    entity_decisions = {
        "account_hashrate": endpoint_decisions["account_hashrate"]["decision"],
        "active_worker_count": endpoint_decisions["account_hashrate"]["decision"],
        "unpaid_balance": endpoint_decisions["account_stats"]["decision"],
        "worker_hashrate": endpoint_decisions["workers"]["decision"],
        "worker_activity": "NO_GO",
        "paid_to_date": "NO_GO",
        "shares": "NO_GO",
        "payout_history": "NO_GO",
    }
    production_go = (
        live
        and terms_reviewed
        and all(
            item["decision"] == "GO_FOR_PHASE_B_REVIEW"
            for item in endpoint_decisions.values()
        )
    )
    return {
        "report_version": 1,
        "source": source,
        "base_url": "configured_endpoint_redacted" if live else "not_contacted",
        "account_identifier": "redacted",
        "worker_identifiers": "redacted",
        "endpoints": endpoints,
        "endpoint_decisions": endpoint_decisions,
        "entity_decisions": entity_decisions,
        "terms_reviewed": terms_reviewed,
        "overall_decision": (
            "GO_FOR_PHASE_B_DESIGN_REVIEW" if production_go else "NO_GO_PHASE_B"
        ),
        "assessments": {
            "schema_compatibility": (
                "GO"
                if all(
                    endpoint["contract_shape_observed"]
                    for endpoint in endpoints.values()
                )
                else "NO_GO"
            ),
            "data_field_release": (
                "PARTIAL_GO"
                if live
                and all(
                    endpoints[name]["data_fields_releasable"]
                    for name in ("account_hashrate", "workers")
                )
                else "NO_GO"
            ),
            "usage_terms": "REVIEWED" if terms_reviewed else "PENDING",
            "production_activation": "BLOCKED_PENDING_ACCEPTANCE",
        },
        "phase_b_enabled": live
        and all(
            endpoints[name]["data_fields_releasable"]
            for name in ("account_hashrate", "workers")
        ),
        "privacy": {
            "raw_wallet": False,
            "raw_worker_ids": False,
            "raw_response_body": False,
            "raw_headers": False,
        },
    }


def probe_live(
    base_url: str,
    wallet: str,
    timeout: float,
    terms_reviewed: bool = False,
    fetch: Callable[[str, float], ProbeResponse] = _fetch_json,
    sleeper: Callable[[float], None] = sleep,
) -> dict[str, object]:
    """Probe each endpoint once with an explicitly supplied account identifier."""
    if not wallet or wallet != wallet.strip():
        raise ValueError("wallet must be non-empty and trimmed")
    encoded = quote(wallet, safe="")
    responses = {}
    for index, (name, path) in enumerate(_ENDPOINTS):
        if index:
            sleeper(DEFAULT_REQUEST_SPACING_SECONDS)
        responses[name] = fetch(
            f"{base_url.rstrip('/')}{path.format(account=encoded)}",
            timeout,
        )
    return build_report(
        responses,
        source="live",
        base_url=base_url,
        terms_reviewed=terms_reviewed,
    )


def load_fixture_responses(directory: Path) -> dict[str, ProbeResponse]:
    """Load the repository's explicitly synthetic fixtures."""
    fixture_names = {
        "account_hashrate": "account_hashrate.json",
        "account_stats": "account_stats.json",
        "workers": "workers.json",
    }
    return {
        name: ProbeResponse(
            200,
            {"content-type": "application/json"},
            json.loads((directory / filename).read_text()),
        )
        for name, filename in fixture_names.items()
    }


def main(argv: list[str] | None = None) -> int:
    """Run a synthetic analysis or one explicit live probe set."""
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument(
        "--fixtures",
        type=Path,
        help="Analyze synthetic fixtures without network access",
    )
    parser.add_argument("--wallet", default=os.environ.get("OCEAN_TEST_WALLET"))
    parser.add_argument("--base-url", default=DEFAULT_BASE_URL)
    parser.add_argument("--timeout", type=float, default=10.0)
    parser.add_argument(
        "--terms-reviewed",
        action="store_true",
        help="Set only after reviewing current OCEAN usage terms separately",
    )
    parser.add_argument("--output", type=Path)
    args = parser.parse_args(argv)
    try:
        if args.fixtures:
            report = build_report(
                load_fixture_responses(args.fixtures),
                source="synthetic_fixture",
                terms_reviewed=args.terms_reviewed,
            )
        elif args.wallet:
            report = probe_live(
                args.base_url,
                args.wallet,
                args.timeout,
                args.terms_reviewed,
            )
        else:
            parser.error("provide --fixtures or --wallet/OCEAN_TEST_WALLET")
            return 2
    except (OSError, ValueError, json.JSONDecodeError) as err:
        print(f"probe configuration failed: {type(err).__name__}", file=sys.stderr)
        return 2
    rendered = json.dumps(report, indent=2, sort_keys=True) + "\n"
    if args.output:
        args.output.parent.mkdir(parents=True, exist_ok=True)
        args.output.write_text(rendered)
    else:
        print(rendered, end="")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
