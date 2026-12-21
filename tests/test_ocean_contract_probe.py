"""Offline tests for the optional M02 OCEAN contract probe."""

from pathlib import Path

from tools.ocean_contract_probe import (
    ProbeResponse,
    build_report,
    load_fixture_responses,
    probe_live,
)

FIXTURES = Path(__file__).parent / "fixtures" / "ocean"


def test_synthetic_report_preserves_no_go_and_redacts_identities() -> None:
    report = build_report(
        load_fixture_responses(FIXTURES),
        source="synthetic_fixture",
    )

    assert report["overall_decision"] == "NO_GO_PHASE_B"
    assert report["account_identifier"] == "redacted"
    assert report["worker_identifiers"] == "redacted"
    assert "synthetic-account" not in str(report)
    assert "worker-a" not in str(report)
    assert report["endpoints"]["workers"]["hashrate_windows"] == [
        "1800s",
        "300s",
        "3600s",
        "43200s",
        "600s",
        "60s",
        "86400s",
    ]
    assert (
        report["endpoints"]["workers"]["worker_identity_rule"]
        == "opaque_exact_object_key"
    )


def test_live_probe_reports_schema_without_retaining_wallet_or_worker_id() -> None:
    fixtures = load_fixture_responses(FIXTURES)
    requested_urls = []
    sleeps = []

    def fetch(url: str, timeout: float) -> ProbeResponse:
        requested_urls.append(url)
        if "user_hashrate_full" in url:
            return fixtures["workers"]
        if "statsnap" in url:
            return fixtures["account_stats"]
        return fixtures["account_hashrate"]

    report = probe_live(
        "https://api.example.invalid",
        "private-account/identifier",
        4.0,
        fetch=fetch,
        sleeper=sleeps.append,
    )

    assert all("private-account%2Fidentifier" in url for url in requested_urls)
    assert sleeps == [1.0, 1.0]
    assert "private-account" not in str(report)
    assert "synthetic-account" not in str(report)
    assert report["endpoint_decisions"]["account_hashrate"]["decision"] == (
        "GO_FOR_PHASE_B_REVIEW"
    )
    assert report["overall_decision"] == "NO_GO_PHASE_B"
    assert report["entity_decisions"]["worker_activity"] == "NO_GO"


def test_probe_preserves_rate_limit_and_timeout_evidence() -> None:
    responses = {
        "account_hashrate": ProbeResponse(
            429, {"retry-after": "30"}, None, "http_error"
        ),
        "account_stats": ProbeResponse(0, {}, None, "timeout"),
        "workers": ProbeResponse(
            500, {"cache-control": "no-store"}, None, "http_error"
        ),
    }

    report = build_report(responses, source="live")

    assert report["endpoints"]["account_hashrate"]["headers"]["retry-after"] == "30"
    assert report["endpoints"]["account_hashrate"]["http_status"] == 429
    assert report["endpoints"]["account_stats"]["transport_error"] == "timeout"
    assert report["overall_decision"] == "NO_GO_PHASE_B"


def test_probe_normalizes_untrusted_headers() -> None:
    response = ProbeResponse(
        429,
        {
            "content-type": "application/json; account=private-wallet",
            "retry-after": "private-worker",
            "cache-control": "private-wallet",
        },
        None,
        "http_error",
    )

    report = build_report(
        {
            "account_hashrate": response,
            "account_stats": response,
            "workers": response,
        },
        source="live",
    )

    assert "private-wallet" not in str(report)
    assert "private-worker" not in str(report)
    assert report["endpoints"]["account_hashrate"]["headers"] == {
        "content-type": "application/json",
        "retry-after": "redacted",
        "cache-control": "present",
    }


def test_live_report_requires_terms_review() -> None:
    responses = load_fixture_responses(FIXTURES)

    without_terms = build_report(responses, source="live")
    with_terms = build_report(responses, source="live", terms_reviewed=True)

    assert without_terms["overall_decision"] == "NO_GO_PHASE_B"
    assert with_terms["overall_decision"] == "GO_FOR_PHASE_B_DESIGN_REVIEW"


def test_live_success_does_not_require_error_field() -> None:
    responses = load_fixture_responses(FIXTURES)
    for response in responses.values():
        assert isinstance(response.payload, dict)
        response.payload.pop("error")

    report = build_report(responses, source="live", terms_reviewed=True)

    assert all(
        endpoint["contract_shape_observed"] for endpoint in report["endpoints"].values()
    )
    assert report["assessments"]["data_field_release"] == "PARTIAL_GO"
    assert report["assessments"]["production_activation"] == (
        "BLOCKED_PENDING_ACCEPTANCE"
    )
    assert report["phase_b_enabled"] is True


def test_live_error_is_still_detected_without_result() -> None:
    responses = load_fixture_responses(FIXTURES)
    responses["workers"] = ProbeResponse(200, {}, {"error": "private API failure"})

    report = build_report(responses, source="live", terms_reviewed=True)

    endpoint = report["endpoints"]["workers"]
    assert "api_error_present" in endpoint["envelope_errors"]
    assert endpoint["contract_shape_observed"] is False
    assert "private API failure" not in str(report)


def test_live_numeric_string_snapshot_timestamp_and_null_worker_value() -> None:
    responses = load_fixture_responses(FIXTURES)
    payload = responses["workers"].payload
    assert isinstance(payload, dict)
    result = payload["result"]
    assert isinstance(result, dict)
    result["snap_ts"] = "1737936000"
    workers = result["workers"]
    assert isinstance(workers, dict)
    first = next(iter(workers.values()))
    assert isinstance(first, list)
    first[0]["hashrate_300s"] = None

    report = build_report(responses, source="live", terms_reviewed=True)

    endpoint = report["endpoints"]["workers"]
    assert endpoint["contract_shape_observed"] is True
    assert endpoint["data_fields_releasable"] is False
    assert endpoint["timestamp"] == "unix_seconds"
    assert endpoint["semantic_errors"] == []


def test_probe_rejects_wrong_types_and_redacts_unknown_keys() -> None:
    responses = load_fixture_responses(FIXTURES)
    responses["account_hashrate"] = ProbeResponse(
        200,
        {},
        {
            "result": {
                "hashrate_60s": {},
                "hashrate_3600s": -1,
                "hashrate_86400s": "invalid",
                "active_worker_count": -1,
                "private-wallet": "secret",
                "hashrate_private-wallet": None,
            },
            "error": None,
        },
    )

    report = build_report(
        responses,
        source="live",
        terms_reviewed=True,
    )

    endpoint = report["endpoints"]["account_hashrate"]
    assert endpoint["semantic_errors"]
    assert endpoint["contract_shape_observed"] is False
    assert "private-wallet" not in str(report)
    assert report["overall_decision"] == "NO_GO_PHASE_B"


def test_probe_requires_every_worker_record_to_match() -> None:
    responses = load_fixture_responses(FIXTURES)
    workers = responses["workers"].payload
    assert isinstance(workers, dict)
    result = workers["result"]
    assert isinstance(result, dict)
    worker_map = result["workers"]
    assert isinstance(worker_map, dict)
    worker_map["broken-worker"] = []
    responses["account_stats"] = ProbeResponse(
        200,
        {},
        {
            "result": {
                "unpaid": "",
                "estimated_total_earn_next_block": "0.00001000",
            },
            "error": None,
        },
    )

    report = build_report(responses, source="live", terms_reviewed=True)

    assert report["endpoints"]["workers"]["contract_shape_observed"] is False
    assert report["endpoints"]["account_stats"]["contract_shape_observed"] is False
    assert report["overall_decision"] == "NO_GO_PHASE_B"
