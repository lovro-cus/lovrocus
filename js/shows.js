/* Scroll-driven scenes of the four main projects. The page scroll is the timeline: 0 = start of a section, 1 = its end.
   The HTML already holds the finished scene, so without this file (or with reduced motion) nothing is missing. */
(function () {
  "use strict";
  var root = document.documentElement;
  var shows = Array.prototype.slice.call(document.querySelectorAll("[data-show]"));
  if (!shows.length) return;

  var allowed = window.matchMedia("(prefers-reduced-motion: no-preference) and (min-height: 480px)");
  var phone = window.matchMedia("(max-width: 999px)");
  var locale = root.lang === "sl" ? "sl-SI" : "en-GB";

  // ---------- helpers ----------
  function clamp(x) { return x < 0 ? 0 : x > 1 ? 1 : x; }
  function seg(p, from, length) { return clamp((p - from) / length); }
  function mix(a, b, t) { return a + (b - a) * t; }
  function out(t) { return 1 - Math.pow(1 - t, 3); }
  function inout(t) { return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; }
  function back(t) { return 1 + 2.2 * Math.pow(t - 1, 3) + 1.2 * Math.pow(t - 1, 2); }
  function bounce(t) {
    if (t < 0.40) return 6.25 * t * t;
    if (t < 0.74) { t -= 0.57; return 6.25 * t * t + 0.8194; }
    if (t < 0.92) { t -= 0.83; return 6.25 * t * t + 0.9494; }
    t -= 0.96; return 6.25 * t * t + 0.99;
  }
  function all(el, selector) { return Array.prototype.slice.call(el.querySelectorAll(selector)); }
  function one(el, selector) { return el.querySelector(selector); }
  // the page is only touched when a value really changes: a write that changes nothing still costs time in every frame
  function css(el, name, value) { var was = el.was || (el.was = {}); value = String(value); if (was[name] !== value) { was[name] = value; el.style[name] = value; } }
  function attr(el, name, value) { var was = el.was || (el.was = {}); if (was[name] !== value) { was[name] = value; el.setAttribute(name, value); } }
  function text(el, value) { value = String(value); if (el.said !== value) { el.said = value; if (el.textContent !== value) el.textContent = value; } }
  function flag(el, name, on) { if (el.classList.contains(name) !== !!on) el.classList.toggle(name, !!on); }
  function move(el, x, y, extra) { css(el, "transform", "translate(" + x.toFixed(2) + "px," + y.toFixed(2) + "px)" + (extra || "")); }
  function fade(el, o) { css(el, "opacity", o.toFixed(3)); css(el, "visibility", o <= 0 ? "hidden" : ""); }
  function only(list, index, name) { list.forEach(function (el, i) { flag(el, name || "on", i === index); }); }
  var formats = [0, 1, 2].map(function (d) { return new Intl.NumberFormat(locale, { minimumFractionDigits: d, maximumFractionDigits: d, useGrouping: "always" }); });
  function number(value, digits) { return formats[digits || 0].format(value); }
  function money(value, digits) { return locale === "sl-SI" ? number(value, digits) + " €" : "€" + number(value, digits); }

  // ---------- 1. Borvane HelpDesk ----------
  function desk(el) {
    var scene = one(el, ".scene-in"), tiles = all(el, ".d-tile"), sheet = one(el, ".d-sheet"), inner = one(el, ".d-sheet-in");
    var entries = all(sheet, "li"), levels = all(sheet, ".d-levels i"), wires = all(sheet, ".d-levels s"), buttons = all(sheet, ".d-btn");
    var big = one(sheet, ".d-big"), arch = one(el, ".d-arch"), opens = all(el, '[data-n="open"]'), archN = one(el, '[data-n="arch"]');
    var word = one(el, "[data-forms]"), forms = word.dataset.forms.split("|"), types = all(el, "[data-c]"), focus = 1, leaving = [1, 3, 5, 0, 7], start = [0, 3, 1, 4, 2, 6, 9, 5, 7, 11, 8, 10];
    var side = [-560, 420, -300, 520, -640, 260, -420, 600, -500, 340, -260, 560], turn = [-24, 17, 21, -19, 15, -26, 23, -14, 18, -21, 25, -16];
    var m;
    return {
      measure: function () {
        var shown = tiles.filter(function (t) { return t.offsetWidth; });
        m = {
          n: shown.length, cells: shown.map(function (t) { return { x: t.offsetLeft, y: t.offsetTop, w: t.offsetWidth, h: t.offsetHeight }; }),
          to: { x: arch.offsetParent.offsetLeft + arch.offsetLeft + arch.offsetWidth / 2, y: arch.offsetParent.offsetTop + arch.offsetTop + arch.offsetHeight / 2 },
          sheet: phone.matches ? { x: 4, y: 6, w: 352, h: 586 } : { x: 90, y: 10, w: 680, h: 620 }, small: phone.matches
        };
        m.stay = shown.map(function (_, i) { return i; }).filter(function (i) { return leaving.indexOf(i) < 0; });
      },
      steps: [0.4, 0.75], still: 0.415,   // without motion: the full desk, not the tidied one
      update: function (p) {
        var open = inout(seg(p, 0.42, 0.07)) * (1 - inout(seg(p, 0.755, 0.06))), landed = 0, gone = 0, count = {};
        var tidy = inout(seg(p, 0.925, 0.055)), order = 0;
        for (var i = 0; i < m.n; i++) {
          var tile = tiles[i], c = m.cells[i], t = seg(p, 0.01 + (m.small ? Math.min(7, start[i]) * 0.03 : start[i] * 0.021), 0.155), kind = tile.dataset.type;
          var b = bounce(t), sx = side[i] * (m.small ? 0.45 : 1), x = sx * (1 - Math.min(1, t * 1.08)), y = -(c.y + c.h + 160) * (1 - b);
          var rot = turn[i] * Math.pow(1 - t, 1.4) * (t > 0.4 ? Math.cos((t - 0.4) * 14) : 1), scale = 1, alpha = 1, air = t < 1 ? Math.min(1, (1 - b) * 5) : 0;
          var k = leaving.indexOf(i), closed = false;
          if (k >= 0) {
            var stamp = seg(p, k === 0 ? 0.72 : 0.815 + k * 0.012, 0.018), fly = seg(p, 0.85 + k * 0.014, 0.07), f = inout(fly), s = tile.lastElementChild;
            closed = stamp > 0;
            css(s, "opacity", stamp); css(s, "transform", "rotate(-8deg) scale(" + mix(2.4, 1, out(stamp)).toFixed(3) + ")");
            if (fly > 0) {
              x = (m.to.x - c.x - c.w / 2) * f; y = (m.to.y - c.y - c.h / 2) * f - Math.sin(Math.PI * fly) * 90;
              rot = Math.sin(Math.PI * fly) * (k % 2 ? 16 : -16); scale = mix(1, 0.1, Math.pow(f, 1.3)); air = 1; alpha = fly > 0.9 ? 1 - (fly - 0.9) * 10 : 1;
            }
            if (fly >= 0.95) gone++;
          } else if (tidy > 0) {
            var d = m.cells[order]; x = (d.x - c.x) * tidy; y = (d.y - c.y) * tidy - Math.sin(Math.PI * tidy) * 14 * (order === i ? 0 : 1);
          }
          if (k < 0) order++;
          if (t > 0.4) { landed++; if (!(k >= 0 && fly >= 0.95)) count[kind] = (count[kind] || 0) + 1; }
          if (i === focus && open > 0) alpha = 0; else if (open > 0) alpha *= 1 - 0.55 * open;
          flag(tile, "closed", closed);
          css(tile, "zIndex", air > 0.02 ? 20 + i : ""); flag(tile, "air", air > 0.02);
          fade(tile, t <= 0 ? 0 : alpha);
          move(tile, x, y, " rotate(" + rot.toFixed(2) + "deg) scale(" + scale.toFixed(3) + ")");
        }
        var left = landed - gone, last = left % 100;
        opens.forEach(function (o) { text(o, left); }); text(word, forms[last === 1 ? 0 : last === 2 ? 1 : last === 3 || last === 4 ? 2 : 3]);
        text(archN, gone); flag(arch, "on", gone > 0);
        types.forEach(function (c) { text(c, count[c.dataset.c] || 0); });

        // the sheet unfolds from its tile, collects the thread and goes back
        css(sheet, "display", open > 0 ? "block" : "none");
        if (open > 0) {
          var a = m.cells[focus], z = m.sheet;
          css(sheet, "width", mix(a.w, z.w, open).toFixed(1) + "px"); css(sheet, "height", mix(a.h, z.h, open).toFixed(1) + "px");
          move(sheet, mix(a.x, z.x, open), mix(a.y, z.y, open)); css(inner, "opacity", seg(open, 0.35, 0.5));
          entries.forEach(function (li, j) { var e = out(seg(p, 0.485 + j * 0.052, 0.035)); fade(li, e); move(li, 0, (1 - e) * 26); });
          var h1 = seg(p, 0.605, 0.02), h2 = seg(p, 0.657, 0.02);
          css(wires[0], "transform", "scaleX(" + h1 + ")"); css(wires[1], "transform", "scaleX(" + h2 + ")");
          flag(levels[0], "on", true); flag(levels[1], "on", h1 >= 1); flag(levels[2], "on", h2 >= 1);
          flag(buttons[0], "hit", (h1 > 0 && p < 0.63) || (h2 > 0 && p < 0.682)); flag(buttons[1], "hit", p > 0.7);
          var st = seg(p, 0.71, 0.022); css(big, "opacity", st); css(big, "transform", "rotate(-9deg) scale(" + mix(2.6, 1, out(st)).toFixed(3) + ")");
          flag(inner, "closed", p > 0.72);
        }
      }
    };
  }

  // ---------- 2. Ecom Autopilot ----------
  function ecom(el) {
    var run = one(el, ".e-run"), url = one(el, "[data-url]"), full = url.textContent, go = one(el, ".e-go");
    var groups = all(el, ".e-g").map(function (g) { return { cells: all(g, ":scope > div i"), n: one(g, "em i") }; }), names = all(el, ".e-now p");
    var page = one(el, ".e-page"), parts = [one(page, ".e-bar"), one(page, ".e-pic")].concat(all(page, ".e-info > *"), all(page, ".e-sec > div"));
    var titles = all(page, ".e-flip b"), prices = all(page, ".e-price b"), buys = all(page, ".e-buy b"), markets = all(el, ".e-markets .e-card");
    var ads = all(el, ".e-ad"), dash = one(el, ".e-dash"), kpis = all(el, ".e-kpis .e-card"), graph = one(el, ".e-graph"), sets = one(el, ".e-sets");
    var svg = one(graph, "svg"), clip = one(svg, "clipPath rect"), dots = all(svg, ".e-dot"), bars = all(el, ".e-sb i"), k = {};
    all(el, "[data-k]").forEach(function (n) { k[n.dataset.k] = n; });
    var rev = svg.dataset.rev.split(",").map(Number), spend = svg.dataset.spend.split(",").map(Number), last = rev.length - 1;
    function at(series, f) { var i = Math.min(last - 1, Math.floor(f)); return mix(series[i], series[i + 1], f - i); }
    function sum(series, f) { var s = series[0] * Math.min(1, f + 0.2); for (var i = 1; i <= last; i++) s += series[i] * clamp(f - i + 1); return s; }
    function y(v) { return 254 - 238 * v / 600; }
    return {
      measure: function () {},
      steps: [0.22, 0.6],
      update: function (p) {
        var typed = seg(p, 0.01, 0.09), chars = Math.round(full.length * typed), press = seg(p, 0.105, 0.025);
        text(url, full.slice(0, chars) || " "); flag(run, "typing", typed < 1);
        css(go, "transform", "scale(" + (1 - 0.08 * Math.sin(Math.PI * press)).toFixed(4) + ")");

        // blister strip: 21 steps, the last one ends when the graph is complete
        var steps = names.length, done = p < 0.13 ? 0 : p < 0.62 ? seg(p, 0.13, 0.49) * (steps - 1) : steps - 1 + (p >= 0.97 ? 1 : 0), seen = 0;
        groups.forEach(function (g) {
          var c = 0;
          g.cells.forEach(function (cell) {
            var full = done >= seen + 1, running = !full && p >= 0.13 && done >= seen;
            flag(cell, "off", !full && !running); flag(cell, "run", running); if (full) c++; seen++;
          });
          text(g.n, c);
        });
        only(names, p < 0.13 ? -1 : Math.min(steps - 1, Math.floor(done)));

        // product page is put together piece by piece, then goes through the markets
        var leave = inout(seg(p, 0.43, 0.05));
        fade(page, Math.min(seg(p, 0.12, 0.03), 1 - leave)); move(page, -120 * leave, 40 * (1 - out(seg(p, 0.12, 0.05))));
        parts.forEach(function (part, i) { var t = out(seg(p, 0.15 + i * 0.011, 0.04)); css(part, "opacity", t); move(part, 0, (1 - t) * 34); });
        var market = Math.min(3, Math.floor(seg(p, 0.29, 0.13) * 4));
        only(markets, p > 0.29 ? market : -1);
        [titles, prices, buys].forEach(function (list) { list.forEach(function (b, i) { css(b, "opacity", i === market ? 1 : 0); }); });
        markets.forEach(function (c, i) { var t = back(seg(p, 0.245 + i * 0.012, 0.045)); fade(c, Math.min(seg(p, 0.245 + i * 0.012, 0.02), 1 - leave)); move(c, (1 - t) * 90 + leave * 60, 0); });

        // three ads are dealt like cards, then make room for the dashboard
        ads.forEach(function (ad, i) {
          var t = seg(p, 0.45 + i * 0.022, 0.06), e = back(t), off = inout(seg(p, 0.58 + i * 0.006, 0.04));
          fade(ad, Math.min(seg(t, 0, 0.3), 1 - off)); move(ad, (1 - i) * 120 * (1 - e), 260 * (1 - e) + 90 * off, " rotate(" + ((i - 1) * 3 + (1 - e) * (i - 1) * 16).toFixed(2) + "deg) scale(" + mix(1, 0.72, off).toFixed(3) + ")");
        });

        // dashboard: the graph grows day by day, all numbers come from the same days
        var rise = out(seg(p, 0.625, 0.06)), f = Math.pow(seg(p, 0.67, 0.29), 0.85) * last, x = 44 + 476 * f / last;
        fade(dash, seg(p, 0.625, 0.025));
        kpis.forEach(function (c, i) { move(c, 0, (1 - out(seg(p, 0.63 + i * 0.008, 0.05))) * 60); });
        move(graph, 0, (1 - rise) * 110); move(sets, 0, (1 - out(seg(p, 0.65, 0.06))) * 130);
        attr(clip, "width", x.toFixed(1));
        attr(dots[0], "transform", "translate(" + x.toFixed(1) + " " + y(at(spend, f)).toFixed(1) + ")");
        attr(dots[1], "transform", "translate(" + x.toFixed(1) + " " + y(at(rev, f)).toFixed(1) + ")");
        dots.forEach(function (d) { flag(d, "bare", f < 6); });
        var s = sum(spend, f), r = sum(rev, f), o = Math.max(1, Math.round(r / 41));
        text(k.spend, money(s)); text(k.orders, number(o)); text(k.cpa, money(s / o, 2)); text(k.roas, number(r / s, 2) + "×");
        bars.forEach(function (b, i) { css(b, "transform", "scaleX(" + out(clamp(f / last * (1.15 - i * 0.05))).toFixed(3) + ")"); });
      }
    };
  }

  // ---------- 3. Kalo ----------
  function kalo(el) {
    var device = one(el, ".k-phone"), needle = one(el, ".needle"), reach = one(el, ".k-gauge .on"), left = one(el, ".k-left");
    var bars = all(el, ".k-bars > div").map(function (b) { return { goal: +b.dataset.goal, n: one(b, "em b"), bar: one(b, "u") }; });
    var meals = all(el, ".k-meal").map(function (c) { return { el: c, v: c.dataset.m.split(",").map(Number), photo: one(c, ".k-photo"), say: all(c, ".k-sub i"), kcal: one(c, ".k-kcal i"), ring: all(c, ".k-ring circle:not(.b)") }; });
    var shots = all(el, ".k-shot").map(function (c) { return { el: c, scan: one(c, "i"), frame: one(c, "u"), tags: all(c, "span") }; });
    var flies = all(el, ".k-fly"), card = one(el, ".k-weight"), svg = one(card, "svg"), clip = one(svg, "clipPath rect"), w = svg.dataset.w.split(",").map(Number);
    var nW = one(card, '[data-k="w"]'), nD = one(card, '[data-k="d"]'), m, goal = 2300;
    return {
      measure: function () {
        var list = meals[0].el.offsetParent, shot = shots[0].el;
        m = {
          small: phone.matches, to: phone.matches ? { x: 140, y: 150 } : { x: 128, y: 196 }, scale: meals[0].photo.offsetHeight / Math.max(1, shot.offsetHeight),
          from: meals.map(function (x) { return { x: list.offsetLeft + x.el.offsetWidth - 90, y: list.offsetTop + x.el.offsetTop + x.el.offsetHeight / 2 - 16 }; }),
          thumb: meals.map(function (x) {
            return { x: list.offsetLeft + x.photo.offsetLeft + x.photo.offsetWidth / 2 - shot.offsetLeft - shot.offsetWidth / 2, y: list.offsetTop + x.el.offsetTop + x.el.offsetHeight / 2 - shot.offsetTop - shot.offsetHeight / 2 };
          })
        };
      },
      steps: [0.24, 0.655],
      update: function (p) {
        var kcal = 0, sums = [0, 0, 0, 0], enter = out(seg(p, 0, 0.07));
        move(device, 0, (1 - enter) * (m.small ? 60 : 220)); if (m.small) fade(device, seg(p, 0, 0.04));
        meals.forEach(function (meal, i) {
          // photo -> what is on it -> row in the log -> calories fly to the gauge
          var t0 = 0.03 + i * 0.198, shot = shots[i], come = seg(p, t0, 0.04), scan = seg(p, t0 + 0.035, 0.065), go = inout(seg(p, t0 + 0.112, 0.036));
          fade(shot.el, Math.min(seg(come, 0, 0.4), 1 - seg(go, 0.75, 0.25)));
          move(shot.el, m.thumb[i].x * go, m.thumb[i].y * go + (1 - back(come)) * 120, " scale(" + (mix(1, m.scale, go) * mix(0.9, 1, out(come))).toFixed(4) + ")");
          css(shot.scan, "transform", "translateY(" + (-101 + 202 * scan).toFixed(2) + "%)"); css(shot.frame, "opacity", 1 - go);
          shot.tags.forEach(function (tag, j) { var a = seg(scan, 0.3 + j * 0.22, 0.2); css(tag, "opacity", Math.min(a, 1 - seg(go, 0, 0.4))); css(tag, "transform", "scale(" + mix(0.6, 1, back(a)).toFixed(3) + ")"); });

          var row = seg(p, t0 + 0.1, 0.04), read = seg(p, t0 + 0.125, 0.03), fly = seg(p, t0 + 0.148, 0.045), log = inout(seg(p, t0 + 0.178, 0.04));
          fade(meal.el, seg(row, 0, 0.6)); move(meal.el, (1 - back(row)) * (m.small ? 60 : 120), 0);
          css(meal.photo, "opacity", go > 0.75 ? 1 : 0);
          only(meal.say, read < 1 ? 0 : 1); text(meal.kcal, Math.round(meal.v[0] * read));
          meal.ring.forEach(function (c) { attr(c, "stroke-dasharray", (c.dataset.f * read).toFixed(3) + " 2"); css(c, "visibility", read > 0.02 ? "" : "hidden"); });
          var a = m.from[i], e = inout(fly);
          css(flies[i], "opacity", fly > 0 && fly < 1 ? Math.min(1, fly * 6, (1 - fly) * 6) : 0);
          move(flies[i], mix(a.x, m.to.x, e), mix(a.y, m.to.y, e) - Math.sin(Math.PI * fly) * 70, " scale(" + mix(0.8, 1.15, e).toFixed(3) + ")");
          kcal += meal.v[0] * log; for (var j = 0; j < 4; j++) sums[j] += meal.v[j + 1] * log;
        });
        attr(needle, "transform", "rotate(" + (150 + 240 * kcal / 3000).toFixed(2) + " 160 160)");
        attr(reach, "stroke-dasharray", (kcal / (goal * 0.9)).toFixed(4) + " 2"); css(reach, "visibility", kcal > 1 ? "" : "hidden"); text(left, Math.round(goal - kcal));
        bars.forEach(function (b, i) { text(b.n, Math.round(sums[i])); css(b.bar, "transform", "scaleX(" + Math.min(1, sums[i] / b.goal).toFixed(4) + ")"); });
        var up = out(seg(p, 0.65, 0.06)), f = inout(seg(p, 0.69, 0.27)) * (w.length - 1), i = Math.min(w.length - 2, Math.floor(f)), now = mix(w[i], w[i + 1], f - i);
        fade(card, seg(p, 0.65, 0.03)); move(card, 0, (1 - up) * 140);
        attr(clip, "width", (34 + 396 * f / (w.length - 1) + 3).toFixed(1));
        text(nW, number(now, 1)); text(nD, number(Math.max(0, w[0] - now), 1));
      }
    };
  }

  // ---------- 4. Kader ----------
  function kader(el) {
    var wipe = one(el, ".r-back i"), dark = one(el, ".r-dark"), light = one(el, ".r-light"), feed = one(el, ".r-feed"), strip = one(el, ".r-slides");
    var slides = all(el, ".r-slide"), bars = all(el, ".r-bar"), lines = all(el, ".r-prog i"), tap = one(el, ".r-tap"), rows = all(el, ".r-row"), falls = all(el, ".r-stage .r-cover");
    var pairs = all(light, ".r-pair"), nets = all(light, ".r-nets i"), top = [one(light, ".r-mast"), one(light, "h4")], stats = one(light, ".r-stats"), views = all(light, ".r-vb i"), thumbs = rows.map(function (r) { return one(r, ".r-th svg"); }), notes = rows.map(function (r) { return one(r, "p span"); }), total = one(light, "[data-v]"), sum = +total.dataset.v;
    var start = [0.02, 0.205, 0.365], press = [0.115, 0.285, 0.445], turn = [0.165, 0.33, 0.495], like = [true, false, true], m;
    return {
      measure: function () {
        m = { h: slides[0].offsetHeight, wipe: wipe.offsetHeight, taps: bars.map(function (b, i) { var r = all(b, ".r-round")[like[i] ? 1 : 0]; return { x: feed.offsetLeft + r.offsetLeft + r.offsetWidth / 2, y: feed.offsetHeight - b.offsetHeight / 2 }; }) };
      },
      steps: [0.36, 0.63],
      world: function (p, low) { return p > (low ? 0.6 : 0.655) ? "kader" : "kader-dark"; },   // the white sheet comes from below
      update: function (p) {
        var y = 0, w = inout(seg(p, 0.585, 0.09)), half = w > 0 && w < 1, box = half ? dark.getBoundingClientRect() : null;   // read before anything is written
        turn.forEach(function (t) { y += inout(seg(p, t, 0.04)); });
        move(strip, 0, -y * m.h); move(feed, 0, (1 - out(seg(p, -0.02, 0.07))) * 260);
        var near = 0, tx = m.taps[0], pulse = 0;
        press.forEach(function (t, i) {
          var a = seg(p, t - 0.04, 0.055); if (p > t - 0.045) { near = i; tx = m.taps[i]; pulse = a; }
          flag(bars[i], "hit", p >= t); css(lines[i], "transform", "scaleX(" + seg(p, start[i], turn[i] - start[i]).toFixed(3) + ")");
          var row = rows[i], r = seg(p, t, 0.03); flag(row, like[i] ? "plan" : "bad", r > 0.4);
          css(thumbs[i], "opacity", like[i] ? out(r) : 0.45 * out(r));
          css(notes[i], "opacity", r);
        });
        css(tap, "opacity", pulse > 0 && pulse < 1 ? Math.sin(Math.PI * pulse).toFixed(3) : 0);
        move(tap, tx.x, tx.y + (1 - out(Math.min(1, pulse * 1.5))) * 90, " scale(" + mix(1.5, 0.85, Math.min(1, pulse * 1.4)).toFixed(3) + ")");
        falls.forEach(function (c, i) { css(c, "transform", "scale(" + (1.02 + 0.1 * seg(p, start[i] - 0.05, turn[i] - start[i] + 0.1)).toFixed(4) + ")"); });

        // the white overview is pulled up over the black review, one sharp edge cuts everything
        var edge = half ? clamp(((1 - w) * m.wipe - box.top) / box.height) * 100 : 0;
        css(wipe, "transform", "translateY(" + ((1 - w) * 100).toFixed(2) + "%)");
        css(dark, "clipPath", half ? "inset(-20% -20% " + (100 - edge).toFixed(2) + "% -20%)" : ""); css(dark, "visibility", w < 1 ? "" : "hidden");
        css(light, "clipPath", half ? "inset(" + edge.toFixed(2) + "% -20% -20% -20%)" : ""); css(light, "visibility", w > 0 ? "" : "hidden");
        flag(el, "white", w > 0.94); flag(el, "wipe", half); flag(el, "lit", w >= 1);
        top.forEach(function (t, i) { move(t, 0, (1 - out(seg(p, 0.63 + i * 0.01, 0.05))) * 60); });
        pairs.forEach(function (pair, i) { var t = seg(p, 0.65 + i * 0.022, 0.06); fade(pair, seg(t, 0, 0.4)); move(pair, 0, (1 - out(t)) * 170); });
        nets.forEach(function (n, i) { flag(n, "off", p < 0.745 + i * (nets.length > 12 ? 0.006 : 0.012)); });
        var g = seg(p, 0.79, 0.17); fade(stats, seg(p, 0.77, 0.03));
        views.forEach(function (v, i) { css(v, "transform", "scaleY(" + out(seg(g, i * 0.045, 0.4)).toFixed(3) + ")"); });
        text(total, number(sum * out(g)));
      }
    };
  }

  // ---------- engine ----------
  var make = { desk: desk, ecom: ecom, kalo: kalo, kader: kader };
  var list = shows.map(function (el, i) {
    var scene = make[el.dataset.show](el);
    scene.el = el; scene.track = one(el, ".show-track"); scene.box = one(el, ".scene"); scene.stage = one(el, ".show-stage"); scene.title = one(el, "h3"); scene.name = el.dataset.show; scene.last = i === shows.length - 1;
    scene.items = [all(el, ".show-steps li"), all(el, ".show-cap p")]; scene.now = null;
    return scene;
  });
  var header = one(document, ".site-header"), motion = false, small = false, frame = 0, time = 0, lastY = window.scrollY, view = 0, bar = 0;

  // where things are on the page is measured once (place), not in every frame: reading it between writes makes the browser lay out the page again and again
  function progress(scene, y) {
    var lead = view * (small ? 0.2 : 0.45);   // a scene starts a little before it is pinned
    return clamp((lead + y - scene.from) / (scene.length - view * (scene.last ? 1 : 2) + lead));
  }
  function place() {
    var y = window.scrollY; bar = header.offsetHeight;
    list.forEach(function (s) {
      var r = s.el.getBoundingClientRect(), t = s.track.getBoundingClientRect();
      s.top = r.top + y; s.bottom = r.bottom + y; s.from = t.top + y; s.length = t.height; s.passed = s.title.getBoundingClientRect().bottom + y;
    });
  }
  function draw(scene, p) {
    scene.now = p; scene.update(p);
    var step = p < scene.steps[0] ? 0 : p < scene.steps[1] ? 1 : 2;
    scene.items.forEach(function (items) { only(items, step); });
  }
  function dress(node, y, low) {   // the colours of the project that is at this height of the page
    var world = "";
    list.forEach(function (s) { if (s.top <= y && s.bottom > y) world = motion && s.world ? s.world(s.now || 0, low) : s.name; });
    if ((node.dataset.world || "") !== world) { if (world) node.dataset.world = world; else delete node.dataset.world; }
    return world;
  }
  function head(y, high) {
    var world = dress(header, y + bar / 2), dy = y - lastY;
    dress(document.body, y + high - 1, true);
    list.forEach(function (s) { flag(s.el, "named", s.passed < y); });
    if (!world || !motion || header.contains(document.activeElement)) flag(header, "away", false);
    else if (Math.abs(dy) > 4) flag(header, "away", dy > 0);
    lastY = y;
  }
  function tick(t) {
    var dt = Math.max(0, Math.min(64, t - time)), ease = 1 - Math.exp(-dt / 85), busy = false, y = window.scrollY, high = window.innerHeight; time = t;
    if (motion) list.forEach(function (s) {
      var near = s.bottom > y - view * 0.5 && s.top < y + view * 1.5;
      flag(s.el, "live", near); if (!near) return;   // only the scenes around the screen get their own layers on the graphics card
      var goal = progress(s, y), now = s.now === null ? goal : s.now, next = Math.abs(goal - now) < 0.0004 ? goal : now + (goal - now) * ease;
      if (next !== s.now) draw(s, next); if (next !== goal) busy = true;
    });
    head(y, high);
    frame = busy ? requestAnimationFrame(tick) : 0;
  }
  function wake() { if (!frame) { time = performance.now(); frame = requestAnimationFrame(tick); } }
  function layout() {
    motion = allowed.matches; root.classList.toggle("motion", motion);
    root.style.setProperty("--header", header.offsetHeight + "px");
    view = motion ? list[0].stage.offsetHeight : window.innerHeight;   // the smallest screen, it stays the same while the address bar hides
    small = phone.matches;
    var w = small ? 360 : 860, h = small ? 600 : 640;
    list.map(function (s) { return Math.min(s.box.clientWidth / w, motion ? s.box.clientHeight / h : 2, 1.4).toFixed(4); })
      .forEach(function (k, i) { list[i].box.style.setProperty("--k", k); flag(list[i].el, "live", false); });
    list.forEach(function (s) { s.measure(); }); place();
    list.forEach(function (s) { draw(s, motion ? progress(s, window.scrollY) : s.still || 1); });
    wake();
  }

  layout();
  window.addEventListener("scroll", wake, { passive: true });
  var width = window.innerWidth, height = window.innerHeight;
  window.addEventListener("resize", function () {   // phones resize while their address bar hides: only a real change counts
    if (window.innerWidth === width && Math.abs(window.innerHeight - height) < 140) { wake(); return; }
    width = window.innerWidth; height = window.innerHeight; layout();
  });
  allowed.addEventListener("change", layout); phone.addEventListener("change", layout);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(layout);
  if ("ResizeObserver" in window) new ResizeObserver(function () { place(); wake(); }).observe(document.body);   // something above or between the sections changed its height
})();
