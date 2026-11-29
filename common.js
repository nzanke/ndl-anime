// 閲覧ページと編集ページで共通の決まりごと
window.NDLA = (() => {
  // 公開範囲（デジタルコレクションの3区分＋資料により異なる）
  // [バッジの2文字, 色相, 正式な名前]
  const ACC = { net:['全員',190,'インターネット公開（だれでも読める）'], login:['送信',70,'送信サービス（個人送信・図書館送信で読める）'],
                visit:['館内',345,'国立国会図書館内限定'], ext:['外部',260,'国立国会図書館以外のサイト'], mixed:['混在',110,'公開範囲が資料により異なる'] };
  // タグの色は名前から決める（同じ名前ならいつも同じ色）
  const hue = k => [...String(k)].reduce((h, c) => (h * 31 + c.codePointAt(0)) % 360, 0);
  // タグの並び：tags.json の順。そこにないタグは後ろに足す
  const tagsOf = (data, order) => {
    const out = (order || []).slice();
    data.forEach(x => (x.tags || []).forEach(t => { if (!out.includes(t)) out.push(t); }));
    return out;
  };
  // デジタルコレクションのURLを読む
  //   https://dl.ndl.go.jp/pid/1234567          … 書籍単位
  //   https://dl.ndl.go.jp/pid/1234567/1/45     … コマ単位（45コマ目）
  //   https://dl.ndl.go.jp/info:ndljp/pid/1234567/45 … 古い形のコマ単位
  function parse(url) {
    const s = String(url || '');
    let m = /dl\.ndl\.go\.jp\/(?:[a-z]{2}\/)?pid\/(\d+)(?:\/(\d+)\/(\d+))?/.exec(s);
    if (m) return { pid: m[1], vol: m[2] ? +m[2] : null, koma: m[3] ? +m[3] : null };
    m = /info:ndljp\/pid\/(\d+)(?:\/(\d+))?/.exec(s);
    if (m) return { pid: m[1], vol: m[2] ? 1 : null, koma: m[2] ? +m[2] : null };
    return null;
  }
  // 古い形式（カテゴリ k・小分類 g）のデータもタグとして読む
  const fix = x => {
    const tags = [...new Set([...(x.tags || []), x.k, x.g].filter(Boolean))];
    delete x.k; delete x.g; if (tags.length) x.tags = tags; else delete x.tags;
    return x;
  };
  const bookUrl = pid => `https://dl.ndl.go.jp/pid/${pid}`;
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  return { ACC, hue, tagsOf, parse, bookUrl, esc, fix };
})();
