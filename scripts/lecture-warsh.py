#!/usr/bin/env python3
"""Prépare src/content/reading/warshSurahs.json (Warsh ʿan Nāfiʿ, voie d'al-Azraq).

Usage : python3 scripts/lecture-warsh.py CHEMIN/quran-text
où quran-text est un clone de https://github.com/quran-ws/quran-text (texte du Complexe
du Roi Fahd, version 3.0, aligné mot à mot avec Ḥafṣ).

Pour chaque mot : le texte officiel, sa prononciation et les règles repérées dans les signes.
"""
import json, re, sys, unicodedata
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
FATHA, DAMMA, KASRA, SHADDA, SUKUN = '\u064e\u064f\u0650\u0651\u0652'
MADDAH, DAGGER, SMALL_W, SMALL_Y, IQLAB = '\u0653', '\u0670', '\u06e5', '\u06e6', '\u06e2'
DOT_UP, DOT_LOW = '\u06ec', '\u065c'
TANWIN = {'\u064b': 'a', '\u08f0': 'a', '\u064c': 'u', '\u08f1': 'u', '\u064d': 'i', '\u08f2': 'i'}
# Alifs qui portent la voyelle : avec un point, alif de liaison ; sans point, hamza tombée.
ALIF = {'\u0870': 'a', '\u0872': 'u', '\u0874': 'i'}
LONG = {'a': 'ā', 'i': 'ī', 'u': 'ū', 'e': 'ē'}
LETTER = dict(zip('بتثجحخدذرزسشصضطظعغفقكلمنهويىےة', 'b t th j ḥ kh d dh r z s sh ṣ ḍ ṭ ẓ ʿ gh f q k l m n h w y y y t'.split()))


def tokenize(word):
    out = []
    for c in unicodedata.normalize('NFD', word):
        if unicodedata.category(c) == 'Mn' or c in SMALL_W + SMALL_Y:
            out[-1][1] += c
        else:
            out.append([c, ''])
    # Hamza portée (أ ؤ ئ ـٔ) : le support ne se prononce pas.
    return [('ء' if '\u0654' in m or '\u0655' in m else c, m) for c, m in out]


def is_hamza(t):
    return t[0] == 'ء'


def is_wasl(t):
    return t[0] in ALIF and (DOT_UP in t[1] or DOT_LOW in t[1])


def dropped(t):
    return t[0] in ALIF and not is_wasl(t)


def vowel(t):
    if dropped(t):
        return ALIF[t[0]]
    if t[0] in ALIF:
        return None
    if DOT_LOW in t[1]:
        return 'e'
    for m, v in ((FATHA, 'a'), (DAMMA, 'u'), (KASRA, 'i')):
        if m in t[1]:
            return v
    return next((TANWIN[c] for c in t[1] if c in TANWIN), None)


def tanwin(t):
    return any(c in TANWIN for c in t[1]) or (IQLAB in t[1] and vowel(t) is not None)


