"""Check the dated review document only. No app or media output."""
import argparse
import csv
from collections import defaultdict
from pathlib import Path
import re
import unicodedata

from audit_courses import (ROOT, GUIDED_DIRECTIONS, compare_readings, indexes,
                           load_content, load_focused_content, normalize, project, read)
from content_loader import require

REVIEW = ROOT / 'docs/review/BASIC_READINGS.md'
GAPS = ROOT / 'research/common-usage/2026-12-23-current/guide-gaps.csv'


def sound_map(pairs):
    return dict(item.split('=') for item in pairs.split())


# Limited to the actual character contexts of these proposals.
KANA = sound_map("""
あ=a い=i う=u え=e お=o か=ka が=ga き=ki く=ku け=ke こ=ko ご=go
さ=sa ざ=za し=shi す=su せ=se そ=so た=ta だ=da ち=chi つ=tsu
て=te で=de と=to ど=do な=na に=ni の=no は=wa ば=ba べ=be ぼ=bo
ま=ma み=mi め=me も=mo や=ya ゆ=yu ら=ra り=ri れ=re わ=wa を=o ん=n
ア=a イ=i カ=ka ク=ku ジ=ji ス=su ト=to ド=do ナ=na バ=ba ビ=bi ペ=pe ラ=ra レ=re ン=n
""")
KANJI = sound_map("""
一=ichi 中=chuu 乳=nyuu 今=ima 休=yasu 伝=tsuda 何=nan 借=ka 停=tei 働=hatara
元=gen 具=gu 分=bun 前=mae 助=tasu 十=juu 合=ai 名=na 味=mi 喉=nodo 好=su 少=suko
店=mise 度=do 座=suwa 待=ma 心=shin 悪=waru 意=i 手=te 払=hara 持=mo 日=ni 時=ji
本=hon 来=ki 枚=mai 欲=ho 母=kaa 気=ki 水=mizu 渇=kawa 父=tou 牛=gyuu 物=mono
現=gen 番=ban 私=watashi 腹=naka 英=ei 行=i 見=mi 計=kei 試=tame 語=go 買=ka
迷=mayo 遊=aso 道=michi 部=bu 金=kin 電=den 願=nega 食=ta
""")
GROUPS = sound_map('切符=kippu 出発=shuppatsu 一緒=issho')
# Narrow stress and consonant checks for the Russian forms reviewed on #66.
RUSSIAN = sound_map('банковская=bánkafskaja карта=kárta картой=kártaj дела=dilá рюкзак=rjugzák')


def japanese(target):
    """Return display units and continuous romaji from this review's sound key."""
    units, joined = [], ''
    pos = 0
    while pos < len(target):
        pair = target[pos:pos + 2]
        symbol = target[pos]
        if pair in GROUPS:
            symbol = pair
            token = sound = GROUPS[pair]
        elif symbol in ('っ', 'ッ'):
            sound = KANA[pair[1]][0]
            token = '(' + sound + ')'
        elif symbol == 'ー':
            sound, token = joined[-1], '—'
        elif symbol == 'ょ':
            require(joined.endswith('shi'), 'unsupported small kana pair')
            joined = joined[:-3]
            token, sound = 'yo→sho', 'sho'
        elif symbol == '会':
            token = sound = {'会計': 'kai', '会い': 'a'}[pair]
        elif symbol == '話':
            token = sound = 'wa' if pos and target[pos - 1] == '電' else 'hana'
        else:
            token = sound = KANA[symbol] if symbol in KANA else KANJI[symbol]
        units.append(token)
        joined += sound
        pos += len(symbol)
    return ' '.join(units), joined


def plain(value):
    return unicodedata.normalize('NFC', unicodedata.normalize('NFD', value).replace('\u0301', ''))


def check_pronunciation(direction, target, reading, units):
    if direction == 'en-ja':
        expected_units, joined = japanese(target)
        require(units == expected_units and reading.replace(' ', '') == joined,
                f'Japanese segment or reading mismatch for {target}')
        pattern = r'[a-z]+'
    else:
        require(units == '', 'unexpected segmentation')
        require(re.findall(r'[,!?]', target) == re.findall(r'[,!?]', reading), 'punctuation drift')
        pattern = (r'[a-zčģķļņšžāēīū́,?!-]+' if direction == 'lv-ru'
                   else r'[а-яё́,?!-]+')
        require(not re.search(r'(?<![aeiouаеёиоуыэюя])\u0301', reading), 'misplaced stress')
    if direction == 'lv-ru':
        words, hints = target.lower().split(), reading.split()
        require(len(words) == len(hints), f'word count differs for {target}')
        for word, hint in zip(words, hints):
            word = word.rstrip(',?!')
            if word in RUSSIAN:
                require(hint.rstrip(',?!') == RUSSIAN[word], f'reviewed reading differs for {word}')
    require(0 < len(reading) <= 64 and
            all(0 < len(w) <= 20 and w[0].isalpha() and re.fullmatch(pattern, w) for w in reading.split(' ')),
            f'unreadable spacing, script or length for {target}')


