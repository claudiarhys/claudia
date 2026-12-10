"""Turn the Readymag export (migration/readymag/*.json + source-assets/original/*)
into:

  source-assets/web-ready/<name>.(png|jpg)   cropped, sensibly sized master images
  content/content.json                       structured site content (CMS import + Nuxt snapshot)
  source-assets/IMAGES.md                    list of every image, where it is used, and its size

Run:  python migration/build_content.py
"""
import glob
import io
import json
import os
import re
import sys

from PIL import Image, ImageCms

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
RM = os.path.join(ROOT, "migration", "readymag")
ORIG = os.path.join(ROOT, "source-assets", "original")
OUT = os.path.join(ROOT, "source-assets", "web-ready")
os.makedirs(OUT, exist_ok=True)
os.makedirs(os.path.join(ROOT, "content"), exist_ok=True)
Image.MAX_IMAGE_PIXELS = None

_pages = {}
_masters = {}
manifest = []


def widgets(page):
    if page not in _pages:
        _pages[page] = json.load(open(os.path.join(RM, f"widgets-{page}.json"), encoding="utf-8"))
    return _pages[page]


def W(page, wid):
    return next(w for w in widgets(page) if w["_id"].endswith(wid))


def clean(s):
    return re.sub(r"[ \t]+", " ", s.replace("\xa0", " ")).strip()


def lines(page, wid):
    """Every non-empty line of a text widget, in order."""
    out = []
    for b in W(page, wid).get("blocks") or []:
        for ln in b["text"].split("\n"):
            if clean(ln):
                out.append(clean(ln))
    return out


def paras(page, wid):
    """Text of a widget with its blank lines kept (collapsed to one)."""
    text = "\n".join(clean(ln) for b in W(page, wid).get("blocks") or [] for ln in b["text"].split("\n"))
    return re.sub(r"\n{3,}", "\n\n", text).strip()


def src_path(url):
    name = url.split("?")[0].rsplit("/", 1)[-1]
    p = os.path.join(ORIG, name)
    if not os.path.exists(p):
        raise SystemExit(f"missing original: {name}")
    return p


def to_srgb(im):
    """Pictures saved with another colour profile (the reel posters are screenshots carrying the screen's own)
    are converted to sRGB; the files written here carry no profile, so their colours would shift otherwise."""
    icc = im.info.get("icc_profile")
    if not icc or im.mode not in ("RGB", "RGBA"):
        return im
    try:
        return ImageCms.profileToProfile(im, ImageCms.ImageCmsProfile(io.BytesIO(icc)), ImageCms.createProfile("sRGB"), outputMode=im.mode)
    except ImageCms.PyCMSError:
        return im


def save(name, im, used, note, max_w):
    im = to_srgb(im)
    if im.width > max_w:
        im = im.resize((max_w, round(im.height * max_w / im.width)), Image.LANCZOS)
    has_alpha = im.mode in ("RGBA", "LA", "P") and im.convert("RGBA").getextrema()[3][0] < 255
    if has_alpha:
        fn = name + ".png"
        im.convert("RGBA").save(os.path.join(OUT, fn), optimize=True)
    else:
        fn = name + ".jpg"
        im.convert("RGB").save(os.path.join(OUT, fn), quality=90, optimize=True, progressive=True)
    size = os.path.getsize(os.path.join(OUT, fn))
    manifest.append({"file": fn, "width": im.width, "height": im.height, "bytes": size, "used": used, "note": note})
    return {"file": fn, "width": im.width, "height": im.height}


