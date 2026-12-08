# yerel önizleme sunucusu (baslat.bat çalıştırır)
# tarayıcı hiçbir dosyayı önbelleğe almasın: her açılışta sitenin son hali görünsün
import http.server
import sys

port = int(sys.argv[1]) if len(sys.argv) > 1 else 8001


class NoCacheHandler(http.server.SimpleHTTPRequestHandler):
    def end_headers(self):
        self.send_header("Cache-Control", "no-store, must-revalidate")
        self.send_header("Expires", "0")
        super().end_headers()


http.server.ThreadingHTTPServer(("127.0.0.1", port), NoCacheHandler).serve_forever()