def verify(review=REVIEW, readings=None):
    course, _ = load_content(ROOT)
    bank, rows = project(course, load_focused_content(ROOT, course))
    _, usage, _, _ = indexes(rows)
    with GAPS.open(encoding='utf-8', newline='') as stream:
        gaps = list(csv.DictReader(stream))
    expected = {(g['direction'], g['concept']): g for g in gaps}
    require(len(expected) == len(gaps) == 186, 'gap inventory changed')
    actual = {}
    direction = None
    for line in review.read_text(encoding='utf-8').splitlines():
        if line.startswith('## '):
            direction = line.split()[1]
        if not line.startswith('| ') or line.startswith('| ID '):
            continue
        fields = [x.strip() for x in line.strip('|').split('|')]
        require(len(fields) == (5 if direction == 'en-ja' else 4), f'invalid review row {line}')
        key, cue, target, reading = fields[:4]
        pair = direction, key
        require(pair not in actual and pair in expected, f'duplicate or extra {pair}')
        src, dst = direction.split('-')
        gap = expected[pair]
        require(cue == bank[key][src] and target == bank[key][dst] == gap['currentText'],
                f'source or target drift {pair}')
        require(int(gap['optionUses']) == usage[direction][key], f'usage drift {pair}')
        check_pronunciation(direction, target, reading, fields[4] if len(fields) == 5 else '')
        actual[pair] = reading
    require(set(actual) == set(expected), 'missing review rows')
    if readings:
        legacy = compare_readings(readings, bank, usage)
    for direction in GUIDED_DIRECTIONS:
        subset = {key: g for (d, key), g in expected.items() if d == direction}
        stale = {k for k, g in subset.items() if g['issue'] == 'stale'}
        absent = {k for k, g in subset.items() if g['issue'] == 'absent'}
        require(len(absent) == 61 and len(stale) == {'lv-ru': 1, 'ru-en': 0, 'en-ja': 2}[direction],
                f'incorrect counts for {direction}')
        retained = set(usage[direction]) - set(subset)
        require(len(retained) + len(subset) == len(usage[direction]) == 571, 'coverage mismatch')
        if readings:
            old = legacy[direction]
            require(set(old['missing']) == absent and set(old['stale']) == stale and
                    old['existing'] == len(retained) + len(stale), 'legacy overlap differs')
            for key, (text, _, _) in old['stale'].items():
                require(text == subset[key]['heldText'], f'wrong historical form {key}')
        sounds = defaultdict(set)
        dst = direction.split('-')[1]
        for key in subset:
            sounds[normalize(bank[key][dst])].add(normalize(plain(actual[direction, key])))
        if readings:
            overlap = set()
            for file in sorted((readings/direction).glob('*.json')):
                for key, entry in read(file)['entries'].items():
                    form = normalize(entry['text'])
                    if key in retained and form in sounds:
                        overlap.add(key)
                        pronunciation = ''.join(seg['reading'] for seg in entry['segments'])
                        sounds[form].add(normalize(plain(pronunciation)))
            require(len(overlap) == {'lv-ru': 1, 'ru-en': 2, 'en-ja': 2}[direction],
                    f'unexpected shared forms for {direction}')
        require(all(len(s) == 1 for s in sounds.values()), 'shared target has conflicting readings')
        for d, _, _, question, _, choices in rows:
            if d == direction and any(k in subset for k, _ in choices):
                labels = [normalize(label).replace('分かりません', 'わかりません') for _, label in choices]
                require(len(set(labels)) == 4, f'conflicting options at {d}/{question}')
        uses = sum(usage[direction][key] for key in subset)
        print(f'{direction} | new {len(absent)} | stale {len(stale)} | retained {len(retained)} | options {uses}')
    require(sum(int(g['optionUses']) for g in gaps) == 1242, 'option total differs')


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--readings', type=Path, help='optional pinned #21 content/readings directory')
    verify(readings=parser.parse_args().readings)
