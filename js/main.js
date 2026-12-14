(function () {
  // Mobile menu
  var toggle = document.querySelector(".nav-toggle");
  var nav = document.getElementById("nav");
  function setMenu(open) {
    nav.classList.toggle("is-open", open);
    toggle.setAttribute("aria-expanded", open);
    toggle.setAttribute("aria-label", open ? "Close menu" : "Open menu");
    document.body.classList.toggle("menu-open", open);
  }
  toggle.addEventListener("click", function () {
    setMenu(!nav.classList.contains("is-open"));
  });
  nav.addEventListener("click", function (e) {
    if (e.target.closest("a")) setMenu(false);
  });
  document.addEventListener("click", function (e) {
    if (nav.classList.contains("is-open") && !nav.contains(e.target) && !toggle.contains(e.target)) setMenu(false);
  });
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape" && nav.classList.contains("is-open")) { setMenu(false); toggle.focus(); }
  });
  window.addEventListener("resize", function () {
    if (window.innerWidth > 960 && nav.classList.contains("is-open")) setMenu(false);
  });

  var yearEl = document.getElementById("year");
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  // Certified organizations directory
  var q = document.getElementById("q");
  if (q) initDirectory();
  function initDirectory() {
    var orgs = window.OCTA_ORGS || [];
    var fIndustry = document.getElementById("f-industry");
    var fCity = document.getElementById("f-city");
    var fYear = document.getElementById("f-year");
    var grid = document.getElementById("org-grid");
    var meta = document.getElementById("results-meta");
    var PAGE = 9, shown = PAGE;

    function fill(select, values) {
      values.forEach(function (v) {
        var o = document.createElement("option");
        o.value = v; o.textContent = v;
        select.appendChild(o);
      });
    }
    function unique(key) {
      return orgs.map(function (o) { return o[key]; })
        .filter(function (v, i, a) { return a.indexOf(v) === i; });
    }
    fill(fIndustry, unique("industry").sort());
    fill(fCity, unique("city").sort());
    fill(fYear, unique("year").sort(function (a, b) { return b - a; }));

    function initials(name) {
      return name.split(/\s+/).slice(0, 2).map(function (w) { return w[0]; }).join("").toUpperCase();
    }
    function esc(s) {
      return String(s).replace(/[&<>"]/g, function (c) {
        return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c];
      });
    }

    function render() {
      var term = q.value.trim().toLowerCase();
      var list = orgs.filter(function (o) {
        return (!term || o.name.toLowerCase().indexOf(term) > -1) &&
          (!fIndustry.value || o.industry === fIndustry.value) &&
          (!fCity.value || o.city === fCity.value) &&
          (!fYear.value || String(o.year) === fYear.value);
      }).sort(function (a, b) { return b.year - a.year || a.name.localeCompare(b.name); });

      meta.textContent = "Showing " + Math.min(list.length, shown) + " of " + list.length + (list.length === 1 ? " organization" : " organizations");

      if (!list.length) {
        grid.innerHTML = '<div class="empty"><strong>No match found.</strong><br>Try another name or clear the filters.</div>';
        return;
      }
      grid.innerHTML = list.slice(0, shown).map(function (o) {
        return '<article class="org">' +
          '<div class="org__mark">' + esc(initials(o.name)) + '</div>' +
          '<div><h3>' + esc(o.name) + '</h3>' +
          '<p class="org__meta">' + esc(o.city) + ' &middot; ' + esc(o.size) + '</p>' +
          '<div class="org__tags"><span class="tag">' + esc(o.industry) + '</span>' +
          '<span class="tag tag--year">Certified ' + esc(o.year) + '</span></div></div>' +
          '</article>';
      }).join("");

      if (list.length > shown) {
        var btn = document.createElement("button");
        btn.type = "button";
        btn.className = "btn btn--ghost btn--sm load-more";
        btn.textContent = "Show more";
        btn.addEventListener("click", function () { shown += PAGE; render(); });
        grid.appendChild(btn);
      }
    }

    function reset() { shown = PAGE; render(); }
    q.addEventListener("input", reset);
    [fIndustry, fCity, fYear].forEach(function (s) { s.addEventListener("change", reset); });
    document.getElementById("f-reset").addEventListener("click", function () {
      q.value = ""; fIndustry.value = ""; fCity.value = ""; fYear.value = "";
      reset();
    });
    render();
  }

  // Office email. The email lines and the contact form show only once this is filled in.
  var EMAIL = "octainatiatives@outlook.com";
  document.querySelectorAll("[data-email]").forEach(function (a) {
    if (!EMAIL) return;
    a.href = "mailto:" + EMAIL;
    a.textContent = EMAIL;
    a.hidden = false;
  });
  document.querySelectorAll("[data-email-row]").forEach(function (row) { row.hidden = !EMAIL; });

  // Contact form: opens the visitor's email app with the message filled in
  var form = document.getElementById("contact-form");
  if (form && EMAIL) {
    form.hidden = false;
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var f = e.target;
      var org = f.elements["org"].value.trim();
      var subject = "Enquiry from " + f.elements["name"].value.trim() + (org ? ", " + org : "");
      var body = f.elements["message"].value.trim() + "\n\nName: " + f.elements["name"].value.trim() +
        (org ? "\nOrganization: " + org : "") + "\nContact: " + f.elements["contact"].value.trim();
      window.location.href = "mailto:" + EMAIL + "?subject=" + encodeURIComponent(subject) + "&body=" + encodeURIComponent(body);
      document.getElementById("contact-msg").textContent = "Your email app is opening with the message. Press send there, or write to " + EMAIL + ".";
    });
  }
})();

