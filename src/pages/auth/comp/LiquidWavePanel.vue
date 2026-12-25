<template>
  <div class="liquid-curtain-root">
    <!-- Full-Card Damped-Spring Liquid SVG -->
    <svg class="liquid-svg" viewBox="0 0 800 560" preserveAspectRatio="none" aria-hidden="true">
      <defs>
        <linearGradient id="krLiquidBody" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stop-color="#CCFF00" />
          <stop offset="50%" stop-color="#B6F300" />
          <stop offset="100%" stop-color="#96DA00" />
        </linearGradient>

        <radialGradient id="krSphere3D" cx="32%" cy="26%" r="72%">
          <stop offset="0%" stop-color="#EEFF9E" />
          <stop offset="28%" stop-color="#C8FA00" />
          <stop offset="72%" stop-color="#94D500" />
          <stop offset="100%" stop-color="#699E00" />
        </radialGradient>

        <radialGradient id="krSphereShadow" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stop-color="rgba(55, 88, 0, 0.30)" />
          <stop offset="100%" stop-color="rgba(55, 88, 0, 0)" />
        </radialGradient>

        <clipPath id="krLiquidClip">
          <path :d="wavePath" />
        </clipPath>
      </defs>

      <!-- Main Liquid Spill Shape -->
      <path :d="wavePath" fill="url(#krLiquidBody)" />

      <!-- Internal Contours & 3D Spheres clipped to liquid & synced to fluid center -->
      <g clip-path="url(#krLiquidClip)">
        <g :transform="`translate(${innerShiftX.toFixed(1)}, 0)`">
          <path
            d="M 480 -20 C 530 140, 440 280, 505 580"
            fill="none"
            stroke="rgba(255,255,255,0.28)"
            stroke-width="1.5"
          />
          <path
            d="M 595 -20 C 645 150, 560 310, 620 580"
            fill="none"
            stroke="rgba(255,255,255,0.25)"
            stroke-width="1.5"
          />
          <path
            d="M 710 -20 C 755 180, 675 340, 730 580"
            fill="none"
            stroke="rgba(255,255,255,0.2)"
            stroke-width="1.2"
          />

          <ellipse cx="620" cy="540" rx="85" ry="18" fill="url(#krSphereShadow)" />
          <circle class="sphere-float-1" cx="620" cy="462" r="88" fill="url(#krSphere3D)" />
          <ellipse cx="470" cy="542" rx="34" ry="9" fill="url(#krSphereShadow)" />
          <circle class="sphere-float-2" cx="470" cy="518" r="32" fill="url(#krSphere3D)" />
          <ellipse cx="755" cy="544" rx="44" ry="10" fill="url(#krSphereShadow)" />
          <circle class="sphere-float-3" cx="755" cy="512" r="42" fill="url(#krSphere3D)" />
        </g>
      </g>

      <!-- Floating Lime Droplets -->
      <circle
        v-for="(drop, idx) in droplets"
        :key="idx"
        :cx="drop.cx"
        :cy="drop.cy"
        :r="drop.r"
        fill="#B6F300"
        :opacity="drop.opacity"
      />
    </svg>

    <!-- Text Content inside the Liquid Zone (synced to fluid position) -->
    <div
      class="liquid-content column justify-between"
      :style="{ transform: `translateX(${contentOffsetPct}%)` }"
    >
      <div class="row items-center q-gutter-x-sm">
        <img
          :src="logoDark"
          alt="Kelaraga"
          style="height: 32px; width: auto; object-fit: contain; display: block"
        />
      </div>

      <div class="q-my-auto">
        <transition name="copy-fade" mode="out-in">
          <div :key="mode">
            <div class="liquid-heading text-weight-bolder text-dark">
              {{ mode === 'login' ? 'Selamat\nDatang.' : 'Halo,\nsahabat.' }}
            </div>
            <div
              class="text-body2 text-dark q-mt-sm"
              style="opacity: 0.72; max-width: 215px; line-height: 1.45"
            >
              {{
                mode === 'login'
                  ? 'Kelola arena, check-in QR, dan kasir dalam satu platform.'
                  : 'Daftarkan arena olahraga Anda dan langsung kelola sebagai pemilik.'
              }}
            </div>
          </div>
        </transition>
      </div>

      <div class="text-caption text-dark" style="opacity: 0.58">by Udumbara Informatika</div>
    </div>
  </div>
</template>

<script setup>
import { ref, watch, onMounted, onUnmounted } from 'vue'
import logoDark from 'src/assets/logo/logoblack_512px.png'

const props = defineProps({
  mode: { type: String, default: 'login' },
})

