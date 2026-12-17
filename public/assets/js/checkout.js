(function () {
  "use strict";

  var ZONE_LABELS = { insideDhaka: "Inside Dhaka", outsideDhaka: "Outside Dhaka" };

  var form = document.getElementById("checkoutForm");
  var nameInput = document.getElementById("fullName");
  var phoneInput = document.getElementById("phone");
  var districtInput = document.getElementById("district");
  var addressInput = document.getElementById("address");
  var noteInput = document.getElementById("note");
  var savedBanner = document.getElementById("savedBanner");
  var checkoutGrid = document.getElementById("checkoutGrid");
  var emptyCart = document.getElementById("emptyCart");
  var successScreen = document.getElementById("successScreen");
  var lastWaUrl = null;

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

  function currentZone() {
    var checked = document.querySelector('input[name="zone"]:checked');
    return checked ? checked.value : "insideDhaka";
  }

  function deliveryCharge() {
    return CONFIG.delivery[currentZone()] || 0;
  }

  function syncBadge() {
    var badge = document.getElementById("cartBadge");
    if (badge) badge.textContent = Cart.count();
  }

  function formatDateTime(date) {
    return date.toLocaleString("en-GB", {
      day: "2-digit",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit"
    });
  }

  function fillZonePrices() {
    $$("[data-zone-price]").forEach(function (el) {
      var key = el.getAttribute("data-zone-price");
      el.textContent = money(CONFIG.delivery[key]);
    });
  }

  function summaryItemMarkup(item) {
    var product = item.product;
    return (
      '<div class="summary-item">' +
        '<img src="' + product.image + '" alt="' + escapeHTML(product.name) + '" loading="lazy" onerror="this.onerror=null;this.src=\'/assets/img/placeholder.svg\'">' +
        '<div class="si-info">' +
          '<p class="si-name">' + escapeHTML(product.name) + "</p>" +
          '<p class="si-meta">' + item.qty + " × " + money(product.price) + "</p>" +
        "</div>" +
        '<span class="si-total">' + money(item.lineTotal) + "</span>" +
      "</div>"
    );
  }

  function renderSummary() {
    var items = Cart.detailed();
    var subtotal = Cart.subtotal();
    var delivery = deliveryCharge();

    var itemsBox = document.getElementById("summaryItems");
    if (itemsBox) itemsBox.innerHTML = items.map(summaryItemMarkup).join("");

    var countEl = document.getElementById("summaryCount");
    if (countEl) {
      var count = Cart.count();
      countEl.textContent = count + (count === 1 ? " item" : " items");
    }

    var subtotalEl = document.getElementById("summarySubtotal");
    if (subtotalEl) subtotalEl.textContent = money(subtotal);

    var deliveryEl = document.getElementById("summaryDelivery");
    if (deliveryEl) deliveryEl.textContent = money(delivery);

    var totalEl = document.getElementById("summaryTotal");
    if (totalEl) totalEl.textContent = money(subtotal + delivery);

    var zoneLabel = document.getElementById("deliveryZoneLabel");
    if (zoneLabel) zoneLabel.textContent = "(" + ZONE_LABELS[currentZone()] + ")";

    refreshIcons();
  }

  function setError(key, message) {
    var field = document.getElementById("field-" + key);
    var error = document.getElementById("err-" + key);
    if (field) field.classList.toggle("invalid", Boolean(message));
    if (error) error.textContent = message || "";

    var input = document.getElementById(key === "name" ? "fullName" : key);
    if (input) {
      if (message) input.setAttribute("aria-invalid", "true");
      else input.removeAttribute("aria-invalid");
    }
  }

  function clearErrors() {
    setError("name", "");
    setError("phone", "");
    setError("district", "");
    setError("address", "");
  }

  function readSavedAddress() {
    try {
      var raw = localStorage.getItem(CONFIG.storageKeys.address);
      if (!raw) return null;
      var data = JSON.parse(raw);
      if (!data || typeof data !== "object") return null;
      if (!data.name && !data.phone && !data.address) return null;
      return data;
    } catch (err) {
      return null;
    }
  }

  function applySavedAddress(data) {
    nameInput.value = data.name || "";
    phoneInput.value = data.phone || "";
    districtInput.value = data.district || "";
    addressInput.value = data.address || "";
    noteInput.value = data.note || "";

    if (data.zone === "insideDhaka" || data.zone === "outsideDhaka") {
      $$('input[name="zone"]').forEach(function (radio) {
        radio.checked = radio.value === data.zone;
      });
    }

    if (savedBanner) savedBanner.hidden = false;
    renderSummary();
  }

  function validate(data) {
    var errors = {};

    if (data.name.length < 2) {
      errors.name = "Please enter your full name.";
    }

    if (!/^01[3-9]\d{8}$/.test(data.phone)) {
      errors.phone = "Enter a valid 11-digit mobile number, e.g. 01712345678.";
    }

    if (!data.district) {
      errors.district = "Please select your district.";
    }

    if (data.address.length < 6) {
      errors.address = "Please enter your full delivery address.";
    }

    return errors;
  }

  function addressLine(data) {
    if (data.district && data.address.toLowerCase().indexOf(data.district.toLowerCase()) === -1) {
      return data.address + " (" + data.district + ")";
    }
    return data.address;
  }

  function buildMessage(data) {
    var items = Cart.detailed();
    var subtotal = Cart.subtotal();
    var delivery = CONFIG.delivery[data.zone] || 0;
    var total = subtotal + delivery;

    var lines = [
      "🛒 NEW ORDER",
      "",
      "👤 Name: " + data.name,
      "📞 Phone: " + data.phone,
      "📍 Address: " + addressLine(data),
      "🚚 Zone: " + ZONE_LABELS[data.zone],
      "📝 Note: " + (data.note || "—"),
      "",
      "📦 Items:"
    ];

    items.forEach(function (item, index) {
      lines.push((index + 1) + ". " + item.product.name + " x " + item.qty + " = " + money(item.lineTotal));
    });

    lines.push(
      "",
      "Subtotal: " + money(subtotal),
      "Delivery: " + money(delivery),
      "TOTAL: " + money(total),
      "",
      "Order time: " + formatDateTime(new Date())
    );

    return lines.join("\n");
  }

  function showSuccess(orderTime, total) {
    var timeEl = document.getElementById("successTime");
    var totalEl = document.getElementById("successTotal");
    if (timeEl) timeEl.textContent = formatDateTime(orderTime);
    if (totalEl) totalEl.textContent = money(total);

    var head = $(".checkout-head");
    if (head) head.hidden = true;
    if (checkoutGrid) checkoutGrid.hidden = true;
    if (emptyCart) emptyCart.hidden = true;
    if (successScreen) successScreen.hidden = false;
    document.title = "Order sent — " + CONFIG.brandName;
    window.scrollTo({ top: 0, behavior: "auto" });
    refreshIcons();
  }

  function onSubmit(event) {
    event.preventDefault();

    if (!Cart.count()) {
      if (checkoutGrid) checkoutGrid.hidden = true;
      if (emptyCart) emptyCart.hidden = false;
      return;
    }

    var data = {
      name: (nameInput.value || "").trim(),
      phone: (phoneInput.value || "").replace(/\D/g, ""),
      district: (districtInput.value || "").trim(),
      address: (addressInput.value || "").trim(),
      note: (noteInput.value || "").trim(),
      zone: currentZone()
    };

    var errors = validate(data);
    clearErrors();

    var keys = ["name", "phone", "district", "address"];
    var firstInvalid = null;
    keys.forEach(function (key) {
      if (errors[key]) {
        setError(key, errors[key]);
        if (!firstInvalid) firstInvalid = key;
      }
    });

    if (firstInvalid) {
      var input = document.getElementById(firstInvalid === "name" ? "fullName" : firstInvalid);
      if (input) {
        input.focus();
        input.scrollIntoView({ behavior: "smooth", block: "center" });
      }
      return;
    }

    var subtotal = Cart.subtotal();
    var delivery = CONFIG.delivery[data.zone] || 0;
    var total = subtotal + delivery;
    var orderTime = new Date();
    var message = buildMessage(data);
    var url = waLink(message);

    lastWaUrl = url;

    try {
      localStorage.setItem(CONFIG.storageKeys.address, JSON.stringify(data));
    } catch (err) {
      /* saving is optional when storage is blocked */
    }

    window.open(url, "_blank", "noopener");

    showSuccess(orderTime, total);
    Cart.clear();
    syncBadge();
  }

  function initCommon() {
    var message = "Hello " + CONFIG.brandName + ", I'd like to know more about your machines.";
    $$(".js-wa").forEach(function (link) {
      link.href = waLink(message);
      link.target = "_blank";
      link.rel = "noopener";
    });
    $$("[data-brand]").forEach(function (el) { el.textContent = CONFIG.brandName; });
    var year = document.getElementById("year");
    if (year) year.textContent = new Date().getFullYear();
    document.title = "Checkout — " + CONFIG.brandName;
    syncBadge();
  }

  function bindEvents() {
    form.addEventListener("submit", onSubmit);

    $$('input[name="zone"]').forEach(function (radio) {
      radio.addEventListener("change", renderSummary);
    });

    phoneInput.addEventListener("input", function () {
      phoneInput.value = phoneInput.value.replace(/\D/g, "").slice(0, 11);
      setError("phone", "");
    });

    nameInput.addEventListener("input", function () { setError("name", ""); });
    districtInput.addEventListener("change", function () { setError("district", ""); });
    addressInput.addEventListener("input", function () { setError("address", ""); });

    var edit = document.getElementById("editAddress");
    if (edit) {
      edit.addEventListener("click", function () {
        if (savedBanner) savedBanner.hidden = true;
        nameInput.focus();
        nameInput.scrollIntoView({ behavior: "smooth", block: "center" });
      });
    }

    var clear = document.getElementById("clearAddress");
    if (clear) {
      clear.addEventListener("click", function () {
        try {
          localStorage.removeItem(CONFIG.storageKeys.address);
        } catch (err) {
          /* ignore unavailable storage */
        }
        nameInput.value = "";
        phoneInput.value = "";
        districtInput.value = "";
        addressInput.value = "";
        noteInput.value = "";
        var inside = document.querySelector('input[name="zone"][value="insideDhaka"]');
        if (inside) inside.checked = true;
        if (savedBanner) savedBanner.hidden = true;
        clearErrors();
        renderSummary();
        showToast("Saved address cleared");
        nameInput.focus();
      });
    }

    var resend = document.getElementById("resendWhatsApp");
    if (resend) {
      resend.addEventListener("click", function () {
        if (lastWaUrl) window.open(lastWaUrl, "_blank", "noopener");
      });
    }
  }

  fillZonePrices();
  initCommon();
  bindEvents();

  if (!Cart.count()) {
    if (checkoutGrid) checkoutGrid.hidden = true;
    if (emptyCart) emptyCart.hidden = false;
  } else {
    renderSummary();
    var saved = readSavedAddress();
    if (saved) applySavedAddress(saved);
  }

  refreshIcons();
})();
