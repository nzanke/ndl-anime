// 閲覧ページと編集ページで共通の決まりごと
window.NDLA = (() => {
  const KINDS = ['デジタル資料', '調べ方案内', 'データベース・サービス', 'コレクション', '参考図書'];
  const HUES = { 'デジタル資料':200, '調べ方案内':150, 'データベース・サービス':250, 'コレクション':300, '参考図書':25 };
  const ACC = { net:['ネットで見られる',190], login:['登録すれば自宅で',70], visit:['来館・遠隔複写',345], mixed:['資料により異なる',110] };
  const hue = k => k in HUES ? HUES[k] : [...k].reduce((h, c) => (h * 31 + c.codePointAt(0)) % 360, 0);
  const kindsOf = data => KINDS.concat([...new Set(data.map(x => x.k))].filter(k => !KINDS.includes(k)));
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
  const bookUrl = pid => `https://dl.ndl.go.jp/pid/${pid}`;
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  return { KINDS, HUES, ACC, hue, kindsOf, parse, bookUrl, esc };
})();
