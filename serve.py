#!/usr/bin/env python3
"""Serve the game to this computer and to devices on the same network.

Usage: python3 serve.py [port]     (default 8000, Ctrl+C to stop)
"""
import socket
import sys
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from urllib.parse import unquote, urlsplit

ROOT = Path(__file__).resolve().parent


class Handler(SimpleHTTPRequestHandler):
    def send_head(self):
        # Keep .git and other hidden files private from the network.
        parts = unquote(urlsplit(self.path).path).split("/")
        if any(p.startswith(".") for p in parts):
            self.send_error(404)
            return None
        return super().send_head()

    def end_headers(self):
        self.send_header("Cache-Control", "no-cache")
        super().end_headers()


def lan_ip():
    # Picks the outgoing network interface. A UDP connect sends no data.
    with socket.socket(socket.AF_INET, socket.SOCK_DGRAM) as s:
        try:
            s.connect(("192.0.2.1", 80))
            return s.getsockname()[0]
        except OSError:
            return None


def main():
    port = int(sys.argv[1]) if len(sys.argv) > 1 else 8000
    try:
        server = ThreadingHTTPServer(("0.0.0.0", port), partial(Handler, directory=str(ROOT)))
    except OSError as err:
        sys.exit(f"Could not use port {port} ({err.strerror}). Try: python3 serve.py {port + 1}")
    ip = lan_ip()
    print("Touch & See is running. Press Ctrl+C to stop.")
    print(f"  This computer:  http://localhost:{port}")
    print(f"  iPad (same Wi-Fi):  http://{ip}:{port}" if ip else "  No network found, so other devices can't connect.", flush=True)
    try:
        server.serve_forever()
    except KeyboardInterrupt:
        print("\nStopped.")


if __name__ == "__main__":
    main()
