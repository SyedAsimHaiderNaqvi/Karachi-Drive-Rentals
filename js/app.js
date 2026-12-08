/* Karachi Drive Rentals — catalogue, filters, shortlist, compare, quiz and booking flow. */
(function () {
  "use strict";

  // Change these three values once, and the whole site updates.
  const CONTACT = {
    whatsapp: "923000000000", // digits only, no + or spaces
    phone: "+92 300 0000000",
    email: "hello@karachidriverentals.pk",
  };
  const WHATSAPP = `https://wa.me/${CONTACT.whatsapp}`;
  const FAV_KEY = "kdr:favourites";
  const THEME_KEY = "kdr:theme";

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

  const prefersReducedMotion = () =>
    window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  const readFavourites = () => {
    try {
      return new Set(JSON.parse(localStorage.getItem(FAV_KEY) || "[]"));
    } catch {
      return new Set();
    }
  };

  const saveFavourites = (set) => {
    try {
      localStorage.setItem(FAV_KEY, JSON.stringify([...set]));
    } catch {
      /* storage unavailable — favourites stay in memory */
    }
  };

  // -------------------------------------------------------------------------
  // State
  // -------------------------------------------------------------------------

  const catalogue = Array.isArray(window.VEHICLES) ? window.VEHICLES : [];
  const maxRate = catalogue.reduce((max, vehicle) => Math.max(max, vehicle.monthlyRate), 400000);
  const state = {
    vehicles: catalogue.map((vehicle) => ({ status: "Available", ...vehicle })),
    category: "All",
    search: "",
    sort: "featured",
    budgetMax: maxRate,
    favourites: readFavourites(),
    prefill: { start: "", area: "" },
    detailsVehicle: null,
    bookingVehicle: null,
    lastBooking: null,
  };

  const els = {
    grid: $("#fleet-grid"),
    empty: $("#empty-state"),
    resultCount: $("#result-count"),
    chips: $$("#filter-chips .chip"),
    search: $("#fleet-search"),
    sort: $("#fleet-sort"),
    clear: $("#clear-filters"),
    budgetRange: $("#budget-range"),
    budgetValue: $("#budget-value"),
    budgetReset: $("#budget-reset"),
    heroFeature: $("#hero-feature"),
    heroSearch: $("#hero-search"),
    searchCategory: $("#search-category"),
    searchDate: $("#search-date"),
    searchArea: $("#search-area"),
    quizOpen: $("#quiz-open"),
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
    detailsShare: $("#details-share"),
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
    successPrint: $("#success-print"),
    shortlistFab: $("#shortlist-fab"),
    shortlistCount: $("#shortlist-count"),
    shortlistModal: $("#shortlist-modal"),
    shortlistList: $("#shortlist-list"),
    shortlistLede: $("#shortlist-lede"),
    shortlistCompare: $("#shortlist-compare"),
    shortlistShare: $("#shortlist-share"),
    shortlistClear: $("#shortlist-clear"),
    compareModal: $("#compare-modal"),
    compareTable: $("#compare-table"),
    quizModal: $("#quiz-modal"),
    quizForm: $("#quiz-form"),
    quizQuestions: $("#quiz-questions"),
    quizResults: $("#quiz-results"),
    quizResultsLede: $("#quiz-results-lede"),
    quizResultsList: $("#quiz-results-list"),
    quizRestart: $("#quiz-restart"),
    lightbox: $("#lightbox"),
    lightboxImg: $("#lightbox-img"),
    lightboxCaption: $("#lightbox-caption"),
    mobileBar: $("#mobile-book-bar"),
    mobileBarPrice: $("#mobile-bar-price"),
    mobileBookLink: $("#mobile-book-link"),
    printQuote: $("#print-quote"),
    themeToggle: $("#theme-toggle"),
    map: $("#city-map"),
    mapReadout: $("#map-readout"),
    toastStack: $("#toast-stack"),
    header: $("#site-header"),
    nav: $("#main-nav"),
    menuToggle: $("#menu-toggle"),
  };

  // -------------------------------------------------------------------------
  // Catalogue rendering
  // -------------------------------------------------------------------------

  const favouriteVehicles = () =>
    [...state.favourites]
      .map((id) => state.vehicles.find((vehicle) => vehicle.id === id))
      .filter(Boolean);

  const visibleVehicles = () => {
    const needle = state.search.trim().toLowerCase();
    let list = state.vehicles.filter((vehicle) => {
      if (state.category !== "All" && vehicle.category !== state.category) return false;
      if (vehicle.monthlyRate > state.budgetMax) return false;
      if (!needle) return true;
      return [
        vehicle.name,
        vehicle.shortName,
        vehicle.category,
        vehicle.year,
        vehicle.transmission,
        vehicle.fuel,
        vehicle.description,
        ...(vehicle.features || []),
      ]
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

    renderShortlist();
    updateShortlistUI();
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

  const setCategory = (category) => {
    state.category = category;
    els.chips.forEach((chip) =>
      chip.classList.toggle("is-active", chip.dataset.category === category)
    );
  };

  // -------------------------------------------------------------------------
  // Budget slider
  // -------------------------------------------------------------------------

  const updateBudgetUI = () => {
    if (!els.budgetRange) return;
    const min = Number(els.budgetRange.min) || 0;
    const max = Number(els.budgetRange.max) || maxRate;
    const atMax = state.budgetMax >= max;
    const progress = max === min ? 100 : ((state.budgetMax - min) / (max - min)) * 100;

    els.budgetRange.value = String(state.budgetMax);
    els.budgetRange.style.setProperty("--budget-progress", `${Math.max(0, Math.min(100, progress))}%`);
    els.budgetValue.textContent = atMax ? "Any budget" : `Up to ${pkr(state.budgetMax)}`;
    els.budgetReset.hidden = atMax;
  };

  // -------------------------------------------------------------------------
  // Shortlist + compare
  // -------------------------------------------------------------------------

  const updateShortlistUI = () => {
    const list = favouriteVehicles();
    if (els.shortlistCount) els.shortlistCount.textContent = list.length;
    if (els.shortlistFab) els.shortlistFab.classList.toggle("is-visible", list.length > 0);
    if (els.shortlistLede) {
      els.shortlistLede.textContent = list.length
        ? `${list.length} saved ${list.length === 1 ? "vehicle" : "vehicles"}. Compare them side by side or send the shortlist to us on WhatsApp.`
        : "Tap the heart on any vehicle to save it here, then compare your favourites side by side.";
    }
    if (els.shortlistCompare) els.shortlistCompare.disabled = list.length < 2;
    if (els.shortlistShare) els.shortlistShare.disabled = list.length === 0;
    if (els.shortlistClear) els.shortlistClear.disabled = list.length === 0;
  };

  const renderShortlist = () => {
    if (!els.shortlistList) return;
    const list = favouriteVehicles();

    if (!list.length) {
      els.shortlistList.innerHTML = `
        <div class="shortlist-empty">
          ${icon("heart")}
          <p>No saved vehicles yet. Tap the heart on a card to build your shortlist.</p>
        </div>`;
      return;
    }

    els.shortlistList.innerHTML = list
      .map(
        (vehicle) => `
        <div class="shortlist-item" data-id="${escapeHtml(vehicle.id)}">
          <button class="shortlist-thumb" type="button" data-shortlist-action="details" aria-label="View ${escapeHtml(vehicle.name)}">
            ${window.vehicleArt(vehicle, { sizes: "80px", loading: "lazy" })}
          </button>
          <div>
            <p class="item-cat">${escapeHtml(vehicle.category)}</p>
            <h3>${escapeHtml(vehicle.name)}</h3>
            <p class="item-price">${pkr(vehicle.monthlyRate)} / month · ${pkr(vehicle.deposit)} deposit</p>
          </div>
          <div class="shortlist-item-actions">
            <button class="btn btn-primary" type="button" data-shortlist-action="book">Book</button>
            <button class="icon-btn icon-btn--danger" type="button" data-shortlist-action="remove" aria-label="Remove ${escapeHtml(vehicle.name)} from shortlist">${icon("trash")}</button>
          </div>
        </div>`
      )
      .join("");
  };

  const removeFavourite = (vehicle) => {
    state.favourites.delete(vehicle.id);
    saveFavourites(state.favourites);
    renderFleet();
    showToast(`${vehicle.shortName} removed from your shortlist.`);
  };

  const offerCompare = () => {
    const list = favouriteVehicles().slice(0, 4);
    if (list.length < 2) {
      showToast("Save at least two vehicles to compare them.", "error");
      return;
    }

    const bestRate = Math.min(...list.map((vehicle) => vehicle.monthlyRate));
    const rows = [
      ["Monthly rate", (vehicle) => `<strong>${pkr(vehicle.monthlyRate)}</strong> <small>/ month</small>`],
      ["Deposit", (vehicle) => pkr(vehicle.deposit)],
      ["Category", (vehicle) => escapeHtml(vehicle.category)],
      ["Seats", (vehicle) => seatLabel(vehicle)],
      ["Gearbox", (vehicle) => escapeHtml(vehicle.transmission)],
      ["Fuel", (vehicle) => escapeHtml(vehicle.fuel)],
      ["Comfort", (vehicle) => (isBike(vehicle) ? "Helmet included" : "Air-conditioned")],
      ["Standout features", (vehicle) => escapeHtml((vehicle.features || []).slice(0, 3).join(" · "))],
      ["Model year", (vehicle) => String(vehicle.year)],
    ];

    els.compareTable.innerHTML = `
      <table class="compare-table">
        <thead>
          <tr>
            <th scope="col">Vehicle</th>
            ${list
              .map(
                (vehicle) => `
              <th scope="col">
                <div class="compare-vehicle">
                  ${window.vehicleArt(vehicle, { sizes: "180px", loading: "lazy" })}
                  <strong>${escapeHtml(vehicle.name)}</strong>
                  <small>${escapeHtml(vehicle.category)} · ${seatLabel(vehicle)}</small>
                  ${vehicle.monthlyRate === bestRate ? '<span class="compare-best">Lowest rate</span>' : ""}
                </div>
              </th>`
              )
              .join("")}
          </tr>
        </thead>
        <tbody>
          ${rows
            .map(
              ([label, render]) => `
            <tr>
              <th scope="row">${label}</th>
              ${list.map((vehicle) => `<td>${render(vehicle)}</td>`).join("")}
            </tr>`
            )
            .join("")}
        </tbody>
        <tfoot>
          <tr>
            <th scope="row">Reserve</th>
            ${list
              .map(
                (vehicle) => `
              <td>
                <button class="btn btn-primary" type="button" data-compare-book="${escapeHtml(vehicle.id)}" ${vehicle.status === "Maintenance" ? "disabled" : ""}>Book</button>
                <button class="link-details" type="button" data-compare-details="${escapeHtml(vehicle.id)}">Details</button>
              </td>`
              )
              .join("")}
          </tr>
        </tfoot>
      </table>`;

    if (list.length < favouriteVehicles().length) {
      showToast("Showing the first four saved vehicles in the comparison.");
    }
    openDialog(els.compareModal);
  };

  const openShortlist = () => {
    renderShortlist();
    updateShortlistUI();
    openDialog(els.shortlistModal);
  };

  const shareShortlist = () => {
    const list = favouriteVehicles();
    if (!list.length) return;
    const lines = [
      "Salam! I'd like to check availability for these Karachi Drive rentals:",
      "",
      ...list.map((vehicle) => `• ${vehicle.name} — ${pkr(vehicle.monthlyRate)}/month`),
      "",
      "Could you share availability and delivery options?",
    ];
    window.open(`${WHATSAPP}?text=${encodeURIComponent(lines.join("\n"))}`, "_blank", "noopener");
  };

  // -------------------------------------------------------------------------
  // Dialogs
  // -------------------------------------------------------------------------

  const openDialog = (dialog) => {
    if (!dialog || dialog.open) return;
    dialog.showModal();
    document.body.classList.add("modal-open");
    const shell = dialog.querySelector(".modal-shell, .drawer-shell");
    if (shell) shell.scrollTop = 0;
  };

  // -------------------------------------------------------------------------
  // Shareable vehicle links
  // -------------------------------------------------------------------------

  const vehicleUrl = (vehicle) => `${location.href.split("#")[0]}#vehicle/${vehicle.id}`;

  const setVehicleHash = (vehicle) => {
    try {
      history.replaceState(null, "", `#vehicle/${encodeURIComponent(vehicle.id)}`);
    } catch {
      /* history unavailable */
    }
  };

  const clearVehicleHash = () => {
    if (!location.hash.startsWith("#vehicle/")) return;
    try {
      history.replaceState(null, "", location.pathname + location.search);
    } catch {
      /* history unavailable */
    }
  };

  const openVehicleFromHash = () => {
    const match = /^#vehicle\/([A-Za-z0-9_-]+)$/.exec(location.hash);
    if (!match) return;
    const vehicle = state.vehicles.find((item) => item.id === match[1]);
    if (vehicle) openDetails(vehicle);
  };

  const copyText = async (text) => {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch {
      /* fall through to the legacy path */
    }
    const helper = document.createElement("textarea");
    helper.value = text;
    helper.setAttribute("readonly", "");
    helper.style.position = "fixed";
    helper.style.opacity = "0";
    document.body.appendChild(helper);
    helper.select();
    let copied = false;
    try {
      copied = document.execCommand("copy");
    } catch {
      copied = false;
    }
    helper.remove();
    return copied;
  };

  const shareVehicle = async (vehicle) => {
    if (!vehicle) return;
    const url = vehicleUrl(vehicle);
    const data = {
      title: `${vehicle.name} — Karachi Drive Rentals`,
      text: `${vehicle.name} from ${pkr(vehicle.monthlyRate)}/month on Karachi Drive Rentals.`,
      url,
    };
    if (navigator.share) {
      try {
        await navigator.share(data);
        return;
      } catch (error) {
        if (error && error.name === "AbortError") return;
      }
    }
    const copied = await copyText(url);
    showToast(copied ? "Vehicle link copied — share it anywhere." : `Share this link: ${url}`);
  };

  // -------------------------------------------------------------------------
  // Details modal
  // -------------------------------------------------------------------------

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
      }) +
      creditHtml +
      `<button class="media-zoom" type="button" data-zoom aria-label="View larger photo of ${escapeHtml(vehicle.name)}">${icon("zoom")}</button>`;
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
    els.detailsShare.disabled = false;
    setVehicleHash(vehicle);
    openDialog(els.detailsModal);
  };

  const openLightbox = (vehicle) => {
    if (!vehicle || !els.lightbox) return;
    const version = vehicle.photoVersion ? `?v=${encodeURIComponent(vehicle.photoVersion)}` : "";
    els.lightboxImg.src = `assets/vehicles/960/${vehicle.id}.webp${version}`;
    els.lightboxImg.alt = `${vehicle.name} — larger photo`;
    els.lightboxCaption.textContent = `${vehicle.name} · ${vehicle.year} · ${pkr(vehicle.monthlyRate)}/month`;
    openDialog(els.lightbox);
  };

  // -------------------------------------------------------------------------
  // Find-my-ride quiz
  // -------------------------------------------------------------------------

  const budgetBand = (rate) => (rate <= 120000 ? "low" : rate <= 250000 ? "mid" : "high");

  const quizReason = (vehicle, answers) => {
    const reasons = [];
    const band = budgetBand(vehicle.monthlyRate);
    if (answers.budget === "any" || answers.budget === band) reasons.push("fits your budget");
    if (answers.passengers === "solo" && vehicle.seats <= 2) reasons.push("easy for one rider");
    if (answers.passengers === "family" && vehicle.seats >= 5) reasons.push("room for the family");
    if (answers.passengers === "group" && vehicle.seats >= 7) reasons.push("seats the whole group");
    if (answers.use === "commute" && ["Hatchback", "Motorbike"].includes(vehicle.category)) {
      reasons.push("made for city traffic");
    }
    if (answers.use === "family" && ["SUV", "Van"].includes(vehicle.category)) {
      reasons.push("family-friendly space");
    }
    if (answers.use === "business" && ["Sedan", "SUV"].includes(vehicle.category)) {
      reasons.push("makes the right impression");
    }
    if (answers.use === "cargo" && vehicle.category === "Van") reasons.push("built for cargo runs");
    if (answers.use === "travel" && vehicle.category === "SUV") reasons.push("comfortable on the highway");
    return reasons.length
      ? `A good fit because it ${reasons.join(", ")}.`
      : "A balanced all-round choice for your month.";
  };

  const quizMatches = (answers) => {
    const scored = state.vehicles
      .filter((vehicle) => vehicle.status !== "Maintenance")
      .map((vehicle) => {
        let score = 0;
        const band = budgetBand(vehicle.monthlyRate);

        if (answers.budget === "any") score += 1;
        else if (answers.budget === band) score += 4;
        else if (answers.budget === "low" && band === "mid") score += 1;
        else if (answers.budget === "mid" && band === "low") score += 1;
        else if (answers.budget === "high" && band === "mid") score += 1;

        if (answers.passengers === "solo") score += vehicle.seats <= 2 ? 3 : vehicle.seats <= 5 ? 1 : 0;
        if (answers.passengers === "family") score += vehicle.seats >= 5 && vehicle.seats <= 7 ? 3 : 0;
        if (answers.passengers === "group") score += vehicle.seats >= 7 ? 4 : 0;

        const features = (vehicle.features || []).join(" ").toLowerCase();
        switch (answers.use) {
          case "commute":
            if (["Hatchback", "Motorbike"].includes(vehicle.category)) score += 3;
            if (vehicle.monthlyRate <= 120000) score += 2;
            break;
          case "family":
            if (["SUV", "Van"].includes(vehicle.category)) score += 3;
            if (vehicle.seats >= 5) score += 1;
            break;
          case "business":
            if (["Sedan", "SUV"].includes(vehicle.category)) score += 3;
            if (features.includes("leather")) score += 1;
            break;
          case "cargo":
            if (vehicle.category === "Van") score += 4;
            if (vehicle.seats >= 7) score += 1;
            break;
          case "travel":
            if (vehicle.category === "SUV") score += 4;
            if (features.includes("4x4")) score += 2;
            break;
          default:
            break;
        }

        if (vehicle.popular) score += 0.5;
        return { vehicle, score };
      })
      .sort((a, b) => b.score - a.score || a.vehicle.monthlyRate - b.vehicle.monthlyRate);

    return scored.slice(0, 3);
  };

  const renderQuizResults = (answers) => {
    const matches = quizMatches(answers);
    if (!matches.length) return;

    const budgetText = {
      low: "a budget under Rs 120,000",
      mid: "a budget of Rs 120k–250k",
      high: "a premium budget",
      any: "any budget",
    }[answers.budget];
    const passengerText = {
      solo: "one or two riders",
      family: "a family of three to five",
      group: "a group of six or more",
    }[answers.passengers];

    els.quizResultsLede.textContent = `Based on ${budgetText}, ${passengerText} and your use case, these are the closest matches in the fleet.`;

    els.quizResultsList.innerHTML = matches
      .map(
        ({ vehicle }) => `
        <article class="quiz-result">
          <div class="quiz-thumb">${window.vehicleArt(vehicle, { sizes: "120px", loading: "lazy" })}</div>
          <div>
            <p class="quiz-cat">${escapeHtml(vehicle.category)}</p>
            <h3>${escapeHtml(vehicle.name)}</h3>
            <p class="quiz-meta">${seatLabel(vehicle)} · ${escapeHtml(vehicle.transmission)} · ${escapeHtml(vehicle.fuel)}</p>
            <p class="quiz-reason">${escapeHtml(quizReason(vehicle, answers))}</p>
          </div>
          <div class="quiz-result-side">
            <span class="quiz-price">${pkr(vehicle.monthlyRate)}<small>/mo</small></span>
            <button class="btn btn-primary" type="button" data-quiz-action="book" data-id="${escapeHtml(vehicle.id)}">Book</button>
            <button class="btn btn-ghost" type="button" data-quiz-action="details" data-id="${escapeHtml(vehicle.id)}">Details</button>
          </div>
        </article>`
      )
      .join("");

    els.quizQuestions.hidden = true;
    els.quizResults.hidden = false;
  };

  const openQuiz = () => {
    els.quizForm.reset();
    els.quizQuestions.hidden = false;
    els.quizResults.hidden = true;
    openDialog(els.quizModal);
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

  const renderPrintQuote = (booking) => {
    if (!els.printQuote || !booking) return;
    els.printQuote.innerHTML = `
      <header class="print-head">
        <div>
          <p class="print-brand">Karachi Drive Rentals</p>
          <p class="print-tag">Monthly vehicle rental · Karachi</p>
        </div>
        <div class="print-meta">
          <span>Quote date</span>
          <strong>${fmtDate(new Date())}</strong>
        </div>
      </header>
      <h1>Reservation quote</h1>
      <p class="print-lede">Prepared for ${escapeHtml(booking.customer_name || "you")}. This is an estimate, not a confirmed booking — we confirm availability and final terms on WhatsApp.</p>
      <table class="print-table">
        <tbody>
          <tr><th>Vehicle</th><td>${escapeHtml(booking.vehicle_name)} (${escapeHtml(booking.vehicle_registration)})</td></tr>
          <tr><th>Category</th><td>${escapeHtml(booking.vehicle_category)}</td></tr>
          <tr><th>Pickup</th><td>${fmtDate(booking.start_date)}</td></tr>
          <tr><th>Return</th><td>${fmtDate(booking.end_date)}</td></tr>
          <tr><th>Duration</th><td>${monthLabel(booking.months)}</td></tr>
          <tr><th>Delivery area</th><td>${escapeHtml(booking.pickup_area)}</td></tr>
          <tr><th>Contact</th><td>${escapeHtml(booking.phone || "")}</td></tr>
        </tbody>
      </table>
      <table class="print-totals">
        <tbody>
          <tr><th>Rent · ${monthLabel(booking.months)}</th><td>${pkr(booking.rent)}</td></tr>
          <tr><th>Refundable security deposit</th><td>${pkr(booking.deposit)}</td></tr>
          <tr class="print-total"><th>Due at pickup</th><td>${pkr(booking.due_at_pickup)}</td></tr>
        </tbody>
      </table>
      <footer class="print-foot">
        <p>${CONTACT.phone} · ${CONTACT.email}</p>
        <p>Rates in PKR. Deposit is refundable after return, minus challans or damage. Fuel is not included.</p>
      </footer>`;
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
    const record = {
      customer_name: payload.customer_name,
      vehicle_name: figures.vehicle.name,
      vehicle_registration: figures.vehicle.registration,
      vehicle_category: figures.vehicle.category,
      start_date: toISO(figures.start),
      end_date: toISO(figures.end),
      months: figures.months,
      rent: figures.rent,
      deposit: figures.deposit,
      due_at_pickup: figures.due,
      pickup_area: payload.pickup_area,
      phone: payload.phone,
      whatsapp_url: whatsappUrl,
    };

    state.lastBooking = record;
    renderPrintQuote(record);
    showSuccess(record);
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
  // Theme
  // -------------------------------------------------------------------------

  const applyTheme = (theme, persist = true) => {
    document.documentElement.setAttribute("data-theme", theme);
    if (persist) {
      try {
        localStorage.setItem(THEME_KEY, theme);
      } catch {
        /* storage unavailable */
      }
    }
    if (els.themeToggle) {
      const dark = theme === "dark";
      els.themeToggle.setAttribute("aria-pressed", String(dark));
      els.themeToggle.setAttribute("aria-label", dark ? "Switch to light mode" : "Switch to dark mode");
    }
    const meta = document.getElementById("theme-color-meta");
    if (meta) meta.setAttribute("content", theme === "dark" ? "#0b1a16" : "#fbf8f1");
  };

  const initTheme = () => {
    const theme = document.documentElement.getAttribute("data-theme");
    applyTheme(theme === "dark" ? "dark" : "light", false);
  };

  // -------------------------------------------------------------------------
  // Mobile bar, reveal and counters
  // -------------------------------------------------------------------------

  const updateMobileBar = () => {
    if (!els.mobileBar) return;
    const show = window.innerWidth <= 900 && window.scrollY > 560;
    els.mobileBar.classList.toggle("is-visible", show);
    if ("inert" in els.mobileBar) els.mobileBar.inert = !show;
  };

  const animateStats = () => {
    const targets = [
      [document.getElementById("stat-count"), state.vehicles.length],
      [document.getElementById("stat-categories"), new Set(state.vehicles.map((v) => v.category)).size],
    ].filter(([element]) => Boolean(element));

    if (prefersReducedMotion()) {
      targets.forEach(([element, value]) => {
        element.textContent = value;
      });
      return;
    }

    targets.forEach(([element, value]) => {
      const start = performance.now();
      const duration = 900;
      const tick = (now) => {
        const progress = Math.min((now - start) / duration, 1);
        const eased = 1 - Math.pow(1 - progress, 3);
        element.textContent = Math.round(value * eased);
        if (progress < 1) requestAnimationFrame(tick);
      };
      element.textContent = "0";
      requestAnimationFrame(tick);
    });
  };

  const initReveal = () => {
    const targets = $$(
      ".section-head, .step-card, .why-copy, .why-cards, .coverage-panel, .faq-item, .cta-panel"
    );
    if (!targets.length) return;

    if (prefersReducedMotion() || !("IntersectionObserver" in window)) {
      targets.forEach((element) => element.classList.add("reveal", "is-visible"));
      return;
    }

    targets.forEach((element, index) => {
      element.classList.add("reveal");
      element.style.setProperty("--reveal-delay", `${Math.min(index * 40, 240)}ms`);
    });

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -40px" }
    );

    targets.forEach((element) => observer.observe(element));
  };

  // -------------------------------------------------------------------------
  // Coverage map
  // -------------------------------------------------------------------------

  const initMap = () => {
    if (!els.map || !els.mapReadout) return;
    const activate = (zone) => {
      $$(".map-zone", els.map).forEach((item) => item.classList.toggle("is-active", item === zone));
      const name = zone.dataset.zone || "This area";
      els.mapReadout.innerHTML =
        zone.dataset.fee === "free"
          ? `<strong>${escapeHtml(name)}</strong> is a core zone — delivery and pickup are free.`
          : `<strong>${escapeHtml(name)}</strong> is an extended zone — a small delivery fee applies, confirmed before you pay.`;
    };

    els.map.addEventListener("click", (event) => {
      const zone = event.target.closest(".map-zone");
      if (zone) activate(zone);
    });

    els.map.addEventListener("keydown", (event) => {
      if (event.key !== "Enter" && event.key !== " ") return;
      const zone = event.target.closest(".map-zone");
      if (!zone) return;
      event.preventDefault();
      activate(zone);
    });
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
          removeFavourite(vehicle);
        } else {
          state.favourites.add(vehicle.id);
          saveFavourites(state.favourites);
          renderFleet();
          showToast(`${vehicle.shortName} saved to your shortlist.`);
        }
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
        setCategory(chip.dataset.category);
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

    els.budgetRange.addEventListener("input", () => {
      state.budgetMax = Number(els.budgetRange.value);
      updateBudgetUI();
      renderFleet();
    });

    els.budgetReset.addEventListener("click", () => {
      state.budgetMax = maxRate;
      updateBudgetUI();
      renderFleet();
    });

    els.clear.addEventListener("click", () => {
      setCategory("All");
      state.search = "";
      state.budgetMax = maxRate;
      state.sort = "featured";
      els.search.value = "";
      els.sort.value = "featured";
      updateBudgetUI();
      renderFleet();
    });

    els.heroSearch.addEventListener("submit", (event) => {
      event.preventDefault();
      setCategory(els.searchCategory.value);
      state.search = "";
      els.search.value = "";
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
        setCategory(link.dataset.quickFilter);
        state.search = "";
        els.search.value = "";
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

    els.detailsShare.addEventListener("click", () => shareVehicle(state.detailsVehicle));

    els.detailsMedia.addEventListener("click", (event) => {
      if (event.target.closest("a")) return;
      if (
        event.target.closest("[data-zoom]") ||
        event.target.closest(".vehicle-photo") ||
        event.target === els.detailsMedia
      ) {
        openLightbox(state.detailsVehicle);
      }
    });

    els.successPrint?.addEventListener("click", () => {
      if (!state.lastBooking) return;
      renderPrintQuote(state.lastBooking);
      window.print();
    });

    els.shortlistFab?.addEventListener("click", openShortlist);

    els.shortlistList?.addEventListener("click", (event) => {
      const item = event.target.closest(".shortlist-item");
      if (!item) return;
      const vehicle = state.vehicles.find((entry) => entry.id === item.dataset.id);
      if (!vehicle) return;
      const action = event.target.closest("[data-shortlist-action]")?.dataset.shortlistAction;

      if (action === "remove") {
        removeFavourite(vehicle);
        return;
      }
      if (action === "book") {
        els.shortlistModal.close();
        setTimeout(() => openBooking(vehicle), 60);
        return;
      }
      if (action === "details") {
        els.shortlistModal.close();
        setTimeout(() => openDetails(vehicle), 60);
      }
    });

    els.shortlistCompare?.addEventListener("click", () => {
      if (favouriteVehicles().length < 2) {
        showToast("Save at least two vehicles to compare them.", "error");
        return;
      }
      els.shortlistModal.close();
      setTimeout(offerCompare, 80);
    });

    els.shortlistShare?.addEventListener("click", shareShortlist);

    els.shortlistClear?.addEventListener("click", () => {
      if (!favouriteVehicles().length) return;
      state.favourites.clear();
      saveFavourites(state.favourites);
      renderFleet();
      showToast("Shortlist cleared.");
    });

    els.compareTable?.addEventListener("click", (event) => {
      const bookButton = event.target.closest("[data-compare-book]");
      const detailsButton = event.target.closest("[data-compare-details]");
      const id = bookButton?.dataset.compareBook || detailsButton?.dataset.compareDetails;
      if (!id) return;
      const vehicle = state.vehicles.find((item) => item.id === id);
      if (!vehicle) return;
      els.compareModal.close();
      if (bookButton) {
        setTimeout(() => openBooking(vehicle), 60);
      } else {
        setTimeout(() => openDetails(vehicle), 60);
      }
    });

    els.quizOpen?.addEventListener("click", openQuiz);

    els.quizForm.addEventListener("submit", (event) => {
      event.preventDefault();
      if (!els.quizForm.checkValidity()) {
        els.quizForm.reportValidity();
        return;
      }
      const answers = Object.fromEntries(new FormData(els.quizForm).entries());
      renderQuizResults(answers);
    });

    els.quizRestart?.addEventListener("click", () => {
      els.quizForm.reset();
      els.quizQuestions.hidden = false;
      els.quizResults.hidden = true;
      els.quizForm.scrollIntoView({ behavior: "smooth", block: "nearest" });
    });

    els.quizResultsList?.addEventListener("click", (event) => {
      const button = event.target.closest("[data-quiz-action]");
      if (!button) return;
      const vehicle = state.vehicles.find((item) => item.id === button.dataset.id);
      if (!vehicle) return;
      els.quizModal.close();
      if (button.dataset.quizAction === "book") {
        setTimeout(() => openBooking(vehicle), 60);
      } else {
        setTimeout(() => openDetails(vehicle), 60);
      }
    });

    els.themeToggle?.addEventListener("click", () => {
      const current = document.documentElement.getAttribute("data-theme") === "dark" ? "dark" : "light";
      applyTheme(current === "dark" ? "light" : "dark");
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

    els.detailsModal.addEventListener("close", clearVehicleHash);
    window.addEventListener("hashchange", openVehicleFromHash);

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

    const onScroll = () => {
      els.header.classList.toggle("is-scrolled", window.scrollY > 8);
      updateMobileBar();
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", updateMobileBar);

    initMap();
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

    initTheme();

    const year = $("#year");
    if (year) year.textContent = new Date().getFullYear();

    const tomorrowIso = toISO(tomorrow());
    els.searchDate.min = toISO(new Date());
    els.searchDate.value = tomorrowIso;
    els.bookStart.min = toISO(new Date());

    if (els.budgetRange) {
      els.budgetRange.max = String(maxRate);
      els.budgetRange.value = String(maxRate);
    }
    state.budgetMax = maxRate;
    updateBudgetUI();

    applyContact();

    if (els.mobileBookLink) {
      const message = "Salam! I'd like to book a monthly rental in Karachi. Could you help me choose a vehicle?";
      els.mobileBookLink.href = `${WHATSAPP}?text=${encodeURIComponent(message)}`;
    }
    if (els.mobileBarPrice) {
      const cheapest = Math.min(...state.vehicles.map((vehicle) => vehicle.monthlyRate));
      els.mobileBarPrice.textContent = `From ${pkr(cheapest)}`;
    }

    renderHeroFeature();
    renderFleet();
    bind();
    initReveal();
    animateStats();
    updateMobileBar();
    openVehicleFromHash();
  };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