def pic(name, page, wid, alt="", max_w=None, mult=4, note=""):
    """Crop a picture widget the way Readymag displayed it and save a master."""
    w = W(page, wid)
    cx, cy, cw, ch = (w.get(k) or 0 for k in ("cropX", "cropY", "cropW", "cropH"))
    key = (w["picture"]["url"].rsplit("/", 1)[-1], round(cx), round(cy), round(cw), round(ch))
    if key in _masters:  # same picture, same crop, already written for another page
        return {**_masters[key], "alt": alt}
    im = Image.open(src_path(w["picture"]["url"]))
    if cw and ch:
        im = im.crop((round(cx), round(cy), min(im.width, round(cx + cw)), min(im.height, round(cy + ch))))
    out = save(name, im, page, note, max_w or max(600, round(w["w"] * mult)))
    _masters[key] = dict(out)
    out["alt"] = alt
    return out


def raw(name, url, used, alt="", max_w=2400, note=""):
    out = save(name, Image.open(src_path(url)), used, note, max_w)
    out["alt"] = alt
    return out


def background(page):
    b = next(w for w in widgets(page) if w["type"] == "background")
    if not b.get("picture"):
        return None, 1
    return raw(f"bg-{page}", b["picture"]["url"], page, max_w=2000, note="page background texture"), b.get("opacity", 1)


def pt(*paras):
    """Portable Text. Each paragraph is a list of lines; a line is a string or a list of
    spans, where a span is 'text' or ('text', 'em') for the red accent or ('text', url)."""
    blocks = []
    for i, para in enumerate(paras):
        children, mark_defs = [], []
        for j, line in enumerate(para):
            spans = line if isinstance(line, list) else [line]
            for s in spans:
                text, mark = (s, None) if isinstance(s, str) else s
                marks = []
                if mark == "em":
                    marks = ["em"]
                elif mark:
                    key = f"l{i}{len(mark_defs)}"
                    mark_defs.append({"_key": key, "_type": "link", "href": mark})
                    marks = [key]
                children.append({"_type": "span", "_key": f"s{i}{len(children)}", "text": text, "marks": marks})
            if j < len(para) - 1:
                children.append({"_type": "span", "_key": f"s{i}{len(children)}", "text": "\n", "marks": []})
        blocks.append({"_type": "block", "_key": f"b{i}", "style": "normal", "markDefs": mark_defs, "children": children})
    return blocks


def link_of(page, wid):
    for e in (W(page, wid).get("entityMap") or {}).values():
        if e.get("type") == "LINK" and e["data"].get("type") == "URL":
            return e["data"]["url"]
    return ""


C = {}  # collection -> [ {slug, data} ]


def add(coll, slug, **data):
    C.setdefault(coll, []).append({"slug": slug, "data": data})


# ---------------------------------------------------------------- site
footer = [lines("home", i)[0] for i in ("c8e638", "b32368", "eef2a5")]
add(
    "site", "settings",
    title="claudia rhys",
    description="claudia rhys crafts narrative experiences: creative director at 45Press, designer, writer, zine maker.",
    email="claudiareesedesign@gmail.com",
    footer_left=footer[0], footer_center=footer[1], footer_right=footer[2],
    socials=[
        {"label": "instagram", "short": "insta", "url": "https://www.instagram.com/claudiarhys"},
        {"label": "substack", "short": "sub", "url": "https://claudiarhys.substack.com/"},
        {"label": "tumblr", "short": "tumb", "url": "https://www.tumblr.com/claudiarhys"},
    ],
    glyph=pic("glyph-dagger", "archives", "b50717", "", max_w=300, note="red dagger glyph"),
    favicon=raw("favicon", "favicon-144.png", "site", note="favicon"),
)

# ---------------------------------------------------------------- home
add(
    "page_home", "home",
    seo_title="claudia rhys",
    headline=pic("home-headline", "home", "9c98be", "hi, i'm claudia", max_w=1713, note="headline lettering"),
    tagline=pic("home-tagline", "home", "44bc69", "i craft narrative experiences. bha mi 's a' chnoc o chunnaic mi thu", max_w=1433, note="tagline lettering"),
    collage=pic("home-collage", "home", "aec333", "", max_w=2832, note="medieval collage behind the headline"),
    collage_opacity=0.7,
)

