#!/usr/bin/env python3
"""書名などが未取得の資料（"auto": 1）について、デジタルコレクションの IIIF マニフェストから
書名・著者・出版者・出版年を読み込んで data/links.json に書き込む。
国立国会図書館に負担をかけないよう1件ごとに間を空け、制限（429など）に当たったらそこで止める。"""
import json, re, sys, time, urllib.request, urllib.error

PATH = 'data/links.json'
WAIT = 3.0          # 1件ごとの間隔（秒）
MAX_PER_RUN = 60    # 1回の実行で読む上限

def lab(v):
    if isinstance(v, str): return v
    if isinstance(v, list): return lab(v[0]) if v else ''
    if isinstance(v, dict): return v.get('@value') or (lab(next(iter(v.values()))) if v else '')
    return ''

def meta(pid):
    req = urllib.request.Request(f'https://dl.ndl.go.jp/api/iiif/{pid}/manifest.json',
                                 headers={'User-Agent': 'ndl-anime-guide (https://nzanke.github.io/ndl-anime/)'})
    with urllib.request.urlopen(req, timeout=30) as r:
        j = json.load(r)
    m = {'t': lab(j.get('label'))}
    for x in j.get('metadata') or []:
        k, v = lab(x.get('label')), lab(x.get('value'))
        if re.search(r'著者|creator|author', k, re.I) and 'w' not in m: m['w'] = v
        if re.search(r'出版者|publisher', k, re.I) and 'p' not in m: m['p'] = v
        if re.search(r'出版年|date|issued', k, re.I) and 'y' not in m:
            y = re.search(r'\d{4}', v)
            if y: m['y'] = y.group(0)
    return m

def main():
    data = json.load(open(PATH, encoding='utf-8'))
    todo = [x for x in data if x.get('auto')]
    print(f'未取得 {len(todo)} 件')
    done = 0
    for i, x in enumerate(todo[:MAX_PER_RUN]):
        mm = re.search(r'/pid/(\d+)', x.get('u', ''))
        if not mm:
            x.pop('auto', None); continue
        pid = mm.group(1)
        try:
            m = meta(pid)
        except urllib.error.HTTPError as e:
            print(f'pid {pid}: HTTP {e.code}')
            if e.code in (403, 429, 503):
                print('制限に当たったので、ここで止めます（残りは次回）'); break
            x['auto'] = (x.get('auto') or 1) + 1
            if x['auto'] > 4: x.pop('auto'); print(f'pid {pid}: 何度試しても読めないので諦めます')
            continue
        except Exception as e:
            print(f'pid {pid}: {e}'); continue
        if m.get('t'):
            x['t'] = m['t']
            for k in ('w', 'p', 'y'):
                if m.get(k) and not x.get(k): x[k] = m[k]
            x.pop('auto', None); done += 1
            print(f'○ {pid} {m["t"]}')
        if i + 1 < min(len(todo), MAX_PER_RUN): time.sleep(WAIT)
    if done:
        with open(PATH, 'w', encoding='utf-8') as f:
            json.dump(data, f, ensure_ascii=False, indent=1); f.write('\n')
    print(f'読み込んだ件数 {done}')

if __name__ == '__main__':
    main()
