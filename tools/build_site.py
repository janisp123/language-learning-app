"""Package only the public landing page and canonical browser test build."""
import argparse
import json
import re
from active_courses import ACTIVE_COURSES
import shutil
from pathlib import Path
from build_browser import build

PUBLIC_BASE = 'https://janisp123.github.io/language-learning-app/'


def add_public_share_metadata(root: Path, output: Path) -> None:
    """Publish crawler-readable metadata only on the hosted site, never the download."""
    assets = output / 'assets'
    assets.mkdir()
    for name in ('share-preview-v1.png', 'favicon-v1.png'):
        shutil.copyfile(root / 'web/assets' / name, assets / name)
    image = PUBLIC_BASE + 'assets/share-preview-v1.png'
    title = 'Language learning'
    description = 'Practise everyday words and phrases in English, Russian and Japanese. Listening, handwriting and alphabet practice; no account required.'
    alt = 'Language learning: Listen. Write. Practice. Everyday words and phrases, with Yes in English, Russian and Japanese.'
    for relative, url in [('index.html', PUBLIC_BASE), ('learn/index.html', PUBLIC_BASE + 'learn/')]:
        page = output / relative
        html = page.read_text(encoding='utf-8')
        metadata = f"""<!--PUBLIC-SHARE-BEGIN-->
  <meta property="og:type" content="website">
  <meta property="og:url" content="{url}">
  <meta property="og:title" content="{title}">
  <meta property="og:description" content="{description}">
  <meta property="og:image" content="{image}">
  <meta property="og:image:secure_url" content="{image}">
  <meta property="og:image:type" content="image/png">
  <meta property="og:image:width" content="1200">
  <meta property="og:image:height" content="630">
  <meta property="og:image:alt" content="{alt}">
  <meta name="twitter:card" content="summary_large_image">
  <meta name="twitter:title" content="{title}">
  <meta name="twitter:description" content="{description}">
  <meta name="twitter:image" content="{image}">
  <meta name="twitter:image:alt" content="{alt}">
  <!--PUBLIC-SHARE-END-->"""
        anchor = '<meta charset="utf-8">'
        if html.count(anchor) != 1: raise ValueError(f'{relative}: expected one charset anchor')
        html = html.replace(anchor, anchor + '\n  ' + metadata, 1)
        inline_icon = r'<link rel="icon" type="image/svg\+xml" href="data:image/svg\+xml,[^"]+">'
        static_icon = f'<link rel="icon" type="image/png" sizes="64x64" href="{PUBLIC_BASE}assets/favicon-v1.png">'
        html, count = re.subn(inline_icon, static_icon, html)
        if count != 1: raise ValueError(f'{relative}: expected one inline favicon')
        page.write_text(html, encoding='utf-8')


def build_site(root: Path, output: Path, tested_app: Path | None = None, *,
               on_demand_audio: bool = False) -> Path:
    if on_demand_audio and tested_app is not None:
        raise ValueError("on-demand audio and --tested-app cannot be combined")
    if tested_app is not None:
        match=re.search(r'id="active-courses">([^<]+)</script>',tested_app.read_text(encoding='utf-8'))
        if not match or json.loads(match[1])!=ACTIVE_COURSES:raise ValueError('tested app is not the active course release')
    if output.exists():
        raise FileExistsError('Use a fresh output directory so no stale files enter publication.')
    output.mkdir(parents=True)
    shutil.copyfile(root / 'docs/discovery-preview/index.html', output / 'index.html')
    app = output / 'learn/index.html'
    if on_demand_audio:
        # Keep the canonical downloadable review build self-contained.
        build(root, output / 'language-learning-test.html')
        target = app.parent / 'audio'
        target.mkdir(parents=True)
        emitted: set[str] = set()

        def clip_asset(data: bytes, digest: str) -> str:
            name = digest + '.mp3'
            if name not in emitted:
                (target / name).write_bytes(data)
                emitted.add(name)
            return './audio/' + name

        build(root, app, source_for_clip=clip_asset)
        add_public_share_metadata(root, output)
        return output
    if tested_app is None:
        build(root, app)
    else:
        app.parent.mkdir(parents=True)
        shutil.copyfile(tested_app, app)
    shutil.copyfile(app, output / 'language-learning-test.html')
    return output

if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--output', type=Path, default=Path('dist/site'))
    parser.add_argument('--tested-app', type=Path, help='Stage the already-tested canonical HTML instead of rebuilding it')
    parser.add_argument('--on-demand-audio', action='store_true',
                        help='Build a split /learn/ candidate; retain the standalone HTML download')
    args = parser.parse_args()
    print(build_site(Path(__file__).resolve().parents[1], args.output, args.tested_app,
                     on_demand_audio=args.on_demand_audio))
