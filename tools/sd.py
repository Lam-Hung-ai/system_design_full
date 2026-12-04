#!/usr/bin/env python3
"""sd — công cụ quản lý cây nội dung khoá học System Design.

Chỉ dùng thư viện chuẩn của Python (>= 3.9). Chạy từ bất kỳ đâu:

    python3 tools/sd.py validate            # kiểm tra toàn bộ cây content/
    python3 tools/sd.py sync                # cập nhật STATUS.md + các khối tự sinh trong README
    python3 tools/sd.py tree [--lessons]    # in cây (track > area > module [> lesson]) + trạng thái
    python3 tools/sd.py new-area <parent-id> <slug> --title "..."          # parent = track hoặc area
    python3 tools/sd.py new-module <parent-id> <slug> --title "..." --level N   # parent = track hoặc area
    python3 tools/sd.py new-lesson <module-id> <slug> --title "..." [--covers "..."]...
    python3 tools/sd.py scaffold <lesson-id> [--files storyline,content,...]
    python3 tools/sd.py slides [--track hld] [--module hld/scale-and-performance/scalability]   # bảng mã mục / deck slide
    python3 tools/sd.py slide-new <lesson-id>        # tạo slide/slides/<deck-id>/index.tsx từ templates/slide/
    python3 tools/sd.py slide-stamp <lesson-id>      # đánh dấu deck đã khớp content.md hiện tại
    python3 tools/sd.py slide-rename [--apply]       # đổi tên deck khi số mục của bài đổi

Quy ước đầy đủ: docs/structure.md, docs/schema.md, docs/workflow.md.
"""
from __future__ import annotations

import argparse
import hashlib
import json
import re
import sys
from datetime import datetime, timezone
from dataclasses import dataclass, field
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
CONTENT = ROOT / "content"
TEMPLATES = ROOT / "templates"
SLIDES = ROOT / "slide" / "slides"

STATUSES = ["planned", "briefed", "outlined", "drafted", "reviewed", "done"]
LEVELS = {1: "Bắt buộc", 2: "Rất quan trọng", 3: "Trung cấp", 4: "Nâng cao", 5: "Chuyên sâu"}
KINDS = ["concept", "case-study", "intro"]
PLAN_STATES = ["pending", "ready"]

# Một bài học ở trạng thái S thì các file của mọi giai đoạn <= S phải tồn tại và không còn TODO.
STAGE_FILES = {
    "briefed": ["README.md"],
    "outlined": ["storyline.md"],
    "drafted": ["content.md"],
    "reviewed": ["research.md", "exercises.md"],
}
LESSON_FILES = ["README.md", "storyline.md", "content.md", "research.md", "exercises.md"]
LESSON_ALLOWED = set(LESSON_FILES) | {"assets"}

# Các khối nội dung có kiểu trong content.md (cú pháp container ":::kiểu{thuộc tính}" ... ":::")
BLOCK_TYPES = {
    "scenario", "requirements", "problem", "analogy", "concept", "terms", "figure", "example", "steps",
    "evolution", "tradeoff", "compare", "failure", "decision", "pitfall", "checkpoint", "interactive",
    "takeaway", "aside",
}
FIGURE_KINDS = {"sequence", "flow", "architecture", "state", "timeline", "chart", "table", "graph", "illustration", "interactive"}
# khối bắt buộc (mỗi phần tử là tập "một trong") khi bài ở trạng thái >= drafted, theo kind
REQUIRED_BLOCKS = {
    "concept": [{"scenario"}, {"problem"}, {"figure"}, {"tradeoff", "compare"}, {"failure"}, {"checkpoint"}, {"takeaway"}],
    "case-study": [{"scenario"}, {"requirements"}, {"figure"}, {"evolution", "steps"}, {"tradeoff"}, {"failure"}, {"checkpoint"}, {"takeaway"}],
    "intro": [{"scenario"}, {"checkpoint"}, {"takeaway"}],
}
MIN_FIGURES = {"concept": 1, "case-study": 2, "intro": 0}
RECOMMENDED_BLOCKS = {"concept": ["analogy", "terms", "example"], "case-study": ["example"], "intro": []}
MODULE_ALLOWED_FILES = {"README.md", "source.md"}
NODE_TYPES = ["track", "area", "module", "lesson"]
# loại con được phép dưới mỗi loại cha
CHILD_TYPES = {"track": {"area", "module"}, "area": {"area", "module"}, "module": {"lesson"}, "lesson": set()}

DIR_RE = re.compile(r"^(\d{2})-([a-z0-9]+(?:-[a-z0-9]+)*)$")
SLUG_RE = re.compile(r"^[a-z0-9]+(?:-[a-z0-9]+)*$")
TODO_RE = re.compile(r"\bTODO\b")


# --------------------------------------------------------------------------- #
# Frontmatter: tập con YAML đủ dùng (xem docs/schema.md)
# --------------------------------------------------------------------------- #

def _split_top(s: str) -> list[str]:
    """Tách chuỗi theo dấu phẩy ở cấp cao nhất, tôn trọng dấu nháy."""
    parts, cur, quote, esc = [], [], None, False
    for ch in s:
        if quote:
            cur.append(ch)
            if esc:
                esc = False
            elif ch == "\\" and quote == '"':
                esc = True
            elif ch == quote:
                quote = None
        elif ch in "\"'":
            quote = ch
            cur.append(ch)
        elif ch == ",":
            parts.append("".join(cur))
            cur = []
        else:
            cur.append(ch)
    tail = "".join(cur).strip()
    if tail or parts:
        parts.append(tail)
    return [p.strip() for p in parts if p.strip() != ""]


def parse_scalar(raw: str):
    s = raw.strip()
    if s == "":
        return ""
    if s[0] == '"':
        return json.loads(s)
    if s[0] == "'":
        if len(s) < 2 or s[-1] != "'":
            raise ValueError(f"chuỗi nháy đơn chưa đóng: {s}")
        return s[1:-1].replace("''", "'")
    if s[0] == "[":
        if s[-1] != "]":
            raise ValueError(f"danh sách inline chưa đóng: {s}")
        return [parse_scalar(p) for p in _split_top(s[1:-1])]
    s = re.sub(r"\s+#.*$", "", s)
    if s in ("true", "false"):
        return s == "true"
    if s in ("null", "~"):
        return None
    if re.fullmatch(r"-?\d+", s):
        return int(s)
    return s


def parse_frontmatter(text: str):
    """Trả về (meta, body, errors)."""
    errors: list[str] = []
    if not text.startswith("---\n"):
        return {}, text, ["thiếu frontmatter (file phải bắt đầu bằng '---')"]
    end = text.find("\n---", 3)
    if end == -1:
        return {}, text, ["frontmatter không có dòng đóng '---'"]
    block = text[4:end]
    body = text[end + 4:].lstrip("\n")
    meta: dict = {}
    key = None
    for lineno, line in enumerate(block.split("\n"), start=2):
        if not line.strip() or line.lstrip().startswith("#"):
            continue
        m_item = re.match(r"^\s*-\s+(.*)$", line)
        if m_item and key is not None and isinstance(meta.get(key), list):
            try:
                meta[key].append(parse_scalar(m_item.group(1)))
            except ValueError as e:
                errors.append(f"dòng {lineno}: {e}")
            continue
        m_kv = re.match(r"^([A-Za-z_][A-Za-z0-9_]*):(?:\s+(.*)|\s*)$", line)
        if not m_kv:
            errors.append(f"dòng {lineno}: không hiểu '{line.strip()}' (chỉ hỗ trợ 'key: value' và danh sách '- item')")
            continue
        key = m_kv.group(1)
        val = m_kv.group(2)
        if val is None or val.strip() == "" or val.strip().startswith("#"):
            meta[key] = []  # có thể là danh sách block; nếu không có item thì coi là rỗng
            # nếu thực ra là scalar rỗng thì validator sẽ phát hiện qua kiểu dữ liệu mong đợi
        else:
            try:
                meta[key] = parse_scalar(val)
            except (ValueError, json.JSONDecodeError) as e:
                errors.append(f"dòng {lineno}: {e}")
                meta[key] = None
    return meta, body, errors


