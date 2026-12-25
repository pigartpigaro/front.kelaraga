<template>
  <div class="liquid-mobile-root">
    <!-- Full-Card Damped-Spring Liquid SVG for Mobile (Top <-> Bottom) -->
    <svg
      class="liquid-mobile-svg"
      viewBox="0 0 400 600"
      preserveAspectRatio="none"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="krmBody" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stop-color="#CCFF00" />
          <stop offset="55%" stop-color="#B6F300" />
          <stop offset="100%" stop-color="#96DA00" />
        </linearGradient>
        <radialGradient id="krmSphere" cx="32%" cy="26%" r="72%">
          <stop offset="0%" stop-color="#EEFF9E" />
          <stop offset="30%" stop-color="#C8FA00" />
          <stop offset="72%" stop-color="#94D500" />
          <stop offset="100%" stop-color="#699E00" />
        </radialGradient>
        <radialGradient id="krmShadow" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stop-color="rgba(55, 88, 0, 0.28)" />
          <stop offset="100%" stop-color="rgba(55, 88, 0, 0)" />
        </radialGradient>
        <clipPath id="krmClip">
          <path :d="wavePath" />
        </clipPath>
      </defs>

      <!-- Main Liquid Spill Shape -->
      <path :d="wavePath" fill="url(#krmBody)" />

      <!-- Contours & 3D Spheres clipped to liquid & synced to fluid vertical center -->
      <g clip-path="url(#krmClip)">
        <g :transform="`translate(0, ${innerShiftY.toFixed(1)})`">
          <path
            d="M 210 -20 C 260 60, 180 120, 245 220"
            fill="none"
            stroke="rgba(255,255,255,0.26)"
            stroke-width="1.4"
          />
          <path
            d="M 305 -20 C 350 70, 285 130, 335 220"
            fill="none"
            stroke="rgba(255,255,255,0.22)"
            stroke-width="1.3"
          />
          <ellipse cx="332" cy="148" rx="40" ry="9" fill="url(#krmShadow)" />
          <circle class="m-sphere-1" cx="332" cy="108" r="40" fill="url(#krmSphere)" />
          <ellipse cx="268" cy="150" rx="18" ry="5" fill="url(#krmShadow)" />
          <circle class="m-sphere-2" cx="268" cy="132" r="17" fill="url(#krmSphere)" />
        </g>
      </g>

      <!-- Floating Lime Droplets -->
      <circle
        v-for="(d, i) in drops"
        :key="i"
        :cx="d.x"
        :cy="d.y"
        :r="d.r"
        fill="#B6F300"
        :opacity="d.o"
      />
    </svg>

    <!-- Text Content stays at top -->
    <div class="liquid-mobile-copy">
      <div class="row items-center q-gutter-x-xs q-mb-xs">
        <img
          :src="logoDark"
          alt="Kelaraga"
          style="height: 26px; width: auto; object-fit: contain; display: block"
        />
      </div>

      <transition name="m-copy" mode="out-in">
        <div :key="mode">
          <div class="m-heading text-weight-bold text-dark">
            {{ mode === 'login' ? 'Selamat datang.' : 'Halo, sahabat.' }}
          </div>
          <div class="text-caption text-dark q-mt-xs m-sub">
            {{
              mode === 'login'
                ? 'Login untuk mengelola arena Anda.'
                : 'Satu akun untuk semua arena olahraga.'
            }}
          </div>
        </div>
      </transition>
    </div>
  </div>
</template>

<script setup>
import { ref, watch, onMounted, onUnmounted } from 'vue'
import logoDark from 'src/assets/logo/logoblack_512px.png'

const props = defineProps({
  mode: { type: String, default: 'login' },
})

const NODE_COUNT = 24
const TOP_BAND = 165
const BOT_START = 515
const H = 600

const wavePath = ref(`M 0 0 L 400 0 L 400 ${TOP_BAND} L 0 ${TOP_BAND} Z`)
const innerShiftY = ref(0)
const drops = ref([])

