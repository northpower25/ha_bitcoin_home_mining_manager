"""Typed errors raised by miner integrations."""


class MinerError(Exception):
    """Base exception for miner errors."""


class MinerConnectionError(MinerError):
    """The miner could not be reached."""


class MinerTimeoutError(MinerError):
    """The miner did not answer before the timeout."""


class MinerProtocolError(MinerError):
    """The miner returned an invalid or incompatible response."""


class MinerUnsupportedFirmwareError(MinerProtocolError):
    """The detected firmware family is not supported."""


class MinerIdentityConflictError(MinerError):
    """The same identity is claimed by another device."""


class MinerInvalidDataError(MinerProtocolError):
    """A response contains invalid normalized data."""