def q(s: str) -> str:
    """Trích dẫn chuỗi cho YAML (JSON string hợp lệ trong YAML)."""
    return json.dumps(s, ensure_ascii=False)


def yaml_list(items) -> str:
    """Danh sách block cho frontmatter, bắt đầu ngay sau 'key:'."""
    items = list(items)
    if not items:
        return " []"
    return "".join(f"\n  - {q(i)}" for i in items)


# --------------------------------------------------------------------------- #
# Mô hình cây
# --------------------------------------------------------------------------- #

@dataclass
class Issues:
    items: list = field(default_factory=list)

    def error(self, path, msg):
        self.items.append(("error", _rel(path), msg))

    def warn(self, path, msg):
        self.items.append(("warn", _rel(path), msg))

    @property
    def errors(self):
        return [i for i in self.items if i[0] == "error"]

    @property
    def warnings(self):
        return [i for i in self.items if i[0] == "warn"]


def _rel(p) -> str:
    try:
        return str(Path(p).resolve().relative_to(ROOT))
    except ValueError:
        return str(p)


@dataclass
class Node:
    kind: str  # track | module | lesson
    path: Path
    id: str
    meta: dict
    body: str
    parent: "Node | None" = None
    children: list = field(default_factory=list)

    @property
    def readme(self) -> Path:
        return self.path / "README.md"

    @property
    def prefix(self) -> str:
        return self.path.name[:2]

    @property
    def slug(self) -> str:
        return self.path.name[3:]

    @property
    def status(self) -> str:
        return str(self.meta.get("status", "planned"))


def load_node(path: Path, parent, issues: Issues):
    m = DIR_RE.match(path.name)
    if not m:
        issues.error(path, "tên thư mục phải dạng 'NN-slug' (NN: 2 chữ số, slug: a-z0-9 và dấu '-')")
        return None
    slug = m.group(2)
    node_id = slug if parent is None else f"{parent.id}/{slug}"
    readme = path / "README.md"
    if not readme.is_file():
        issues.error(path, "thiếu README.md")
        return None
    meta, body, fm_errors = parse_frontmatter(readme.read_text(encoding="utf-8"))
    for e in fm_errors:
        issues.error(readme, e)
    kind = meta.get("type")
    if kind not in NODE_TYPES:
        issues.error(readme, f"type phải thuộc {NODE_TYPES} (đang là {kind!r})")
        return None
    if parent is None and kind != "track":
        issues.error(readme, "thư mục ngay dưới content/ phải là type: track")
    if parent is not None and kind not in CHILD_TYPES[parent.kind]:
        issues.error(readme, f"type '{kind}' không được đặt dưới '{parent.kind}' (cho phép: {sorted(CHILD_TYPES[parent.kind]) or 'không có'})")
    node = Node(kind, path, node_id, meta, body, parent)
    for child in sorted(p for p in path.iterdir() if p.is_dir() and p.name != "assets"):
        if kind == "lesson":
            issues.warn(child, "thư mục lạ trong bài học (chỉ cho phép assets/)")
            continue
        c = load_node(child, node, issues)
        if c:
            node.children.append(c)
    return node


def load_tree(issues: Issues) -> list[Node]:
    if not CONTENT.is_dir():
        issues.error(CONTENT, "không có thư mục content/")
        return []
    tracks = []
    for d in sorted(p for p in CONTENT.iterdir() if p.is_dir()):
        n = load_node(d, None, issues)
        if n:
            tracks.append(n)
    return tracks


def walk(nodes):
    for n in nodes:
        yield n
        yield from walk(n.children)


def modules_of(tracks):
    """Module lá (chứa bài học)."""
    return [n for n in walk(tracks) if n.kind == "module"]


def root_track(n: Node) -> Node:
    while n.parent is not None:
        n = n.parent
    return n


def descendants_lessons(n: Node):
    return [x for x in walk(n.children) if x.kind == "lesson"]


def descendants_modules(n: Node):
    return [x for x in walk(n.children) if x.kind == "module"]


def area_chain(n: Node) -> str:
    """Đường dẫn các area bao quanh node (để hiển thị)."""
    parts, p = [], n.parent
    while p is not None and p.kind != "track":
        parts.append(p.slug)
        p = p.parent
    return "/".join(reversed(parts))


def lessons_of(tracks):
    return [n for n in walk(tracks) if n.kind == "lesson"]


def as_list(v):
    if v is None or v == "":
        return []
    return v if isinstance(v, list) else [v]


# --------------------------------------------------------------------------- #
# Validate
# --------------------------------------------------------------------------- #

def validate(tracks: list[Node], issues: Issues):
    by_id: dict[str, Node] = {}
    for n in walk(tracks):
        if n.id in by_id:
            issues.error(n.readme, f"id trùng với {by_id[n.id].readme}")
        by_id[n.id] = n

    # prefix NN phải duy nhất & liên tục trong cùng cấp
    for sibling_group in [tracks] + [n.children for n in walk(tracks)]:
        prefixes = [s.prefix for s in sibling_group]
        if len(prefixes) != len(set(prefixes)):
            for s in sibling_group:
                if prefixes.count(s.prefix) > 1:
                    issues.error(s.path, f"tiền tố thứ tự '{s.prefix}' bị trùng trong cùng thư mục cha")

    for n in walk(tracks):
        _validate_common(n, by_id, issues)
        if n.kind == "area":
            _validate_area(n, issues)
        elif n.kind == "module":
            _validate_module(n, issues)
        elif n.kind == "lesson":
            _validate_lesson(n, issues)

    _check_cycles(by_id, issues)
    _check_stray_files(tracks, issues)


def _validate_common(n: Node, by_id, issues: Issues):
    m = n.meta
    if m.get("type") != n.kind:
        issues.error(n.readme, f"type phải là '{n.kind}' (đang là {m.get('type')!r})")
    if m.get("id") != n.id:
        issues.error(n.readme, f"id phải là '{n.id}' (suy ra từ đường dẫn), đang là {m.get('id')!r}")
    if not isinstance(m.get("title"), str) or not m.get("title", "").strip():
        issues.error(n.readme, "thiếu title")
    prereq = m.get("prerequisites", [])
    if not isinstance(prereq, list):
        issues.error(n.readme, "prerequisites phải là danh sách")
        prereq = []
    for p in prereq:
        if p not in by_id:
            issues.error(n.readme, f"prerequisites trỏ tới id không tồn tại: {p}")
        elif p == n.id:
            issues.error(n.readme, "prerequisites trỏ tới chính nó")


def _validate_area(n: Node, issues: Issues):
    if not n.children:
        issues.warn(n.readme, "area chưa có module/area con nào")
    if "level" in n.meta or "concepts" in n.meta:
        issues.warn(n.readme, "area không có level/concepts (các trường đó thuộc về module lá)")


