#!/usr/bin/env node
/**
 * Generates all required Expo app assets as PNG files using SVG → sharp.
 * Run: node scripts/generate-assets.js
 */
const sharp = require('/Users/newworld/memory-cinema/node_modules/.pnpm/sharp@0.34.5/node_modules/sharp')
const path = require('path')
const fs = require('fs')

const OUT = path.join(__dirname, '../assets')
fs.mkdirSync(OUT, { recursive: true })

// ─── SVG helpers ──────────────────────────────────────────────────────────────

/** Memory Cinema icon SVG — film reel + play triangle, gold on black */
function iconSvg(size) {
  const cx = size / 2
  const cy = size / 2
  const r = size * 0.42
  const rInner = size * 0.22
  const hole = size * 0.06
  const sprocketR = size * 0.055
  const sprocketOffset = size * 0.35

  // Play triangle inside
  const triH = size * 0.22
  const triW = triH * 0.87
  const triX = cx + size * 0.03
  const triY = cy

  // Sprocket positions (top, bottom, left, right)
  const sprockets = [
    [cx, cy - sprocketOffset],
    [cx, cy + sprocketOffset],
    [cx - sprocketOffset, cy],
    [cx + sprocketOffset, cy],
    [cx - sprocketOffset * 0.707, cy - sprocketOffset * 0.707],
    [cx + sprocketOffset * 0.707, cy - sprocketOffset * 0.707],
    [cx - sprocketOffset * 0.707, cy + sprocketOffset * 0.707],
    [cx + sprocketOffset * 0.707, cy + sprocketOffset * 0.707],
  ]

  const sprocketCircles = sprockets
    .map(([x, y]) => `<circle cx="${x}" cy="${y}" r="${sprocketR}" fill="#0A0A0F"/>`)
    .join('\n')

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 ${size} ${size}">
  <defs>
    <radialGradient id="bg" cx="50%" cy="35%" r="65%">
      <stop offset="0%" stop-color="#1a1625"/>
      <stop offset="100%" stop-color="#0A0A0F"/>
    </radialGradient>
    <radialGradient id="gold" cx="40%" cy="35%" r="60%">
      <stop offset="0%" stop-color="#F5D78E"/>
      <stop offset="60%" stop-color="#C9A84C"/>
      <stop offset="100%" stop-color="#8B6914"/>
    </radialGradient>
    <filter id="glow">
      <feGaussianBlur stdDeviation="${size * 0.015}" result="blur"/>
      <feMerge><feMergeNode in="blur"/><feMergeNode in="SourceGraphic"/></feMerge>
    </filter>
  </defs>

  <!-- Background -->
  <rect width="${size}" height="${size}" rx="${size * 0.22}" fill="url(#bg)"/>

  <!-- Outer film reel ring -->
  <circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="url(#gold)" stroke-width="${size * 0.028}"/>

  <!-- Inner circle -->
  <circle cx="${cx}" cy="${cy}" r="${rInner}" fill="none" stroke="url(#gold)" stroke-width="${size * 0.018}"/>

  <!-- Center hole -->
  <circle cx="${cx}" cy="${cy}" r="${hole}" fill="url(#gold)"/>

  <!-- Sprocket holes -->
  ${sprocketCircles}

  <!-- Play triangle -->
  <polygon
    points="${triX - triW * 0.5},${triY - triH * 0.5} ${triX - triW * 0.5},${triY + triH * 0.5} ${triX + triW * 0.6},${triY}"
    fill="url(#gold)"
    filter="url(#glow)"
  />

  <!-- Subtle film strip lines -->
  <line x1="${cx - size * 0.38}" y1="${cy}" x2="${cx + size * 0.38}" y2="${cy}" stroke="url(#gold)" stroke-width="${size * 0.005}" opacity="0.3"/>
  <line x1="${cx}" y1="${cy - size * 0.38}" x2="${cx}" y2="${cy + size * 0.38}" stroke="url(#gold)" stroke-width="${size * 0.005}" opacity="0.3"/>
</svg>`
}

/** Splash screen SVG — centered logo + wordmark */
function splashSvg(w, h) {
  const iconSize = Math.min(w, h) * 0.28
  const cx = w / 2
  const cy = h / 2

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">
  <defs>
    <radialGradient id="splashBg" cx="50%" cy="40%" r="70%">
      <stop offset="0%" stop-color="#14101e"/>
      <stop offset="100%" stop-color="#0A0A0F"/>
    </radialGradient>
    <radialGradient id="glow" cx="50%" cy="50%" r="50%">
      <stop offset="0%" stop-color="#C9A84C" stop-opacity="0.15"/>
      <stop offset="100%" stop-color="#C9A84C" stop-opacity="0"/>
    </radialGradient>
  </defs>

  <!-- Background -->
  <rect width="${w}" height="${h}" fill="url(#splashBg)"/>

  <!-- Glow halo behind icon -->
  <ellipse cx="${cx}" cy="${cy - iconSize * 0.05}" rx="${iconSize * 1.2}" ry="${iconSize * 1.1}" fill="url(#glow)"/>

  <!-- Icon (reuse iconSvg content, scaled and translated) -->
  <g transform="translate(${cx - iconSize / 2}, ${cy - iconSize / 2 - iconSize * 0.15})">
    ${iconSvg(iconSize)
      .replace(/<svg[^>]*>/, '')
      .replace('</svg>', '')}
  </g>

  <!-- Wordmark: MEMORY CINEMA -->
  <text
    x="${cx}" y="${cy + iconSize * 0.7}"
    font-family="Georgia, serif"
    font-size="${iconSize * 0.18}"
    font-weight="400"
    letter-spacing="${iconSize * 0.06}"
    fill="#C9A84C"
    text-anchor="middle"
    dominant-baseline="middle"
  >MEMORY CINEMA</text>

  <!-- Tagline -->
  <text
    x="${cx}" y="${cy + iconSize * 0.95}"
    font-family="Georgia, serif"
    font-size="${iconSize * 0.09}"
    letter-spacing="${iconSize * 0.03}"
    fill="#665533"
    text-anchor="middle"
    dominant-baseline="middle"
  >YOUR LIFE. CINEMATIC.</text>
</svg>`
}