const wavePath = ref('M 385 0 L 800 0 L 800 560 L 385 560 Z')
const innerShiftX = ref(0)
const contentOffsetPct = ref(0)
const droplets = ref([])

const NODE_COUNT = 28
const leftNodes = Array.from({ length: NODE_COUNT }, (_, i) => ({
  x: Math.sin(i * 0.45) * 20,
  v: 0,
}))
const rightNodes = Array.from({ length: NODE_COUNT }, (_, i) => ({
  x: Math.sin(i * 0.45) * 20,
  v: 0,
}))

// Fluid boundary state
let leftBase = 385
let leftVel = 0
let rightBase = 800
let rightVel = 0

let targetLeft = 385
let targetRight = 800

// Lagged trailing target so the leading edge spills across first!
let delayTimer = null
let rafId = null
let lastTime = performance.now()
let phase = 0

function injectSpillWave(arr, direction) {
  for (let i = 0; i < NODE_COUNT; i++) {
    const t = i / (NODE_COUNT - 1)
    // Parabolic belly: center flows fastest, edges lag like real viscous fluid
    const belly = Math.sin(t * Math.PI)
    const asymmetry = Math.sin(t * Math.PI * 2) * 0.25
    arr[i].v += direction * (320 * belly + 160 * asymmetry)
  }
}

function updateSpringSurface(arr, flowVel, dt) {
  const forces = arr.map((node, i) => {
    const t = i / (NODE_COUNT - 1)
    const left = i > 0 ? arr[i - 1].x : node.x
    const right = i < NODE_COUNT - 1 ? arr[i + 1].x : node.x

    // Ambient tide + viscous belly proportional to flow velocity
    const ambient = Math.sin(phase + i * 0.4) * 240 + Math.cos(phase * 0.65 - i * 0.28) * 110
    const viscousBelly = flowVel * 0.28 * Math.sin(t * Math.PI)
    const forcing = ambient + viscousBelly

    const laplacian = left + right - 2 * node.x
    return forcing - 55 * node.x + 240 * laplacian
  })

  for (let i = 0; i < NODE_COUNT; i++) {
    arr[i].v += (forces[i] - 9.2 * arr[i].v) * dt
    arr[i].x += arr[i].v * dt
  }
}

function buildPath() {
  const stepY = 560 / (NODE_COUNT - 1)
  const isReg = props.mode === 'register'

  // Smoothly taper wave amplitude near card walls (x=0 or x=800) so it never snaps
  const leftMask = Math.min(1, Math.max(0, leftBase / 40))
  const rightMask = Math.min(1, Math.max(0, (800 - rightBase) / 40))

  const lPts = leftNodes.map((n, i) => ({
    x: Math.max(0, Math.min(800, leftBase + n.x * leftMask)),
    y: i * stepY,
  }))

  const rPts = rightNodes.map((n, i) => ({
    x: Math.max(0, Math.min(800, rightBase + n.x * rightMask)),
    y: i * stepY,
  }))

  let d = `M ${lPts[0].x.toFixed(1)} 0 `
  for (let i = 0; i < lPts.length - 1; i++) {
    const midX = ((lPts[i].x + lPts[i + 1].x) / 2).toFixed(1)
    const midY = ((lPts[i].y + lPts[i + 1].y) / 2).toFixed(1)
    d += `Q ${lPts[i].x.toFixed(1)} ${lPts[i].y.toFixed(1)}, ${midX} ${midY} `
  }
  d += `L ${lPts[NODE_COUNT - 1].x.toFixed(1)} 560 `

  d += `L ${rPts[NODE_COUNT - 1].x.toFixed(1)} 560 `
  for (let i = NODE_COUNT - 1; i > 0; i--) {
    const midX = ((rPts[i].x + rPts[i - 1].x) / 2).toFixed(1)
    const midY = ((rPts[i].y + rPts[i - 1].y) / 2).toFixed(1)
    d += `Q ${rPts[i].x.toFixed(1)} ${rPts[i].y.toFixed(1)}, ${midX} ${midY} `
  }
  d += `L ${rPts[0].x.toFixed(1)} 0 Z`
  wavePath.value = d

  // Sync internal spheres & text directly to fluid center of mass!
  const centerX = (leftBase + rightBase) / 2
  const normalized = (centerX - 592.5) / (207.5 - 592.5) // 0 at right, 1 at left
  innerShiftX.value = normalized * -395
  contentOffsetPct.value = normalized * -118

  if (!isReg) {
    droplets.value = [
      { cx: lPts[9].x - 28, cy: 192 + Math.sin(phase) * 5, r: 4.5, opacity: 0.85 * leftMask },
      {
        cx: lPts[15].x - 36,
        cy: 315 + Math.cos(phase * 0.9) * 6,
        r: 6.5,
        opacity: 0.92 * leftMask,
      },
      { cx: lPts[21].x - 24, cy: 438 + Math.sin(phase * 1.1) * 4, r: 5, opacity: 0.82 * leftMask },
    ]
  } else {
    droplets.value = [
      { cx: rPts[9].x + 28, cy: 192 + Math.sin(phase) * 5, r: 4.5, opacity: 0.85 * rightMask },
      {
        cx: rPts[15].x + 36,
        cy: 315 + Math.cos(phase * 0.9) * 6,
        r: 6.5,
        opacity: 0.92 * rightMask,
      },
      { cx: rPts[21].x + 24, cy: 438 + Math.sin(phase * 1.1) * 4, r: 5, opacity: 0.82 * rightMask },
    ]
  }
}