def _validate_module(n: Node, issues: Issues):
    m = n.meta
    if m.get("track") != root_track(n).id:
        issues.error(n.readme, f"track phải là '{root_track(n).id}'")
    if m.get("level") not in LEVELS:
        issues.error(n.readme, f"level phải thuộc {sorted(LEVELS)}")
    if m.get("lesson_plan") not in PLAN_STATES:
        issues.error(n.readme, f"lesson_plan phải thuộc {PLAN_STATES}")
    for key in ("concepts", "added_concepts", "out_of_scope", "technologies", "sources"):
        if key in m and not isinstance(m[key], list):
            issues.error(n.readme, f"{key} phải là danh sách")
    for c in as_list(m.get("added_concepts")):
        if c not in as_list(m.get("concepts")):
            issues.error(n.readme, f"added_concepts chứa khái niệm không có trong concepts: {c}")
    for src in as_list(m.get("sources")):
        mm = re.match(r"^(.+?)#L(\d+)-L(\d+)(?:\s.*)?$", str(src))
        if not mm:
            issues.warn(n.readme, f"sources nên có dạng 'file#Lx-Ly': {src}")
            continue
        if not (ROOT / mm.group(1)).is_file():
            issues.error(n.readme, f"sources trỏ tới file không tồn tại: {mm.group(1)}")

    if m.get("lesson_plan") == "ready" and TODO_RE.search(n.body):
        issues.warn(n.readme, "lesson_plan: ready nhưng README module còn TODO (điền 'Vai trò trong khoá học')")
    concepts = as_list(m.get("concepts"))
    out_of_scope = as_list(m.get("out_of_scope"))
    for c in out_of_scope:
        if c not in concepts:
            issues.error(n.readme, f"out_of_scope chứa khái niệm không có trong concepts: {c}")
    lessons = n.children
    plan = m.get("lesson_plan")
    if plan == "ready" and not lessons:
        issues.error(n.readme, "lesson_plan: ready nhưng chưa có bài học nào")
    if plan == "pending" and lessons:
        issues.warn(n.readme, "đã có bài học nhưng lesson_plan vẫn là pending")

    if concepts:
        owners: dict[str, list[str]] = {}
        for les in lessons:
            for c in as_list(les.meta.get("covers")):
                owners.setdefault(c, []).append(les.id)
        by_lesson = {les.id: les for les in lessons}
        for c, who in owners.items():
            if c not in concepts:
                for w in who:
                    issues.error(by_lesson[w].readme, f"covers chứa khái niệm không có trong concepts của module: {c!r}")
            elif len(who) > 1:
                issues.warn(n.readme, f"khái niệm {c!r} được nhiều bài nhận: {', '.join(who)}")
        if plan == "ready":
            missing = [c for c in concepts if c not in owners and c not in out_of_scope]
            for c in missing:
                issues.error(n.readme, f"khái niệm chưa được bài nào nhận (hoặc đưa vào out_of_scope): {c!r}")


def _validate_lesson(n: Node, issues: Issues):
    m = n.meta
    if m.get("module") != n.parent.id:
        issues.error(n.readme, f"module phải là '{n.parent.id}'")
    if m.get("status") not in STATUSES:
        issues.error(n.readme, f"status phải thuộc {STATUSES}")
        return
    if m.get("kind") not in KINDS:
        issues.error(n.readme, f"kind phải thuộc {KINDS}")
    if "duration_min" in m and not isinstance(m["duration_min"], int):
        issues.error(n.readme, "duration_min phải là số nguyên")
    for key in ("covers", "focus", "prerequisites"):
        if key in m and not isinstance(m[key], list):
            issues.error(n.readme, f"{key} phải là danh sách")
    if m.get("kind") == "case-study" and not as_list(m.get("focus")):
        issues.warn(n.readme, "case-study nên có focus (kiến thức trọng tâm)")

    rank = STATUSES.index(m["status"])
    for stage, files in STAGE_FILES.items():
        if rank < STATUSES.index(stage):
            continue
        for fname in files:
            f = n.path / fname
            if not f.is_file():
                issues.error(n.path, f"status '{m['status']}' yêu cầu có {fname}")
            elif TODO_RE.search(f.read_text(encoding="utf-8")):
                issues.error(f, f"status '{m['status']}' nhưng {fname} còn dấu TODO")

    for fname in ("storyline.md", "content.md", "research.md", "exercises.md"):
        f = n.path / fname
        if f.is_file():
            fm, _, _ = parse_frontmatter(f.read_text(encoding="utf-8"))
            if fm.get("lesson") != n.id:
                issues.error(f, f"frontmatter 'lesson' phải là '{n.id}' (đang là {fm.get('lesson')!r}) — đổi slug thì phải sửa cả file này")
    if "question" in m and (not isinstance(m["question"], str) or not m["question"].strip()):
        issues.error(n.readme, "question phải là một câu hỏi (chuỗi không rỗng)")
    elif rank >= STATUSES.index("briefed") and not m.get("question"):
        issues.error(n.readme, "status >= briefed phải có `question` (câu hỏi trung tâm) trong frontmatter")
    storyline = n.path / "storyline.md"
    if storyline.is_file():
        _check_storyline(n, storyline, issues)
    content = n.path / "content.md"
    if content.is_file():
        _check_content(n, content, storyline, issues)

    for child in n.path.iterdir():
        if child.name not in LESSON_ALLOWED:
            issues.warn(child, "file/thư mục lạ trong thư mục bài học (cho phép: " + ", ".join(sorted(LESSON_ALLOWED)) + ")")


_OPEN = re.compile(r"^:::([a-z]+)(?:\{(.*)\})?\s*$")
_ATTR = re.compile(r'([A-Za-z_][\w-]*)=(?:"([^"]*)"|(\S+))')


def parse_blocks(text: str):
    """Tách các khối ':::kiểu{attr}' ... ':::' (bỏ qua nội dung trong code fence). Trả về (blocks, errors)."""
    blocks, errors = [], []
    cur, fence = None, False
    for ln, line in enumerate(text.split("\n"), start=1):
        if line.lstrip().startswith("```"):
            fence = not fence
            if cur is not None:
                cur["body"].append(line)
            continue
        if fence:
            if cur is not None:
                cur["body"].append(line)
            continue
        m = _OPEN.match(line)
        if m:
            if cur is not None:
                errors.append(f"dòng {ln}: khối '{m.group(1)}' mở khi khối '{cur['type']}' (dòng {cur['line']}) chưa đóng — không lồng khối")
                cur = None
            attrs = {k: (v1 or v2) for k, v1, v2 in _ATTR.findall(m.group(2) or "")}
            cur = {"type": m.group(1), "attrs": attrs, "line": ln, "body": []}
            continue
        if line.strip() == ":::":
            if cur is None:
                errors.append(f"dòng {ln}: ':::' đóng khối nhưng không có khối nào đang mở")
            else:
                cur["text"] = "\n".join(cur["body"])
                blocks.append(cur)
                cur = None
            continue
        if cur is not None:
            cur["body"].append(line)
    if cur is not None:
        errors.append(f"khối '{cur['type']}' mở ở dòng {cur['line']} không được đóng bằng ':::'")
    if fence:
        errors.append("code fence ``` chưa đóng")
    return blocks, errors


def _check_storyline(n: Node, f: Path, issues: Issues):
    """storyline.md: bảng các 'beat' — loại khối hợp lệ."""
    rows = []
    for line in f.read_text(encoding="utf-8").split("\n"):
        cells = [c.strip() for c in line.strip().strip("|").split("|")]
        if line.startswith("|") and len(cells) >= 4 and re.fullmatch(r"\d+", cells[0]):
            rows.append(cells)
    if not rows:
        return
    types = set()
    for cells in rows:
        if TODO_RE.search(" ".join(cells)):
            return
        t = cells[1].strip("` ")
        if t not in BLOCK_TYPES:
            issues.error(f, f"beat {cells[0]}: loại khối '{t}' không hợp lệ (chọn trong {sorted(BLOCK_TYPES)})")
        types.add(t)
    kind = n.meta.get("kind")
    for need in REQUIRED_BLOCKS.get(kind, []):
        if not types & need:
            issues.warn(f, f"bài {kind} nên có beat thuộc {'/'.join(sorted(need))}")


