import re
import struct
import sys
import tempfile
import unittest
from html.parser import HTMLParser
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / 'tools'))
from build_site import build_site

BASE = 'https://janisp123.github.io/language-learning-app/'

class Head(HTMLParser):
    def __init__(self):
        super().__init__(); self.head = False; self.meta = {}; self.icons=[]
    def handle_starttag(self, tag, attrs):
        if tag == 'head': self.head = True
        if not self.head: return
        attrs = dict(attrs)
        if tag == 'meta': self.meta[attrs.get('property', attrs.get('name'))] = attrs.get('content')
        if tag == 'link' and attrs.get('rel') == 'icon': self.icons.append(attrs)
    def handle_endtag(self, tag):
        if tag == 'head': self.head = False

def png_size(path):
    b = path.read_bytes()
    if b[:8] != b'\x89PNG\r\n\x1a\n' or b[12:16] != b'IHDR': raise ValueError('not PNG')
    return struct.unpack('>II', b[16:24])

class SharePreviewTest(unittest.TestCase):
    def test_public_pages_have_static_share_metadata_and_real_icon(self):
        with tempfile.TemporaryDirectory() as work:
            out = build_site(ROOT, Path(work) / 'site', on_demand_audio=True)
            for path, url in [('index.html', BASE), ('learn/index.html', BASE + 'learn/')]:
                head = Head(); head.feed((out / path).read_text(encoding='utf-8'))
                self.assertEqual(head.meta.get('og:type'), 'website')
                self.assertEqual(head.meta.get('og:url'), url)
                self.assertEqual(head.meta.get('og:title'), 'Language learning')
                self.assertTrue(head.meta.get('og:description'))
                self.assertEqual(head.meta.get('og:image'), BASE + 'assets/share-preview-v1.png')
                self.assertEqual(head.meta.get('og:image:secure_url'), head.meta['og:image'])
                self.assertEqual(head.meta.get('og:image:type'), 'image/png')
                self.assertEqual((head.meta.get('og:image:width'), head.meta.get('og:image:height')), ('1200', '630'))
                self.assertTrue(head.meta.get('og:image:alt'))
                self.assertEqual(head.meta.get('twitter:card'), 'summary_large_image')
                self.assertEqual(head.icons, [{'rel': 'icon', 'type': 'image/png', 'sizes': '64x64', 'href': BASE + 'assets/favicon-v1.png'}])
            self.assertEqual(png_size(out / 'assets/share-preview-v1.png'), (1200, 630))
            self.assertEqual(png_size(out / 'assets/favicon-v1.png'), (64, 64))
            offline = Head(); offline.feed((out/'language-learning-test.html').read_text(encoding='utf-8'))
            self.assertNotIn('og:image', offline.meta)
            self.assertEqual(len(offline.icons),1)
            self.assertTrue(offline.icons[0]['href'].startswith('data:image/svg+xml,'))

if __name__ == '__main__': unittest.main()
