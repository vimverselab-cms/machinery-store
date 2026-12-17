(function () {
  "use strict";

  var STORAGE_KEY = CONFIG.storageKeys.cart;
  var MAX_QTY = 99;

  function findProduct(id) {
    for (var i = 0; i < PRODUCTS.length; i++) {
      if (PRODUCTS[i].id === id) return PRODUCTS[i];
    }
    return null;
  }

  function normalise(raw) {
    if (!Array.isArray(raw)) return [];
    var seen = {};
    return raw
      .filter(function (item) {
        return item && findProduct(item.id) && !seen[item.id] && (seen[item.id] = true);
      })
      .map(function (item) {
        var qty = parseInt(item.qty, 10);
        if (isNaN(qty) || qty < 1) qty = 1;
        if (qty > MAX_QTY) qty = MAX_QTY;
        return { id: item.id, qty: qty };
      });
  }

  function all() {
    try {
      return normalise(JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]"));
    } catch (err) {
      return [];
    }
  }

  function persist(items) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
    } catch (err) {
      /* storage can be unavailable in private mode; the UI still works this session */
    }
    document.dispatchEvent(new CustomEvent("cart:change", { detail: { items: items } }));
  }

  function add(id, qty) {
    var product = findProduct(id);
    if (!product) return;
    qty = Math.max(1, parseInt(qty || 1, 10));
    var items = all();
    var line = null;
    for (var i = 0; i < items.length; i++) {
      if (items[i].id === id) line = items[i];
    }
    if (line) {
      line.qty = Math.min(MAX_QTY, line.qty + qty);
    } else {
      items.push({ id: id, qty: Math.min(MAX_QTY, qty) });
    }
    persist(items);
  }

  function setQty(id, qty) {
    qty = parseInt(qty, 10);
    var items = all();
    var next = [];
    items.forEach(function (item) {
      if (item.id !== id) {
        next.push(item);
      } else if (qty > 0) {
        next.push({ id: id, qty: Math.min(MAX_QTY, qty) });
      }
    });
    persist(next);
  }

  function increment(id, delta) {
    var current = qtyOf(id);
    setQty(id, current + delta);
  }

  function remove(id) {
    persist(all().filter(function (item) { return item.id !== id; }));
  }

  function clear() {
    persist([]);
  }

  function qtyOf(id) {
    var items = all();
    for (var i = 0; i < items.length; i++) {
      if (items[i].id === id) return items[i].qty;
    }
    return 0;
  }

  function count() {
    return all().reduce(function (sum, item) { return sum + item.qty; }, 0);
  }

  function subtotal() {
    return all().reduce(function (sum, item) {
      var product = findProduct(item.id);
      return sum + (product ? product.price * item.qty : 0);
    }, 0);
  }

  function detailed() {
    return all().map(function (item) {
      var product = findProduct(item.id);
      return {
        id: item.id,
        qty: item.qty,
        product: product,
        lineTotal: product ? product.price * item.qty : 0
      };
    });
  }

  window.Cart = {
    all: all,
    add: add,
    setQty: setQty,
    increment: increment,
    remove: remove,
    clear: clear,
    qtyOf: qtyOf,
    count: count,
    subtotal: subtotal,
    detailed: detailed,
    findProduct: findProduct
  };

  window.formatMoney = function (amount) {
    return CONFIG.currency + " " + Number(amount || 0).toLocaleString("en-IN");
  };

  window.waLink = function (message) {
    return "https://wa.me/" + CONFIG.whatsappNumber + "?text=" + encodeURIComponent(message || "");
  };

  window.showToast = function (message) {
    var root = document.getElementById("toastRoot");
    if (!root) {
      root = document.createElement("div");
      root.id = "toastRoot";
      root.className = "toast-root";
      root.setAttribute("aria-live", "polite");
      document.body.appendChild(root);
    }
    var toast = document.createElement("div");
    toast.className = "toast";
    toast.innerHTML =
      '<span class="toast-icon"><i data-lucide="check"></i></span><span class="toast-text"></span>';
    toast.querySelector(".toast-text").textContent = message;
    root.appendChild(toast);
    if (window.lucide && window.lucide.createIcons) window.lucide.createIcons();
    requestAnimationFrame(function () {
      toast.classList.add("show");
    });
    setTimeout(function () {
      toast.classList.remove("show");
      setTimeout(function () { toast.remove(); }, 320);
    }, 2400);
  };
})();
