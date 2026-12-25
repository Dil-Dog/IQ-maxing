"""Makes the finished page's styles quicker to work out. Used by build.py; changes nothing you can see.

The problem: a browser sorts style rules by the last thing they name, so that a <b> is only checked against
rules that end in "b". A rule that ends in a list, like "html :is(.card, .tile)", can't be sorted: every
single element on the page is checked against it. Three hundred of those made every screen open slowly.

What this does: in the built page (never in src/) it writes such a list out in full:
    html :is(.card, .tile){...}     becomes     html .card,html .tile{...}
":is()" counts as strongly as its strongest member, so weaker members get a ":not(.zz)" (always true, adds
the missing weight) and the same rule still wins. Lists it can't sort by name are left as they are.
Write styles in src/ the way that reads best; this file takes care of the speed.
"""
import re

NAME = r"-?[A-Za-z_][\w-]*"
SIMPLE = re.compile(rf"""(?:{NAME})?(?:[.#]{NAME}|\[{NAME}(?:="[^"]*")?\])*""")  # b, .card, .card.on, svg.x, [data-a="b"]


def pieces(text, seps):
    """Cut text at the separator characters that are not inside (), [] or quotes. Gives [(piece, separator after it)]."""
    out, depth, quote, start, i = [], 0, "", 0, 0
    while i < len(text):
        c = text[i]
        if c == "\\":
            i += 1
        elif quote:
            quote = "" if c == quote else quote
        elif c in "\"'":
            quote = c
        elif c in "([":
            depth += 1
        elif c in ")]":
            depth -= 1
        elif not depth and c in seps:
            out.append((text[start:i], c))
            start = i + 1
        i += 1
    return out + [(text[start:], "")]


def parts(compound):
    """'b.on:is(.x, .y)::after' -> ['b', '.on', ':is(.x, .y)', '::after']"""
    found = re.findall(r"""::?[\w-]+(?:\((?:[^()"']|"[^"]*"|'[^']*'|\((?:[^()"']|"[^"]*"|'[^']*'|\((?:[^()]|\([^()]*\))*\))*\))*\))?"""
                       r"""|\[(?:[^\]"']|"[^"]*"|'[^']*')*\]|[.#](?:\\.|[\w-])+|\*|[\w-]+""", compound)
    return found if "".join(found) == compound else None


def split_last(selector):
    """'html .a > b.c' -> ('html .a > ', 'b.c'): everything before the last element, and the last element."""
    selector = selector.strip()
    head = "".join(p + s for p, s in pieces(selector, " >+~\n\t")[:-1])
    return head, selector[len(head):]


def weight(selector):
    """How strongly a selector counts: (ids, classes, tags). None if it holds something this file doesn't know."""
    total = [0, 0, 0]
    for compound, _ in pieces(selector.strip(), " >+~\n\t"):
        if not compound:
            continue
        found = parts(compound)
        if found is None:
            return None
        for p in found:
            add = (0, 0, 0)
            if p.startswith("#"):
                add = (1, 0, 0)
            elif p[0] in ".[":
                add = (0, 1, 0)
            elif p.startswith("::"):
                add = (0, 0, 1)
            elif re.match(r":(is|not|has)\(", p):
                add = strongest(p[p.index("(") + 1:-1])
            elif p.startswith(":where("):
                pass
            elif re.match(r":(nth-(last-)?child)\(.* of ", p) or p in (":before", ":after"):
                return None
            elif p[0] == ":":
                add = (0, 1, 0)
            elif p != "*":
                add = (0, 0, 1)
            if add is None:
                return None
            total = [a + b for a, b in zip(total, add)]
    return tuple(total)


def strongest(inner):
    all_ = [weight(s) for s, _ in pieces(inner, ",")]
    return None if None in all_ else max(all_)


def pad(missing):
    """Always-true conditions that add the missing weight."""
    return ":not(#zz)" * missing[0] + ":not(.zz)" * missing[1] + ":not(zz)" * missing[2]


def lacks(top, own):
    """True if a member has more of some kind of weight than the whole list counts for: that can't be taken away."""
    return any(a < b for a, b in zip(top, own))


def write_out(selector):
    """One selector -> the list of selectors that mean the same, or itself when there is nothing to gain."""
    head, last = split_last(selector)
    found = parts(last)
    if not found or any(p[0] in ".#" or re.match(r"[\w-]", p) for p in found):
        return [selector]  # already sorted by a name
    lists = [p for p in found if p.startswith(":is(")]
    if not lists:
        return [selector]
    whole = lists[0]
    inner = whole[4:-1]
    top = strongest(inner)
    if top is None:
        return [selector]
    rest = "".join(p for p in found if p is not whole and p != "*")
    out = []
    for member, _ in pieces(inner, ","):
        member = member.strip()
        if "::" in member:
            return [selector]
        own = weight(member)
        name = member
        if not SIMPLE.fullmatch(member) or lacks(top, own):
            # ".a > .b:not(.c)" -> ".b:where(.a > .b:not(.c))": sorted by .b, and an old browser may still skip it
            names = [p for p in parts(split_last(member)[1]) if p[0] in ".#" or re.match(r"[\w-]", p)]
            for key in sorted(names, key=lambda p: p[0] not in ".#") + [""]:
                name, own = f"{key}:where({member})", weight(key)
                if not lacks(top, own):
                    break
        out.append(head + name + pad([a - b for a, b in zip(top, own)]) + rest)
    return out


def fast_rules(css):
    """Go through a style sheet and write out the lists in every rule's selector."""
    out, i, n = [], 0, len(css)
    token = re.compile(r"""/\*.*?\*/|"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'|url\([^"')]*\)|[{};]""", re.S)
    start, frames, depth = 0, None, 0  # frames: how deep we were when a @keyframes block began
    for m in token.finditer(css):
        t = m.group()
        if t.startswith("/*") and not css[start:m.start()].strip():
            out.append(css[start:m.end()])
            start = m.end()
        elif t == "{":
            prelude = css[start:m.start()]
            text = prelude.strip()
            if text.startswith("@keyframes") or text.startswith("@-webkit-keyframes"):
                frames = depth
            elif ":is(" in text and text[0] != "@" and frames is None and "/*" not in text:
                prelude = ",".join(s for one, _ in pieces(text, ",") for s in write_out(one))
            out.append(prelude + "{")
            depth, start = depth + 1, m.end()
        elif t in "};":
            out.append(css[start:m.end()])
            start = m.end()
            if t == "}":
                depth -= 1
                frames = None if frames == depth else frames
    return "".join(out) + css[start:]


def fast_page(page):
    return re.sub(r"(<style>)(.*?)(</style>)", lambda m: m[1] + fast_rules(m[2]) + m[3], page, flags=re.S)
