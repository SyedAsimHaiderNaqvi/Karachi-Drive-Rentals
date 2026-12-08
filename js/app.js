/* Karachi Drive Rentals — catalogue, filters and booking flow. */
(function () {
  "use strict";

  // Change these three values once, and the whole site updates.
  const CONTACT = {
    whatsapp: "923000000000", // digits only, no + or spaces
    phone: "+92 300 0000000",
    email: "hello@karachidriverentals.pk",
  };
  const WHATSAPP = `https://wa.me/${CONTACT.whatsapp}`;

  const $ = (selector, scope = document) => scope.querySelector(selector);
  const $$ = (selector, scope = document) => Array.from(scope.querySelectorAll(selector));

  const icon = (name, cls = "") =>
    `<svg class="icon ${cls}" aria-hidden="true"><use href="#i-${name}"></use></svg>`;

  const pkr = (value) => `Rs ${Number(value || 0).toLocaleString("en-PK")}`;

  const isBike = (vehicle) => vehicle.category === "Motorbike";
  const seatLabel = (vehicle) =>
    isBike(vehicle) ? `${vehicle.seats} riders` : `${vehicle.seats} seats`;
  const comfortSpec = (vehicle) =>
    isBike(vehicle) ? ["spark", "Helmet included"] : ["snow", "Air-conditioned"];

  const escapeHtml = (value) =>
    String(value ?? "").replace(/[&<>"']/g, (char) => ({
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#39;",
    }[char]));

  const fmtDate = (value) => {
    const date = value instanceof Date ? value : parseISO(value);
    if (!date || Number.isNaN(date.getTime())) return "—";
    return new Intl.DateTimeFormat("en-GB", {
      day: "numeric",
      month: "short",
      year: "numeric",
    }).format(date);
  };

  const toISO = (date) => {
    const y = date.getFullYear();
    const m = String(date.getMonth() + 1).padStart(2, "0");
    const d = String(date.getDate()).padStart(2, "0");
    return `${y}-${m}-${d}`;
  };

  const parseISO = (value) => {
    if (!value) return null;
    const date = new Date(`${String(value).slice(0, 10)}T00:00:00`);
    return Number.isNaN(date.getTime()) ? null : date;
  };

  const addMonths = (date, months) => {
    const day = date.getDate();
    const target = new Date(date.getFullYear(), date.getMonth() + months, 1);
    const lastDay = new Date(target.getFullYear(), target.getMonth() + 1, 0).getDate();
    target.setDate(Math.min(day, lastDay));
    return target;
  };

  const rentalEnd = (start, months) => {
    const target = addMonths(start, months);
    if (target.getDate() < start.getDate()) return target;
    target.setDate(target.getDate() - 1);
    return target;
  };

  const tomorrow = () => {
    const date = new Date();
    date.setHours(0, 0, 0, 0);
    date.setDate(date.getDate() + 1);
    return date;
  };

  const monthLabel = (months) => `${months} ${months === 1 ? "month" : "months"}`;

  const debounce = (fn, wait) => {
    let timer;
    return (...args) => {
      clearTimeout(timer);
      timer = setTimeout(() => fn(...args), wait);
    };
  };

  const readFavourites = () => {
    try {
      return new Set(JSON.parse(localStorage.getItem("kdr:favourites") || "[]"));
    } catch {
      return new Set();
    }
  };

  const saveFavourites = (set) => {
    try {
      localStorage.setItem("kdr:favourites", JSON.stringify([...set]));
    } catch {
      /* storage unavailable — favourites stay in memory */
    }
  };

  // -------------------------------------------------------------------------
  // State
  // -------------------------------------------------------------------------

  const catalogue = Array.isArray(window.VEHICLES) ? window.VEHICLES : [];
  const state = {
    vehicles: catalogue.map((vehicle) => ({ status: "Available", ...vehicle })),
    category: "All",
    search: "",
    sort: "featured",
    favourites: readFavourites(),
    prefill: { start: "", area: "" },
    detailsVehicle: null,
    bookingVehicle: null,
  };

  const els = {
    grid: $("#fleet-grid"),
    empty: $("#empty-state"),
    resultCount: $("#result-count"),
    chips: $$("#filter-chips .chip"),
    search: $("#fleet-search"),
    sort: $("#fleet-sort"),
    clear: $("#clear-filters"),
    heroFeature: $("#hero-feature"),
    heroSearch: $("#hero-search"),
    searchCategory: $("#search-category"),
    searchDate: $("#search-date"),
    searchArea: $("#search-area"),
    detailsModal: $("#details-modal"),
    bookingModal: $("#booking-modal"),
    detailsMedia: $("#details-media"),
    detailsCategory: $("#details-category"),
    detailsTitle: $("#details-title"),
    detailsDesc: $("#details-desc"),
    detailsSpecs: $("#details-specs"),
    detailsFeatures: $("#details-features"),
    detailsPrice: $("#details-price"),
    detailsDeposit: $("#details-deposit"),
    detailsBook: $("#details-book"),
    bookingFormView: $("#booking-form-view"),
    successView: $("#booking-success-view"),
    bookingForm: $("#booking-form"),
    bookStart: $("#book-start"),
    bookMonths: $("#book-months"),
    bookArea: $("#book-area"),
    bookingSummary: $("#booking-summary"),
    bookingTotals: $("#booking-totals"),
    bookingError: $("#booking-error"),
    bookSubmit: $("#book-submit"),
    successTicket: $("#success-ticket"),
    successName: $("#success-name"),
    successWhatsapp: $("#success-whatsapp"),
    toastStack: $("#toast-stack"),
    header: $("#site-header"),
    nav: $("#main-nav"),
    menuToggle: $("#menu-toggle"),
  };

  // -------------------------------------------------------------------------
  // Rendering
  // -------------------------------------------------------------------------

  const visibleVehicles = () => {
    const needle = state.search.trim().toLowerCase();
    let list = state.vehicles.filter((vehicle) => {
      if (state.category !== "All" && vehicle.category !== state.category) return false;
      if (!needle) return true;
      return [vehicle.name, vehicle.category, vehicle.year, vehicle.transmission, vehicle.fuel, ...(vehicle.features || [])]
        .join(" ")
        .toLowerCase()
        .includes(needle);
    });

    list = [...list];
    switch (state.sort) {
      case "price-asc":
        list.sort((a, b) => a.monthlyRate - b.monthlyRate);
        break;
      case "price-desc":
        list.sort((a, b) => b.monthlyRate - a.monthlyRate);
        break;
      case "name":
        list.sort((a, b) => a.name.localeCompare(b.name));
        break;
      default:
        list.sort((a, b) => Number(b.popular) - Number(a.popular) || a.monthlyRate - b.monthlyRate);
    }
    return list;
  };

  const cardHtml = (vehicle, index) => {
    const isFav = state.favourites.has(vehicle.id);
    const unavailable = vehicle.status === "Maintenance";
    const specs = [
      ["seat", seatLabel(vehicle)],
      ["gear", vehicle.transmission],
      ["fuel", vehicle.fuel],
      comfortSpec(vehicle),
    ]
      .map(
        ([ic, label]) => `<li class="spec">${icon(ic)}<span>${escapeHtml(label)}</span></li>`
      )
      .join("");

    return `
      <article class="car-card ${unavailable ? "is-unavailable" : ""}" data-id="${escapeHtml(vehicle.id)}" style="animation-delay:${Math.min(index * 35, 280)}ms">
        <div class="car-media" style="--accent:${escapeHtml(vehicle.accent)}">
          ${unavailable ? '<span class="unavailable-tag">In maintenance</span>' : ""}
          <div class="car-badges">
            ${vehicle.popular ? '<span class="badge badge--popular">Popular pick</span>' : `<span class="badge badge--muted">${escapeHtml(vehicle.category)}</span>`}
            <span class="badge">${escapeHtml(vehicle.transmission)}</span>
          </div>
          <button class="car-fav ${isFav ? "is-fav" : ""}" data-action="fav" aria-label="${isFav ? "Remove from" : "Save to"} shortlist" aria-pressed="${isFav}">
            ${icon("heart")}
          </button>
          ${window.vehicleArt(vehicle, { loading: index < 3 ? "eager" : "lazy" })}
          <span class="media-tag">${vehicle.year} · ${escapeHtml(vehicle.registration)}</span>
        </div>
        <div class="car-body">
          <div class="car-top">
            <div>
              <p class="car-cat">${escapeHtml(vehicle.category)}</p>
              <h3 class="car-title"><button class="link-details" data-action="details" style="font:inherit;color:inherit;text-decoration:none;text-align:left">${escapeHtml(vehicle.name)}</button></h3>
            </div>
          </div>
          <ul class="car-specs">${specs}</ul>
          <div class="car-bottom">
            <div class="car-price">
              <span class="car-price-main">${pkr(vehicle.monthlyRate)} <small>/ month</small></span>
              <span class="car-price-sub">+ ${pkr(vehicle.deposit)} refundable deposit</span>
            </div>
            <div class="car-actions">
              <button class="btn btn-primary btn-book" data-action="book" ${unavailable ? "disabled" : ""}>Book monthly</button>
              <button class="link-details" data-action="details">View details</button>
            </div>
          </div>
        </div>
      </article>`;
  };

  const renderFleet = () => {
    const list = visibleVehicles();
    els.grid.innerHTML = list.map(cardHtml).join("");
    els.empty.hidden = list.length > 0;
    els.resultCount.textContent =
      list.length === state.vehicles.length
        ? `${state.vehicles.length} vehicles in the fleet`
        : `${list.length} of ${state.vehicles.length} vehicles`;

    const statCount = $("#stat-count");
    if (statCount) statCount.textContent = state.vehicles.length;
    const statCategories = $("#stat-categories");
    if (statCategories) {
      statCategories.textContent = new Set(state.vehicles.map((vehicle) => vehicle.category)).size;
    }

    $$("#filter-chips .chip").forEach((chip) => {
      const category = chip.dataset.category;
      const count =
        category === "All"
          ? state.vehicles.length
          : state.vehicles.filter((vehicle) => vehicle.category === category).length;
      const badge = chip.querySelector("span");
      if (badge) badge.textContent = count;
    });
  };

  const renderHeroFeature = () => {
    const vehicle = state.vehicles.find((item) => item.popular) || state.vehicles[0];
    if (!vehicle) return;
    els.heroFeature.innerHTML = `
      <div class="hero-card-head">
        <span class="hero-tag">Popular pick</span>
      </div>
      <div class="hero-card-art">${window.vehicleArt(vehicle, {
        loading: "eager",
        fetchpriority: "high",
        sizes: "(max-width: 640px) 94vw, (max-width: 1080px) 380px, 340px",
      })}</div>
      <div class="hero-card-info">
        <div>
          <span class="hero-card-cat">${escapeHtml(vehicle.category)} · ${seatLabel(vehicle)}</span>
          <h3>${escapeHtml(vehicle.shortName)}</h3>
        </div>
        <div class="hero-card-price">${pkr(vehicle.monthlyRate)}<small>per month</small></div>
      </div>`;
  };

  // -------------------------------------------------------------------------
  // Details modal
  // -------------------------------------------------------------------------

  const openDialog = (dialog) => {
    if (!dialog || dialog.open) return;
    dialog.showModal();
    document.body.classList.add("modal-open");
    const shell = dialog.querySelector(".modal-shell");
    if (shell) shell.scrollTop = 0;
  };

  const openDetails = (vehicle) => {
    if (!vehicle) return;
    state.detailsVehicle = vehicle;
    els.detailsMedia.style.setProperty("--accent", vehicle.accent);
    const credit = window.PHOTO_CREDITS?.[vehicle.id]?.photo;
    const creditHtml = credit
      ? `<a class="photo-credit" href="${escapeHtml(credit.page_url)}" target="_blank" rel="noopener">Photo: ${escapeHtml(credit.author)} · ${escapeHtml(credit.license)}</a>`
      : "";
    els.detailsMedia.innerHTML =
      window.vehicleArt(vehicle, {
        loading: "eager",
        sizes: "(max-width: 900px) 100vw, 45vw",
      }) + creditHtml;
    els.detailsCategory.textContent = `${vehicle.category} · ${vehicle.year}`;
    els.detailsTitle.textContent = vehicle.name;
    els.detailsDesc.textContent = vehicle.description;
    els.detailsSpecs.innerHTML = [
      ["seat", seatLabel(vehicle)],
      ["gear", `${vehicle.transmission} transmission`],
      ["fuel", `${vehicle.fuel} engine`],
      comfortSpec(vehicle),
      ["shield", "Insured & serviced"],
      ["pin", "Karachi-wide delivery"],
    ]
      .map(([ic, label]) => `<li>${icon(ic)}<span>${escapeHtml(label)}</span></li>`)
      .join("");
    els.detailsFeatures.innerHTML = (vehicle.features || [])
      .map((feature) => `<li>${icon("check")}<span>${escapeHtml(feature)}</span></li>`)
      .join("");
    els.detailsPrice.textContent = `${pkr(vehicle.monthlyRate)} / month`;
    els.detailsDeposit.textContent = pkr(vehicle.deposit);
    els.detailsBook.disabled = vehicle.status === "Maintenance";
    els.detailsBook.innerHTML =
      vehicle.status === "Maintenance"
        ? "Currently in maintenance"
        : `Reserve this vehicle ${icon("arrow")}`;
    openDialog(els.detailsModal);
  };

  // -------------------------------------------------------------------------
  // Booking modal
  // -------------------------------------------------------------------------

  const setBookingError = (message) => {
    if (!message) {
      els.bookingError.hidden = true;
      els.bookingError.innerHTML = "";
      return;
    }
    els.bookingError.hidden = false;
    els.bookingError.innerHTML = message;
  };

  const bookingFigures = () => {
    const start = parseISO(els.bookStart.value) || tomorrow();
    const months = Number(els.bookMonths.value) || 1;
    const end = rentalEnd(start, months);
    const vehicle = state.bookingVehicle;
    const rent = (vehicle?.monthlyRate || 0) * months;
    const deposit = vehicle?.deposit || 0;
    return { start, end, months, rent, deposit, due: rent + deposit, vehicle };
  };

  const renderBookingFigures = () => {
    const figures = bookingFigures();
    const vehicle = figures.vehicle;
    if (!vehicle) return;

    els.bookingSummary.innerHTML = `
      <div class="summary-art" style="--accent:${escapeHtml(vehicle.accent)}">${window.vehicleArt(vehicle, {
        sizes: "(max-width: 900px) 92vw, 296px",
      })}</div>
      <p class="summary-cat">${escapeHtml(vehicle.category)} · ${vehicle.year}</p>
      <h3 class="summary-name">${escapeHtml(vehicle.name)}</h3>
      <p class="summary-meta">${seatLabel(vehicle)} · ${escapeHtml(vehicle.transmission)} · ${escapeHtml(vehicle.fuel)}</p>
      <div class="summary-rows">
        <div class="summary-row"><span>Pickup</span><span>${fmtDate(figures.start)}</span></div>
        <div class="summary-row"><span>Return</span><span>${fmtDate(figures.end)}</span></div>
        <div class="summary-row"><span>Duration</span><span>${monthLabel(figures.months)}</span></div>
        <div class="summary-row"><span>Monthly rate</span><span>${pkr(vehicle.monthlyRate)}</span></div>
      </div>
      <p class="summary-note">Deposit is fully refundable after the vehicle is returned in the same condition, minus any challans or damage.</p>`;

    els.bookingTotals.innerHTML = `
      <div class="summary-row"><span>Rent · ${monthLabel(figures.months)}</span><span>${pkr(figures.rent)}</span></div>
      <div class="summary-row"><span>Refundable security deposit</span><span>${pkr(figures.deposit)}</span></div>
      <div class="summary-row summary-row--total"><span>Due at pickup</span><span>${pkr(figures.due)}</span></div>`;
  };

  const openBooking = (vehicle) => {
    if (!vehicle) return;
    if (vehicle.status === "Maintenance") {
      showToast(`${vehicle.name} is currently in maintenance. Try another vehicle.`, "error");
      return;
    }
    state.bookingVehicle = vehicle;
    els.bookingForm.reset();
    setBookingError("");

    const start = state.prefill.start || toISO(tomorrow());
    els.bookStart.min = toISO(new Date());
    els.bookStart.value = start;
    els.bookMonths.value = "1";
    const area = state.prefill.area;
    if (area && $$("option", els.bookArea).some((option) => option.value === area || option.textContent === area)) {
      els.bookArea.value = area;
    }

    els.bookingFormView.hidden = false;
    els.successView.hidden = true;
    els.bookSubmit.disabled = false;
    els.bookSubmit.classList.remove("is-loading");
    renderBookingFigures();
    openDialog(els.bookingModal);
    setTimeout(() => els.bookStart.focus({ preventScroll: true }), 80);
  };

  const showSuccess = (booking) => {
    els.successName.textContent = (booking.customer_name || "friend").split(" ")[0];
    els.successTicket.innerHTML = `
      <div class="ticket-row"><span>Vehicle</span><strong>${escapeHtml(booking.vehicle_name)}</strong></div>
      <div class="ticket-row"><span>Dates</span><strong>${fmtDate(booking.start_date)} → ${fmtDate(booking.end_date)}</strong></div>
      <div class="ticket-row"><span>Duration</span><strong>${monthLabel(booking.months)}</strong></div>
      <div class="ticket-row"><span>Due at pickup</span><strong>${pkr(booking.due_at_pickup)}</strong></div>
      <div class="ticket-row"><span>Delivery area</span><strong>${escapeHtml(booking.pickup_area)}</strong></div>`;

    if (els.successWhatsapp && booking.whatsapp_url) {
      els.successWhatsapp.href = booking.whatsapp_url;
    }

    els.bookingFormView.hidden = true;
    els.successView.hidden = false;
    const shell = els.bookingModal.querySelector(".modal-shell");
    if (shell) shell.scrollTop = 0;
  };

  const bookingMessage = (payload, figures) => {
    const lines = [
      "Salam! I'd like to reserve a vehicle from Karachi Drive Rentals.",
      "",
      `Vehicle: ${figures.vehicle.name} (${figures.vehicle.registration})`,
      `Pickup: ${fmtDate(toISO(figures.start))}`,
      `Return: ${fmtDate(toISO(figures.end))}`,
      `Duration: ${monthLabel(figures.months)}`,
      `Delivery area: ${payload.pickup_area}`,
      "",
      `Name: ${payload.customer_name}`,
      `Phone: ${payload.phone}`,
    ];
    if (payload.email) lines.push(`Email: ${payload.email}`);
    if (payload.cnic) lines.push(`CNIC: ${payload.cnic}`);
    if (payload.notes) lines.push(`Notes: ${payload.notes}`);
    lines.push("", `Estimated due at pickup: ${pkr(figures.due)}`);
    return lines.join("\n");
  };

  const handleBookingSubmit = (event) => {
    event.preventDefault();
    setBookingError("");

    const form = els.bookingForm;
    if (!form.checkValidity()) {
      form.reportValidity();
      return;
    }
    const digits = els.bookingForm.phone.value.replace(/\D/g, "");
    if (digits.length < 10) {
      els.bookingForm.phone.setCustomValidity("Please enter a phone number with at least 10 digits.");
      els.bookingForm.phone.reportValidity();
      els.bookingForm.phone.setCustomValidity("");
      return;
    }

    const figures = bookingFigures();
    const payload = {
      customer_name: els.bookingForm.customer_name.value.trim(),
      phone: els.bookingForm.phone.value.trim(),
      cnic: els.bookingForm.cnic.value.trim(),
      email: els.bookingForm.email.value.trim(),
      start_date: els.bookStart.value,
      months: figures.months,
      pickup_area: els.bookArea.value,
      notes: els.bookNotes ? els.bookNotes.value.trim() : (els.bookingForm.notes?.value || "").trim(),
    };

    const whatsappUrl = `${WHATSAPP}?text=${encodeURIComponent(bookingMessage(payload, figures))}`;

    showSuccess({
      customer_name: payload.customer_name,
      vehicle_name: figures.vehicle.name,
      start_date: toISO(figures.start),
      end_date: toISO(figures.end),
      months: figures.months,
      due_at_pickup: figures.due,
      pickup_area: payload.pickup_area,
      whatsapp_url: whatsappUrl,
    });
    showToast("Reservation ready — send it on WhatsApp to confirm.");

    // Open WhatsApp with the details prefilled; the visitor still taps Send.
    window.open(whatsappUrl, "_blank", "noopener");
  };

  // -------------------------------------------------------------------------
  // Toasts
  // -------------------------------------------------------------------------

  const showToast = (message, type = "success") => {
    if (!els.toastStack) return;
    const toast = document.createElement("div");
    toast.className = `toast ${type === "error" ? "is-error" : ""}`;
    toast.innerHTML = `${icon(type === "error" ? "x" : "check")}<span>${escapeHtml(message)}</span>`;
    els.toastStack.appendChild(toast);
    const remove = () => {
      toast.classList.add("is-leaving");
      setTimeout(() => toast.remove(), 220);
    };
    toast.addEventListener("click", remove);
    setTimeout(remove, 4200);
  };

  // -------------------------------------------------------------------------
  // Events
  // -------------------------------------------------------------------------

  const bind = () => {
    els.grid.addEventListener("click", (event) => {
      const card = event.target.closest(".car-card");
      if (!card) return;
      const vehicle = state.vehicles.find((item) => item.id === card.dataset.id);
      if (!vehicle) return;
      const action = event.target.closest("[data-action]")?.dataset.action;

      if (action === "fav") {
        if (state.favourites.has(vehicle.id)) {
          state.favourites.delete(vehicle.id);
          showToast(`${vehicle.shortName} removed from your shortlist.`);
        } else {
          state.favourites.add(vehicle.id);
          showToast(`${vehicle.shortName} saved to your shortlist.`);
        }
        saveFavourites(state.favourites);
        renderFleet();
        return;
      }
      if (action === "book") {
        openBooking(vehicle);
        return;
      }
      openDetails(vehicle);
    });

    els.chips.forEach((chip) => {
      chip.addEventListener("click", () => {
        state.category = chip.dataset.category;
        els.chips.forEach((item) => item.classList.toggle("is-active", item === chip));
        renderFleet();
      });
    });

    els.search.addEventListener(
      "input",
      debounce(() => {
        state.search = els.search.value;
        renderFleet();
      }, 120)
    );

    els.sort.addEventListener("change", () => {
      state.sort = els.sort.value;
      renderFleet();
    });

    els.clear.addEventListener("click", () => {
      state.category = "All";
      state.search = "";
      els.search.value = "";
      els.chips.forEach((chip) => chip.classList.toggle("is-active", chip.dataset.category === "All"));
      renderFleet();
    });

    els.heroSearch.addEventListener("submit", (event) => {
      event.preventDefault();
      state.category = els.searchCategory.value;
      state.search = "";
      els.search.value = "";
      els.chips.forEach((chip) =>
        chip.classList.toggle("is-active", chip.dataset.category === state.category)
      );
      state.prefill = {
        start: els.searchDate.value || "",
        area: els.searchArea.value || "",
      };
      renderFleet();
      $("#fleet").scrollIntoView({ behavior: "smooth", block: "start" });
      if (els.searchDate.value) {
        showToast(`Showing ${state.category === "All" ? "all vehicles" : state.category.toLowerCase() + "s"} for ${fmtDate(els.searchDate.value)}.`);
      }
    });

    $$("[data-quick-filter]").forEach((link) => {
      link.addEventListener("click", () => {
        state.category = link.dataset.quickFilter;
        state.search = "";
        els.search.value = "";
        els.chips.forEach((chip) =>
          chip.classList.toggle("is-active", chip.dataset.category === state.category)
        );
        renderFleet();
      });
    });

    els.bookStart.addEventListener("change", renderBookingFigures);
    els.bookMonths.addEventListener("change", renderBookingFigures);
    els.bookingForm.addEventListener("submit", handleBookingSubmit);

    els.detailsBook.addEventListener("click", () => {
      const vehicle = state.detailsVehicle;
      els.detailsModal.close();
      if (vehicle) setTimeout(() => openBooking(vehicle), 60);
    });

    $$(".modal").forEach((dialog) => {
      dialog.addEventListener("click", (event) => {
        if (event.target === dialog) dialog.close();
      });
      dialog.addEventListener("close", () => {
        if (!document.querySelector("dialog[open]")) {
          document.body.classList.remove("modal-open");
        }
      });
      $$("[data-close]", dialog).forEach((button) => {
        button.addEventListener("click", () => dialog.close());
      });
    });

    // Mobile navigation
    const closeNav = () => {
      els.nav.classList.remove("is-open");
      els.menuToggle.setAttribute("aria-expanded", "false");
      document.body.classList.remove("nav-open");
    };

    els.menuToggle.addEventListener("click", () => {
      const open = els.nav.classList.toggle("is-open");
      els.menuToggle.setAttribute("aria-expanded", String(open));
      document.body.classList.toggle("nav-open", open);
    });

    $$("#main-nav a").forEach((link) => link.addEventListener("click", closeNav));

    document.addEventListener("click", (event) => {
      if (!document.body.classList.contains("nav-open")) return;
      if (event.target.closest("#main-nav") || event.target.closest("#menu-toggle")) return;
      closeNav();
    });

    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape") closeNav();
    });

    $('#faq .faq-list')?.addEventListener("click", (event) => {
      const summary = event.target.closest("summary");
      if (!summary) return;
      const item = summary.parentElement;
      if (item.open) return;
      $$("#faq .faq-item").forEach((other) => {
        if (other !== item) other.removeAttribute("open");
      });
    });

    window.addEventListener(
      "scroll",
      () => els.header.classList.toggle("is-scrolled", window.scrollY > 8),
      { passive: true }
    );
  };

  // -------------------------------------------------------------------------
  // Contact details (keep the markup in sync with CONTACT above)
  // -------------------------------------------------------------------------

  const applyContact = () => {
    const phoneHref = `tel:${CONTACT.phone.replace(/[^\d+]/g, "")}`;
    $$('a[href^="tel:"]').forEach((link) => {
      link.href = phoneHref;
    });
    $$('a[href^="mailto:"]').forEach((link) => {
      link.href = `mailto:${CONTACT.email}`;
    });
    $$('a[href*="wa.me"]').forEach((link) => {
      link.href = WHATSAPP;
    });
    $$("[data-phone]").forEach((node) => {
      node.textContent = CONTACT.phone;
    });
    $$("[data-email]").forEach((node) => {
      node.textContent = CONTACT.email;
    });
  };

  // -------------------------------------------------------------------------
  // Boot
  // -------------------------------------------------------------------------

  const init = () => {
    if (!state.vehicles.length) {
      els.grid.innerHTML = '<p class="section-lede">The vehicle catalogue could not be loaded.</p>';
      return;
    }

    const year = $("#year");
    if (year) year.textContent = new Date().getFullYear();

    const tomorrowIso = toISO(tomorrow());
    els.searchDate.min = toISO(new Date());
    els.searchDate.value = tomorrowIso;
    els.bookStart.min = toISO(new Date());

    applyContact();
    renderHeroFeature();
    renderFleet();
    bind();
  };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