# ---------------------------------------------------------------- archives (work)
bg, bg_op = background("archives")
intro = lines("archives", "1d3772")
collab = lines("archives", "481ccc")
add(
    "page_archives", "archives",
    seo_title="claudia rhys — work",
    seo_description="selected works with 45Press and personal work: sites for Bob Dylan, Bruce Springsteen, Laufey, Outkast, Celine Dion and more.",
    heading=pic("archives-heading", "archives", "8fd34c", "i build the digital stages for the stories you listen to", max_w=3000, note="page heading lettering"),
    subtitle=lines("archives", "ad79d7")[0],
    intro=pt(intro[1:4], intro[4:8]),
    kicker=intro[8],
    collab=pt([["my work at 45Press is a ", ("collaborative effort,", "em")], ["& ", ("i’ve been proud", "em"), " to contribute to projects alongside:"]]),
    clients=pic("archives-clients", "archives", "099c1f", "sony music entertainment, columbia records, rca records, legacy recordings, arista recordings, amazon music, epic records, awal, beggars music group, disney, feld entertainment, provident label group", max_w=3072, note="client list lettering"),
    artists=pic("archives-artists", "archives", "9522ef", "with artists such as: blink 182, bob dylan, bruce springsteen, celine dion, doja cat, elvis presley, gavin degraw, greta van fleet, john mayer, lamb of god, laufey, luke combs, miles davis, modest mouse, outkast, usher, whitney houston, wu tang clan", max_w=3072, note="artist list lettering"),
    personal_heading=pic("archives-unresolved-heading", "archives", "b3db13", "and now, the unresolved", max_w=1400, note="personal work heading lettering"),
    personal_subtitle=lines("archives", "3f61ea")[0],
    personal_hint=lines("archives", "8ce32e")[0],
    creature=pic("decor-creature", "archives", "ff3f31", "", max_w=568, note="creature drawing either side of the personal work heading"),
    star=pic("decor-star", "archives", "601bb0", "", max_w=1364, note="paper star behind the page heading"),
    background=bg, background_opacity=bg_op,
)
assert collab[0].startswith("my work at 45Press"), collab

projects = [
    ("beggars-music", "2a8c98", "3857b4", "c258af"), ("sony-music-latin", "20057b", "975c1e", "fac100"), ("arista", "5feec9", "10ab04", "4606d4"),
    ("laufey", "208f16", "24edf1", "a28ca8"), ("bruce-springsteen", "643eb6", "4b25cb", "8153a5"), ("bob-dylan", "06fd53", "b116e8", "ec3986"),
    ("modest-mouse", "008ec9", "0ece54", "a3d7a1"), ("outkast", "1a1c36", "1a1c3a", "d8b394"), ("celine-dion", "0c65bd", "d70278", "1421e6"),
]
for n, (slug, img_id, txt_id, folio_id) in enumerate(projects, 1):
    t = lines("archives", txt_id)
    ft = lines("portfolio", folio_id)
    add(
        "projects", slug,
        title=t[0], role=" ".join(t[1:-1]), link_label=t[-1],
        portfolio_title=ft[0], portfolio_role=ft[1],
        url=W("archives", img_id).get("clickLink") or link_of("archives", txt_id),
        image=pic(f"project-{slug}", "archives", img_id, f"{t[0]} website", max_w=1200, note="professional work thumbnail"),
        sort=n,
    )

