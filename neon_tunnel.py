"""Reach Neon Postgres over WebSockets (port 443).

Hugging Face Spaces only allow outgoing traffic on ports 80, 443 and 8080, so
the normal Postgres port is blocked. Neon also accepts the Postgres protocol
inside a secure WebSocket. This listens on a local port and forwards each
connection that way, so psycopg2 can be used unchanged.
"""
import socket
import threading

from psycopg2.extensions import make_dsn, parse_dsn
from websockets.sync.client import connect


def _forward(client, url):
    try:
        with client, connect(url, open_timeout=20, max_size=None) as ws:
            def upload():
                try:
                    while data := client.recv(65536):
                        ws.send(data)
                except Exception:
                    pass
                ws.close()

            threading.Thread(target=upload, daemon=True).start()
            for message in ws:
                client.sendall(message)
            client.shutdown(socket.SHUT_RDWR)
    except Exception as e:
        print(f"Database tunnel closed: {type(e).__name__}")


def open_tunnel(dsn):
    """Start forwarding to the Neon host in `dsn`, and return a DSN that uses it."""
    parts = parse_dsn(dsn)
    url = f"wss://{parts['host']}/v2"
    listener = socket.create_server(("127.0.0.1", 0))

    def accept():
        while True:
            client, _ = listener.accept()
            threading.Thread(target=_forward, args=(client, url), daemon=True).start()

    threading.Thread(target=accept, daemon=True).start()
    # The WebSocket itself is encrypted (wss), so Postgres's own TLS is not needed on top.
    parts.update(host="127.0.0.1", port=listener.getsockname()[1], sslmode="disable", channel_binding="disable")
    return make_dsn(**parts)
