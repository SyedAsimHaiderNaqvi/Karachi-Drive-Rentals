/*
 * Flat side-profile vehicle illustrations, generated inline so the catalogue
 * works offline and each card can use its own paint colour.
 */
(function () {
  const GLASS = "#12302c";
  const TIRE = "#1c2422";
  const RIM = "#cdd6d3";
  const HUB = "#7f8c88";
  const DARK = "rgba(8, 26, 23, 0.22)";
  const LIGHT = "rgba(255, 255, 255, 0.22)";
  const FRONT_LIGHT = "#ffe39a";
  const REAR_LIGHT = "#e05a4b";

  const wheel = (cx, cy, r) => `
    <circle cx="${cx}" cy="${cy}" r="${r}" fill="${TIRE}"/>
    <circle cx="${cx}" cy="${cy}" r="${r * 0.58}" fill="${RIM}"/>
    <circle cx="${cx}" cy="${cy}" r="${r * 0.46}" fill="${HUB}"/>
    <circle cx="${cx}" cy="${cy}" r="${r * 0.2}" fill="${RIM}"/>
  `;

  const shadow = (cy, rx) =>
    `<ellipse cx="210" cy="${cy}" rx="${rx}" ry="13" fill="#071d19" opacity="0.18"/>`;

  const sedan = (color) => `
    ${shadow(196, 168)}
    <path d="M52 158c0-18 12-30 32-34l48-9 47-44c8-7 19-11 30-11h78c14 0 26 6 35 17l32 38 20 5c16 3 24 15 24 31v9c0 8-6 14-14 14H66c-8 0-14-6-14-14z"
      fill="${color}" stroke="${DARK}" stroke-width="2"/>
    <path d="M174 74c5-4 11-6 17-6h95c9 0 17 4 23 11l25 31H136z" fill="${color}"/>
    <path d="M184 78h32v30h-68z" fill="${GLASS}"/>
    <path d="M224 78h60l33 30h-93z" fill="${GLASS}"/>
    <rect x="214" y="78" width="9" height="30" fill="${color}"/>
    <path d="M186 76h56M286 78h34" stroke="${LIGHT}" stroke-width="2" stroke-linecap="round"/>
    <path d="M56 162h304" stroke="${DARK}" stroke-width="3" stroke-linecap="round" opacity="0.6"/>
    <path d="M208 118v44M300 118v40" stroke="${DARK}" stroke-width="1.6"/>
    <rect x="222" y="136" width="17" height="4" rx="2" fill="${DARK}"/>
    <rect x="281" y="136" width="17" height="4" rx="2" fill="${DARK}"/>
    <rect x="366" y="126" width="22" height="11" rx="5" fill="${FRONT_LIGHT}" stroke="${DARK}" stroke-width="1.4"/>
    <rect x="40" y="128" width="15" height="11" rx="4" fill="${REAR_LIGHT}" stroke="${DARK}" stroke-width="1.2"/>
    <path d="M60 150h22" stroke="${LIGHT}" stroke-width="2" stroke-linecap="round"/>
    ${wheel(118, 168, 30)}
    ${wheel(318, 168, 30)}
  `;

  const hatchback = (color) => `
    ${shadow(196, 160)}
    <path d="M62 156c0-16 10-28 28-32l32-6 37-44c7-8 17-12 28-12h86c13 0 24 5 32 15l28 37 14 4c15 4 23 15 23 30v9c0 8-6 14-14 14H76c-8 0-14-6-14-14z"
      fill="${color}" stroke="${DARK}" stroke-width="2"/>
    <path d="M164 72c4-3 9-4 14-4h86c9 0 17 4 23 11l23 31H124z" fill="${color}"/>
    <path d="M172 80h42v28h-78z" fill="${GLASS}"/>
    <path d="M222 80h48l29 28h-77z" fill="${GLASS}"/>
    <rect x="210" y="80" width="9" height="28" fill="${color}"/>
    <path d="M174 78h50" stroke="${LIGHT}" stroke-width="2" stroke-linecap="round"/>
    <path d="M66 160h316" stroke="${DARK}" stroke-width="3" stroke-linecap="round" opacity="0.55"/>
    <path d="M206 118v42M298 118v40" stroke="${DARK}" stroke-width="1.6"/>
    <rect x="220" y="136" width="15" height="4" rx="2" fill="${DARK}"/>
    <rect x="280" y="136" width="15" height="4" rx="2" fill="${DARK}"/>
    <rect x="354" y="124" width="23" height="11" rx="5" fill="${FRONT_LIGHT}" stroke="${DARK}" stroke-width="1.4"/>
    <path d="M48 126h44" stroke="${REAR_LIGHT}" stroke-width="6" stroke-linecap="round"/>
    ${wheel(126, 167, 29)}
    ${wheel(312, 167, 29)}
  `;

  const suv = (color) => `
    ${shadow(202, 172)}
    <path d="M42 150c0-17 10-30 27-34l39-8 33-47c8-10 20-15 33-15h101c14 0 26 5 35 16l31 45 24 5c16 3 26 15 26 32v10c0 9-7 16-16 16H58c-9 0-16-7-16-16z"
      fill="${color}" stroke="${DARK}" stroke-width="2"/>
    <path d="M150 62c5-4 11-6 18-6h94c10 0 19 4 25 12l27 40H116z" fill="${color}"/>
    <path d="M156 70h50v32h-84z" fill="${GLASS}"/>
    <path d="M216 70h60l30 32h-90z" fill="${GLASS}"/>
    <rect x="205" y="70" width="10" height="32" fill="${color}"/>
    <path d="M158 68h58" stroke="${LIGHT}" stroke-width="2" stroke-linecap="round"/>
    <path d="M158 40h120" stroke="${DARK}" stroke-width="4" stroke-linecap="round"/>
    <path d="M166 40v8M270 40v8" stroke="${DARK}" stroke-width="4" stroke-linecap="round"/>
    <path d="M46 158h348" stroke="${DARK}" stroke-width="3" stroke-linecap="round" opacity="0.6"/>
    <path d="M204 108v54M304 108v54" stroke="${DARK}" stroke-width="1.6"/>
    <rect x="220" y="134" width="17" height="4" rx="2" fill="${DARK}"/>
    <rect x="284" y="134" width="17" height="4" rx="2" fill="${DARK}"/>
    <rect x="370" y="124" width="22" height="14" rx="5" fill="${FRONT_LIGHT}" stroke="${DARK}" stroke-width="1.4"/>
    <rect x="40" y="126" width="15" height="14" rx="4" fill="${REAR_LIGHT}" stroke="${DARK}" stroke-width="1.2"/>
    <path d="M52 148h28" stroke="${LIGHT}" stroke-width="2" stroke-linecap="round"/>
    ${wheel(122, 168, 33)}
    ${wheel(316, 168, 33)}
  `;

  const van = (color) => `
    ${shadow(198, 178)}
    <path d="M38 154c0-17 10-29 26-33l30-6V68c0-14 11-25 25-25h204c17 0 30 12 30 29v44l16 4c15 4 23 15 23 30v10c0 8-7 15-15 15H53c-8 0-15-7-15-15z"
      fill="${color}" stroke="${DARK}" stroke-width="2"/>
    <path d="M104 52h188c10 0 18 7 20 17l4 42H94V68c0-9 4-16 10-16z" fill="${color}"/>
    <rect x="104" y="62" width="54" height="36" rx="4" fill="${GLASS}"/>
    <rect x="166" y="62" width="64" height="36" rx="4" fill="${GLASS}"/>
    <rect x="238" y="62" width="50" height="36" rx="4" fill="${GLASS}"/>
    <path d="M300 60l34 2 12 36h-46z" fill="${GLASS}"/>
    <path d="M108 60h174" stroke="${LIGHT}" stroke-width="2" stroke-linecap="round"/>
    <path d="M42 158h352" stroke="${DARK}" stroke-width="3" stroke-linecap="round" opacity="0.55"/>
    <path d="M230 66v34M300 108v52" stroke="${DARK}" stroke-width="1.4"/>
    <rect x="370" y="122" width="22" height="13" rx="5" fill="${FRONT_LIGHT}" stroke="${DARK}" stroke-width="1.4"/>
    <rect x="36" y="124" width="14" height="13" rx="4" fill="${REAR_LIGHT}" stroke="${DARK}" stroke-width="1.2"/>
    ${wheel(114, 170, 30)}
    ${wheel(320, 170, 30)}
  `;

  const bike = (color) => `
    ${shadow(205, 112)}
    <path d="M120 178 158 132 222 130 258 112" fill="none" stroke="${DARK}" stroke-width="7" stroke-linecap="round"/>
    <path d="M160 135 196 176M222 130 266 174M250 112 292 100" fill="none" stroke="${DARK}" stroke-width="5" stroke-linecap="round"/>
    <path d="M186 116c8-9 22-13 36-10l28 7-6 17-32 4-24-2z" fill="${color}" stroke="${DARK}" stroke-width="1.6"/>
    <path d="M150 118h44l-4 12h-44z" fill="${TIRE}"/>
    <path d="M252 106h18v8h-18z" fill="${TIRE}"/>
    <path d="M286 96h16" stroke="${TIRE}" stroke-width="5" stroke-linecap="round"/>
    <circle cx="302" cy="100" r="9" fill="${FRONT_LIGHT}" stroke="${DARK}" stroke-width="2"/>
    <path d="M276 112 318 174" stroke="${RIM}" stroke-width="4" stroke-linecap="round"/>
    <path d="M92 118h24" stroke="${DARK}" stroke-width="4" stroke-linecap="round"/>
    <path d="M286 150h58" stroke="${DARK}" stroke-width="6" stroke-linecap="round"/>
    <circle cx="120" cy="178" r="38" fill="${TIRE}"/>
    <circle cx="120" cy="178" r="32" fill="none" stroke="${RIM}" stroke-width="3"/>
    <circle cx="120" cy="178" r="8" fill="${RIM}"/>
    <circle cx="320" cy="178" r="38" fill="${TIRE}"/>
    <circle cx="320" cy="178" r="32" fill="none" stroke="${RIM}" stroke-width="3"/>
    <circle cx="320" cy="178" r="8" fill="${RIM}"/>
    <path d="M164 148h42M212 160h30" stroke="${LIGHT}" stroke-width="2" stroke-linecap="round"/>
  `;

  const shapes = { sedan, hatchback, suv, van, bike };

  const escapeAttr = (value) =>
    String(value ?? "").replace(/[&<>"']/g, (char) => ({
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#39;",
    }[char]));

  window.carArt = function (bodyType, color) {
    const draw = shapes[bodyType] || shapes.sedan;
    return `<svg viewBox="0 0 420 240" role="img" aria-hidden="true" xmlns="http://www.w3.org/2000/svg">${draw(color)}</svg>`;
  };

  /**
   * Responsive photo markup for a vehicle.
   *
   * Photos are pre-generated at 480w and 960w as WebP. Add a `photoVersion`
   * to a vehicle entry to bust caches when its image changes. Callers can
   * override the `sizes` attribute and eager/lazy loading where they know the
   * layout.
   */
  window.vehicleArt = function (vehicle, options = {}) {
    const id = escapeAttr(vehicle.id);
    const version = vehicle.photoVersion ? `?v=${encodeURIComponent(vehicle.photoVersion)}` : "";
    const src = `assets/vehicles/480/${id}.webp${version}`;
    const srcset = `${src} 480w, assets/vehicles/960/${id}.webp${version} 960w`;
    const sizes =
      options.sizes || "(max-width: 640px) 100vw, (max-width: 1080px) 50vw, 33vw";
    const loading = options.loading || "lazy";
    const priority = options.fetchpriority
      ? ` fetchpriority="${escapeAttr(options.fetchpriority)}"`
      : "";

    return (
      `<img class="vehicle-photo" src="${src}" srcset="${srcset}" ` +
      `sizes="${escapeAttr(sizes)}" width="960" height="600" ` +
      `alt="${escapeAttr(vehicle.name)}" loading="${loading}" ` +
      `decoding="async"${priority}>`
    );
  };
})();
