(function () {
  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }

  var MOTIFS = {
    pulse: function (color) {
      return '<svg class="motif" viewBox="0 0 200 40" aria-hidden="true"><path d="M0 22 H70 L80 22 L88 8 L97 34 L105 14 L111 22 H200" fill="none" stroke="' +
        color + '" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>';
    }
  };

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

  function findBook(id) {
    var list = window.BOOKS || [];
    for (var i = 0; i < list.length; i++) if (list[i].id === id) return list[i];
    return null;
  }

  function param(name) {
    return new URLSearchParams(location.search).get(name);
  }

  function arabicNum(n) {
    return String(n).replace(/\d/g, function (d) { return "٠١٢٣٤٥٦٧٨٩"[d]; });
  }

  window.Site = { esc: esc, coverHTML: coverHTML, findBook: findBook, param: param, arabicNum: arabicNum };
})();
