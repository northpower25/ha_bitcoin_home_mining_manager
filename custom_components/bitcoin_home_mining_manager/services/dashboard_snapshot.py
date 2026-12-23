"""Build privacy-safe dashboard snapshots from loaded coordinators."""

from __future__ import annotations

from datetime import UTC, datetime
from decimal import Decimal
from typing import TYPE_CHECKING, Any

from homeassistant.core import HomeAssistant
from homeassistant.helpers import entity_registry as er

from ..const import CORE_SCHEMA_VERSION, DOMAIN
from ..models import DataQuality, MinerConnectionState
from ..models.dashboard import (
    DashboardAlert,
    DashboardCapabilitySet,
    DashboardDataQuality,
    DashboardFleet,
    DashboardSnapshot,
    EnergyDashboardSnapshot,
    MinerDashboardSnapshot,
    NetworkDashboardSnapshot,
    PoolDashboardSnapshot,
    dashboard_json,
)

if TYPE_CHECKING:
    from homeassistant.helpers.update_coordinator import DataUpdateCoordinator

    from .. import (
        EnergyRuntimeData,
        IntegrationData,
        MempoolRuntimeData,
        OceanRuntimeData,
        RuntimeData,
    )


def build_dashboard_snapshot(
    hass: HomeAssistant, *, now: datetime | None = None
) -> DashboardSnapshot:
    """Project the current coordinator cache; never call a provider."""
    from .. import EnergyRuntimeData, MempoolRuntimeData, OceanRuntimeData, RuntimeData

    integration: IntegrationData | None = hass.data.get(DOMAIN)
    generated_at = (now or datetime.now(UTC)).astimezone(UTC)
    runtimes = list(integration.entries.values()) if integration is not None else []
    miner_runtimes = list(
        {
            runtime.coordinator.expected_miner_id: runtime
            for runtime in runtimes
            if isinstance(runtime, RuntimeData)
        }.values()
    )
    pool_runtimes = _unique_runtimes(runtimes, OceanRuntimeData)
    network_runtimes = _unique_runtimes(runtimes, MempoolRuntimeData)
    energy_runtimes = _unique_runtimes(runtimes, EnergyRuntimeData)
    mappings = integration.mappings.mappings if integration is not None else ()

    miners = tuple(
        _miner(hass, runtime, mappings, generated_at) for runtime in miner_runtimes
    )
    pools = tuple(
        _pool(hass, runtime, mappings, generated_at) for runtime in pool_runtimes
    )
    network = tuple(
        _network(hass, runtime, generated_at) for runtime in network_runtimes
    )
    energy = tuple(_energy(hass, runtime, generated_at) for runtime in energy_runtimes)
    available_miners = any(miner.available for miner in miners)
    available_pools = any(pool.available for pool in pools)
    available_network = any(item.available for item in network)
    available_energy = any(item.available for item in energy)

    return DashboardSnapshot(
        schema_version=CORE_SCHEMA_VERSION,
        generated_at=generated_at,
        capabilities=DashboardCapabilitySet(
            miners_configured=bool(miner_runtimes),
            miners_available=available_miners,
            pools_configured=bool(pool_runtimes),
            pools_available=available_pools,
            network_configured=bool(network_runtimes),
            network_available=available_network,
            energy_configured=bool(energy_runtimes),
            energy_available=available_energy,
        ),
        fleet=_fleet(miner_runtimes, miners),
        miners=miners,
        pools=pools,
        network=network,
        energy=energy,
        alerts=_alerts(miners, pools, network, energy),
    )


def dashboard_coordinators(hass: HomeAssistant) -> tuple[DataUpdateCoordinator, ...]:
    """Return every loaded coordinator that can invalidate a dashboard."""
    integration = hass.data.get(DOMAIN)
    if integration is None:
        return ()
    coordinators: list[DataUpdateCoordinator] = []
    for runtime in integration.entries.values():
        from .. import (
            EnergyRuntimeData,
            MempoolRuntimeData,
            OceanRuntimeData,
            RuntimeData,
        )

        if isinstance(runtime, RuntimeData):
            coordinators.append(runtime.coordinator)
        elif isinstance(runtime, MempoolRuntimeData):
            coordinators.extend((runtime.prices, runtime.network, runtime.difficulty))
        elif isinstance(runtime, OceanRuntimeData):
            coordinators.extend(
                coordinator
                for coordinator in (
                    runtime.info,
                    runtime.blocks,
                    runtime.history,
                    runtime.account,
                )
                if coordinator is not None
            )
        elif isinstance(runtime, EnergyRuntimeData):
            coordinators.append(runtime.coordinator)
    return tuple(dict.fromkeys(coordinators))


