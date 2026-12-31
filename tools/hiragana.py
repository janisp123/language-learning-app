"""Beginner Japanese written-hiragana projection; original recordings remain canonical."""
import re,unicodedata
from content_loader import read_module, require

STANDARD=re.compile(r'[\u3400-\u9fff\u3005\u30a1-\u30fa\u30fd\u30fe]')
HAN=re.compile(r'[\u3400-\u9fff\u3005]')
def kana(value):
    return ''.join(chr(ord(c)-0x60) if '\u30a1'<=c<='\u30f6' else c for c in value)

def project_entry(entry):
    """Keep written particles as written, and retain every original spoken group."""
    original=entry['text'];cursor=0;parts=[];groups=[]
    for written,spoken in entry['groups']:
        start=original.find(written,cursor)
        require(start>=cursor and all(unicodedata.category(c)[0] in ('P','Z') for c in original[cursor:start]),'invalid Japanese group alignment')
        parts.append(original[cursor:start]);cursor=start+len(written)
        if HAN.search(written):
            require(all(HAN.fullmatch(c) for c in written),'mixed Japanese group requires explicit written reading')
            display=kana(spoken)
        else:display=kana(written)
        require(not STANDARD.search(display),'non-hiragana beginner word')
        groups.append([display,spoken]);parts.append(display)
    require(all(unicodedata.category(c)[0] in ('P','Z') for c in original[cursor:]),'uncovered Japanese word suffix')
    parts.append(original[cursor:]);display=''.join(parts)
    return {'text':display,'originalText':original,'groups':groups}

def project_dialogues(root,packs):
    units=packs['en-ja']['units'];data=read_module(root/'content','sentences/ja-hiragana.json')
    require(data.get('schemaVersion')==1 and len(data['units'])==len(units),'invalid hiragana dialogue guide')
    for unit,guide in zip(units,data['units']):
        require(len(guide['pieces'])==len(unit['items']) and not STANDARD.search(guide['tip']),'missing hiragana dialogue display')
        unit['tip']=guide['tip']
        for item,display in zip(unit['items'],guide['pieces']):
            original=item[1]
            require(len(display.split('|'))==len(original.split('|')) and display.replace('|','')==kana(item[3]) and not STANDARD.search(display),'hiragana dialogue does not match canonical reading')
            item[1]=display;item[3]=kana(item[3]);item.append(original)