# personal work: free-form collages. Positions are stored as % of the cluster width
# so the arrangement scales with the layout.
CLUSTER_W = 307
clusters = [
    ("hush-now-creature-volume-2", "531e21", (133, 1985), ["bbe905", "510743", "a7e97e", "2f4296", "6f14d0", "b9b857"]),
    ("hush-now-creature-volume-1", "52dc17", (581, 1985), ["51e005", "c00d6a", "8ace04", "a052dd", "b5f06a", "b5f20e"]),
    ("things-i-do-when-i-get-bored", "baba3a", (133, 2407), ["6ffcb6", "bb0192", "a3311b", "70358b", "6eb0a5", "20dd10"]),
    ("i-found-god-at-a-stoplight", "ba7dd7", (581, 2407), ["a09ce3", "6d1018", "78cb24", "4f560f"]),
]
pc = lambda v: round(v / CLUSTER_W * 100, 2)
for n, (slug, txt_id, (ox, oy), img_ids) in enumerate(clusters, 1):
    tw = W("archives", txt_id)
    t = lines("archives", txt_id)
    n_title = sum(1 for b in tw["blocks"] if clean(b["text"]) and "F4381B64" not in json.dumps(next(s for s in tw["styles"] if s["key"] == b["key"])) and b is not tw["blocks"][-1]) - 1
    align = (tw["blocksMeta"][0]["data"].get("align") or "align-left").replace("align-", "")
    images = []
    for k, wid in enumerate(img_ids, 1):
        w = W("archives", wid)
        im = pic(f"personal-{slug}-{k}", "archives", wid, f"{' '.join(t[:n_title])} ({k})", max_w=1800, note="personal work collage (opens in lightbox)")
        images.append({"image": im, "x": pc(w["x"] - ox), "y": pc(w["y"] - oy), "w": pc(w["w"]), "z": w["z"]})
    bottom = max(i["y"] + i["w"] * i["image"]["height"] / i["image"]["width"] for i in images)
    add(
        "personal_works", slug,
        title="\n".join(t[:n_title]), blurb="\n".join(t[n_title:-1]), link_label=t[-1],
        url=link_of("archives", txt_id),
        text_align=align, text_x=pc(tw["x"] - ox), text_y=pc(tw["y"] - oy), text_w=pc(tw["w"]),
        height=round(max(bottom, pc(tw["y"] - oy + tw["h"])), 2),
        images=images, sort=n,
    )

# ---------------------------------------------------------------- narratives (writing)
bg, bg_op = background("narratives")
intro = lines("narratives", "99b85d")
cta = W("narratives", "243593")
outro = lines("narratives", "fa9d6c")
add(
    "page_narratives", "narratives",
    seo_title="claudia rhys — writing",
    seo_description="a catalog of small unresolved things: essays, poems and the lost river series by claudia rhys.",
    heading=pic("narratives-heading", "narratives", "eaf8a3", "a catalog of small unresolved things", max_w=3000, note="page heading lettering"),
    intro=pt(intro[0:2], intro[2:4]),
    cta_label=cta["text"], cta_url=cta["clickLink"],
    reel_heading=pic("narratives-reel-heading", "narratives", "c6256b", "a visual story", max_w=1200, note="reel heading lettering"),
    outro=pt([outro[0], ["my ", ("instagram", "https://www.instagram.com/claudiarhys")], outro[2], outro[3]]),
    background=bg, background_opacity=bg_op,
)
assert outro[1] == "my instagram", outro

writings = [
    # slug, image, title, tagline, excerpt widgets, button, featured
    ("well-meet-again-on-the-river-someday", "307c87", "a439a5", "c1da15", "4f946e", "df822a", True),
    ("why-workaholics-was-the-last-time", "66093b", "bbca4a", "2f69e3", "447c02", "7021ef", False),
    ("curious-creatures-ducks", "a6d838", "affc71", "44c1b3", "0ca8cf", "1a771e", False),
    ("i-am-me-in-my-perfected-form", "b9ce7e", "9281c4", "6eeda7", None, "59ed6f", False),
    ("the-victoria-bridge", "1aef5c", "9d714f", "89d867", None, "c403a8", False),
]
for n, (slug, img_id, t_id, tag_id, ex_id, btn_id, featured) in enumerate(writings, 1):
    title = " ".join(lines("narratives", t_id))
    btn = W("narratives", btn_id)
    add(
        "writings", slug,
        title=title, tagline=" ".join(lines("narratives", tag_id)),
        excerpt=paras("narratives", ex_id) if ex_id else "",
        link_label=btn["text"], url=btn["clickLink"].split("?")[0],
        image=pic(f"writing-{slug}", "narratives", img_id, title, max_w=1480 if featured else 1000, note="writing cover"),
        featured=featured, sort=n,
    )