const topNodes = Array.from({ length: NODE_COUNT }, (_, i) => ({
  y: Math.sin(i * 0.48) * 10,
  v: 0,
}))
const bottomNodes = Array.from({ length: NODE_COUNT }, (_, i) => ({
  y: Math.sin(i * 0.48) * 10,
  v: 0,
}))

let topBase = 0
let topVel = 0
let bottomBase = TOP_BAND
let bottomVel = 0

let targetTop = 0
let targetBottom = TOP_BAND

let delayTimer = null
let rafId = null
let lastTime = performance.now()
let phase = 0

function injectSpill(arr, dir) {
  for (let i = 0; i < NODE_COUNT; i++) {
    const t = i / (NODE_COUNT - 1)
    const belly = Math.sin(t * Math.PI)
    const asym = Math.sin(t * Math.PI * 2) * 0.25
    arr[i].v += dir * (280 * belly + 130 * asym)
  }
}

function updateSurface(arr, flowVel, dt) {
  const forces = arr.map((n, i) => {
    const t = i / (NODE_COUNT - 1)
    const l = i > 0 ? arr[i - 1].y : n.y
    const r = i < NODE_COUNT - 1 ? arr[i + 1].y : n.y
    const ambient = Math.sin(phase + i * 0.45) * 160 + Math.cos(phase * 0.65 - i * 0.3) * 80
    const viscousBelly = flowVel * 0.24 * Math.sin(t * Math.PI)
    return ambient + viscousBelly - 58 * n.y + 230 * (l + r - 2 * n.y)
  })

  for (let i = 0; i < NODE_COUNT; i++) {
    arr[i].v += (forces[i] - 9.4 * arr[i].v) * dt
    arr[i].y += arr[i].v * dt
  }
}

function build() {
  const stepX = 400 / (NODE_COUNT - 1)
  const isReg = props.mode === 'register'

  const topMask = Math.min(1, Math.max(0, topBase / 35))
  const bottomMask = Math.min(1, Math.max(0, (H - bottomBase) / 35))

  const tPts = topNodes.map((n, i) => ({
    x: i * stepX,
    y: Math.max(0, Math.min(H, topBase + n.y * topMask)),
  }))
  const bPts = bottomNodes.map((n, i) => ({
    x: i * stepX,
    y: Math.max(0, Math.min(H, bottomBase + n.y * bottomMask)),
  }))

  // Top edge Left -> Right
  let d = `M 0 ${tPts[0].y.toFixed(1)} `
  for (let i = 0; i < NODE_COUNT - 1; i++) {
    const mx = ((tPts[i].x + tPts[i + 1].x) / 2).toFixed(1)
    const my = ((tPts[i].y + tPts[i + 1].y) / 2).toFixed(1)
    d += `Q ${tPts[i].x.toFixed(1)} ${tPts[i].y.toFixed(1)}, ${mx} ${my} `
  }
  d += `L 400 ${tPts[NODE_COUNT - 1].y.toFixed(1)} `

  // Bottom edge Right -> Left
  d += `L 400 ${bPts[NODE_COUNT - 1].y.toFixed(1)} `
  for (let i = NODE_COUNT - 1; i > 0; i--) {
    const mx = ((bPts[i].x + bPts[i - 1].x) / 2).toFixed(1)
    const my = ((bPts[i].y + bPts[i - 1].y) / 2).toFixed(1)
    d += `Q ${bPts[i].x.toFixed(1)} ${bPts[i].y.toFixed(1)}, ${mx} ${my} `
  }
  d += `L 0 ${bPts[0].y.toFixed(1)} Z`
  wavePath.value = d

  // Sync internal spheres to fluid center
  const centerY = (topBase + bottomBase) / 2
  const norm = (centerY - TOP_BAND / 2) / ((BOT_START + H) / 2 - TOP_BAND / 2)
  innerShiftY.value = norm * 450

  if (!isReg) {
    drops.value = [
      { x: bPts[6].x, y: bPts[6].y + 18 + Math.sin(phase) * 4, r: 4, o: 0.85 * bottomMask },
      {
        x: bPts[13].x,
        y: bPts[13].y + 24 + Math.cos(phase * 0.9) * 5,
        r: 5.5,
        o: 0.9 * bottomMask,
      },
      { x: bPts[19].x, y: bPts[19].y + 16 + Math.sin(phase * 1.1) * 4, r: 4, o: 0.8 * bottomMask },
    ]
  } else {
    drops.value = [
      { x: tPts[6].x, y: tPts[6].y - 18 + Math.sin(phase) * 4, r: 4, o: 0.85 * topMask },
      { x: tPts[13].x, y: tPts[13].y - 24 + Math.cos(phase * 0.9) * 5, r: 5.5, o: 0.9 * topMask },
      { x: tPts[19].x, y: tPts[19].y - 16 + Math.sin(phase * 1.1) * 4, r: 4, o: 0.8 * topMask },
    ]
  }
}