class Word:
    """Lecture d'un mot : prononciation et rôle de chaque signe."""

    def __init__(self, text):
        self.text = text
        t = self.t = tokenize(text)
        n = len(t)
        self.long = [False] * n  # lettre qui allonge la précédente
        self.mute = [False] * n
        self.article = None  # 'solaire' | 'lunaire' | 'naql'
        self.allah = -1
        out = ''
        prev = None  # dernière voyelle brève prononcée
        i = 0
        plain = ''.join(c for c, _ in t)
        if plain[-3:] == 'لله' and n >= 3:
            self.allah = n - 2
        while i < n:
            c, m = t[i]
            nxt = t[i + 1] if i + 1 < n else None
            bare = not vowel(t[i]) and SUKUN not in m and SHADDA not in m
            wasl = is_wasl(t[i]) or (
                c == 'ا' and i > 0 and not m and nxt and not vowel(nxt) and nxt[0] != 'ا'
                and not (nxt[0] in 'وىي' and SUKUN not in nxt[1]) and prev and not t[i - 1][0] in ALIF and self._closed(i))
            if wasl:
                if i == 0:
                    out += 'a' if DOT_UP in m else 'i'
                else:
                    self.mute[i] = True
                if nxt and nxt[0] == 'ل' and (is_wasl(t[i]) or n > i + 2):
                    i = self._article(i + 1)
                    out += self._piece
                    prev = self._prev
                else:
                    i += 1
                continue
            if dropped(t[i]):
                v = ALIF[c]
                out += v
                prev = v
                i += 1
                continue
            if i == self.allah - 1 and vowel(t[i]):  # « لِلهِ »
                out += LETTER[c] + vowel(t[i]) + 'llā'
                prev = None
                i += 2
                continue
            if c == 'ا' and SUKUN in m or (c == 'و' and SUKUN in m and prev == 'u'):
                self.mute[i] = True
                i += 1
                continue
            if c == 'ا' and (tanwin(t[i]) or IQLAB in m):
                out += 'an'
                prev = None
                i += 1
                continue
            stretch = bare and not is_hamza(t[i]) and i > 0 and prev and (
                (c == 'ا' and prev in 'ae') or (c == 'و' and (prev == 'u' or (prev == 'a' and DAGGER in m)))
                or (c in 'يىے' and (prev in 'ie' or (prev == 'a' and c != 'ي'))) or (c in 'يى' and DAGGER in m))
            if stretch:
                self.long[i] = True
                out = out[:-1] + LONG[prev]
                prev = None
                i += 1
                continue
            if c == 'ا':
                self.mute[i] = True
                i += 1
                continue
            if bare and not is_hamza(t[i]) and nxt and SHADDA in nxt[1] and c != 'ن':
                i += 1  # assimilée : ʿabattum
                continue
            base = ('' if i == 0 else 'ʾ') if is_hamza(t[i]) else LETTER[c]
            out += base * 2 if SHADDA in m and i > 0 else base
            v = vowel(t[i])
            prev = v
            if v:
                if tanwin(t[i]):
                    out += v + 'n'
                    prev = None
                elif (DAGGER in m and v == 'a') or (SMALL_W in m) or (SMALL_Y in m):
                    out += LONG[v]
                    prev = None
                else:
                    out += v
            i += 1
        self.sound = 'ana' if plain == 'ءنا' and SHADDA not in t[1][1] else out

    def _closed(self, i):
        nxt = self.t[i + 1]
        after = self.t[i + 2] if i + 2 < len(self.t) else None
        if after and after[0] == 'ا' and (tanwin(after) or IQLAB in after[1]):
            return False  # « مَالاࣰ » : le tanwīn est écrit sur l'alif
        # Alif de liaison après un préfixe : la lettre suivante n'a pas de voyelle.
        return SUKUN in nxt[1] or (after is not None and (SHADDA in after[1] or SUKUN in after[1] or nxt[0] == 'ن' or nxt[0] == 'ل'))

    def _article(self, i):
        """Lām qui suit l'alif de liaison ; renvoie l'indice de la lettre à lire ensuite."""
        t = self.t
        m = t[i][1]
        nxt = t[i + 1]
        self._prev = None
        if vowel(t[i]):  # la hamza est tombée, sa voyelle est passée au lām
            self.article = 'naql'
            v = vowel(t[i])
            self.mute[i + 1] = True
            long = self.text.endswith('اخِرَةُ')
            self.long[i + 1] = long
            self._piece = 'l' + (LONG[v] if long else v)
            self._prev = None if long else v
            return i + 2
        if SUKUN in m:
            self.article = 'lunaire'
            self._piece = 'l-'
            return i + 1
        if i + 1 == self.allah:
            self._piece = 'llā'
            return i + 2
        if SHADDA in nxt[1]:
            self.article = 'solaire'
            c = LETTER[nxt[0]]
            v = vowel(nxt)
            lng = DAGGER in nxt[1]
            self._piece = f'{c}-{c}' + (LONG[v] if lng else v)
            self._prev = None if lng else v
            return i + 2
        self._piece = 'lla'  # « الذي », « الليل » : lām doublé, écrit une fois
        self._prev = 'a'
        return i + 1