reels = sorted((w for w in widgets("narratives") if w["type"] == "video"), key=lambda w: w["x"])
for n, w in enumerate(reels, 1):
    add(
        "reels", f"reel-{n}",
        title=f"reel {n}",
        poster=raw(f"reel-{n}-poster", w["picture"]["url"], "narratives", f"reel {n}", max_w=720, note="video poster"),
        video={"file": f"reel-{n}.mp4", "width": w["file_meta"]["width"], "height": w["file_meta"]["height"], "duration": w["file_meta"]["duration"]},
        hls=w["url"], sort=n,
    )

# ---------------------------------------------------------------- manifesto (about)
bg, bg_op = background("manifesto")
bio = lines("manifesto", "a47d9f")
pl_intro = lines("manifesto", "c20231")
tracks = []
for ln in lines("manifesto", "79a997"):
    title, artist = [clean(x) for x in re.split(r"\s+\u2020\s+", ln, maxsplit=1)]
    tracks.append({"title": title, "artist": artist})
add(
    "page_manifesto", "manifesto",
    seo_title="claudia rhys — about",
    seo_description="in which i try to explain: claudia rhys, creative director at 45Press, designs things that feel like something.",
    heading=pic("manifesto-heading", "manifesto", "335f8b", "in which i try to explain", max_w=2715, note="page heading lettering with portrait star"),
    bio=pt(
        [bio[0]], bio[1:4], bio[4:6], bio[6:8], bio[8:10],
        [[("currently:", "em"), " creative director @ 45press"], [("always:", "em"), " making stuff i probably don’t need to make"]],
    ),
    bio_note=bio[-1],
    woodcuts=pic("manifesto-woodcuts", "manifesto", "f80ac6", "two medieval woodcut prints", max_w=542, note="woodcut pair (shown twice)"),
    playlist_heading=pic("manifesto-playlist-heading", "manifesto", "e5641e", "and the world gathered singing", max_w=2400, note="playlist heading lettering"),
    playlist_art=pic("manifesto-playlist-scroll", "manifesto", "cdb058", "a medieval figure unrolling a parchment scroll", max_w=2232, note="figure + parchment scroll behind the playlist"),
    playlist_intro=pt([pl_intro[0], ["so, i'd like to think i have good taste. ", ("here is what i'm listening to:", "em")]]),
    playlist_url=link_of("manifesto", "79a997").split("?")[0],
    tracks=tracks,
    background=bg, background_opacity=bg_op,
)
assert bio[10].startswith("currently:") and len(tracks) == 9, (bio, tracks)

# ---------------------------------------------------------------- correspondences (contact)
bg, bg_op = background("correspondences")
t = lines("correspondences", "8c0cc9")
photos = []
# each cut-out is a dark silhouette with the (dimmed) photo laid over it
for name, backing, photo in (("pigeon-back", "8139ee", "598111"), ("kid-posing", "4fd3e3", "824cdf"), ("kid-sitting", "c9847c", "f5a557"), ("peace-sign", "76c5d4", "39a839")):
    w = W("correspondences", photo)
    photos.append({
        "image": pic(f"contact-{name}", "correspondences", photo, "", mult=5, note="draggable cut-out photo"),
        "silhouette": pic(f"contact-{name}-silhouette", "correspondences", backing, "", mult=2.5, note="dark silhouette behind the cut-out"),
        "opacity": w.get("opacity", 0.3),
        "x": w["x"], "y": w["y"], "w": w["w"], "rotate": w.get("angle") or 0, "z": w["z"],
        "phone_hidden": bool((w.get("viewport_phone_portrait") or {}).get("hidden")),
    })
