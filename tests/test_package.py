from __future__ import annotations

import json
import subprocess
import sys

import atomic_ioctl
from atomic_ioctl.__main__ import main


def test_version_is_set() -> None:
    assert atomic_ioctl.__version__
    assert isinstance(atomic_ioctl.__version__, str)


def test_describe_contains_expected_keys() -> None:
    info = atomic_ioctl.describe()

    assert info["name"] == "atomic-ioctl"
    assert info["version"] == atomic_ioctl.__version__
    assert info["python"].count(".") >= 1


def test_main_prints_json(capsys) -> None:
    assert main() == 0
    payload = json.loads(capsys.readouterr().out)

    assert payload["name"] == "atomic-ioctl"


def test_cli_prints_json() -> None:
    result = subprocess.run(
        [sys.executable, "-m", "atomic_ioctl"],
        check=True,
        capture_output=True,
        text=True,
    )
    payload = json.loads(result.stdout)

    assert payload["name"] == "atomic-ioctl"
