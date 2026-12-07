(function () {
  /* مكان المشروع على GitHub */
  var REPO = { owner: "saraalbather85-book", name: "my-books", branch: "main", folder: "books", data: "data/books.json" };

  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }

  var MOTIFS = {
    pulse: function (c) {
      return '<svg class="motif" viewBox="0 0 200 40" aria-hidden="true"><path d="M0 22 H70 L80 22 L88 8 L97 34 L105 14 L111 22 H200" fill="none" stroke="' + c + '" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>';
    },
    bloom: function (c) {
      return '<svg class="motif" viewBox="0 0 200 40" aria-hidden="true"><path d="M0 20 H78 M122 20 H200" stroke="' + c + '" stroke-width="1.4" stroke-linecap="round"/>' +
        '<g fill="none" stroke="' + c + '" stroke-width="1.4"><ellipse cx="100" cy="12" rx="5" ry="8"/><ellipse cx="100" cy="28" rx="5" ry="8"/><ellipse cx="92" cy="20" rx="8" ry="5"/><ellipse cx="108" cy="20" rx="8" ry="5"/></g>' +
        '<circle cx="100" cy="20" r="2.4" fill="' + c + '"/></svg>';
    },
    arc: function (c) {
      return '<svg class="motif" viewBox="0 0 200 40" aria-hidden="true"><path d="M0 30 Q100 -6 200 30" fill="none" stroke="' + c + '" stroke-width="1.4"/><circle cx="100" cy="12" r="3" fill="' + c + '"/></svg>';
    }
  };

  /* تصاميم الأغلفة الجاهزة، تختارينها من صفحة الإدارة */
  var COVERS = {
    "plum-pulse":  { label: "خمري بنبض",   bg: "#7A2E52", ink: "#FFFFFF", soft: "#F3D9E1", line: "#E8C9A0", motif: "pulse" },
    "night-bloom": { label: "بنفسجي بوردة", bg: "#4A2040", ink: "#FFFFFF", soft: "#E9D3DD", line: "#E8C9A0", motif: "bloom" },
    "sand-arc":    { label: "رملي بقوس",   bg: "#E8C9A0", ink: "#3A1D33", soft: "#5C4456", line: "#7A2E52", motif: "arc" },
    "rose-bloom":  { label: "وردي بوردة",  bg: "#B4476F", ink: "#FFFFFF", soft: "#FBE3EC", line: "#F6D7A8", motif: "bloom" },
    "blush-arc":   { label: "وردي فاتح",   bg: "#D9B8C2", ink: "#3A1D33", soft: "#5C4456", line: "#7A2E52", motif: "arc" },
    "sea-bloom":   { label: "أزرق بوردة",  bg: "#2F4858", ink: "#FFFFFF", soft: "#D6E2E8", line: "#E8C9A0", motif: "bloom" },
    "cocoa-arc":   { label: "بني بقوس",    bg: "#8A5A44", ink: "#FFFFFF", soft: "#F3E2D6", line: "#F2D3A6", motif: "arc" }
  };
  var AUTO = ["night-bloom", "sand-arc", "rose-bloom", "blush-arc", "sea-bloom", "cocoa-arc"];

  var author = {};

  function coverHTML(b) {
    var c = COVERS[b.cover] || (typeof b.cover === "object" && b.cover) || COVERS["plum-pulse"];
    var ink = c.ink || "#fff", soft = c.soft || ink, line = c.line || soft;
    var motif = c.motif && MOTIFS[c.motif] ? MOTIFS[c.motif](line) : "";
    return '<div class="cover" role="img" aria-label="غلاف كتاب ' + esc(b.title) + '" style="background:' + esc(c.bg) + ';color:' + esc(ink) + '">' +
      motif +
      '<div class="c-top">' +
        (b.tag ? '<span class="c-tag" style="color:' + esc(soft) + '">' + esc(b.tag) + '</span>' : "") +
        '<span class="c-title">' + esc(b.title) + '</span>' +
        '<span class="c-rule" style="background:' + esc(line) + '"></span>' +
        (b.subtitle ? '<span class="c-sub" style="color:' + esc(soft) + '">' + esc(b.subtitle) + '</span>' : "") +
      '</div>' +
      '<span class="c-author" style="color:' + esc(soft) + '">' + esc(author.name || "") + '</span>' +
    '</div>';
  }

  function fileOf(path) {
    var f = String(path || "").split("/").pop();
    try { f = decodeURIComponent(f); } catch (e) {}
    return f.normalize ? f.normalize("NFC") : f;
  }
  function stem(name) { return name.replace(/\.pdf$/i, ""); }

  function pdfURL(path) {
    return String(path).split("/").map(function (p) {
      try { p = decodeURIComponent(p); } catch (e) {}
      return encodeURIComponent(p);
    }).join("/");
  }

  var cache = null;
  /* يجيب بيانات الموقع: الكتب المسجلة + أي PDF انرفع في مجلد books */
  function loadData() {
    if (cache) return cache;
    var dataP = fetch(REPO.data + "?v=" + Date.now(), { cache: "no-store" })
      .then(function (r) { if (!r.ok) throw 0; return r.json(); })
      .catch(function () { return { author: {}, books: [] }; });
    var listP = fetch("https://api.github.com/repos/" + REPO.owner + "/" + REPO.name + "/contents/" + REPO.folder + "?ref=" + REPO.branch,
      { headers: { Accept: "application/vnd.github+json" } })
      .then(function (r) { if (!r.ok) throw 0; return r.json(); })
      .then(function (items) {
        return (Array.isArray(items) ? items : []).filter(function (it) { return it.type === "file" && /\.pdf$/i.test(it.name); });
      })
      .catch(function () { return null; });

    cache = Promise.all([dataP, listP]).then(function (res) {
      var data = res[0] || {}, pdfs = res[1];
      author = data.author || {};
      var listed = (data.books || []).filter(function (b) { return !b.hidden; });
      if (!pdfs) return { author: author, books: listed };
      var have = {};
      pdfs.forEach(function (it) { have[fileOf(it.name)] = it; });
      var out = [], used = {}, n = 0;
      listed.forEach(function (b) {
        var f = fileOf(b.pdf);
        if (have[f]) { out.push(b); used[f] = true; }
      });
      pdfs.forEach(function (it) {
        var f = fileOf(it.name);
        if (used[f] || /^book-\d+\.pdf$/i.test(f)) return;
        out.push({ id: stem(f), title: stem(f).replace(/[-_]+/g, " ").trim(), pdf: REPO.folder + "/" + f, cover: AUTO[n++ % AUTO.length] });
      });
      return { author: author, books: out };
    });
    return cache;
  }

  function loadBooks() { return loadData().then(function (d) { return d.books; }); }

  function findBook(id) {
    return loadBooks().then(function (list) {
      for (var i = 0; i < list.length; i++) if (list[i].id === id) return list[i];
      return list[0] || null;
    });
  }

  function param(name) { return new URLSearchParams(location.search).get(name); }
  function arabicNum(n) { return String(n).replace(/\d/g, function (d) { return "٠١٢٣٤٥٦٧٨٩"[d]; }); }

  window.Site = {
    REPO: REPO, COVERS: COVERS, esc: esc, coverHTML: coverHTML, pdfURL: pdfURL, fileOf: fileOf,
    loadData: loadData, loadBooks: loadBooks, findBook: findBook, param: param, arabicNum: arabicNum,
    setAuthor: function (a) { author = a || {}; }
  };
})();