gw = W("correspondences", "0648cd")
add(
    "page_correspondences", "correspondences",
    seo_title="claudia rhys — contact",
    seo_description="where we might speak of other things. available by carrier pigeon, or email.",
    heading=pic("correspondences-heading", "correspondences", "958a54", "where we might speak of other things", max_w=3000, note="page heading lettering"),
    title=t[0],
    email_intro=pt([[(t[1], "em")], [t[2]]]), email_label=W("correspondences", "c78d3e")["text"],
    follow_intro=pt([[(t[3], "em")], [t[4]], [t[5]]]),
    elsewhere_intro=pt([[t[6]], [t[7]]]),
    footnote=t[8],
    photos=photos,
    ghost={"image": pic("contact-ghost", "correspondences", "0648cd", "a holographic ghost sticker", max_w=442, note="draggable ghost sticker"), "x": gw["x"], "y": gw["y"], "w": gw["w"], "z": gw["z"]},
    background=bg, background_opacity=bg_op,
)
assert len(t) == 9, t

# ---------------------------------------------------------------- portfolio (unlinked page)
# A separate, light-themed page. Collage positions are canvas pixels (the page is 1024 wide),
# measured from the left edge of the page and the top of the collage's own section.
P = "portfolio"
star = pic("portfolio-star", P, "b0618d", "", max_w=512, note="sparkle beside the section headings")
t = paras(P, "bd1afa").split("\n\n")
assert len(t) == 3 and t[1].startswith("how cool"), t
marquee = lambda wid: [clean(x) for x in re.sub(r"<strong>.*?</strong>", "", re.search(r"<span>(.*?)</span>", W(P, wid)["code"], re.S).group(1)).split("|") if clean(x)]
add(
    "page_portfolio", "portfolio",
    seo_title="claudia rhys — portfolio",
    seo_description="hi, i'm claudia! web design and digital art by claudia rhys, creative director at 45Press",
    hello_start="hi, i'm", hello_end="claudia!",
    photo=pic("portfolio-hero-photo", P, "e67bac", "claudia as a kid, sitting down", max_w=700, note="photo inside the hi, i'm claudia! headline"),
    ghost=pic("portfolio-ghost", P, "3293b7", "a holographic ghost sticker", max_w=452, note="floating ghost that links to the main site"),
    ghost_label="enter my brain!",
    # the phone layout alone has these: a line of Gaelic in the top corner, and a paper star (shown four times)
    phone_note="\n".join(lines(P, "7fbc97")),
    phone_star=pic("portfolio-phone-star", P, "76bbd9", "", max_w=975, note="paper star on the phone layout"),
    sticker_left=pic("portfolio-sticker-kid", P, "0f5632", "", max_w=400, note="small cut-out beside the bio"),
    sticker_right=pic("portfolio-sticker-alien", P, "5f4fcb", "", max_w=300, note="alien sticker beside the bio"),
    # one paragraph, eight lines; the highlighted phrases get the coloured bars
    bio=pt([
        ["I like to design things that ", ("feel like something.", "em")],
        "sometimes that’s a website. sometimes it’s a",
        [("weird little idea", "em"), " that turns into a whole world"],
        "I like patterns symbols, Weird little",
        "details people might miss. Currently",
        ["I serve as ", ("Creative Director at 45Press,", "em")],
        "where we specialize in bringing the music",
        "industry’s biggest stories to life.",
    ]),
    cta_label=W(P, "186660")["text"],
    star=star,
    web_heading_start="web", web_heading_end="design",
    web_intro=pt(t[0].split("\n"), [(t[1], "em")], t[2].split("\n")),
    labels="\n".join(marquee("ea9e59")),
    artists_label="Some Artists I’ve worked with:",
    artists="\n".join(marquee("a84cab")),
    art_heading_start="digital", art_heading_end="art",
    logo=pic("portfolio-logo", P, "9b2f2a", "hi! im claudia", max_w=1300, note="sticker lettering above the footer buttons"),
    buttons=[
        {"label": W(P, "69e42d")["text"], "url": W(P, "69e42d")["clickLink"], "color": "pink"},
        {"label": W(P, "d093b3")["text"], "url": W(P, "d093b3")["clickLink"].replace("http://", "https://www."), "color": "blue"},
        {"label": W(P, "4b93f6")["text"], "url": W(P, "4b93f6")["clickLink"].replace("http://", "https://"), "color": "green"},
        {"label": W(P, "d09473")["text"], "url": "/", "color": "outline"},
    ],
)
assert len(C["page_portfolio"][0]["data"]["labels"].split("\n")) == 12, C["page_portfolio"][0]["data"]["labels"]