def _unique_runtimes(runtimes: list[Any], runtime_type: type[Any]) -> list[Any]:
    unique: dict[int, Any] = {}
    for runtime in runtimes:
        if isinstance(runtime, runtime_type):
            unique.setdefault(id(runtime), runtime)
    return list(unique.values())


def _fleet(
    runtimes: list[RuntimeData], miners: tuple[MinerDashboardSnapshot, ...]
) -> DashboardFleet:
    snapshots = [
        runtime.coordinator.data
        for runtime in runtimes
        if runtime.coordinator.data is not None
    ]
    hashrate = Decimal(0)
    power = Decimal(0)
    hashrate_count = 0
    power_count = 0
    paired_count = 0
    for snapshot in snapshots:
        valid_hashrate = _valid_number(snapshot.hashrate, "H/s")
        valid_power = _valid_number(snapshot.power, "W")
        if valid_hashrate is not None:
            hashrate += valid_hashrate
            hashrate_count += 1
        if valid_power is not None:
            power += valid_power
            power_count += 1
        if valid_hashrate is not None and valid_power is not None:
            paired_count += 1
    complete = bool(miners) and hashrate_count == power_count == len(miners)
    quality = (
        DashboardDataQuality.STALE
        if any(miner.quality is DashboardDataQuality.STALE for miner in miners)
        else DashboardDataQuality.VALID
        if complete
        else DashboardDataQuality.UNAVAILABLE
    )
    efficiency = (
        power * Decimal(1_000_000_000_000) / hashrate
        if complete and paired_count == len(miners) and hashrate > 0
        else None
    )
    online = sum(
        miner.connection_state == MinerConnectionState.ONLINE for miner in miners
    )
    offline = sum(
        miner.connection_state == MinerConnectionState.OFFLINE for miner in miners
    )
    return DashboardFleet(
        total=len(miners),
        online=online,
        offline=offline,
        unknown=len(miners) - online - offline,
        hashrate_hs=hashrate if hashrate_count else None,
        power_w=power if power_count else None,
        efficiency_j_per_th=efficiency,
        quality=quality,
    )


def _miner(
    hass: HomeAssistant,
    runtime: RuntimeData,
    mappings: tuple[Any, ...],
    now: datetime,
) -> MinerDashboardSnapshot:
    coordinator = runtime.coordinator
    snapshot = coordinator.data
    miner_id = (
        snapshot.identity.miner_id
        if snapshot is not None
        else coordinator.expected_miner_id
    )
    mapping = next(
        (
            item
            for item in mappings
            if item.miner_id == miner_id and item.status.value != "conflict"
        ),
        None,
    )
    if snapshot is None:
        return MinerDashboardSnapshot(
            miner_id=miner_id,
            manufacturer=None,
            model=None,
            firmware_family=None,
            firmware_version=None,
            connection_state=MinerConnectionState.UNKNOWN,
            available=False,
            observed_at=None,
            data_age_seconds=None,
            quality=DashboardDataQuality.UNAVAILABLE,
            pool_id=mapping.pool_id if mapping is not None else None,
            worker_id=mapping.worker_id if mapping is not None else None,
            worker_mapping_status=(
                mapping.status.value if mapping is not None else None
            ),
            measurements=(),
            counters=(),
            history_entities={},
            uptime_seconds=None,
            best_difficulty=None,
        )
    observed_at = snapshot.observed_at.astimezone(UTC)
    quality = (
        DashboardDataQuality.STALE
        if not coordinator.last_update_success
        else DashboardDataQuality.VALID
    )
    return MinerDashboardSnapshot(
        miner_id=snapshot.identity.miner_id,
        manufacturer=snapshot.identity.manufacturer,
        model=snapshot.identity.model,
        firmware_family=snapshot.identity.firmware_family,
        firmware_version=snapshot.identity.firmware_version,
        connection_state=snapshot.connection_state,
        available=coordinator.last_update_success,
        observed_at=observed_at,
        data_age_seconds=_age_seconds(now, observed_at),
        quality=quality,
        pool_id=mapping.pool_id if mapping is not None else None,
        worker_id=mapping.worker_id if mapping is not None else None,
        worker_mapping_status=mapping.status.value if mapping is not None else None,
        measurements=tuple(
            (name, _measurement(getattr(snapshot, name)))
            for name in (
                "hashrate",
                "hashrate_1m",
                "hashrate_10m",
                "hashrate_1h",
                "hashrate_1d",
                "power",
                "chip_temperature",
                "vr_temperature",
                "fan_speed",
                "frequency",
                "voltage",
                "current",
            )
        )
        + (("efficiency_j_th", _efficiency(snapshot)),),
        counters=(
            ("accepted_shares", snapshot.accepted_shares),
            ("rejected_shares", snapshot.rejected_shares),
            ("uptime_seconds", snapshot.uptime_seconds),
            ("found_blocks", snapshot.found_blocks),
            ("total_found_blocks", snapshot.total_found_blocks),
            ("best_difficulty", snapshot.best_difficulty),
        ),
        history_entities=_miner_history_entities(hass, snapshot.identity.miner_id),
        uptime_seconds=snapshot.uptime_seconds,
        best_difficulty=snapshot.best_difficulty,
    )


