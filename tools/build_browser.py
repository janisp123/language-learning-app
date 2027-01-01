"""Build one portable HTML file from canonical data, engine and browser UI."""
import argparse
import json
from html import escape
from pathlib import Path
from content_loader import load_content, require, text, unique_object
from audio_loader import load_audio, load_all_course_audio, load_active_course_audio
from focused_loader import load_focused_content

from active_courses import ACTIVE_COURSES, project_active
from writing_loader import load_writing
from daily_sentences import project_daily, add_daily_audio

def load_sentences(root: Path, focused):
    """Keep the speaking activities separate from scored questions and recording IDs."""
    packs = {}
    if not focused:
        return packs
    for pair, audience in [('en-ru', 'kids'), ('en-ja', 'adults')]:
        path = root / 'content' / 'sentences' / (pair + '.json')
        units = json.loads(path.read_text(encoding='utf-8'), object_pairs_hook=unique_object)
        blocks = focused['courses'][audience]['blocks']
        require(isinstance(units, list) and len(units) == len(blocks), f'{pair}: one scene per lesson required')
        for unit, block in zip(units, blocks):
            context = pair + '/' + block['id']
            require(isinstance(unit, dict) and text(unit.get('title')) and text(unit.get('tip')),
                    f'{context}: missing title or pattern')
            require('challenge' not in unit or text(unit['challenge']), f'{context}: invalid role play')
            items = unit.get('items')
            require(isinstance(items, list) and len(items) == 6, f'{context}: expected six lines')
            for item in items:
                require(isinstance(item, list) and len(item) in (3, 4) and all(text(x) and x == x.strip() for x in item),
                        f'{context}: expected prompt, chunks, situation and optional reading')
                chunks = item[1].split('|')
                require(2 <= len(chunks) <= 6 and all(text(x) and x == x.strip() for x in chunks),
                        f'{context}: invalid sentence pieces')
            require(len({i[1].replace('|', '') for i in items}) == len(items), f'{context}: repeated target')
        packs[pair] = {'audience': audience, 'units': units}
    return packs