def rules(words, hafs):
    """Règles de chaque mot d'un verset lu en liaison, avec un arrêt à la fin."""
    res = []
    for w, wd in enumerate(words):
        t, n = wd.t, len(wd.t)
        found = []
        add = lambda r: r and r not in found and found.append(r)
        nw = words[w + 1].t if w + 1 < len(words) else None

        def follow(i):
            j = i + 1
            while j < n and wd.mute[j]:
                j += 1
            return (t[j], True) if j < n else (nw[0] if nw else None, False)

        for i, (c, m) in enumerate(t):
            nxt, same = follow(i)
            on_alif = i + 1 < n and t[i + 1][0] == 'ا' and (tanwin(t[i + 1]) or IQLAB in t[i + 1][1])
            v = 'a' if on_alif else vowel(t[i])  # tanwīn écrit sur l'alif qui suit
            quiet = not v and SHADDA not in m and not wd.mute[i]
            if tanwin(t[i]) or (c == 'ن' and quiet):
                if nxt is None or is_wasl(nxt):
                    pass
                elif dropped(nxt):
                    add('naql')
                elif is_hamza(nxt) or nxt[0] in 'هعحغخ':
                    add('izhar')
                elif nxt[0] in 'ينمو':
                    add('izhar' if same else 'idgham-ghunna')
                elif nxt[0] in 'لر':
                    add('izhar' if same else 'idgham-sans-ghunna')
                elif nxt[0] == 'ب':
                    add('iqlab')
                else:
                    add('ikhfa')
            if c == 'م' and quiet and nxt and not is_wasl(nxt):
                add('ikhfa-shafawi' if nxt[0] == 'ب' else 'idgham-shafawi' if nxt[0] == 'م' else 'izhar-shafawi')
            if c in 'نم' and SHADDA in m and i > 0:
                add('ghunna')
            stop = nw is None and i == n - 1 and not (c == 'ا')
            if c in 'قطبجد' and (SUKUN in m or stop):
                add('qalqala')
            if MADDAH in m:
                after = t[i + 1] if i + 1 < n else None
                if i == 0 and c == 'ي':
                    add('madd-munfasil')
                elif wd.text.endswith('رَٰٓيْتَ'):
                    add('hamza-adoucie')
                elif after and is_hamza(after):
                    add('madd-muttasil')
                elif after and SHADDA in after[1]:
                    add('madd-lazim')
                elif SMALL_W in m and c == 'م':
                    add('silat-mim')
                elif nxt and is_hamza(nxt):
                    add('madd-munfasil')
            if c == 'ر' and v in ('a', 'u') and i > 0:
                p = t[i - 1]
                kasra = vowel(p) == 'i' and not (i == 1 and p[0] in 'بل')
                ya = p[0] == 'ي' and (SUKUN in p[1] or wd.long[i - 1])
                if (kasra or ya) and not any(x[0] in 'خصضغطقظ' for x in t[i + 1:]):
                    add('ra-leger')
            if c == 'ل' and v == 'a' and i > 0 and t[i - 1][0] in 'صطظ' and vowel(t[i - 1]) in ('a', None):
                add('lam-lourd')
            if DOT_LOW in m and c not in ALIF:
                add('taqlil')
            badal = (is_hamza(t[i]) or dropped(t[i])) and v and not tanwin(t[i])
            if badal and i + 1 < n and wd.long[i + 1]:
                add('madd-badal')
        if wd.article == 'naql':
            add('naql')
            if 'لُاول' in wd.text:
                add('madd-badal')
        elif wd.article:
            add('lam-' + wd.article)
        if wd.text.endswith('لَاخِرَةُ'):
            add('naql')
            add('madd-badal')
        if wd.allah >= 0:
            add('nom-allah')
        # Hamza sans voyelle chez Ḥafṣ, voyelle longue chez Warsh.
        if re.search('[أؤئ]\u06e1', unicodedata.normalize('NFC', hafs[w])) and 'ʾ' not in wd.sound \
                and 'مُّوصَدَة' not in wd.text:  # Nāfiʿ : racine w-ṣ-d, sans hamza à l'origine
            add('ibdal')
        # La voyelle finale vient de la hamza du mot suivant.
        if nw and dropped(nw[0]) and w + 1 < len(words):
            add('naql')
        if w > 0 and dropped(t[0]):
            add('naql')
        if nw is None:
            last = n - 1
            before = last - 1
            if (before >= 0 and (wd.long[before] or DAGGER in t[before][1] or wd.allah == before)
                    and not wd.long[last] and not wd.mute[last] and t[last][0] != 'ا' and vowel(t[last])):
                add('madd-arid')
        res.append(found)
    return res


def main(src):
    index = json.loads((Path(src) / 'data/word-index.json').read_text())['words']
    wanted = {1, *range(93, 115)}
    verses, refs, basmala = {}, {}, []
    for x in index:
        if x['surah'] not in wanted:
            continue
        s, a, h = x['surah'], x['ayah']['warsh'], x['hafs']
        if a == 0:
            basmala.append((x['forms']['warsh'], x['forms']['hafs']))
            refs[f"1:1:{len(basmala)}"] = f'1:0:{len(basmala)}'
            continue
        v = verses.setdefault(s, {}).setdefault(a, [])
        v.append((x['forms']['warsh'], x['forms']['hafs']))
        refs[f"{h['surah']}:{h['ayah']}:{h['position']}"] = f'{s}:{a}:{len(v)}'

    bw = [Word(w) for w, _ in basmala]
    br = rules(bw, [h for _, h in basmala])
    opening = [[w.text, w.sound, ' '.join(r)] for w, r in zip(bw, br)]
    out = {}
    for s, by_verse in verses.items():
        out[s] = []
        for a in sorted(by_verse):
            forms = by_verse[a]
            words = [Word(w) for w, _ in forms]
            found = rules(words, [h for _, h in forms])
            line = []
            for i, wd in enumerate(words):
                sound = wd.sound
                if i > 0 and dropped(wd.t[0]):
                    sound = f'({sound[0]}){sound[1:]}'  # voyelle déjà dite par le mot précédent
                if i == len(words) - 1 and re.search('[\u06e1\u0628-\u0648]$', forms[i][1]) and vowel(wd.t[-1]):
                    sound = sound[:-1]  # voyelle de liaison avec la sourate suivante
                line.append([wd.text, sound, ' '.join(found[i])])
            out[s].append(line)
    data = {'basmala': opening, 'surahs': out, 'fromHafs': {k: v for k, v in refs.items() if k != v}}
    target = ROOT / 'src/content/reading/warshSurahs.json'
    target.write_text(json.dumps(data, ensure_ascii=False, separators=(',', ':')) + '\n')
    print(target, sum(len(v) for q in out.values() for v in q), 'mots')


if __name__ == '__main__':
    main(sys.argv[1])