def _miner_history_entities(hass: HomeAssistant, miner_id: str) -> dict[str, str]:
    """Resolve integration-owned entities without guessing generated IDs."""
    entity_keys = {
        "hashrate": "hashrate",
        "hashrate_1m": "hashrate_1m",
        "hashrate_10m": "hashrate_10m",
        "hashrate_1h": "hashrate_1h",
        "hashrate_1d": "hashrate_1d",
        "power": "power",
        "chip_temperature": "chip_temperature",
        "vr_temperature": "vr_temperature",
        "fan_speed": "fan_speed",
        "fan_speed_percent": "fan_speed_percent",
        "fan_rpm": "fan_rpm",
        "fan_speed_2_percent": "fan_speed_2_percent",
        "fan_rpm_2": "fan_rpm_2",
        "frequency": "frequency",
        "voltage": "voltage",
        "current": "current",
        "core_voltage": "core_voltage",
        "core_voltage_actual": "core_voltage_actual",
        "accepted_shares": "accepted_shares",
        "rejected_shares": "rejected_shares",
        "uptime_seconds": "uptime",
        "found_blocks": "found_blocks",
        "total_found_blocks": "total_found_blocks",
        "best_difficulty": "best_difficulty",
    }
    return {
        key: entity_id
        for key, unique_id_key in entity_keys.items()
        if (
            entity_id := _history_entity_id(
                hass, f"{miner_id}:{unique_id_key}"
            )
        )
        is not None
    }


def _history_entity_id(hass: HomeAssistant, unique_id: str) -> str | None:
    """Resolve an integration-owned sensor without guessing its generated ID."""
    return er.async_get(hass).async_get_entity_id("sensor", DOMAIN, unique_id)


def _efficiency(snapshot: Any) -> dict[str, Any] | None:
    """Derive miner efficiency only when both normalized inputs are valid."""
    hashrate = _valid_number(snapshot.hashrate, "H/s")
    power = _valid_number(snapshot.power, "W")
    if hashrate is None or power is None or hashrate <= 0:
        return None
    return dashboard_json(
        {
            "value": power * Decimal(1_000_000_000_000) / hashrate,
            "unit": "J/TH",
            "quality": DataQuality.VALID.value,
            "observed_at": max(
                snapshot.hashrate.observed_at, snapshot.power.observed_at
            ),
            "window_seconds": None,
        }
    )