def build(root: Path, output: Path, *, source_for_clip=None, archive_review=False) -> Path:
    course, locales = load_content(root)
    focused=load_focused_content(root, course) if (root/'content/focused/catalog.json').exists() else None
    app_version=json.loads((root/'package.json').read_text())['version']
    archive_focused=focused
    if archive_review:
        audio = (load_all_course_audio(root, course, focused, source_for_clip=source_for_clip)
                 if focused else load_audio(root, course, source_for_clip=source_for_clip))
        active=None; default_direction=course['defaultDirection']
    else:
        course,focused,required=project_active(course,focused)
        audio=load_active_course_audio(root,course,focused,required,source_for_clip=source_for_clip)
        active=ACTIVE_COURSES;default_direction=next(iter(active))
        locales={l:locales[l] for l in dict.fromkeys(d.split('-')[0] for d in active)}
        titles=['Urgent essentials','Everyday words','Family & people','Questions & instructions','Actions','Needs & understanding','Everyday things & help','Greetings & questions','Everyday questions','Time & numbers','Requests & urgent help']
        locales['en']['static']['course-basic']='Basic 108'
        locales['en']['static']['badge']='Basic 108 / '+app_version
        locales['ru']['static']['course-basic']='Базовый 108'
        locales['ru']['static']['badge']='Базовый 108 / '+app_version
        locales['en']['static']['rule-complete']='Answer every question in a lesson correctly in a row: ten in most lessons, eight in the last.'
        locales['ru']['static']['rule-complete']='Ответьте правильно на все вопросы подряд: десять в большинстве уроков, восемь в последнем.'
        for loc in locales.values():
            for key in ('progress','progressValue'):loc['messages'][key]=loc['messages'][key].replace('10','{total}')
        ru_titles=['Самое важное', 'Повседневные слова', 'Семья и люди', 'Вопросы и указания', 'Действия', 'Потребности и понимание', 'Быт и помощь', 'Приветствия и вопросы', 'Повседневные вопросы', 'Время и числа', 'Просьбы и срочная помощь']
        locales['ru']['focusedLessons'].update({f'basic100-{i+1:02d}':title for i,title in enumerate(ru_titles)})
        locales['en']['focusedLessons'].update({f'basic100-{i+1:02d}':title for i,title in enumerate(titles)})
    default_source = default_direction.split('-')[0]
    default_ui = locales[default_source]
    template = (root / 'web/index.html').read_text(encoding='utf-8')
    css = (root / 'web/styles.css').read_text(encoding='utf-8') + '\n' + (root/'web/writing.css').read_text(encoding='utf-8') + '\n' + (root/'web/speaking.css').read_text(encoding='utf-8')
    writing = None if archive_review else load_writing(root,course,focused,source_for_clip=source_for_clip)
    if active:
        for phrase in course['phrases']:
            ident=phrase['id'];display=writing['targets']['ja']['entries'][ident]['text']
            phrase['ja']=display;audio['clips']['ja'][ident]['text']=display
        require(len({p['ja'] for p in course['phrases']})==len(course['phrases']),'ambiguous hiragana Basic words')
    engine = (root / 'core/engine.js').read_text(encoding='utf-8')
    app = (root / 'web/app.js').read_text(encoding='utf-8')
    data = json.dumps(course, ensure_ascii=False, separators=(',', ':')).replace('<', '\\u003c').replace('>', '\\u003e').replace('&', '\\u0026')
    html = template.replace('<!--BASIC-OPTION-->', '<option id="course-basic" value="basic">Basic 108</option>' if active else '').replace('<!--STYLE-->', '<style>\n' + css + '\n</style>')
    for key, value in default_ui['static'].items():
        html = html.replace('<!--TEXT:' + key + '-->', escape(value))
    html = html.replace('<!--APP-VERSION-->', escape(app_version))
    html = html.replace('<!--TITLE-->', escape(default_ui['messages']['pageTitle']))
    html = html.replace('<!--DEFAULT-LANGUAGE-->', default_source)
    options = []
    for direction in course['directions']:
        audience=active.get(direction) if active else None
        source, target = direction.split('-')
        selected = ' selected' if direction == default_direction else ''
        label = default_ui['names'][source]['label'] + ' → ' + default_ui['names'][target]['label']
        if audience:label += ' · ' + default_ui['static']['course-'+audience]
        options.append(f'<option id="direction-{direction}" value="{direction}"{selected}>{escape(label)}</option>')
    html = html.replace('<!--DIRECTIONS-->', ''.join(options))
    if active:
        tiles=''.join(f'<label class="course-tile"><input type="radio" name="course-direction" value="{direction}" id="course-tile-{direction}"{" checked" if direction==default_direction else ""}><span>{escape(default_ui["names"][direction.split("-")[0]]["label"]+" → "+default_ui["names"][direction.split("-")[1]]["label"])}</span></label>' for direction in active)
        html=html.replace('<!--COURSE-TILES-->', '<div id="course-tiles" role="radiogroup" aria-labelledby="direction-caption">'+tiles+'</div>').replace('<select id="direction">','<select id="direction" hidden tabindex="-1" aria-hidden="true">')
    else:html=html.replace('<!--COURSE-TILES-->','')
    html = html.replace('<!--ACTIVE-COURSES-->', json.dumps(active,separators=(',',':')))
    noscript = ''.join(f'<p class="error" lang="{code}">{escape(locales[code]["messages"]["noscript"])}</p>' for code in locales)
    html = html.replace('<!--NOSCRIPT-->', noscript)
    ui_data = json.dumps(locales, ensure_ascii=False, separators=(',', ':')).replace('<', '\\u003c').replace('>', '\\u003e').replace('&', '\\u0026')
    html = html.replace('<!--UI-->', ui_data)
    sentence_packs = load_sentences(root, archive_focused)
    if not archive_review:
        sentence_packs=project_daily(root,sentence_packs)
        add_daily_audio(root,sentence_packs,audio,source_for_clip=source_for_clip)
    practice = json.dumps(sentence_packs, ensure_ascii=False, separators=(',', ':'))
    html = html.replace('<!--SENTENCES-->', practice.replace('<', '\\u003c').replace('>', '\\u003e').replace('&', '\\u0026'))
    module = (root/'web/sentences.js').read_text(encoding='utf-8')
    html = html.replace('<!--SENTENCE-MODULE-->', '<script>\n' + module.replace('</script', '<\\/script') + '\n</script>')
    html = html.replace('<!--COURSE-->', data)
    html = html.replace('<!--FOCUSED-->', json.dumps(focused,ensure_ascii=False,separators=(',',':')).replace('<','\\u003c').replace('>','\\u003e').replace('&','\\u0026'))
    audio_data = json.dumps(audio, ensure_ascii=False, separators=(',', ':')).replace('<', '\\u003c').replace('>', '\\u003e').replace('&', '\\u0026')
    html = html.replace('<!--AUDIO-DATA-->', audio_data)
    modules = ['audio-player.js', 'audio-view.js']
    html = html.replace('<!--AUDIO-MODULES-->', ''.join('<script>\n' + (root/'web'/name).read_text(encoding='utf-8').replace('</script', '<\\/script') + '\n</script>' for name in modules))
    html = html.replace('<!--ENGINE-->', '<script>\n' + (root/'core/course-selection.js').read_text(encoding='utf-8').replace('</script','<\\/script') + '\n</script>' + '<script>\n' + engine.replace('</script', '<\\/script') + '\n</script>')
    html = html.replace('<!--REPORT-MODULE-->', '<script>\n' + (root/'web/report-panel.js').read_text(encoding='utf-8').replace('</script','<\\/script') + '\n</script>')
    writing_data=json.dumps(writing,ensure_ascii=False,separators=(',',':')).replace('<','\\u003c').replace('>','\\u003e').replace('&','\\u0026')
    html=html.replace('<!--WRITING-DATA-->',writing_data)
    html=html.replace('<!--WRITING-MODULE-->', '<script>\n'+(root/'web/writing.js').read_text(encoding='utf-8').replace('</script','<\\/script')+'\n</script>')
    html = html.replace('<!--SPEAKING-MODULES-->', ''.join('<script>\n' + (root/'web'/name).read_text(encoding='utf-8').replace('</script','<\\/script') + '\n</script>' for name in ('speaking-core.js','speaking-view.js')) if active else '')
    html = html.replace('<!--APP-->', '<script>\n' + app.replace('</script', '<\\/script') + '\n</script>')
    output.parent.mkdir(parents=True, exist_ok=True)
    output.write_text(html, encoding='utf-8')
    return output

if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--output', type=Path, default=Path('dist/language-learning-test.html'))
    parser.add_argument('--archive-review', action='store_true', help='Nonpublished historical regression fixture only')
    args = parser.parse_args()
    if args.archive_review and args.output==Path('dist/language-learning-test.html'):parser.error('archive review requires a separate --output file')
    result = build(Path(__file__).resolve().parents[1], args.output, archive_review=args.archive_review)
    print(f'Built {result} ({result.stat().st_size} bytes)')
