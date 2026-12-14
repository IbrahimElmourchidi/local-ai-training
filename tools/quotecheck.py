"""Quote check (D-014): every line of every <pre data-file> block must exist in the package file at REV.

Usage: python3 tools/quotecheck.py sites/<site> <package path> <rev>
Blocks whose file is not in the package (learner exercises) are skipped."""
import html, re, subprocess, sys, pathlib
site, pkg, rev = sys.argv[1], sys.argv[2], sys.argv[3]
pre = re.compile(r'<pre[^>]*data-file="([^"]+)"[^>]*>(.*?)</pre>', re.S)
tag = re.compile(r'<[^>]+>')
blocks = misses = skipped = 0
for page in sorted(pathlib.Path(site).rglob('*.html')):
    for m in pre.finditer(page.read_text()):
        path, body = m.group(1), m.group(2)
        r = subprocess.run(['git', '-C', pkg, 'show', f'{rev}:{path}'], capture_output=True, text=True)
        if r.returncode:
            skipped += 1; continue  # not a package file (learner exercise)
        src = {l.strip() for l in r.stdout.splitlines()}
        blocks += 1
        for line in html.unescape(tag.sub('', body)).splitlines():
            s = line.strip()
            if not s or s.startswith('// …') or s == '…' or s.startswith('# …'): continue
            if s not in src:
                misses += 1; print(f'{page.name}: {path}: {s[:100]}')
print(f'blocks checked {blocks}, skipped {skipped}, missing lines {misses}')