// Logo: top and lower petals turn in opposite directions while the page scrolls
(function () {
  var imgs = document.querySelectorAll('img[src$="octa-logo.svg"]');
  if (!imgs.length) return;
  var NS = "http://www.w3.org/2000/svg";
  var BACK = "M0,-12 C17,-38 17,-74 0,-94 C-17,-74 -17,-38 0,-12Z";
  var FRONT = "M0,-10 C19,-34 19,-68 0,-86 C-19,-68 -19,-34 0,-10Z";

  function petals(d, fill, offset, extra) {
    var s = "";
    for (var i = 0; i < 8; i++) {
      s += '<path d="' + d + '" fill="' + fill + '"' + extra + ' transform="translate(100 100) rotate(' + (offset + i * 45) + ')"/>';
    }
    return s;
  }

  var layers = [];
  imgs.forEach(function (img, n) {
    var id = "octa" + n;
    var wrap = document.createElement("div");
    wrap.innerHTML =
      '<svg xmlns="' + NS + '" viewBox="0 0 200 200" role="img" aria-label="The OCTA Initiatives logo">' +
      '<defs>' +
      '<linearGradient id="' + id + 'b" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="#0b5e35"/><stop offset="1" stop-color="#11793f"/></linearGradient>' +
      '<linearGradient id="' + id + 'f" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="#17b484"/><stop offset="1" stop-color="#0b9466"/></linearGradient>' +
      '</defs>' +
      '<g class="logo-back">' + petals(BACK, "url(#" + id + "b)", 22.5, "") + '</g>' +
      '<g class="logo-front">' + petals(FRONT, "url(#" + id + "f)", 0, ' stroke="#c8f4ee" stroke-width="1.6"') + '</g>' +
      '<circle cx="100" cy="100" r="19" fill="#effdf9"/><circle cx="100" cy="100" r="14.5" fill="#0d5a43"/>' +
      '<circle cx="100" cy="100" r="10" fill="#effdf9"/><circle cx="100" cy="100" r="5.5" fill="#0d5a43"/>' +
      '</svg>';
    var svg = wrap.firstChild;
    if (img.className) svg.setAttribute("class", img.className);
    svg.setAttribute("width", img.getAttribute("width"));
    svg.setAttribute("height", img.getAttribute("height"));
    var inHeader = !!img.closest(".header");
    img.replaceWith(svg);
    // Only the header logo turns; the badge and footer logos stay still
    if (inHeader) layers.push([svg.querySelector(".logo-front"), svg.querySelector(".logo-back")]);
  });

  if (!layers.length) return;
  if (window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches) return;

  var angle = 0, dir = 1, boost = 0;
  var lastY = window.scrollY, lastT = performance.now();

  window.addEventListener("scroll", function () {
    var dy = window.scrollY - lastY;
    lastY = window.scrollY;
    if (dy !== 0) {
      dir = dy > 0 ? 1 : -1;
      boost = Math.min(boost + Math.abs(dy) * 0.8, 150);   // slow, gentle turn
    }
  }, { passive: true });

  function frame(t) {
    var dt = Math.min((t - lastT) / 1000, 0.1);
    lastT = t;
    angle = (angle + dir * boost * dt) % 360;
    boost *= Math.pow(0.04, dt);
    if (boost < 8) boost = 0;
    if (!boost) {
      // Scrolling has stopped: glide on to the next position where the petals
      // line up exactly as in the original logo (every 45 degrees)
      var target = (dir > 0 ? Math.ceil(angle / 45 - 1e-6) : Math.floor(angle / 45 + 1e-6)) * 45;
      var gap = target - angle;
      angle = Math.abs(gap) < 0.05 ? target : angle + gap * Math.min(1, dt * 5);
    }
    for (var i = 0; i < layers.length; i++) {
      layers[i][0].setAttribute("transform", "rotate(" + angle + " 100 100)");
      layers[i][1].setAttribute("transform", "rotate(" + (-angle) + " 100 100)");
    }
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
})();

