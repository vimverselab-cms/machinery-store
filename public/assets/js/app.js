(function () {
  "use strict";

  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var finePointer = window.matchMedia("(hover: hover) and (pointer: fine)").matches;

  var CATEGORY_META = {
    "Tractor": { icon: "truck" },
    "Generator": { icon: "zap" },
    "Dynamo": { icon: "cog" },
    "Diesel Engine": { icon: "fuel" },
    "Gasoline Engine": { icon: "flame" },
    "Power Tiller": { icon: "sprout" }
  };

  var state = { category: "All", query: "", sort: "featured" };

  function $(selector, root) {
    return (root || document).querySelector(selector);
  }

  function $$(selector, root) {
    return Array.prototype.slice.call((root || document).querySelectorAll(selector));
  }

  function escapeHTML(value) {
    return String(value).replace(/[&<>"']/g, function (char) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[char];
    });
  }

  function refreshIcons() {
    if (window.lucide && typeof window.lucide.createIcons === "function") {
      window.lucide.createIcons();
    }
  }

  function money(amount) {
    return formatMoney(amount);
  }

  function categories() {
    return Object.keys(CATEGORY_META);
  }

  function countIn(category) {
    return PRODUCTS.filter(function (product) { return product.category === category; }).length;
  }

  function stepperMarkup(id, qty) {
    return (
      '<div class="qty-stepper">' +
        '<button type="button" data-dec="' + id + '" aria-label="Decrease quantity"><i data-lucide="minus"></i></button>' +
        '<span aria-live="polite">' + qty + "</span>" +
        '<button type="button" data-inc="' + id + '" aria-label="Increase quantity"><i data-lucide="plus"></i></button>' +
      "</div>"
    );
  }

  function actionMarkup(product) {
    if (!product.inStock) {
      return '<button class="add-btn" type="button" disabled>Out of stock</button>';
    }
    var qty = Cart.qtyOf(product.id);
    if (qty > 0) return stepperMarkup(product.id, qty);
    return (
      '<button class="add-btn" type="button" data-add="' + product.id + '" aria-label="Add ' + escapeHTML(product.name) + ' to bag">' +
        '<i data-lucide="plus"></i> Add' +
      "</button>"
    );
  }

  function renderCategories() {
    var grid = $("#categoryGrid");
    if (!grid) return;
    grid.innerHTML = categories().map(function (category) {
      return (
        '<button class="cat-tile reveal" type="button" data-category="' + escapeHTML(category) + '">' +
          '<span class="cat-inner">' +
            '<span class="cat-icon"><i data-lucide="' + CATEGORY_META[category].icon + '"></i></span>' +
            '<span class="cat-name">' + escapeHTML(category) + "</span>" +
            '<span class="cat-count">' + countIn(category) + " models</span>" +
            '<span class="cat-arrow">View <i data-lucide="arrow-right"></i></span>' +
          "</span>" +
        "</button>"
      );
    }).join("");

    $$(".cat-tile", grid).forEach(function (tile) {
      bindTilt(tile, tile.querySelector(".cat-inner"), 7);
    });
  }

  function renderTabs() {
    var tabs = $("#filterTabs");
    if (!tabs) return;
    var all = ["All"].concat(categories());
    tabs.innerHTML = all.map(function (category) {
      var count = category === "All" ? PRODUCTS.length : countIn(category);
      var active = state.category === category;
      return (
        '<button type="button" role="tab" class="filter-tab' + (active ? " active" : "") + '" data-category="' + escapeHTML(category) + '" aria-selected="' + active + '">' +
          escapeHTML(category) + "<span>" + count + "</span>" +
        "</button>"
      );
    }).join("");
  }

  function visibleProducts() {
    var query = state.query.trim().toLowerCase();
    var list = PRODUCTS.filter(function (product) {
      if (state.category !== "All" && product.category !== state.category) return false;
      if (!query) return true;
      var haystack = [product.name, product.category, product.description].concat(product.specs).join(" ").toLowerCase();
      return haystack.indexOf(query) !== -1;
    });

    if (state.sort === "price-asc") {
      list.sort(function (a, b) { return a.price - b.price; });
    } else if (state.sort === "price-desc") {
      list.sort(function (a, b) { return b.price - a.price; });
    } else if (state.sort === "name") {
      list.sort(function (a, b) { return a.name.localeCompare(b.name); });
    }
    return list;
  }

  function productCardMarkup(product, index) {
    return (
      '<article class="product-card reveal" data-id="' + product.id + '" style="--d:' + Math.min(index * 45, 260) + 'ms">' +
        '<div class="card-shell">' +
          '<div class="card-glare" aria-hidden="true"></div>' +
          '<div class="card-top">' +
            '<span class="stock-badge' + (product.inStock ? "" : " out") + '">' + (product.inStock ? "In stock" : "Out of stock") + "</span>" +
            '<button class="quick-wa" type="button" data-ask="' + product.id + '" aria-label="Ask about ' + escapeHTML(product.name) + ' on WhatsApp"><i data-lucide="message-circle"></i></button>' +
          "</div>" +
          '<div class="p-media">' +
            '<img src="' + product.image + '" alt="' + escapeHTML(product.name) + '" loading="lazy" decoding="async" onerror="this.onerror=null;this.src=\'/assets/img/placeholder.svg\'">' +
          "</div>" +
          '<div class="p-body">' +
            '<span class="p-cat">' + escapeHTML(product.category) + "</span>" +
            '<h3 class="p-name">' + escapeHTML(product.name) + "</h3>" +
            '<p class="p-specs">' + product.specs.map(escapeHTML).join(" · ") + "</p>" +
            '<div class="p-foot">' +
              '<span class="p-price">' + money(product.price) + "</span>" +
              '<div class="p-action">' + actionMarkup(product) + "</div>" +
            "</div>" +
          "</div>" +
        "</div>" +
      "</article>"
    );
  }

  function renderProducts() {
    var grid = $("#productGrid");
    if (!grid) return;

    var list = visibleProducts();
    grid.innerHTML = list.map(productCardMarkup).join("");
    grid.hidden = list.length === 0;

    var empty = $("#noResults");
    if (empty) empty.hidden = list.length !== 0;

    refreshIcons();

    $$(".product-card", grid).forEach(function (card) {
      bindTilt(card, card.querySelector(".card-shell"), 9);
    });

    observeReveals();
  }

  function setCategory(category, scroll) {
    state.category = category;
    $$(".cat-tile").forEach(function (tile) {
      tile.classList.toggle("active", tile.dataset.category === category);
    });
    $$("#filterTabs .filter-tab").forEach(function (tab) {
      var active = tab.dataset.category === category;
      tab.classList.toggle("active", active);
      tab.setAttribute("aria-selected", active ? "true" : "false");
    });
    renderProducts();
    if (scroll) {
      var section = $("#products");
      if (section) section.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "start" });
    }
  }

  function syncBadge() {
    var badge = $("#cartBadge");
    if (!badge) return;
    badge.textContent = Cart.count();
    badge.classList.remove("bump");
    void badge.offsetWidth;
    badge.classList.add("bump");
  }

  function syncCardActions() {
    $$(".product-card").forEach(function (card) {
      var product = Cart.findProduct(card.dataset.id);
      var holder = card.querySelector(".p-action");
      if (product && holder) holder.innerHTML = actionMarkup(product);
    });
    refreshIcons();
  }

  function drawerItemMarkup(item) {
    var product = item.product;
    return (
      '<article class="cart-item" data-id="' + product.id + '">' +
        '<img src="' + product.image + '" alt="' + escapeHTML(product.name) + '" loading="lazy" onerror="this.onerror=null;this.src=\'/assets/img/placeholder.svg\'">' +
        '<div class="ci-info">' +
          '<p class="ci-cat">' + escapeHTML(product.category) + "</p>" +
          '<h4>' + escapeHTML(product.name) + "</h4>" +
          '<p class="ci-unit">' + money(product.price) + " each</p>" +
          '<div class="ci-foot">' +
            stepperMarkup(product.id, item.qty) +
            '<span class="ci-line">' + money(item.lineTotal) + "</span>" +
          "</div>" +
        "</div>" +
        '<button class="ci-remove" type="button" data-remove="' + product.id + '" aria-label="Remove ' + escapeHTML(product.name) + ' from bag"><i data-lucide="trash-2"></i></button>' +
      "</article>"
    );
  }

  function renderDrawer() {
    var body = $("#drawerBody");
    var foot = $("#drawerFoot");
    if (!body || !foot) return;

    var items = Cart.detailed();
    var count = Cart.count();
    var countLabel = $("#drawerCount");
    if (countLabel) countLabel.textContent = count + (count === 1 ? " item" : " items");

    if (!items.length) {
      body.innerHTML =
        '<div class="drawer-empty">' +
          '<span class="empty-icon"><i data-lucide="shopping-bag"></i></span>' +
          "<h3>Your bag is empty</h3>" +
          "<p>Add a machine and it will appear here, ready for WhatsApp checkout.</p>" +
          '<button class="btn btn-ghost" type="button" data-browse>Browse machines</button>' +
        "</div>";
      foot.hidden = true;
    } else {
      body.innerHTML = items.map(drawerItemMarkup).join("");
      foot.hidden = false;
      var subtotal = $("#drawerSubtotal");
      if (subtotal) subtotal.textContent = money(Cart.subtotal());
    }
    refreshIcons();
  }

  var drawer;
  var overlay;
  var lastFocus = null;

  function openDrawer() {
    if (!drawer || !overlay) return;
    lastFocus = document.activeElement;
    drawer.classList.add("open");
    overlay.classList.add("show");
    drawer.setAttribute("aria-hidden", "false");
    document.body.classList.add("drawer-open");
    setTimeout(function () {
      var close = $("#closeCart");
      if (close) close.focus({ preventScroll: true });
    }, 90);
  }

  function closeDrawer() {
    if (!drawer || !overlay) return;
    drawer.classList.remove("open");
    overlay.classList.remove("show");
    drawer.setAttribute("aria-hidden", "true");
    document.body.classList.remove("drawer-open");
    if (lastFocus && typeof lastFocus.focus === "function" && document.contains(lastFocus)) {
      lastFocus.focus({ preventScroll: true });
    }
  }

  function askOnWhatsApp(id) {
    var product = Cart.findProduct(id);
    if (!product) return;
    var message =
      "Hello " + CONFIG.brandName + ",\n\n" +
      "I'm interested in this machine:\n" +
      "• " + product.name + " (" + product.category + ")\n" +
      "• " + product.specs.join(", ") + "\n" +
      "• Listed price: " + money(product.price) + "\n\n" +
      "Is it in stock? Please share delivery details.";
    window.open(waLink(message), "_blank", "noopener");
  }

  var revealObserver = null;

  function observeReveals() {
    var elements = $$(".reveal:not(.in)");
    if (reduceMotion || !("IntersectionObserver" in window)) {
      elements.forEach(function (el) { el.classList.add("in"); });
      return;
    }
    if (!revealObserver) {
      revealObserver = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add("in");
            revealObserver.unobserve(entry.target);
          }
        });
      }, { threshold: 0.12, rootMargin: "0px 0px -40px 0px" });
    }
    elements.forEach(function (el) { revealObserver.observe(el); });
  }

  function bindTilt(container, target, max) {
    if (!container || !target || reduceMotion || !finePointer) return;
    var frame = null;

    container.addEventListener("pointermove", function (event) {
      if (event.pointerType === "touch") return;
      var rect = container.getBoundingClientRect();
      var px = (event.clientX - rect.left) / rect.width - 0.5;
      var py = (event.clientY - rect.top) / rect.height - 0.5;
      if (frame) cancelAnimationFrame(frame);
      frame = requestAnimationFrame(function () {
        target.style.setProperty("--rx", (-py * max * 2).toFixed(2) + "deg");
        target.style.setProperty("--ry", (px * max * 2).toFixed(2) + "deg");
        target.style.setProperty("--gx", ((px + 0.5) * 100).toFixed(1) + "%");
        target.style.setProperty("--gy", ((py + 0.5) * 100).toFixed(1) + "%");
      });
    });

    container.addEventListener("pointerleave", function () {
      target.style.setProperty("--rx", "0deg");
      target.style.setProperty("--ry", "0deg");
    });
  }

  function initHeroParallax() {
    var stage = $("#heroStage");
    if (!stage || reduceMotion) return;
    var hero = stage.closest(".hero");
    if (!hero) return;
    var frame = null;

    hero.addEventListener("pointermove", function (event) {
      if (event.pointerType === "touch") return;
      var rect = stage.getBoundingClientRect();
      var mx = (event.clientX - (rect.left + rect.width / 2)) / (rect.width / 2);
      var my = (event.clientY - (rect.top + rect.height / 2)) / (rect.height / 2);
      mx = Math.max(-1, Math.min(1, mx));
      my = Math.max(-1, Math.min(1, my));
      if (frame) cancelAnimationFrame(frame);
      frame = requestAnimationFrame(function () {
        stage.style.setProperty("--mx", mx.toFixed(3));
        stage.style.setProperty("--my", my.toFixed(3));
      });
    });

    hero.addEventListener("pointerleave", function () {
      stage.style.setProperty("--mx", "0");
      stage.style.setProperty("--my", "0");
    });
  }

  function animateCounter(element) {
    var target = parseFloat(element.dataset.count) || 0;
    var suffix = element.dataset.suffix || "";
    if (reduceMotion) {
      element.textContent = target.toLocaleString("en-IN") + suffix;
      return;
    }
    var start = performance.now();
    var duration = 1500;

    function tick(now) {
      var progress = Math.min(1, (now - start) / duration);
      var eased = 1 - Math.pow(1 - progress, 3);
      element.textContent = Math.round(target * eased).toLocaleString("en-IN") + suffix;
      if (progress < 1) requestAnimationFrame(tick);
    }
    requestAnimationFrame(tick);
  }

  function initCounters() {
    var counters = $$(".stat strong[data-count]");
    if (!counters.length) return;

    if (reduceMotion || !("IntersectionObserver" in window)) {
      counters.forEach(animateCounter);
      return;
    }

    var observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          animateCounter(entry.target);
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.6 });

    counters.forEach(function (counter) { observer.observe(counter); });
  }

  function initNav() {
    var nav = $("#siteNav");
    var topBtn = $("#backToTop");
    var menuBtn = $("#menuBtn");
    var mobileMenu = $("#mobileMenu");

    function onScroll() {
      if (nav) nav.classList.toggle("scrolled", window.scrollY > 12);
      if (topBtn) topBtn.hidden = window.scrollY < 520;
    }
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();

    if (topBtn) {
      topBtn.addEventListener("click", function () {
        window.scrollTo({ top: 0, behavior: reduceMotion ? "auto" : "smooth" });
      });
    }

    if (menuBtn && mobileMenu) {
      mobileMenu.setAttribute("aria-hidden", "true");
      menuBtn.addEventListener("click", function () {
        var isOpen = mobileMenu.classList.toggle("open");
        menuBtn.setAttribute("aria-expanded", isOpen ? "true" : "false");
        mobileMenu.setAttribute("aria-hidden", isOpen ? "false" : "true");
        menuBtn.innerHTML = '<i data-lucide="' + (isOpen ? "x" : "menu") + '"></i>';
        refreshIcons();
      });
      $$("a", mobileMenu).forEach(function (link) {
        link.addEventListener("click", function () {
          mobileMenu.classList.remove("open");
          mobileMenu.setAttribute("aria-hidden", "true");
          menuBtn.setAttribute("aria-expanded", "false");
          menuBtn.innerHTML = '<i data-lucide="menu"></i>';
          refreshIcons();
        });
      });
    }
  }

  function initWa() {
    var genericMessage = "Hello " + CONFIG.brandName + ", I'd like to know more about your machines.";
    $$(".js-wa").forEach(function (link) {
      link.href = waLink(genericMessage);
      link.target = "_blank";
      link.rel = "noopener";
    });
    $$("[data-brand]").forEach(function (el) { el.textContent = CONFIG.brandName; });
    $$("[data-wa-display]").forEach(function (el) { el.textContent = "+" + CONFIG.whatsappNumber; });
    var year = $("#year");
    if (year) year.textContent = new Date().getFullYear();
  }

  function initShop() {
    var search = $("#searchInput");
    var sort = $("#sortSelect");
    var reset = $("#resetFilters");
    var searchTimer = null;

    if (search) {
      search.addEventListener("input", function () {
        clearTimeout(searchTimer);
        searchTimer = setTimeout(function () {
          state.query = search.value;
          renderProducts();
        }, 140);
      });
    }

    if (sort) {
      sort.addEventListener("change", function () {
        state.sort = sort.value;
        renderProducts();
      });
    }

    if (reset) {
      reset.addEventListener("click", function () {
        state.category = "All";
        state.query = "";
        state.sort = "featured";
        if (search) search.value = "";
        if (sort) sort.value = "featured";
        $$(".cat-tile").forEach(function (tile) { tile.classList.remove("active"); });
        $$("#filterTabs .filter-tab").forEach(function (tab) {
          var active = tab.dataset.category === "All";
          tab.classList.toggle("active", active);
          tab.setAttribute("aria-selected", active ? "true" : "false");
        });
        renderProducts();
      });
    }

    var catGrid = $("#categoryGrid");
    if (catGrid) {
      catGrid.addEventListener("click", function (event) {
        var tile = event.target.closest("[data-category]");
        if (tile) setCategory(tile.dataset.category, true);
      });
    }

    var tabs = $("#filterTabs");
    if (tabs) {
      tabs.addEventListener("click", function (event) {
        var tab = event.target.closest("[data-category]");
        if (tab) setCategory(tab.dataset.category, false);
      });
    }
  }

  function initDrawer() {
    drawer = $("#cartDrawer");
    overlay = $("#drawerOverlay");
    if (!drawer || !overlay) return;

    var openBtn = $("#openCart");
    var closeBtn = $("#closeCart");
    var continueBtn = $("#continueShopping");
    var checkoutLink = $("#goCheckout");

    if (openBtn) openBtn.addEventListener("click", openDrawer);
    if (closeBtn) closeBtn.addEventListener("click", closeDrawer);
    if (overlay) overlay.addEventListener("click", closeDrawer);
    if (continueBtn) continueBtn.addEventListener("click", closeDrawer);
    if (checkoutLink) checkoutLink.addEventListener("click", closeDrawer);

    document.addEventListener("keydown", function (event) {
      if (event.key === "Escape" && drawer.classList.contains("open")) closeDrawer();
    });

    drawer.addEventListener("keydown", function (event) {
      if (event.key !== "Tab") return;
      var focusables = $$('a[href], button:not([disabled]), input, select, textarea', drawer).filter(function (el) {
        return el.offsetParent !== null;
      });
      if (!focusables.length) return;
      var first = focusables[0];
      var last = focusables[focusables.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    });
  }

  function initDelegates() {
    document.addEventListener("click", function (event) {
      var target = event.target;
      if (!target || !target.closest) return;

      var addBtn = target.closest("[data-add]");
      if (addBtn) {
        Cart.add(addBtn.dataset.add, 1);
        showToast("Added to bag");
        return;
      }

      var inc = target.closest("[data-inc]");
      if (inc) {
        Cart.increment(inc.dataset.inc, 1);
        return;
      }

      var dec = target.closest("[data-dec]");
      if (dec) {
        Cart.increment(dec.dataset.dec, -1);
        return;
      }

      var removeBtn = target.closest("[data-remove]");
      if (removeBtn) {
        Cart.remove(removeBtn.dataset.remove);
        showToast("Removed from bag");
        return;
      }

      var ask = target.closest("[data-ask]");
      if (ask) {
        askOnWhatsApp(ask.dataset.ask);
        return;
      }

      var browse = target.closest("[data-browse]");
      if (browse) {
        closeDrawer();
        var section = $("#products");
        if (section) section.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "start" });
        return;
      }

      var catLink = target.closest("[data-cat-link]");
      if (catLink) {
        event.preventDefault();
        setCategory(catLink.dataset.catLink, true);
      }
    });

    document.addEventListener("cart:change", function () {
      syncBadge();
      renderDrawer();
      syncCardActions();
    });
  }

  renderCategories();
  renderTabs();
  renderProducts();
  initHeroParallax();
  initNav();
  initWa();
  initShop();
  initDrawer();
  initDelegates();
  renderDrawer();
  initCounters();
  observeReveals();
  refreshIcons();

  var initialBadge = $("#cartBadge");
  if (initialBadge) initialBadge.textContent = Cart.count();
  document.title = CONFIG.brandName + " — Tractors, Generators, Dynamos & Engines";
})();
