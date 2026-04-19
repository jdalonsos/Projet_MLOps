# tests/test_placeholder.py
# Test minimal — garantit que pytest collecte au moins un test (exit code 0)


def test_scripts_package_importable() -> None:
    import scripts  # noqa: F401