def _check_content(n: Node, f: Path, storyline: Path, issues: Issues):
    """content.md: cú pháp khối, khối bắt buộc theo kind, figure/checkpoint hợp lệ, id duy nhất."""
    text = f.read_text(encoding="utf-8")
    _, body, _ = parse_frontmatter(text)
    blocks, errs = parse_blocks(body)
    for e in errs:
        issues.error(f, e)
    ids, counts = {}, {}
    for b in blocks:
        t = b["type"]
        if t not in BLOCK_TYPES:
            issues.error(f, f"dòng {b['line']}: loại khối '{t}' không hợp lệ")
            continue
        counts[t] = counts.get(t, 0) + 1
        bid = b["attrs"].get("id")
        if t in ("figure", "checkpoint", "interactive", "example") and not bid:
            issues.error(f, f"dòng {b['line']}: khối '{t}' thiếu id")
        if bid:
            if bid in ids:
                issues.error(f, f"dòng {b['line']}: id '{bid}' trùng với dòng {ids[bid]}")
            ids[bid] = b["line"]
        if t == "figure":
            if b["attrs"].get("kind") not in FIGURE_KINDS:
                issues.error(f, f"dòng {b['line']}: figure cần kind thuộc {sorted(FIGURE_KINDS)}")
            if not b["attrs"].get("caption"):
                issues.error(f, f"dòng {b['line']}: figure thiếu caption (nói hình này chứng minh điều gì)")
            has_visual = "```mermaid" in b["text"] or re.search(r"!\[[^\]]+\]\([^)]+\)", b["text"]) or b["attrs"].get("kind") in ("table", "interactive")
            if not has_visual:
                issues.error(f, f"dòng {b['line']}: figure phải chứa sơ đồ mermaid, ảnh có alt-text `![alt](đường-dẫn)`, hoặc kind=table/interactive")
            if re.search(r"!\[\]\(", b["text"]):
                issues.error(f, f"dòng {b['line']}: ảnh thiếu alt-text")
        if t == "checkpoint" and "**Đáp án" not in b["text"]:
            issues.error(f, f"dòng {b['line']}: checkpoint phải có phần '**Đáp án.**'")
    kind = n.meta.get("kind")
    for need in REQUIRED_BLOCKS.get(kind, []):
        if not any(counts.get(t) for t in need):
            issues.error(f, f"bài {kind} ở status >= drafted phải có khối {'/'.join(sorted(need))}")
    if counts.get("figure", 0) < MIN_FIGURES.get(kind, 0):
        issues.error(f, f"bài {kind} cần ít nhất {MIN_FIGURES[kind]} figure (đang có {counts.get('figure', 0)})")
    for rec in RECOMMENDED_BLOCKS.get(kind, []):
        if not counts.get(rec):
            issues.warn(f, f"nên có khối '{rec}' để bài dễ hiểu hơn")
    if storyline.is_file():
        sl = [c for c in (re.findall(r"^\|\s*\d+\s*\|\s*`?([a-z]+)`?\s*\|", storyline.read_text(encoding="utf-8"), re.M))]
        for t in sorted(set(sl)):
            if t in BLOCK_TYPES and not counts.get(t):
                issues.warn(f, f"storyline có beat '{t}' nhưng content.md chưa có khối nào loại đó")


def _check_cycles(by_id, issues: Issues):
    state: dict[str, int] = {}

    def visit(nid, stack):
        state[nid] = 1
        for p in as_list(by_id[nid].meta.get("prerequisites")):
            if p not in by_id:
                continue
            if state.get(p) == 1:
                issues.error(by_id[nid].readme, "vòng lặp prerequisites: " + " -> ".join(stack + [nid, p]))
            elif state.get(p) is None:
                visit(p, stack + [nid])
        state[nid] = 2

    for nid in by_id:
        if state.get(nid) is None:
            visit(nid, [])


def _check_stray_files(tracks, issues: Issues):
    for n in walk(tracks):
        if n.kind in ("track", "area"):
            allowed = {"README.md"}
        elif n.kind == "module":
            allowed = MODULE_ALLOWED_FILES
        else:
            continue
        for f in n.path.iterdir():
            if f.is_file() and f.name not in allowed:
                issues.warn(f, f"file lạ trong thư mục {n.kind} (cho phép: {', '.join(sorted(allowed))})")


# --------------------------------------------------------------------------- #
# Sync: khối tự sinh + STATUS.md
# --------------------------------------------------------------------------- #

def replace_block(text: str, name: str, content: str) -> str:
    begin, end = f"<!-- sd:begin {name} -->", f"<!-- sd:end {name} -->"
    pat = re.compile(re.escape(begin) + r".*?" + re.escape(end), re.S)
    new = f"{begin}\n{content.rstrip()}\n{end}"
    if pat.search(text):
        return pat.sub(lambda _m: new, text)
    return text.rstrip("\n") + f"\n\n{new}\n"


def _link(from_dir: Path, node: Node, label: str) -> str:
    rel = Path(node.readme).relative_to(from_dir)
    return f"[{label}]({rel.as_posix()})"


def lessons_block(mod: Node) -> str:
    if not mod.children:
        if mod.meta.get("lesson_plan") == "pending":
            return "_Chưa chia bài. Bước tiếp theo: lập kế hoạch bài học (xem `docs/workflow.md`, giai đoạn 0)._"
        return "_Chưa có bài học nào._"
    rows = ["| # | Bài | Trạng thái | Phút | Khái niệm |", "|---|-----|-----------|------|-----------|"]
    for les in mod.children:
        title = str(les.meta.get("title", les.slug))
        n_cov = len(as_list(les.meta.get("covers")))
        rows.append(
            f"| {les.prefix} | {_link(mod.path, les, title)} | `{les.status}` | "
            f"{les.meta.get('duration_min', '')} | {n_cov or ''} |"
        )
    return "\n".join(rows)


def coverage_block(mod: Node) -> str | None:
    concepts = as_list(mod.meta.get("concepts"))
    if not concepts:
        return None
    out = set(as_list(mod.meta.get("out_of_scope")))
    added = set(as_list(mod.meta.get("added_concepts")))
    owner: dict[str, Node] = {}
    for les in mod.children:
        for c in as_list(les.meta.get("covers")):
            owner.setdefault(c, les)
    done = sum(1 for c in concepts if c in owner or c in out)
    rows = [f"Đã phân bổ **{done}/{len(concepts)}** khái niệm (`+` = bổ sung ngoài roadmap gốc).", "",
            "| Khái niệm | Bài phụ trách |", "|-----------|---------------|"]
    for c in concepts:
        if c in owner:
            les = owner[c]
            cell = _link(mod.path, les, les.slug)
        elif c in out:
            cell = "_ngoài phạm vi_"
        else:
            cell = "⚠ chưa phân bổ"
        rows.append(f"| {'+ ' if c in added else ''}{c} | {cell} |")
    return "\n".join(rows)


def progress_of(n: Node) -> str:
    les = descendants_lessons(n)
    if not les:
        return "—"
    done = sum(1 for l in les if l.meta.get("status") == "done")
    return f"{done}/{len(les)} done"


def children_block(node: Node) -> str:
    rows = ["| # | Mục | Loại | Level | Kế hoạch bài | Bài | Hoàn thành |", "|---|-----|------|-------|--------------|-----|-----------|"]
    for c in node.children:
        title = str(c.meta.get("title", c.slug))
        if c.kind == "module":
            lvl = c.meta.get("level")
            lv = f"{lvl}-{LEVELS.get(lvl, '?')}"
            plan = f"`{c.meta.get('lesson_plan', '?')}`"
        else:
            lv, plan = "", ""
        rows.append(f"| {c.prefix} | {_link(node.path, c, title)} | {c.kind} | {lv} | {plan} | {len(descendants_lessons(c))} | {progress_of(c)} |")
    return "\n".join(rows)


def write_if_changed(path: Path, text: str) -> bool:
    old = path.read_text(encoding="utf-8") if path.exists() else None
    if old == text:
        return False
    path.write_text(text, encoding="utf-8")
    return True


