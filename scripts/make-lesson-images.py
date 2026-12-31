"""수업 그림의 가벼운 WebP 사본을 learning/images/에 만듭니다. (필요: Python, Pillow)

사용: python scripts/make-lesson-images.py [원본을 받아 둘 폴더]
공개 수업의 그림 가운데 사본이 없는 것만 내려받아 변환합니다. Supabase의 원본은 바꾸지 않습니다.
화면(learning/framework.js)은 사본이 없는 그림을 원본으로 보여 줍니다.
"""
import io
import json
import re
import sys
import tempfile
import urllib.request
from concurrent.futures import ProcessPoolExecutor
from pathlib import Path

from PIL import Image

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / 'learning' / 'images'
QUALITY = 85


def lesson_images():
    source = (ROOT / 'learning' / 'public-data.js').read_text(encoding='utf-8')
    base = re.search(r"SUPABASE_URL = '([^']+)'", source)[1]
    key = re.search(r"ANON_KEY = '([^']+)'", source)[1]
    prefix = base + '/storage/v1/object/public/site-assets/learning/'
    request = urllib.request.Request(
        base + '/rest/v1/learning_contents?select=assets&status=eq.public',
        headers={'apikey': key, 'Authorization': 'Bearer ' + key})
    with urllib.request.urlopen(request, timeout=60) as response:
        rows = json.load(response)
    for row in rows:
        for block in (row['assets'] or {}).get('blocks') or []:
            url = block.get('url') or ''
            name = url[len(prefix):]
            if str(block.get('type')).upper() == 'IMAGE' and url.startswith(prefix) \
                    and re.fullmatch(r'[\w-]+/[\w-]+\.(png|jpe?g)', name, re.ASCII):
                yield url, name


def convert(job):
    url, name, cache = job
    original = Path(cache) / name
    if not original.exists():
        original.parent.mkdir(parents=True, exist_ok=True)
        with urllib.request.urlopen(url, timeout=120) as response:
            original.write_bytes(response.read())
    image = Image.open(original).convert('RGBA')
    # 화면의 그림 상자가 흰색이므로 반투명한 부분은 흰 바탕에 합칩니다.
    flat = Image.alpha_composite(Image.new('RGBA', image.size, 'white'), image).convert('RGB')
    versions = []
    for options in ({'quality': QUALITY, 'use_sharp_yuv': True}, {'lossless': True}):
        if options.get('lossless') and image.width > 1000:
            continue
        buffer = io.BytesIO()
        flat.save(buffer, 'WEBP', method=6, **options)
        versions.append(buffer.getvalue())
    data = min(versions, key=len)
    before = original.stat().st_size
    if len(data) < before:
        target = (OUT / name).with_suffix('.webp')
        target.parent.mkdir(parents=True, exist_ok=True)
        target.write_bytes(data)
    return name, before, len(data)


if __name__ == '__main__':
    cache = sys.argv[1] if len(sys.argv) > 1 else tempfile.mkdtemp()
    jobs = [(url, name, cache) for url, name in lesson_images()
            if not (OUT / name).with_suffix('.webp').exists()]
    with ProcessPoolExecutor(6) as pool:
        results = list(pool.map(convert, jobs))
    for name, before, after in results:
        print(f'{name}\t{before}\t{after}')
    print(f'{len(results)}장: {sum(r[1] for r in results) / 1e6:.1f}MB → {sum(r[2] for r in results) / 1e6:.1f}MB')