art = [
    ("hush-now-creature-vol-1", "8fd3ca", "78742c", 2489, ["46c18b", "c26cd0", "cad526", "5c2758", "59d044", "759606"]),
    ("hush-now-creature-vol-2", "d92558", "1936c3", 2965, ["5a791d", "ceb0d0", "929e66", "f75959", "f40893", "c26d29"]),
    ("doodles-stuff-like-that", "b771e6", "d97f1e", 3549, ["75c86e", "59d0d1", "ff820d", "ceb11b", "ff8212", "a14dc9"]),
]
prev_bottom = None
for n, (slug, txt_id, btn_id, oy, img_ids) in enumerate(art, 1):
    tw, bw = W(P, txt_id), W(P, btn_id)
    t = lines(P, txt_id)
    images = []
    for k, wid in enumerate(img_ids, 1):
        w = W(P, wid)
        im = pic(f"portfolio-{slug}-{k}", P, wid, f"{t[0]} ({k})", max_w=1800, note="portfolio collage (opens in lightbox)")
        images.append({"image": im, "x": round(w["x"]), "y": round(w["y"] - oy), "w": round(w["w"]), "z": w["z"], "shadow": bool(w.get("isShadowEnabled"))})
    bottom = max(i["y"] + i["w"] * i["image"]["height"] / i["image"]["width"] for i in images)
    add(
        "portfolio_art", slug,
        title=t[0], blurb=t[1], link_label=bw["text"], url=bw["clickLink"],
        text_align=(tw["blocksMeta"][0]["data"].get("align") or "align-left").replace("align-", ""),
        text_x=round(tw["x"]), text_y=round(tw["y"] - oy), text_w=round(tw["w"]),
        gap=0 if prev_bottom is None else round(oy - prev_bottom),  # space above, after the previous collage
        height=round(bottom), images=images, sort=n,
    )
    prev_bottom = oy + round(bottom)

json.dump({"collections": C}, open(os.path.join(ROOT, "content", "content.json"), "w", encoding="utf-8"), indent=1, ensure_ascii=False)

# ---------------------------------------------------------------- image list
total = sum(m["bytes"] for m in manifest)
with open(os.path.join(ROOT, "source-assets", "IMAGES.md"), "w", encoding="utf-8") as f:
    f.write(f"# Images\n\n{len(manifest)} files in `web-ready/`, {total / 1e6:.1f} MB in total. Already cropped and resized from the Readymag originals in `original/`.\n\n")
    f.write("| file | size | px | page | what it is |\n|---|---|---|---|---|\n")
    for m in sorted(manifest, key=lambda m: -m["bytes"]):
        f.write(f"| {m['file']} | {m['bytes'] / 1024:.0f} KB | {m['width']}x{m['height']} | {m['used']} | {m['note']} |\n")
print(f"{len(manifest)} images, {total / 1e6:.1f} MB; collections:", {k: len(v) for k, v in C.items()})