def sync(tracks: list[Node]) -> list[str]:
    changed = []
    for n in walk(tracks):
        if n.kind in ("track", "area"):
            text = n.readme.read_text(encoding="utf-8")
            new = replace_block(text, "modules", children_block(n)) if n.children else text
        elif n.kind == "module":
            text = n.readme.read_text(encoding="utf-8")
            new = replace_block(text, "lessons", lessons_block(n))
            cov = coverage_block(n)
            if cov is not None:
                new = replace_block(new, "coverage", cov)
        else:
            continue
        if write_if_changed(n.readme, new):
            changed.append(_rel(n.readme))
    if write_if_changed(ROOT / "STATUS.md", render_status(tracks)):
        changed.append("STATUS.md")
    return changed


def render_status(tracks: list[Node]) -> str:
    L = ["# Trạng thái nội dung", "",
         "> File tự sinh bởi `python3 tools/sd.py sync` — **không sửa tay**.", ""]
    lessons = lessons_of(tracks)
    mods = modules_of(tracks)
    areas = [n for n in walk(tracks) if n.kind == "area"]
    hist = {s: sum(1 for l in lessons if l.status == s) for s in STATUSES}
    L += ["## Tổng quan", "",
          f"- Track: **{len(tracks)}** · Area: **{len(areas)}** · Module: **{len(mods)}** · Bài học: **{len(lessons)}**",
          "- Bài theo trạng thái: " + " · ".join(f"`{s}` {hist[s]}" for s in STATUSES),
          f"- Module đã chốt kế hoạch bài (`lesson_plan: ready`): **{sum(1 for m in mods if m.meta.get('lesson_plan') == 'ready')}/{len(mods)}**",
          ""]
    for t in tracks:
        L += [f"## {t.prefix} · {t.meta.get('title', t.slug)} (`{t.id}`)", "",
              "| Module | Level | Kế hoạch | Bài | " + " | ".join(STATUSES) + " | Khái niệm |",
              "|--------|-------|----------|-----|" + "|".join("---" for _ in STATUSES) + "|-----------|"]
        for mod in descendants_modules(t):
            counts = [sum(1 for l in mod.children if l.status == s) for s in STATUSES]
            concepts = as_list(mod.meta.get("concepts"))
            if concepts:
                out = set(as_list(mod.meta.get("out_of_scope")))
                covered = {c for l in mod.children for c in as_list(l.meta.get("covers"))} | out
                cov = f"{len([c for c in concepts if c in covered])}/{len(concepts)}"
            else:
                cov = "—"
            L.append(
                f"| `{mod.id}` | {mod.meta.get('level', '?')} | `{mod.meta.get('lesson_plan', '?')}` | {len(mod.children)} | "
                + " | ".join(str(c) if c else "·" for c in counts) + f" | {cov} |"
            )
        L.append("")
    todo_mods = [m.id for m in mods if TODO_RE.search(m.body)]
    L += ["## Việc tồn đọng", "",
          f"- Module chưa viết xong phần 'Vai trò trong khoá học' (còn TODO): **{len(todo_mods)}/{len(mods)}**",
          f"- Module chưa lập kế hoạch bài (`lesson_plan: pending`): **{sum(1 for m in mods if m.meta.get('lesson_plan') == 'pending')}/{len(mods)}**", ""]
    return "\n".join(L)


# --------------------------------------------------------------------------- #
# Tạo mới từ template
# --------------------------------------------------------------------------- #

def render_template(template_path: Path, values: dict) -> str:
    text = template_path.read_text(encoding="utf-8")
    for k, v in values.items():
        text = text.replace("{{" + k + "}}", str(v))
    left = re.findall(r"\{\{[a-z_]+\}\}", text)
    if left:
        raise ValueError(f"template {template_path} còn placeholder chưa thay: {sorted(set(left))}")
    return text


def create_track(slug: str, number: int, title: str, summary: str, extra_body: str = "") -> Path:
    d = CONTENT / f"{number:02d}-{slug}"
    d.mkdir(parents=True, exist_ok=False)
    (d / "README.md").write_text(render_template(TEMPLATES / "track" / "README.md", {
        "id": slug, "title": q(title), "title_plain": title, "summary": q(summary), "summary_plain": summary,
    }), encoding="utf-8")
    return d


def _next_number(parent: Node) -> int:
    nums = [int(c.prefix) for c in parent.children]
    return max(nums) + 1 if nums else 1


def create_area(parent: Node, slug: str, title: str, summary: str, number: int | None = None) -> Path:
    if parent.kind not in ("track", "area"):
        raise ValueError(f"area chỉ đặt được dưới track hoặc area (cha là {parent.kind})")
    if any(c.kind == "lesson" for c in parent.children):
        raise ValueError("cha đang chứa bài học")
    number = number if number is not None else _next_number(parent)
    d = parent.path / f"{number:02d}-{slug}"
    d.mkdir(parents=True, exist_ok=False)
    (d / "README.md").write_text(render_template(TEMPLATES / "area" / "README.md", {
        "id": f"{parent.id}/{slug}", "title": q(title), "title_plain": title,
        "summary": q(summary), "summary_plain": summary,
    }), encoding="utf-8")
    return d


def create_module(parent: Node, slug: str, title: str, level: int, prerequisites=(), concepts=(),
                  technologies=(), sources=(), lesson_plan: str = "pending", number: int | None = None,
                  added_concepts=()) -> Path:
    if parent.kind not in ("track", "area"):
        raise ValueError(f"module chỉ đặt được dưới track hoặc area (cha là {parent.kind})")
    number = number if number is not None else _next_number(parent)
    d = parent.path / f"{number:02d}-{slug}"
    d.mkdir(parents=True, exist_ok=False)
    (d / "README.md").write_text(render_template(TEMPLATES / "module" / "README.md", {
        "id": f"{parent.id}/{slug}", "title": q(title), "title_plain": title, "track": root_track(parent).id,
        "level": level, "lesson_plan": lesson_plan,
        "prerequisites": yaml_list(prerequisites), "technologies": yaml_list(technologies),
        "sources": yaml_list(sources), "concepts": yaml_list(concepts), "added_concepts": yaml_list(added_concepts),
    }), encoding="utf-8")
    return d


def _lesson_template(fname: str, kind: str) -> Path:
    """Ưu tiên template theo kind (vd README.case-study.md); nếu không có thì dùng mẫu chung."""
    stem, ext = fname.rsplit(".", 1)
    alt = TEMPLATES / "lesson" / f"{stem}.{kind}.{ext}"
    return alt if alt.is_file() else TEMPLATES / "lesson" / fname


def create_lesson(module: Node, slug: str, title: str, kind: str = "concept", duration: int = 30,
                  covers=(), prerequisites=(), focus=(), roadmap_no: int | None = None,
                  number: int | None = None) -> Path:
    if not SLUG_RE.match(slug):
        raise ValueError(f"slug không hợp lệ: {slug}")
    if any(c.slug == slug for c in module.children):
        raise ValueError(f"bài '{slug}' đã tồn tại trong {module.id}")
    if module.kind != "module":
        raise ValueError(f"bài học chỉ đặt được dưới module lá (đây là {module.kind})")
    number = number if number is not None else _next_number(module)
    d = module.path / f"{number:02d}-{slug}"
    d.mkdir(parents=True, exist_ok=False)
    (d / "README.md").write_text(render_template(_lesson_template("README.md", kind), {
        "id": f"{module.id}/{slug}", "title": q(title), "title_plain": title, "module": module.id,
        "kind": kind, "duration": duration,
        "prerequisites": yaml_list(prerequisites), "covers": yaml_list(covers), "focus": yaml_list(focus),
        "roadmap_no": roadmap_no if roadmap_no is not None else "null",
        "question": q("TODO: một câu hỏi mà học viên trả lời được sau bài này"),
    }), encoding="utf-8")
    return d


def scaffold_lesson(lesson: Node, files: list[str]) -> list[str]:
    created = []
    for fname in files:
        if fname == "README.md":
            continue
        dst = lesson.path / fname
        if dst.exists():
            continue
        dst.write_text(render_template(_lesson_template(fname, str(lesson.meta.get("kind", "concept"))), {
            "id": lesson.id, "title": q(str(lesson.meta.get("title", lesson.slug))),
            "title_plain": str(lesson.meta.get("title", lesson.slug)),
        }), encoding="utf-8")
        created.append(_rel(dst))
    return created