function tick(now) {
  const dt = Math.min(0.022, (now - lastTime) / 1000)
  lastTime = now
  phase += dt * 2.0

  // Leading edge vs trailing edge spring (so liquid stretches & pours across!)
  const leftK = props.mode === 'register' ? 76 : 42
  const rightK = props.mode === 'login' ? 76 : 42

  const lf = -leftK * (leftBase - targetLeft) - 12.0 * leftVel
  leftVel += lf * dt
  leftBase += leftVel * dt

  const rf = -rightK * (rightBase - targetRight) - 12.0 * rightVel
  rightVel += rf * dt
  rightBase += rightVel * dt

  updateSpringSurface(leftNodes, leftVel, dt)
  updateSpringSurface(rightNodes, rightVel, dt)

  buildPath()
  rafId = requestAnimationFrame(tick)
}

watch(
  () => props.mode,
  (newMode) => {
    if (delayTimer) clearTimeout(delayTimer)

    if (newMode === 'register') {
      // 1. Left leading edge spills across immediately!
      targetLeft = 0
      injectSpillWave(leftNodes, -1.6)
      // 2. Right trailing edge lags behind (110ms) so liquid pours across the card
      delayTimer = setTimeout(() => {
        targetRight = 415
        injectSpillWave(rightNodes, -1.2)
      }, 110)
    } else {
      // 1. Right leading edge spills back immediately!
      targetRight = 800
      injectSpillWave(rightNodes, 1.6)
      // 2. Left trailing edge lags behind (110ms)
      delayTimer = setTimeout(() => {
        targetLeft = 385
        injectSpillWave(leftNodes, 1.2)
      }, 110)
    }
  },
)

onMounted(() => {
  injectSpillWave(leftNodes, -0.8)
  rafId = requestAnimationFrame(tick)
})

onUnmounted(() => {
  if (delayTimer) clearTimeout(delayTimer)
  if (rafId) cancelAnimationFrame(rafId)
})
</script>

<style scoped lang="scss">
.liquid-curtain-root {
  position: absolute;
  inset: 0;
  pointer-events: none;
  z-index: 5;
}

.liquid-svg {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  pointer-events: none;
}

.liquid-content {
  position: absolute;
  top: 0;
  bottom: 0;
  left: 54%;
  width: 45%;
  padding: 36px 32px;
  z-index: 6;
  pointer-events: none;
  will-change: transform;
}

.logo-pill {
  width: 26px;
  height: 26px;
  border-radius: 7px;
  background: #181a17;
}

.tracking-tight {
  letter-spacing: -0.02em;
}

.liquid-heading {
  font-size: 2.35rem;
  line-height: 1.04;
  letter-spacing: -0.035em;
  white-space: pre-line;
}

.sphere-float-1 {
  animation: sphereBob 5.8s ease-in-out infinite;
}
.sphere-float-2 {
  animation: sphereBob 4.9s ease-in-out -1.5s infinite;
}
.sphere-float-3 {
  animation: sphereBob 6.2s ease-in-out -3.1s infinite;
}

@keyframes sphereBob {
  0%,
  100% {
    transform: translateY(0px);
  }
  50% {
    transform: translateY(-9px);
  }
}

.copy-fade-enter-active,
.copy-fade-leave-active {
  transition:
    opacity 0.2s ease,
    transform 0.25s cubic-bezier(0.22, 1, 0.36, 1);
}
.copy-fade-enter-from {
  opacity: 0;
  transform: translateY(8px);
}
.copy-fade-leave-to {
  opacity: 0;
  transform: translateY(-8px);
}

@media (max-width: 767px) {
  .liquid-curtain-root {
    display: none;
  }
}
</style>