def _pool(
    hass: HomeAssistant,
    runtime: OceanRuntimeData,
    mappings: tuple[Any, ...],
    now: datetime,
) -> PoolDashboardSnapshot:
    info = runtime.info.data
    history = runtime.history.data
    account_data = runtime.account.data if runtime.account is not None else None
    observed_at = info.observed_at if info is not None else None
    available = runtime.info.last_update_success and info is not None
    workers = []
    for worker in account_data.workers if account_data is not None else ():
        mapped = next(
            (
                mapping
                for mapping in mappings
                if mapping.pool_id == worker.pool_id
                and mapping.worker_id == worker.worker_id
            ),
            None,
        )
        workers.append(
            {
                "worker_id": worker.worker_id,
                "miner_id": mapped.miner_id if mapped is not None else None,
                "mapping_status": (mapped.status.value if mapped is not None else None),
                "hashrates": [
                    _measurement(measurement) for measurement in worker.hashrates
                ],
                "last_share_at": worker.last_share_at,
                "accepted_shares": worker.accepted_shares,
                "rejected_shares": worker.rejected_shares,
                "best_share": worker.best_share,
                "activity": worker.activity.value,
                "quality": worker.quality.value,
                "observed_at": worker.observed_at,
                "data_age_seconds": _age_seconds(now, worker.observed_at),
            }
        )
    quality = (
        DashboardDataQuality.VALID
        if available
        else DashboardDataQuality.STALE
        if info is not None
        else DashboardDataQuality.UNAVAILABLE
    )
    return PoolDashboardSnapshot(
        pool_id=info.pool_id if info is not None else "ocean",
        name=info.name if info is not None else "OCEAN",
        available=available,
        observed_at=observed_at,
        data_age_seconds=(
            _age_seconds(now, observed_at) if observed_at is not None else None
        ),
        quality=quality,
        values={
            "hashrate": _measurement(info.hashrate_hs if info else None),
            "network_share": _measurement(info.network_share_percent if info else None),
            "blocks_24h": info.blocks_24h if info else None,
            "blocks_7d": info.blocks_7d if info else None,
            "recent_block_count": (
                len(runtime.blocks.data) if runtime.blocks.data is not None else None
            ),
            "recent_blocks": (
                [
                    {
                        "height": block.height,
                        "mined_at": block.mined_at,
                        "reward_sats": block.total_reward_sats,
                    }
                    for block in (runtime.blocks.data or ())[:10]
                ]
                if runtime.blocks.data is not None
                else None
            ),
            "history_points": len(history.points) if history else None,
            "history_entities": {
                key: entity_id
                for sensor_key, key in (
                    ("ocean_pool_hashrate", "hashrate"),
                    ("ocean_network_share", "network_share"),
                    ("ocean_blocks_24h", "blocks_24h"),
                    ("ocean_blocks_7d", "blocks_7d"),
                )
                if (
                    entity_id := _history_entity_id(
                        hass,
                        f"{DOMAIN}:{runtime.provider_instance_id}:{sensor_key}",
                    )
                )
                is not None
            },
            "account": (
                {
                    "available": (
                        runtime.account is not None
                        and runtime.account.last_update_success
                    ),
                    "worker_count": account_data.account.worker_count,
                    "active_worker_count": (account_data.account.active_worker_count),
                    "hashrates": [
                        _measurement(measurement)
                        for measurement in account_data.account.hashrates
                    ],
                    "observed_at": account_data.account.observed_at,
                    "workers": workers,
                }
                if account_data is not None
                else None
            ),
        },
    )


def _network(
    hass: HomeAssistant, runtime: MempoolRuntimeData, now: datetime
) -> NetworkDashboardSnapshot:
    prices = runtime.prices.data
    network = runtime.network.data
    difficulty = runtime.difficulty.data
    observed_times = [
        item.observed_at for item in (prices, network, difficulty) if item is not None
    ]
    observed_at = max(observed_times) if observed_times else None
    available = any(
        coordinator.last_update_success and coordinator.data is not None
        for coordinator in (runtime.prices, runtime.network, runtime.difficulty)
    )
    return NetworkDashboardSnapshot(
        available=available,
        observed_at=observed_at,
        data_age_seconds=(
            _age_seconds(now, observed_at) if observed_at is not None else None
        ),
        quality=(
            DashboardDataQuality.VALID
            if available
            else DashboardDataQuality.STALE
            if observed_at is not None
            else DashboardDataQuality.UNAVAILABLE
        ),
        values={
            "prices": (
                [
                    {
                        "currency": price.currency,
                        "value": price.value,
                        "observed_at": price.observed_at,
                    }
                    for price in prices.prices
                ]
                if prices is not None
                else None
            ),
            "block_height": network.block_height if network else None,
            "hashrate_hs": network.hashrate if network else None,
            "difficulty": network.difficulty if network else None,
            "fees": (
                {
                    "fastest": network.fastest_fee,
                    "half_hour": network.half_hour_fee,
                    "hour": network.hour_fee,
                    "economy": network.economy_fee,
                    "minimum": network.minimum_fee,
                }
                if network
                else None
            ),
            "mempool_size": network.mempool_size if network else None,
            "transaction_count": network.mempool_tx_count if network else None,
            "difficulty_adjustment": (
                difficulty.difficulty_adjustment if difficulty else None
            ),
            "remaining_blocks": (difficulty.remaining_blocks if difficulty else None),
            "retarget_progress": difficulty.progress if difficulty else None,
            "estimated_retarget": (
                difficulty.estimated_retarget if difficulty else None
            ),
            "history_entities": {
                key: entity_id
                for key in (
                    "block_height",
                    "network_hashrate",
                    "network_difficulty",
                    "fastest_fee",
                    "half_hour_fee",
                    "hour_fee",
                    "economy_fee",
                    "minimum_fee",
                    "mempool_size",
                    "mempool_tx_count",
                    "retarget_remaining_blocks",
                    "retarget_progress",
                    "estimated_retarget",
                    "difficulty_adjustment",
                )
                if (
                    entity_id := _history_entity_id(
                        hass,
                        f"{DOMAIN}:{runtime.provider_instance_id}:{key}",
                    )
                )
                is not None
            },
        },
    )