# --------------------------------------------------------------------------- #
# Slide: mã mục, id deck, header, kiểm tra độ cũ
# --------------------------------------------------------------------------- #

TRACK_LABEL = {"hld": "HLD", "lld": "LLD", "hld-cases": "HLD CASE", "lld-cases": "LLD CASE",
               "interview": "INTERVIEW", "intro": "INTRO"}
SLIDE_HEADER_KEYS = ("lesson", "code", "source", "content-sha")
_HEADER_RE = re.compile(r"^//\s*(lesson|code|source|content-sha):\s*(.*?)\s*$")


def lesson_numbers(n: Node) -> list[int]:
    """Các số NN dọc đường từ sau track tới bài (area..., module, lesson), đã bỏ số 0 đầu."""
    nums, p = [], n
    while p is not None and p.kind != "track":
        nums.append(int(p.prefix))
        p = p.parent
    return list(reversed(nums))


def track_label(n: Node) -> str:
    slug = root_track(n).slug
    return TRACK_LABEL.get(slug, slug.upper().replace("-", " "))


def lesson_num(n: Node) -> str:
    """'3.1.1' — số mục của bài."""
    return ".".join(str(x) for x in lesson_numbers(n))


def lesson_code(n: Node) -> str:
    """'HLD 3.1.1' — mã mục hiển thị trên slide."""
    return f"{track_label(n)} {lesson_num(n)}"


def deck_id(n: Node) -> str:
    """'hld-03-01-01-scale-up-vs-out' — tên thư mục deck (số giữ 2 chữ số, khớp tiền tố thư mục)."""
    nums, p = [], n
    while p is not None and p.kind != "track":
        nums.append(p.prefix)
        p = p.parent
    return "-".join([root_track(n).slug] + list(reversed(nums)) + [n.slug])


def module_label(n: Node) -> str:
    """Nhãn module ngắn cho chân trang: 'Scalability' (phần trước dấu gạch của title module; kit tự viết hoa)."""
    mod = n
    while mod is not None and mod.kind != "module":
        mod = mod.parent
    if mod is None:
        return ""
    title = str(mod.meta.get("title", mod.slug))
    return re.split(r"\s[–—-]\s", title)[0].strip()


def content_sha(n: Node) -> str | None:
    f = n.path / "content.md"
    if not f.is_file():
        return None
    return hashlib.sha256(f.read_bytes()).hexdigest()[:12]


def content_source(n: Node) -> str:
    return _rel(n.path / "content.md")


def read_deck_header(index: Path) -> dict:
    """Đọc các dòng `// khoá: giá trị` ở đầu file index.tsx (chỉ trong 12 dòng đầu)."""
    hdr: dict = {}
    try:
        lines = index.read_text(encoding="utf-8").splitlines()[:12]
    except OSError:
        return hdr
    for ln in lines:
        m = _HEADER_RE.match(ln)
        if m:
            hdr[m.group(1)] = m.group(2)
    return hdr


def deck_pages(index: Path) -> int | None:
    """Số trang = số phần tử của `export default [...]` (đếm đơn giản; None nếu không đọc được)."""
    try:
        m = re.search(r"export default \[([^\]]*)\]", index.read_text(encoding="utf-8"))
    except OSError:
        return None
    if not m:
        return None
    return len([x for x in m.group(1).split(",") if x.strip()])


def scan_decks() -> list[dict]:
    """Mọi deck có header `// lesson:` (deck không có header — kit-demo, getting-started — bị bỏ qua)."""
    out = []
    if not SLIDES.is_dir():
        return out
    for d in sorted(p for p in SLIDES.iterdir() if p.is_dir()):
        index = d / "index.tsx"
        if not index.is_file():
            continue
        hdr = read_deck_header(index)
        if "lesson" in hdr:
            out.append({"dir": d, "index": index, "hdr": hdr})
    return out


def _js_str(s: str) -> str:
    """Thoát chuỗi để nhét vào '...' của TypeScript."""
    return s.replace("\\", "\\\\").replace("'", "\\'").replace("\n", " ")


def deck_state(deck: dict, les: Node | None) -> list[str]:
    """Danh sách vấn đề của deck so với bài (rỗng = ổn)."""
    probs = []
    if les is None:
        return [f"header trỏ tới bài không tồn tại: {deck['hdr'].get('lesson')}"]
    if deck["dir"].name != deck_id(les):
        probs.append(f"tên thư mục lệch: là {deck['dir'].name!r}, mong đợi {deck_id(les)!r} (chạy `sd slide-rename --apply`)")
    if deck["hdr"].get("code") != lesson_code(les):
        probs.append(f"header code lệch: là {deck['hdr'].get('code')!r}, mong đợi {lesson_code(les)!r}")
    sha = content_sha(les)
    if sha and deck["hdr"].get("content-sha") != sha:
        probs.append("deck cũ so với content.md (content.md đã đổi): cập nhật deck rồi chạy `sd slide-stamp "
                     + les.id + "`")
    return probs


def validate_slides(tracks: list[Node], issues: Issues):
    by_id = {n.id: n for n in walk(tracks) if n.kind == "lesson"}
    for deck in scan_decks():
        les = by_id.get(deck["hdr"].get("lesson", ""))
        for pr in deck_state(deck, les):
            issues.warn(deck["index"], pr)


def stamp_header(text: str, values: dict) -> str:
    """Ghi/thay 4 dòng header chuẩn ở đầu file; giữ nguyên phần còn lại."""
    lines = text.splitlines(keepends=True)
    i = 0
    while i < len(lines) and _HEADER_RE.match(lines[i].rstrip("\n")):
        i += 1
    new = [f"// {k}: {values[k]}\n" for k in SLIDE_HEADER_KEYS]
    rest = lines[i:]
    # header lạc chỗ (không liền ở đầu file): bỏ các dòng header cũ trong 12 dòng đầu của phần còn lại
    rest = [ln for j, ln in enumerate(rest) if not (j < 12 and _HEADER_RE.match(ln.rstrip("\n")))]
    return "".join(new + rest)


def find_deck(les: Node) -> dict | None:
    """Deck của bài: ưu tiên header `// lesson:`; nếu không có thì thư mục đúng tên mong đợi."""
    for d in scan_decks():
        if d["hdr"].get("lesson") == les.id:
            return d
    d = SLIDES / deck_id(les)
    if (d / "index.tsx").is_file():
        return {"dir": d, "index": d / "index.tsx", "hdr": read_deck_header(d / "index.tsx")}
    return None


def cmd_slide_new(args) -> int:
    tracks = load_tree(Issues())
    les = _find(tracks, args.lesson, "lesson")
    did = deck_id(les)
    target = SLIDES / did
    existing = find_deck(les)
    if existing or target.exists():
        where = existing["dir"] if existing else target
        print(f"ERROR  deck đã có: {_rel(where)}. Chưa tạo gì cả.")
        return 1
    if not (les.path / "content.md").is_file():
        print(f"ERROR  bài {les.id} chưa có content.md (status: {les.status}). Viết nội dung trước.")
        return 1
    if STATUSES.index(les.status) < STATUSES.index("reviewed"):
        print(f"warn   bài {les.id} mới ở status '{les.status}' (chưa reviewed): nội dung còn có thể đổi, deck sẽ phải sửa theo.")
    question = str(les.meta.get("question", "")).strip()
    values = {
        "lesson": les.id,
        "code": lesson_code(les),
        "num": lesson_num(les),
        "module": _js_str(module_label(les)),
        "title": _js_str(str(les.meta.get("title", les.slug))),
        "question": _js_str(question),
        "source": content_source(les),
        "sha": content_sha(les),
        "created": datetime.now(timezone.utc).strftime("%Y-%m-%dT%H:%M:%S.000Z"),
    }
    text = render_template(TEMPLATES / "slide" / "index.tsx", values)
    target.mkdir(parents=True)
    (target / "index.tsx").write_text(text, encoding="utf-8")
    print(f"Đã tạo {_rel(target)}/index.tsx  ({values['code']})")
    print("Việc tiếp theo: viết các trang `// ✎`, chụp kiểm tra (tools/shoot-slide.mjs), rồi `sd slide-stamp "
          + les.id + "`.")
    return 0


