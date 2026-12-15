#!/usr/bin/env python3
"""Servidor local do Da Roça Adventure.

Serve a pasta dist/ em http://127.0.0.1:8080 sem cache, para cada mudança aparecer ao recarregar.
Uso: python3 tools/dev-server.py [porta]   (no Windows: py -3 tools/dev-server.py)
"""
import functools
import http.server
import pathlib
import sys

PASTA = pathlib.Path(__file__).resolve().parent.parent / 'dist'
PORTA = int(sys.argv[1]) if len(sys.argv) > 1 else 8080


class SemCache(http.server.SimpleHTTPRequestHandler):
    extensions_map = {**http.server.SimpleHTTPRequestHandler.extensions_map,
                      '.js': 'text/javascript', '.json': 'application/json', '.webmanifest': 'application/manifest+json'}

    def end_headers(self):
        self.send_header('Cache-Control', 'no-store')
        super().end_headers()

    def log_message(self, fmt, *args):  # só mostra os erros
        if args and str(args[1])[:1] in '45':
            super().log_message(fmt, *args)


if __name__ == '__main__':
    handler = functools.partial(SemCache, directory=str(PASTA))
    with http.server.ThreadingHTTPServer(('127.0.0.1', PORTA), handler) as srv:
        print(f'Da Roça Adventure em http://127.0.0.1:{PORTA}  (Ctrl+C para parar)')
        srv.serve_forever()