def _energy(
    hass: HomeAssistant, runtime: EnergyRuntimeData, now: datetime
) -> EnergyDashboardSnapshot:
    snapshot = runtime.coordinator.data
    current = (
        next(
            (interval for interval in snapshot.intervals if interval.contains(now)),
            None,
        )
        if snapshot is not None
        else None
    )
    quality = (
        DashboardDataQuality(snapshot.quality.value)
        if snapshot is not None
        else DashboardDataQuality.UNAVAILABLE
    )
    available = (
        runtime.coordinator.last_update_success
        and snapshot is not None
        and quality
        in {
            DashboardDataQuality.VALID,
            DashboardDataQuality.ESTIMATED,
            DashboardDataQuality.STALE,
        }
    )
    return EnergyDashboardSnapshot(
        name=runtime.profile.name,
        available=available,
        observed_at=snapshot.observed_at if snapshot else None,
        data_age_seconds=(
            _age_seconds(now, snapshot.observed_at) if snapshot else None
        ),
        quality=(
            quality
            if runtime.coordinator.last_update_success
            else DashboardDataQuality.STALE
            if snapshot is not None
            else DashboardDataQuality.UNAVAILABLE
        ),
        values={
            "tariff_type": runtime.profile.tariff_type.value,
            "currency": runtime.profile.currency,
            "enabled": runtime.profile.enabled,
            "price_per_kwh": current.price_per_kwh if current else None,
            "price_valid_from": current.start if current else None,
            "price_valid_to": current.end if current else None,
            "assigned_scope": runtime.assignment.scope.value,
            "assigned_miner_count": len(runtime.miner_ids),
            "history_entities": (
                {"price_per_kwh": runtime.profile.price_entity_id}
                if runtime.profile.price_entity_id is not None
                and hass.states.get(runtime.profile.price_entity_id) is not None
                else {}
            ),
        },
    )


def _alerts(
    miners: tuple[MinerDashboardSnapshot, ...],
    pools: tuple[PoolDashboardSnapshot, ...],
    network: tuple[NetworkDashboardSnapshot, ...],
    energy: tuple[EnergyDashboardSnapshot, ...],
) -> tuple[DashboardAlert, ...]:
    alerts: list[DashboardAlert] = []
    for section, items in (
        ("miners", miners),
        ("pools", pools),
        ("network", network),
        ("energy", energy),
    ):
        for item in items:
            if item.available:
                continue
            stale = item.quality is DashboardDataQuality.STALE
            alerts.append(
                DashboardAlert(
                    code=f"{section}_{'stale' if stale else 'unavailable'}",
                    section=section,
                    severity="warning" if stale else "info",
                    message=(
                        f"{section.capitalize()} data is "
                        f"{'stale' if stale else 'unavailable'}."
                    ),
                )
            )
    return tuple(alerts)


def _measurement(measurement: Any) -> dict[str, Any] | None:
    if measurement is None:
        return None
    return dashboard_json(
        {
            "value": measurement.value,
            "unit": measurement.unit,
            "quality": measurement.quality.value,
            "observed_at": measurement.observed_at,
            "window_seconds": measurement.window_seconds,
        }
    )


def _valid_number(measurement: Any, unit: str) -> Decimal | None:
    if (
        measurement is None
        or measurement.value is None
        or measurement.unit != unit
        or measurement.quality is not DataQuality.VALID
    ):
        return None
    return measurement.value


def _age_seconds(now: datetime, observed_at: datetime) -> int:
    age = (now.astimezone(UTC) - observed_at.astimezone(UTC)).total_seconds()
    return max(0, int(age))
