(function () {
  /* مكان المشروع على GitHub: منه يعرف الموقع أي كتب انرفعت في مجلد books */
  var REPO = { owner: "saraalbather85-book", name: "my-books", branch: "main", folder: "books" };

  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }

  var MOTIFS = {
    pulse: function (color) {
      return '<svg class="motif" viewBox="0 0 200 40" aria-hidden="true"><path d="M0 22 H70 L80 22 L88 8 L97 34 L105 14 L111 22 H200" fill="none" stroke="' +
        color + '" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>';
    },
    bloom: function (color) {
      return '<svg class="motif" viewBox="0 0 200 40" aria-hidden="true"><path d="M0 20 H78 M122 20 H200" stroke="' + color + '" stroke-width="1.4" stroke-linecap="round"/>' +
        '<g fill="none" stroke="' + color + '" stroke-width="1.4"><ellipse cx="100" cy="12" rx="5" ry="8"/><ellipse cx="100" cy="28" rx="5" ry="8"/><ellipse cx="92" cy="20" rx="8" ry="5"/><ellipse cx="108" cy="20" rx="8" ry="5"/></g>' +
        '<circle cx="100" cy="20" r="2.4" fill="' + color + '"/></svg>';
    },
    arc: function (color) {
      return '<svg class="motif" viewBox="0 0 200 40" aria-hidden="true"><path d="M0 30 Q100 -6 200 30" fill="none" stroke="' + color + '" stroke-width="1.4"/><circle cx="100" cy="12" r="3" fill="' + color + '"/></svg>';
    }
  };

  /* ألوان الأغلفة التلقائية للكتب الجديدة، تتبدل من كتاب لكتاب */
  var PALETTE = [
    { bg: "#4A2040", ink: "#FFFFFF", soft: "#E9D3DD", line: "#E8C9A0", motif: "bloom" },
    { bg: "#E8C9A0", ink: "#3A1D33", soft: "#5C4456", line: "#7A2E52", motif: "arc" },
    { bg: "#B4476F", ink: "#FFFFFF", soft: "#FBE3EC", line: "#F6D7A8", motif: "bloom" },
    { bg: "#D9B8C2", ink: "#3A1D33", soft: "#5C4456", line: "#7A2E52", motif: "arc" },
    { bg: "#2F4858", ink: "#FFFFFF", soft: "#D6E2E8", line: "#E8C9A0", motif: "bloom" },
    { bg: "#8A5A44", ink: "#FFFFFF", soft: "#F3E2D6", line: "#F2D3A6", motif: "arc" }
  ];

  function coverHTML(b) {
    var c = b.cover || {};
    var ink = c.ink || "#fff", soft = c.soft || ink, line = c.line || soft;
    var motif = c.motif && MOTIFS[c.motif] ? MOTIFS[c.motif](line) : "";
    return '<div class="cover" role="img" aria-label="غلاف كتاب ' + esc(b.title) + '" style="background:' + esc(c.bg || "#7A2E52") + ';color:' + esc(ink) + '">' +
      motif +
      '<div class="c-top">' +
        (b.tag ? '<span class="c-tag" style="color:' + esc(soft) + '">' + esc(b.tag) + '</span>' : "") +
        '<span class="c-title">' + esc(b.title) + '</span>' +
        '<span class="c-rule" style="background:' + esc(line) + '"></span>' +
        (b.subtitle ? '<span class="c-sub" style="color:' + esc(soft) + '">' + esc(b.subtitle) + '</span>' : "") +
      '</div>' +
      '<span class="c-author" style="color:' + esc(soft) + '">' + esc((window.AUTHOR || {}).name || "") + '</span>' +
    '</div>';
  }

  function fileOf(path) {
    var f = String(path || "").split("/").pop();
    try { f = decodeURIComponent(f); } catch (e) {}
    return f.normalize ? f.normalize("NFC") : f;
  }
  function stem(name) { return name.replace(/\.pdf$/i, ""); }
  function prettyTitle(name) { return stem(name).replace(/[-_]+/g, " ").trim(); }

  var cache = null;
  /* يجيب الكتب: اللي في books.js + أي PDF انرفع في مجلد books */
  function loadBooks() {
    if (cache) return cache;
    var manual = (window.BOOKS || []).slice();
    var byFile = {};
    manual.forEach(function (b) { b.file = fileOf(b.pdf); byFile[b.file] = b; });
    var api = "https://api.github.com/repos/" + REPO.owner + "/" + REPO.name + "/contents/" + REPO.folder + "?ref=" + REPO.branch;
    cache = fetch(api, { headers: { Accept: "application/vnd.github+json" } })
      .then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); })
      .then(function (items) {
        var pdfs = (Array.isArray(items) ? items : []).filter(function (it) {
          return it.type === "file" && /\.pdf$/i.test(it.name);
        });
        var out = [], seen = {}, auto = 0;
        manual.forEach(function (b) {
          var hit = pdfs.some(function (it) { return fileOf(it.name) === b.file; });
          if (hit) { out.push(b); seen[b.file] = true; }
        });
        pdfs.forEach(function (it) {
          var f = fileOf(it.name);
          if (seen[f]) return;
          seen[f] = true;
          out.push({
            id: stem(f),
            title: prettyTitle(f),
            pdf: REPO.folder + "/" + encodeURIComponent(it.name),
            file: f,
            cover: PALETTE[auto++ % PALETTE.length]
          });
        });
        return out;
      })
      .catch(function () { return manual; });
    return cache;
  }

  function findBook(id) {
    return loadBooks().then(function (list) {
      for (var i = 0; i < list.length; i++) if (list[i].id === id) return list[i];
      return list[0] || null;
    });
  }

  function param(name) { return new URLSearchParams(location.search).get(name); }
  function arabicNum(n) { return String(n).replace(/\d/g, function (d) { return "٠١٢٣٤٥٦٧٨٩"[d]; }); }

  window.Site = { esc: esc, coverHTML: coverHTML, loadBooks: loadBooks, findBook: findBook, param: param, arabicNum: arabicNum };
})();