function tick(now) {
  const dt = Math.min(0.022, (now - lastTime) / 1000)
  lastTime = now
  phase += dt * 2.0

  const topK = props.mode === 'login' ? 76 : 42
  const botK = props.mode === 'register' ? 76 : 42

  topVel += (-topK * (topBase - targetTop) - 12.0 * topVel) * dt
  topBase += topVel * dt

  bottomVel += (-botK * (bottomBase - targetBottom) - 12.0 * bottomVel) * dt
  bottomBase += bottomVel * dt

  updateSurface(topNodes, topVel, dt)
  updateSurface(bottomNodes, bottomVel, dt)

  build()
  rafId = requestAnimationFrame(tick)
}

watch(
  () => props.mode,
  (m) => {
    if (delayTimer) clearTimeout(delayTimer)

    if (m === 'register') {
      // Spill downward from top to bottom
      targetBottom = H
      injectSpill(bottomNodes, 1.5)
      delayTimer = setTimeout(() => {
        targetTop = BOT_START
        injectSpill(topNodes, 1.2)
      }, 110)
    } else {
      // Spill upward from bottom to top
      targetTop = 0
      injectSpill(topNodes, -1.5)
      delayTimer = setTimeout(() => {
        targetBottom = TOP_BAND
        injectSpill(bottomNodes, -1.2)
      }, 110)
    }
  },
)

onMounted(() => {
  injectSpill(bottomNodes, 0.8)
  rafId = requestAnimationFrame(tick)
})

onUnmounted(() => {
  if (delayTimer) clearTimeout(delayTimer)
  if (rafId) cancelAnimationFrame(rafId)
})
</script>

<style scoped lang="scss">
.liquid-mobile-root {
  position: absolute;
  inset: 0;
  pointer-events: none;
  z-index: 5;
}

.liquid-mobile-svg {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  pointer-events: none;
}

.liquid-mobile-copy {
  position: absolute;
  top: 0;
  left: 0;
  padding: 20px 22px;
  max-width: 72%;
  z-index: 6;
  pointer-events: none;
}

.logo-pill {
  width: 22px;
  height: 22px;
  border-radius: 6px;
  background: #181a17;
}

.m-heading {
  font-size: 1.25rem;
  line-height: 1.15;
  letter-spacing: -0.02em;
}

.m-sub {
  opacity: 0.74;
  line-height: 1.38;
}

.m-sphere-1 {
  animation: mBob 5.4s ease-in-out infinite;
}
.m-sphere-2 {
  animation: mBob 4.6s ease-in-out -1.7s infinite;
}

@keyframes mBob {
  0%,
  100% {
    transform: translateY(0);
  }
  50% {
    transform: translateY(-6px);
  }
}

.m-copy-enter-active,
.m-copy-leave-active {
  transition:
    opacity 0.2s ease,
    transform 0.25s cubic-bezier(0.22, 1, 0.36, 1);
}
.m-copy-enter-from {
  opacity: 0;
  transform: translateY(8px);
}
.m-copy-leave-to {
  opacity: 0;
  transform: translateY(-8px);
}
</style>