def cmd_slides(args) -> int:
    tracks = load_tree(Issues())
    decks = scan_decks()
    rows, with_deck, stale = [], 0, 0
    for les in lessons_of(tracks):
        if args.track and root_track(les).id != args.track:
            continue
        if args.module and not (les.parent and les.parent.id == args.module):
            continue
        d = next((x for x in decks if x["hdr"].get("lesson") == les.id), None)
        if d is None and (SLIDES / deck_id(les) / "index.tsx").is_file():
            p = SLIDES / deck_id(les)
            d = {"dir": p, "index": p / "index.tsx", "hdr": read_deck_header(p / "index.tsx")}
        if d is None:
            state, pages, name = "chưa có", "", deck_id(les)
            if args.only_decks:
                continue
        else:
            with_deck += 1
            probs = deck_state(d, les) if "lesson" in d["hdr"] else ["không có header chuẩn"]
            if any("cũ so với" in x for x in probs):
                stale += 1
            if not probs:
                state = "mới"
            elif any("cũ so với" in x for x in probs):
                state = "CŨ"
            elif any("tên thư mục" in x for x in probs):
                state = "LỆCH TÊN"
            else:
                state = "LỆCH"
            pages = str(deck_pages(d["index"]) or "")
            name = d["dir"].name
        rows.append((lesson_code(les), les.id, les.status, name, state, pages))
    if not rows:
        print("Không có bài nào khớp bộ lọc.")
        return 0
    head = ("MÃ", "BÀI", "STATUS", "DECK", "SLIDE", "TRANG")
    widths = [max(len(str(r[i])) for r in rows + [head]) for i in range(6)]
    for r in [head] + rows:
        print("  ".join(str(c).ljust(widths[i]) for i, c in enumerate(r)).rstrip())
    print(f"\n{len(rows)} bài; {with_deck} có deck ({stale} deck cũ so với content.md)")
    return 0


def cmd_slide_stamp(args) -> int:
    tracks = load_tree(Issues())
    les = _find(tracks, args.lesson, "lesson")
    deck = find_deck(les)
    if deck is None:
        print(f"ERROR  chưa có deck cho {les.id} (mong đợi {_rel(SLIDES / deck_id(les))}). Dùng `sd slide-new`.")
        return 1
    sha = content_sha(les)
    if sha is None:
        print(f"ERROR  bài {les.id} chưa có content.md.")
        return 1
    values = {"lesson": les.id, "code": lesson_code(les), "source": content_source(les), "content-sha": sha}
    text = deck["index"].read_text(encoding="utf-8")
    new = stamp_header(text, values)
    if new == text:
        print(f"Không đổi: {_rel(deck['index'])} đã khớp ({sha}).")
    else:
        deck["index"].write_text(new, encoding="utf-8")
        print(f"Đã đánh dấu {_rel(deck['index'])}: {lesson_code(les)}, content-sha {sha}")
    if deck["dir"].name != deck_id(les):
        print(f"warn   tên thư mục {deck['dir'].name!r} lệch mong đợi {deck_id(les)!r}: chạy `sd slide-rename --apply`.")
    return 0


def cmd_slide_rename(args) -> int:
    tracks = load_tree(Issues())
    by_id = {n.id: n for n in walk(tracks) if n.kind == "lesson"}
    plan, bad = [], []
    for deck in scan_decks():
        les = by_id.get(deck["hdr"]["lesson"])
        if les is None:
            bad.append(f"{_rel(deck['dir'])}: bài {deck['hdr']['lesson']!r} không tồn tại (xoá deck hoặc sửa header)")
            continue
        want = deck_id(les)
        if deck["dir"].name != want or deck["hdr"].get("code") != lesson_code(les):
            plan.append((deck, les, want))
    for b in bad:
        print("warn   " + b)
    if not plan:
        print("Mọi deck đã đúng tên và mã mục." if not bad else "Không có deck nào cần đổi tên.")
        return 0
    taken = {d["dir"].name for d in scan_decks()}
    for deck, les, want in plan:
        old_dir, old_code, new_code = deck["dir"], deck["hdr"].get("code", ""), lesson_code(les)
        arrow = f"{old_dir.name} → {want}" if old_dir.name != want else f"{old_dir.name} (giữ tên)"
        print(f"{'ĐỔI' if args.apply else 'KẾ HOẠCH'}  {arrow}   mã: {old_code or '—'} → {new_code}")
        if not args.apply:
            continue
        new_dir = SLIDES / want
        if new_dir != old_dir and (new_dir.exists() or (want in taken and want != old_dir.name)):
            print(f"ERROR  {_rel(new_dir)} đã tồn tại, bỏ qua {old_dir.name}")
            continue
        text = deck["index"].read_text(encoding="utf-8")
        if old_code and old_code != new_code:
            old_num, new_num = old_code.split(" ")[-1], lesson_num(les)
            text = text.replace(old_code, new_code)
            text = re.sub(r"(title:\s*')" + re.escape(old_num) + r" · ", lambda m: m.group(1) + new_num + " · ", text)
        text = stamp_header(text, {"lesson": les.id, "code": new_code, "source": content_source(les),
                                   "content-sha": deck["hdr"].get("content-sha", content_sha(les) or "")})
        if new_dir != old_dir:
            old_dir.rename(new_dir)
            taken.discard(old_dir.name)
            taken.add(want)
        (new_dir / "index.tsx").write_text(text, encoding="utf-8")
    if not args.apply:
        print("\nChỉ là kế hoạch. Thêm --apply để thực hiện.")
    return 0


# --------------------------------------------------------------------------- #
# CLI
# --------------------------------------------------------------------------- #

def cmd_validate(args) -> int:
    issues = Issues()
    tracks = load_tree(issues)
    if tracks:
        validate(tracks, issues)
        validate_slides(tracks, issues)
    for lvl, where, msg in issues.items:
        print(f"{'ERROR' if lvl == 'error' else 'warn '}  {where}: {msg}")
    ne, nw = len(issues.errors), len(issues.warnings)
    mods, les = len(modules_of(tracks)), len(lessons_of(tracks))
    print(f"\n{len(tracks)} track, {mods} module, {les} bài — {ne} lỗi, {nw} cảnh báo")
    return 1 if ne or (args.strict and nw) else 0


def cmd_sync(args) -> int:
    issues = Issues()
    tracks = load_tree(issues)
    if issues.errors:
        for _, where, msg in issues.errors:
            print(f"ERROR  {where}: {msg}")
        print("Sửa lỗi cấu trúc trước khi sync.")
        return 1
    changed = sync(tracks)
    print("Đã cập nhật:" if changed else "Không có gì thay đổi.")
    for c in changed:
        print("  " + c)
    return 0


def cmd_tree(args) -> int:
    issues = Issues()
    tracks = load_tree(issues)

    def line(n: Node, depth: int):
        ind = "  " * depth
        if n.kind == "track":
            return f"{ind}{n.path.name}/  [track] — {n.meta.get('title', '')}"
        if n.kind == "area":
            return f"{ind}{n.path.name}/  [area] — {n.meta.get('title', '')}"
        if n.kind == "module":
            return (f"{ind}{n.path.name}/  [module] L{n.meta.get('level', '?')} plan:{n.meta.get('lesson_plan', '?')}"
                    f" ({len(n.children)} bài)")
        return f"{ind}{n.path.name}/  [{n.status}]"

    def rec(n: Node, depth: int):
        if n.kind == "lesson" and not args.lessons:
            return
        print(line(n, depth))
        for c in n.children:
            rec(c, depth + 1)

    for t in tracks:
        if args.track and t.id != args.track:
            continue
        rec(t, 0)
    return 0


