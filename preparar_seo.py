"""Actualiza las URL canónicas, las alternativas y el sitemap del sitio."""
from html import escape
from pathlib import Path
from urllib.parse import urlsplit
import re
import sys

ROOT = Path(__file__).resolve().parent
DEFAULT_URL = "https://matulife.github.io/BiciCoruna/"


def main():
    base = (sys.argv[1] if len(sys.argv) > 1 else DEFAULT_URL).rstrip("/") + "/"
    parts = urlsplit(base)
    if parts.scheme != "https" or not parts.netloc or parts.query or parts.fragment:
        raise SystemExit("Indica una URL HTTPS completa sin parámetros ni fragmentos.")
    pages = {"es": "", "gl": "gl/", "en": "en/", "de": "de/", "fr": "fr/"}
    alternates = {lang: base + path for lang, path in pages.items()}
    for lang, path in pages.items():
        file = ROOT / path / "index.html"
        content = file.read_text(encoding="utf-8")
        links = [f'  <link rel="canonical" href="{escape(base + path, quote=True)}">']
        for alternate_lang, url in {**alternates, "x-default": base}.items():
            links.append(f'  <link rel="alternate" hreflang="{alternate_lang}" href="{escape(url, quote=True)}">')
        block = "<!-- SEO LINKS START -->\n" + "\n".join(links) + "\n  <!-- SEO LINKS END -->"
        content, count = re.subn(r"<!-- SEO LINKS START -->.*?<!-- SEO LINKS END -->", lambda _: block, content, flags=re.S)
        if count != 1:
            raise SystemExit(f"Falta el bloque SEO en {file}")
        file.write_text(content, encoding="utf-8")
    urls = "\n".join(f"  <url><loc>{escape(url)}</loc></url>" for url in alternates.values())
    (ROOT / "sitemap.xml").write_text(
        '<?xml version="1.0" encoding="UTF-8"?>\n'
        '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'
        + urls + "\n</urlset>\n", encoding="utf-8")
    print(f"SEO y sitemap preparados para {base}")


if __name__ == "__main__":
    main()
