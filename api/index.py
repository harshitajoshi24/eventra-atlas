"""Vercel Python WSGI entrypoint wrapper."""
import os
import pathlib
import sys

ROOT_DIR = pathlib.Path(__file__).resolve().parent.parent
if str(ROOT_DIR) not in sys.path:
    sys.path.insert(0, str(ROOT_DIR))

os.environ.setdefault("EVENTRA_DATA", "/tmp/eventra_data")
os.environ.setdefault("EVENTRA_ROOT", str(ROOT_DIR / "dist" if (ROOT_DIR / "dist").is_dir() else ROOT_DIR))

import server  # noqa: E402


def application(environ, start_response):
    return server.application(environ, start_response)
