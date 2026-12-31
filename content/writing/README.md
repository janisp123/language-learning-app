# Japanese handwriting data

This module does not add vocabulary. It maps the current 100 adult EN→JA concept IDs to exact existing target text and contextual reading groups. Punctuation/spacing is visible but is not a traceable glyph. Compound readings (e.g. 今日→きょう) belong to the group, not separate invented kanji sounds. Human linguistic review remains pending.

## Stroke dataset license

**KanjiVG: Kanji Vector Graphics**, copyright (C) 2009/2010/2011 Ulrich Apel. [KanjiVG project](https://kanjivg.tagaini.net/), [source revision](https://github.com/KanjiVG/kanjivg/tree/9b39713b8901dbd8ac7fc69d27935168e3e44553), [CC BY-SA 3.0 license](https://creativecommons.org/licenses/by-sa/3.0/). The separate `kanjivg-strokes.json` is adapted by selecting the 160 glyphs and extracting the ordered SVG path coordinates, removing unneeded SVG metadata. This adapted dataset is licensed CC BY-SA 3.0; no ownership of upstream data is claimed.

Optional contextual audio manifest: schemaVersion 1, `clips` keyed by exact reading, each `{text,file,sha256}`. MP3 only, within `audio/writing/`; no unlicensed prototype recordings. Include actual generator/voice/output-license attribution as required. Original course recordings are not altered.

## Russian school-cursive guides

Original ordered centerline artwork for all 47 case-sensitive glyphs actually used by the existing EN–RU kids 100 prompts, no new vocabulary. The ruled practice area shows cap-height, x-height, baseline and descender guides. Standard school-cursive forms were checked against [Russian Grade 1 practice reference](https://edsoo.ru/wp-content/uploads/2023/08/1kl_2.pdf#page=5) and [Nizhny Novgorod State University of Architecture and Civil Engineering course material](https://bibl.nngasu.ru/electronicresources/uch-metod/ling/871134.pdf#page=5); original paths were drawn independently, not traced or copied from either source. Full printed word remains as recognition reference; the large pad practises each isolated cursive letter, not connected-word joins. All existing contextual letter-name and full-word audio are unchanged; diacritics are separate ordered strokes. The existing course does not contain hard sign, so no additional character was introduced. One pedagogical shape convention, not a handwriting assessment or universal stroke order.