/** Favicon SVG — simple small icon */
function faviconSvg(size) {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 ${size} ${size}">
  <rect width="${size}" height="${size}" rx="${size * 0.2}" fill="#0A0A0F"/>
  <circle cx="${size / 2}" cy="${size / 2}" r="${size * 0.38}" fill="none" stroke="#C9A84C" stroke-width="${size * 0.06}"/>
  <polygon points="${size * 0.38},${size * 0.35} ${size * 0.38},${size * 0.65} ${size * 0.67},${size * 0.5}" fill="#C9A84C"/>
</svg>`
}

// ─── Generate files ────────────────────────────────────────────────────────────

async function generate() {
  console.log('Generating Memory Cinema app assets...\n')

  // 1. icon.png — 1024×1024 (App Store requirement)
  await sharp(Buffer.from(iconSvg(1024)))
    .resize(1024, 1024)
    .png({ quality: 100 })
    .toFile(path.join(OUT, 'icon.png'))
  console.log('✓ icon.png (1024×1024)')

  // 2. adaptive-icon.png — 1024×1024 for Android adaptive icon foreground
  //    Use same icon with padding so it looks good in all shapes
  const adaptiveSvg = `<svg xmlns="http://www.w3.org/2000/svg" width="1024" height="1024" viewBox="0 0 1024 1024">
    <rect width="1024" height="1024" fill="transparent"/>
    <g transform="translate(112, 112)">${iconSvg(800)
      .replace(/<svg[^>]*>/, '')
      .replace('</svg>', '')}</g>
  </svg>`
  await sharp(Buffer.from(adaptiveSvg))
    .resize(1024, 1024)
    .png({ quality: 100 })
    .toFile(path.join(OUT, 'adaptive-icon.png'))
  console.log('✓ adaptive-icon.png (1024×1024)')

  // 3. splash.png — 1284×2778 (iPhone 14 Pro Max resolution)
  await sharp(Buffer.from(splashSvg(1284, 2778)))
    .resize(1284, 2778)
    .png({ quality: 95 })
    .toFile(path.join(OUT, 'splash.png'))
  console.log('✓ splash.png (1284×2778)')

  // 4. favicon.png — 64×64
  await sharp(Buffer.from(faviconSvg(64)))
    .resize(64, 64)
    .png({ quality: 100 })
    .toFile(path.join(OUT, 'favicon.png'))
  console.log('✓ favicon.png (64×64)')

  // 5. notification-icon.png — 96×96 (Android notification)
  await sharp(Buffer.from(faviconSvg(96)))
    .resize(96, 96)
    .png({ quality: 100 })
    .toFile(path.join(OUT, 'notification-icon.png'))
  console.log('✓ notification-icon.png (96×96)')

  console.log('\n✅ All assets generated in apps/mobile/assets/')
}

generate().catch((err) => {
  console.error(err)
  process.exit(1)
})
