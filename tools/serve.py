"""Serve the game on this computer only, always with the latest files."""
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path

PROJECT = Path(__file__).resolve().parent.parent
ADDRESS = ("127.0.0.1", 8000)


class FreshFilesHandler(SimpleHTTPRequestHandler):
    """Browsers may otherwise mix old cached files with new ones after a change."""

    def end_headers(self):
        self.send_header("Cache-Control", "no-cache")
        super().end_headers()


if __name__ == "__main__":
    print(f"Play at http://localhost:{ADDRESS[1]}", flush=True)
    ThreadingHTTPServer(ADDRESS, partial(FreshFilesHandler, directory=str(PROJECT))).serve_forever()
