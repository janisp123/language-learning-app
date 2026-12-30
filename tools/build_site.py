"""Package only the public landing page and canonical browser test build."""
import argparse
import json
import re
from active_courses import ACTIVE_COURSES
import shutil
from pathlib import Path
from build_browser import build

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
