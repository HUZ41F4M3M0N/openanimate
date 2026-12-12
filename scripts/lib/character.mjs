// Pip — OpenAnimate's original mascot. Code-drawn SVG, identical every frame.
// A round teal bean-bot with an amber antenna bulb. Poses/expressions swap
// deterministically; nothing here is copied from any existing character.

export const PIP_POSES = ["idle", "wave", "point", "celebrate", "think", "surprised", "walk"];
export const PIP_EXPRESSIONS = ["smile", "grin", "wow", "think", "happy-eyes"];

// Returns an SVG string. `t` (seconds) drives gentle idle motion so the
// character feels alive while staying a pure function of time (seekable).
export function pipSVG({ pose = "idle", expression = "smile", t = 0, size = 420 } = {}) {
  const bob = Math.sin(t * 2.4) * 8;
  const blink = (t % 3.7) > 3.55 ? 0.12 : 1; // quick blink every ~3.7s
  const waveArm = pose === "wave" ? Math.sin(t * 7) * 22 : 0;
  const walkSwing = pose === "walk" ? Math.sin(t * 6) * 18 : 0;

  // Arm angles per pose (degrees, rotation around shoulder)
  const arms = {
    idle:      { l: 18,  r: -18 },
    wave:      { l: 18,  r: -155 + waveArm },
    point:     { l: 18,  r: -105 },
    celebrate: { l: 150, r: -150 },
    think:     { l: 18,  r: -55 },
    surprised: { l: 65,  r: -65 },
    walk:      { l: 18 + walkSwing, r: -18 - walkSwing },
  }[pose] || { l: 18, r: -18 };

  const mouth = {
    smile: `<path d="M186 252 Q200 266 214 252" stroke="#123" stroke-width="6" fill="none" stroke-linecap="round"/>`,
    grin: `<path d="M182 248 Q200 272 218 248 Q200 258 182 248Z" fill="#123"/>`,
    wow: `<ellipse cx="200" cy="258" rx="11" ry="14" fill="#123"/>`,
    think: `<path d="M190 260 Q202 254 212 260" stroke="#123" stroke-width="6" fill="none" stroke-linecap="round"/>`,
    "happy-eyes": `<path d="M184 250 Q200 268 216 250" stroke="#123" stroke-width="6" fill="none" stroke-linecap="round"/>`,
  }[expression] || "";

  const eyes = expression === "happy-eyes"
    ? `<path d="M146 218 Q160 204 174 218" stroke="#123" stroke-width="7" fill="none" stroke-linecap="round"/>
       <path d="M226 218 Q240 204 254 218" stroke="#123" stroke-width="7" fill="none" stroke-linecap="round"/>`
    : `<g transform="translate(160 216) scale(1 ${blink})"><ellipse rx="17" ry="21" fill="#fff"/><circle cx="3" cy="3" r="8.5" fill="#123"/><circle cx="6" cy="0" r="3" fill="#fff"/></g>
       <g transform="translate(240 216) scale(1 ${blink})"><ellipse rx="17" ry="21" fill="#fff"/><circle cx="3" cy="3" r="8.5" fill="#123"/><circle cx="6" cy="0" r="3" fill="#fff"/></g>`;

  const brows = expression === "wow"
    ? `<path d="M144 186 Q160 178 176 186" stroke="#0d3b3b" stroke-width="6" fill="none" stroke-linecap="round"/>
       <path d="M224 186 Q240 178 256 186" stroke="#0d3b3b" stroke-width="6" fill="none" stroke-linecap="round"/>`
    : expression === "think"
    ? `<path d="M144 190 L176 184" stroke="#0d3b3b" stroke-width="6" stroke-linecap="round"/>`
    : "";

  return `<svg width="${size}" height="${size}" viewBox="0 0 400 400" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Pip">
  <ellipse cx="200" cy="372" rx="92" ry="16" fill="rgba(0,0,0,0.28)"/>
  <g transform="translate(0 ${bob.toFixed(2)})">
    <!-- antenna -->
    <line x1="200" y1="86" x2="200" y2="46" stroke="#0d3b3b" stroke-width="9" stroke-linecap="round"/>
    <circle cx="200" cy="38" r="17" fill="#FFB020"/>
    <circle cx="200" cy="38" r="26" fill="#FFB020" opacity="0.25"/>
    <!-- arms (behind body) -->
    <g transform="rotate(${arms.l} 104 238)"><rect x="82" y="232" width="30" height="96" rx="15" fill="#128a7d"/><circle cx="97" cy="332" r="17" fill="#17b3a0"/></g>
    <g transform="rotate(${arms.r} 296 238)"><rect x="288" y="232" width="30" height="96" rx="15" fill="#128a7d"/><circle cx="303" cy="332" r="17" fill="#17b3a0"/></g>
    <!-- body -->
    <rect x="96" y="84" width="208" height="258" rx="104" fill="#17b3a0"/>
    <rect x="96" y="84" width="208" height="258" rx="104" fill="url(#pipShade)"/>
    <defs><linearGradient id="pipShade" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#ffffff" stop-opacity="0.22"/>
      <stop offset="0.55" stop-color="#ffffff" stop-opacity="0"/>
      <stop offset="1" stop-color="#063b36" stop-opacity="0.25"/>
    </linearGradient></defs>
    <!-- belly screen -->
    <rect x="152" y="282" width="96" height="44" rx="22" fill="#0d3b3b"/>
    <circle cx="178" cy="304" r="7" fill="#2EE6A8"/><circle cx="200" cy="304" r="7" fill="#FFB020"/><circle cx="222" cy="304" r="7" fill="#FF6B6B"/>
    <!-- cheeks -->
    <ellipse cx="132" cy="248" rx="16" ry="10" fill="#FF9E9E" opacity="0.75"/>
    <ellipse cx="268" cy="248" rx="16" ry="10" fill="#FF9E9E" opacity="0.75"/>
    ${brows}${eyes}${mouth}
    <!-- feet -->
    <ellipse cx="152" cy="356" rx="34" ry="15" fill="#0d3b3b"/>
    <ellipse cx="248" cy="356" rx="34" ry="15" fill="#0d3b3b"/>
  </g>
</svg>`;
}