def _find(tracks, node_id: str, kind: str) -> Node:
    for n in walk(tracks):
        if n.id == node_id and n.kind == kind:
            return n
    raise SystemExit(f"Không tìm thấy {kind} có id '{node_id}'. Dùng `sd tree` để xem các id.")


def cmd_new_lesson(args) -> int:
    issues = Issues()
    tracks = load_tree(issues)
    mod = _find(tracks, args.module, "module")
    all_ids = {n.id for n in walk(tracks)}
    problems = []
    if not SLUG_RE.match(args.slug):
        problems.append(f"slug không hợp lệ: {args.slug!r} (chỉ a-z, 0-9, dấu '-')")
    if any(c.slug == args.slug for c in mod.children):
        problems.append(f"bài '{args.slug}' đã tồn tại trong {mod.id}")
    concepts = as_list(mod.meta.get("concepts"))
    owners = {c: les.slug for les in mod.children for c in as_list(les.meta.get("covers"))}
    for c in args.covers or []:
        if concepts and c not in concepts:
            problems.append(f"--covers {c!r} không có trong concepts của {mod.id} (khớp chính xác, phân biệt hoa/thường)")
        elif c in owners:
            problems.append(f"khái niệm {c!r} đã do bài '{owners[c]}' nhận")
    for pid in args.prereq or []:
        if pid not in all_ids:
            problems.append(f"--prereq {pid!r} không phải id có thật (dùng `sd tree`)")
    if problems:
        for pr in problems:
            print("ERROR  " + pr)
        print("Chưa tạo gì cả.")
        return 1
    d = create_lesson(mod, args.slug, args.title, kind=args.kind, duration=args.duration,
                      covers=args.covers or [], prerequisites=args.prereq or [], focus=args.focus or [])
    print(f"Đã tạo {_rel(d)}/README.md (status: planned)")
    return cmd_sync(args)


def _find_parent(tracks, parent_id: str) -> Node:
    for n in walk(tracks):
        if n.id == parent_id and n.kind in ("track", "area"):
            return n
    raise SystemExit(f"Không tìm thấy track/area có id '{parent_id}'. Dùng `sd tree` để xem các id.")


def cmd_new_area(args) -> int:
    tracks = load_tree(Issues())
    parent = _find_parent(tracks, args.parent)
    d = create_area(parent, args.slug, args.title, args.summary or args.title)
    print(f"Đã tạo {_rel(d)}/README.md")
    return cmd_sync(args)


def cmd_new_module(args) -> int:
    tracks = load_tree(Issues())
    parent = _find_parent(tracks, args.parent)
    all_ids = {n.id for n in walk(tracks)}
    bad = [p for p in (args.prereq or []) if p not in all_ids]
    if bad:
        print("ERROR  --prereq không phải id có thật: " + ", ".join(bad) + "\nChưa tạo gì cả.")
        return 1
    d = create_module(parent, args.slug, args.title, args.level, prerequisites=args.prereq or [],
                      concepts=args.concept or [])
    print(f"Đã tạo {_rel(d)}/README.md")
    return cmd_sync(args)


def cmd_scaffold(args) -> int:
    issues = Issues()
    tracks = load_tree(issues)
    les = _find(tracks, args.lesson, "lesson")
    wanted = [f if f.endswith(".md") else f + ".md" for f in args.files.split(",")] if args.files else LESSON_FILES
    for w in wanted:
        if w not in LESSON_FILES:
            raise SystemExit(f"file không hợp lệ: {w} (chọn trong {LESSON_FILES})")
    created = scaffold_lesson(les, wanted)
    print("Đã tạo:" if created else "Không có file nào cần tạo.")
    for c in created:
        print("  " + c)
    return 0


def main(argv=None) -> int:
    ap = argparse.ArgumentParser(prog="sd", description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    sub = ap.add_subparsers(dest="cmd", required=True)

    p = sub.add_parser("validate", help="kiểm tra cây content/")
    p.add_argument("--strict", action="store_true", help="coi cảnh báo là lỗi")
    p.set_defaults(fn=cmd_validate)

    p = sub.add_parser("sync", help="cập nhật STATUS.md và các khối tự sinh")
    p.set_defaults(fn=cmd_sync)

    p = sub.add_parser("tree", help="in cây nội dung (mặc định không in bài học)")
    p.add_argument("--lessons", action="store_true", help="in cả bài học")
    p.add_argument("--track", help="chỉ in một track, vd: hld")
    p.set_defaults(fn=cmd_tree)

    p = sub.add_parser("new-lesson", help="tạo bài học mới (chỉ README.md = brief)")
    p.add_argument("module", help="id module, vd: hld/caching")
    p.add_argument("slug", help="slug bài, vd: cache-patterns")
    p.add_argument("--title", required=True)
    p.add_argument("--kind", choices=KINDS, default="concept")
    p.add_argument("--duration", type=int, default=30)
    p.add_argument("--covers", action="append", help="khái niệm bài này nhận (lặp lại được)")
    p.add_argument("--prereq", action="append", help="id tiên quyết (lặp lại được)")
    p.add_argument("--focus", action="append", help="kiến thức trọng tâm (case-study)")
    p.set_defaults(fn=cmd_new_lesson)

    p = sub.add_parser("new-area", help="tạo area (thư mục lớn chứa module/area) trong track hoặc area")
    p.add_argument("parent", help="id track hoặc area cha, vd: lld")
    p.add_argument("slug")
    p.add_argument("--title", required=True)
    p.add_argument("--summary")
    p.set_defaults(fn=cmd_new_area)

    p = sub.add_parser("new-module", help="tạo module lá (chứa bài học) trong track hoặc area")
    p.add_argument("parent", help="id track hoặc area cha, vd: hld/data")
    p.add_argument("slug")
    p.add_argument("--title", required=True)
    p.add_argument("--level", type=int, required=True, choices=sorted(LEVELS))
    p.add_argument("--prereq", action="append")
    p.add_argument("--concept", action="append")
    p.set_defaults(fn=cmd_new_module)

    p = sub.add_parser("scaffold", help="tạo các file còn thiếu của bài từ template")
    p.add_argument("lesson", help="id bài, vd: hld/caching/cache-patterns")
    p.add_argument("--files", help="danh sách, vd: storyline,content (mặc định: tất cả)")
    p.set_defaults(fn=cmd_scaffold)

    p = sub.add_parser("slides", help="bảng mã mục và trạng thái deck slide của từng bài")
    p.add_argument("--track", help="chỉ một track, vd: hld")
    p.add_argument("--module", help="chỉ một module, vd: hld/scale-and-performance/scalability")
    p.add_argument("--only-decks", action="store_true", help="chỉ in bài đã có deck")
    p.set_defaults(fn=cmd_slides)

    p = sub.add_parser("slide-new", help="tạo deck slide cho một bài từ templates/slide/index.tsx")
    p.add_argument("lesson", help="id bài, vd: hld/scale-and-performance/scalability/scale-up-vs-out")
    p.set_defaults(fn=cmd_slide_new)

    p = sub.add_parser("slide-stamp", help="ghi lại content-sha hiện tại vào header deck (deck đã khớp nội dung)")
    p.add_argument("lesson")
    p.set_defaults(fn=cmd_slide_stamp)

    p = sub.add_parser("slide-rename", help="đổi tên deck khi số mục của bài đổi (mặc định chỉ in kế hoạch)")
    p.add_argument("--apply", action="store_true", help="thực hiện đổi tên")
    p.set_defaults(fn=cmd_slide_rename)

    args = ap.parse_args(argv)
    return args.fn(args)


if __name__ == "__main__":
    sys.exit(main())
