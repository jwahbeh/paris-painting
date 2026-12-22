import type { Register, ThemeMessageRule, ThemeSetArgs } from 'claude-code'

import { makeColors } from './make-colors.js'

// Paris as a swirling oil painting: one dark look, whatever mode the app is in.
const { theme, problems } = makeColors({
  label: 'Paris Painting',
  only: 'dark',
  roles: { accent: '#5b83ff', danger: '#f0485a', success: '#4fd19a', warning: '#ffc861', pro: '#c08bff' },
  dark: {
    gray: {
      anchors: {
        'surface-0': '#1a1538',
        'surface-1': '#201a42',
        'surface-2': '#26204b',
        'surface-3': '#2b2453',
        'text-primary': '#fff6ee',
        'text-secondary': '#ddd0ea',
        'text-muted': '#b9abd2',
      },
    },
  },
})

const BASE: ThemeSetArgs = {
  colors: theme,
  overrideColorScheme: 'dark',
  backdrop: { scene: 'painting', glass: { blur: 16, tint: '#1a1538', opacity: 0.78 } },
}

const PAINT: ThemeMessageRule = {
  color: '#ffffff',
  borderColor: '#ffe2a0',
  borderWidth: 2,
  radius: [26, 14, 6, 20],
  paddingX: 16,
  paddingY: 10,
  shadow: { x: 0, y: 3, blur: 12, color: '#0c0a2a88' },
}

const LOOK: ThemeSetArgs = {
  ...BASE,
  style: {
    Heading: { color: '#ffd37a', fontFamily: ['serif'], fontWeight: 'bold', italic: true },
    // A dab of a different paint for each message.
    UserMessage: [
      { ...PAINT, backgroundColor: '#2a50c8', fill: { gradient: { stops: ['#2444b8', '#3f62dd'], angle: 110 } }, rotate: -0.6 },
      { ...PAINT, backgroundColor: '#b02a5b', fill: { gradient: { stops: ['#9c2560', '#c43a5c'], angle: 110 } }, rotate: 0.6 },
      { ...PAINT, backgroundColor: '#6a3bb0', fill: { gradient: { stops: ['#5a34a6', '#8a48bd'], angle: 110 } }, rotate: -0.4 },
    ],
    AssistantMessage: {
      color: '#fff6ee',
      backgroundColor: '#201a42f2',
      borderColor: '#d9a85a',
      borderWidth: 1,
      radius: 16,
      paddingX: 16,
      paddingY: 12,
    },
    ToolUse: { color: '#ffc2cf', backgroundColor: '#201a42ee', radius: 8, paddingX: 10 },
  },
}

const QUAY = 800

// Short dabs of paint over a box, all one color.
const dabs = (count: number, seed: number, [x, y, w, h]: readonly [number, number, number, number], dx: number, dy: number): string =>
  Array.from({ length: count }, (_, i) => `M${x + ((i * i * 31 + i * 197 + seed) % w)} ${y + ((i * i * 17 + i * 89 + seed * 3) % h)}q${dx / 2} ${dy / 2 - 3} ${dx} ${dy}`).join('')

// Haussmann buildings: x, columns of windows, floors, wall color.
const HOUSES = (
  [
    [-20, 4, 4, '#e9b9a6'], [160, 5, 5, '#f2cbb0'], [380, 4, 4, '#e3aca6'], [560, 5, 3, '#efc3ae'], [780, 4, 3, '#e2aaa8'],
    [1290, 4, 4, '#efc3ae'], [1470, 5, 5, '#e3aca6'],
  ] as const
)
  .map(([x, cols, floors, wall], b) => {
    const w = cols * 40 + 20
    const top = QUAY - floors * 56 - 20
    const wallBox = [x + 8, top + 12, w - 16, QUAY - top - 40] as const
    let lit = ''
    let dim = ''
    let rails = ''
    let dormers = ''
    for (let c = 0; c < cols; c++) {
      const wx = x + 20 + c * 40
      dormers += `M${wx} ${top - 14}v-20q10-12 20 0v20z`
      for (let f = 0; f < floors; f++) {
        const wy = top + 14 + f * 56
        const pane = `M${wx} ${wy + 32}v-28q10-8 20 0v28z`
        if ((c * 5 + f * 3 + b * 7) % 4 < 2) lit += pane
        else dim += pane
        rails += `M${wx - 4} ${wy + 26}h28M${wx - 4} ${wy + 33}h28`
      }
    }
    return `<path fill="#4d4a86" d="M${x} ${top}L${x + 12} ${top - 54}H${x + w - 12}L${x + w} ${top}z"/><path fill="#b5665f" d="M${x + 26} ${top - 54}v-22h12v22zM${x + w - 46} ${top - 54}v-28h12v28z"/><path fill="${wall}" d="M${x} ${QUAY}V${top}h${w}V${QUAY}z"/><g fill="none" stroke-width="7" stroke-linecap="round"><path stroke="#fff0dd" stroke-opacity=".5" d="${dabs(16, b * 29 + 5, wallBox, 2, 20)}"/><path stroke="#c9788f" stroke-opacity=".5" d="${dabs(16, b * 41 + 17, wallBox, -2, 20)}"/></g><path fill="#fff0dd" d="M${x - 4} ${top - 5}h${w + 8}v8h-${w + 8}z"/><path fill="#ffdf8c" d="${dormers}${lit}"/><path fill="#6d5f9a" d="${dim}"/><path fill="none" stroke="#3a2f63" stroke-width="2" d="${rails}"/>`
  })
  .join('')

// The tower is drawn around its own middle, 640 tall, standing at y 0.
const half = (h: number): number => 118 * Math.exp(-h / 150) + 5
const leg = (side: number): string =>
  Array.from({ length: 21 }, (_, i) => `${i === 0 ? 'M' : 'L'}${(side * half(i * 28)).toFixed(1)} ${-i * 28}`).join('')
const LATTICE = Array.from({ length: 20 }, (_, i) => {
  const [a, b] = [half(i * 28), half((i + 1) * 28)]
  const [y, z] = [-i * 28, -(i + 1) * 28]
  // The feet stand apart, so the lowest rows cross within each leg.
  return i < 4
    ? [-1, 1].map(s => `M${(s * a).toFixed(1)} ${y}L${(s * b * 0.55).toFixed(1)} ${z}M${(s * a * 0.6).toFixed(1)} ${y}L${(s * b).toFixed(1)} ${z}`).join('')
    : `M${(-a).toFixed(1)} ${y}L${b.toFixed(1)} ${z}M${a.toFixed(1)} ${y}L${(-b).toFixed(1)} ${z}`
}).join('')
const SPARKS = [0, 1, 2, 3]
  .map(k => {
    const d = Array.from({ length: 14 }, (_, n) => {
      const i = n * 4 + k
      const h = 20 + ((i * 131) % 540)
      const x = half(h) * (((i * 67) % 19) / 9.5 - 1) * 0.9
      return h < 125 && Math.abs(x) < half(h) * 0.55 ? '' : `M${x.toFixed(1)} ${-h - 8}l2 6 6 2-6 2-2 6-2-6-6-2 6-2z`
    }).join('')
    return `<path class="k${k}" d="${d}"/>`
  })
  .join('')

// The outline up the right side and back down the left.
const BODY = [1, -1]
  .map(side => Array.from({ length: 21 }, (_, i) => (side > 0 ? i : 20 - i)).map(i => `L${(side * half(i * 28)).toFixed(1)} ${-i * 28}`).join(''))
  .join('')

const TOWER = `<path fill="#8a4b3c" fill-opacity=".55" d="M-72 0Q-60-88 0-92Q60-88 72 0${BODY}z"/>
<g fill="none" stroke="#ffbf63" stroke-linejoin="round"><path stroke-width="5" d="${leg(-1)}${leg(1)}"/><path stroke-width="2" d="${LATTICE}"/><path stroke-width="4" d="M-72 0Q-60-88 0-92Q60-88 72 0M0-560V-640"/></g>
<path fill="#ffd791" d="M-70-130H70V-112H-70zM-38-268H38V-254H-38zM-14-560H14V-546H-14z"/><g fill="#fffbe6">${SPARKS}</g>`

const balloon = (a: string, b: string, c: string): string =>
  `<path fill="${a}" d="M0-70C-70-70-70 10-14 50H14C70 10 70-70 0-70z"/><path fill="${b}" d="M0-70C-46-70-42 10-9 50H9C42 10 46-70 0-70z"/><path fill="${c}" d="M0-70C-20-70-18 10-4 50H4C18 10 20-70 0-70z"/><path stroke="#5a3a35" stroke-width="2" d="M-12 50L-9 70M12 50L9 70"/><path fill="#a8693f" d="M-11 70H11L9 86H-9z"/>`

const AWNING = Array.from({ length: 10 }, (_, i) => `<path fill="${i % 2 ? '#fff6ee' : '#e23b50'}" d="M${i * 26 + 10} 0h26l${i < 5 ? -2 : 2} 44q-13 16-26 0z"/>`).join('')

// Swirls in the sky: x, y, size, colors from the middle out.
const SWIRLS = [
  [1370, 165, 118, ['#fff3b8', '#ffe07a', '#ffc24d', '#ffe9a6', '#ff9f6b', '#a9c8ff']],
  [760, 190, 128, ['#dff0ff', '#8fc3ff', '#5b8cf0', '#ffd9a0', '#7fa9ff', '#b79cff']],
  [330, 215, 100, ['#ffe9a6', '#9fd0ff', '#6c8ff2', '#ffb3c8', '#8a7bea', '#a9c8ff']],
  [110, 90, 48, ['#fff3b8', '#ffd76a', '#a9c8ff']],
  [545, 75, 44, ['#fff3b8', '#ffd76a', '#a9c8ff']],
  [1010, 95, 46, ['#fff3b8', '#ffd76a', '#a9c8ff']],
  [1540, 330, 42, ['#fff3b8', '#ffd76a', '#ffb3c8']],
  [560, 370, 38, ['#fff3b8', '#ffd76a', '#ffb3c8']],
] as const

// Rings of dashes; pathLength makes every ring loop on a whole dash.
const RINGS = SWIRLS.map(([x, y, size, colors], s) => {
  const count = colors.length
  const rings = colors
    .map((c, i) => {
      const r = Math.round((size * (i + 0.9)) / count)
      return `<ellipse class="${(i + s) % 2 ? 'spin' : 'spin slow'}" rx="${r}" ry="${Math.round(r * 0.88)}" transform="rotate(${i * 40 + s * 25})" pathLength="${6 * (i + 3)}" stroke="${c}" stroke-width="${Math.max(5, Math.round(size / count) - 5)}"/>`
    })
    .join('')
  return `<g transform="translate(${x} ${y})">${rings}<circle r="${Math.round(size * 0.1) + 3}" fill="#fffbe0" stroke="none"/></g>`
}).join('')

// Wind: lines that follow a flow, bend round the swirls and stop at their edge.
const SKY = ['#4668d8', '#6f7fe8', '#8d6fdc', '#b77fdc', '#e68bc0', '#ff9fae', '#ffb98f', '#ffd592'] as const
const WIND = (() => {
  const paths = SKY.map(() => '')
  for (let row = 0; row < 27; row++) {
    for (let part = 0; part < 5; part++) {
      let x = part * 340 - 60 + ((row * 97) % 150)
      let y = 12 + row * 23
      const band = Math.min(SKY.length - 1, Math.max(0, Math.floor(y / 78) + ((row * 5 + part * 3) % 3) - 1))
      let line = ''
      for (let step = 0; step < 15; step++) {
        let dx = 1
        let dy = 0.42 * Math.sin(x / 130 + y / 90)
        let inside = false
        for (const [sx, sy, size] of SWIRLS) {
          const [ox, oy] = [x - sx, y - sy]
          const d = Math.hypot(ox, oy)
          if (d < size) inside = true
          else if (d < size * 2) {
            const pull = 2 * (2 - d / size) * (oy < 0 ? 1 : -1)
            dx += (-oy / d) * pull
            dy += (ox / d) * pull
          }
        }
        if (inside) break
        line += `${step ? 'L' : 'M'}${Math.round(x)} ${Math.round(y)}`
        const n = Math.hypot(dx, dy) || 1
        x += (dx / n) * 22
        y += (dy / n) * 22
      }
      if (line.includes('L')) paths[band] += line
    }
  }
  return paths.map((d, i) => `<path class="${i % 2 ? 'wind' : 'wind calm'}" stroke="${SKY[i]}" d="${d}"/>`).join('')
})()

const WATER = (['#3f4fc4', '#7d5fd0', '#c874c4', '#ff9fae', '#5f8cf0'] as const)
  .map((c, i) => {
    const lines = Array.from({ length: 8 }, (_, n) => {
      const y = QUAY + 30 + ((n * 5 + i) * 23) % 168
      return `M${-80 + ((n * 61) % 80)} ${y}${Array.from({ length: 9 }, (_, k) => `q50 ${k % 2 ? 9 : -9} 100 0t100 0`).join('')}`
    }).join('')
    return `<path class="${i % 2 ? 'wind' : 'wind back'}" stroke="${c}" d="${lines}"/>`
  })
  .join('')

// Broken light on the river, under each lamp and the tower: x, width, color.
const LIGHT = (
  [[1130, 120, '#ffd76a'], [1130, 60, '#fff3b8'], [240, 80, '#ffc861'], [390, 70, '#ff8f8f'], [590, 36, '#fff0bf'], [1510, 60, '#ffc861'], [820, 50, '#ffd76a']] as const
)
  .map(([x, w, c], i) => {
    const d = Array.from({ length: 9 }, (_, n) => {
      const wide = Math.round(w * (1 - n * 0.07) * (n % 2 ? 0.7 : 1))
      return `M${x - wide / 2 + (n % 3) * 6 - 6} ${QUAY + 32 + n * 19 + (i % 2) * 8}h${wide}`
    }).join('')
    return `<path class="wet w${i % 2}" stroke="${c}" d="${d}"/>`
  })
  .join('')

// Two sheets of petals, one above the other, so that the fall loops.
const petals = (count: number, seed: number): string => {
  const sheet = (top: number) =>
    Array.from({ length: count }, (_, i) => `M${(i * 283 + seed) % 1600} ${((i * 367 + seed) % 1000) + top}q10-12 18 0q-6 12-18 0z`).join('')
  return sheet(0) + sheet(-1000)
}

const SCENE = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1600 1000" preserveAspectRatio="xMidYMid slice">
<style>
.wind{stroke-dasharray:30 14;animation:flow 14s linear infinite}
.calm{animation-duration:21s}
.back{animation-direction:reverse}
.spin{stroke-dasharray:4.2 1.8;animation:turn 5s linear infinite}
.slow{animation-duration:8s}
.k0,.k1,.k2,.k3{animation:spark 3.2s ease-in-out infinite}
.k1{animation-delay:-.8s}.k2{animation-delay:-1.6s}.k3{animation-delay:-2.4s}
.beam{animation:sweep 18s ease-in-out infinite}
.f1{animation:fly 75s linear -30s infinite}
.f2{animation:fly 110s linear -60s infinite}
.bob{animation:bob 7s ease-in-out infinite}
.boat{animation:sail 60s linear -22s infinite}
.birds{animation:fly 48s linear -20s infinite}
.p1{animation:fall 26s linear infinite}
.p2{animation:fall 38s linear infinite}
.sway{animation:sway 8s ease-in-out infinite}
.wet{animation:sway 6s ease-in-out infinite}
.w1{animation-delay:-3s}
@keyframes flow{to{stroke-dashoffset:-308}}
@keyframes turn{to{stroke-dashoffset:-6}}
@keyframes spark{50%{opacity:.1}}
@keyframes sweep{0%,100%{transform:rotate(-24deg)}50%{transform:rotate(28deg)}}
@keyframes fly{from{transform:translateX(-900px)}to{transform:translateX(1500px)}}
@keyframes bob{50%{transform:translateY(-26px)}}
@keyframes sail{from{transform:translateX(1100px)}to{transform:translateX(-1300px)}}
@keyframes fall{to{transform:translateY(1000px)}}
@keyframes sway{50%{transform:translateX(22px)}}
</style>
<defs>
<linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1f2c86"/><stop offset=".35" stop-color="#5a4bb4"/><stop offset=".62" stop-color="#d66fa8"/><stop offset=".85" stop-color="#ffb07a"/></linearGradient>
<linearGradient id="seine" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#6a4fb4"/><stop offset="1" stop-color="#1c2468"/></linearGradient>
<linearGradient id="ray" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#fff3b8" stop-opacity=".6"/><stop offset="1" stop-color="#fff3b8" stop-opacity="0"/></linearGradient>
</defs>
<rect width="1600" height="${QUAY}" fill="url(#sky)"/>
<g fill="none" stroke-width="10" stroke-linecap="round" stroke-linejoin="round" opacity=".8">${WIND}</g>
<g fill="none" stroke-linecap="round">${RINGS}</g>
<g transform="translate(760 330)" fill="none" stroke="#2a2150" stroke-width="4" stroke-linecap="round"><path class="birds" d="M0 0q9-12 18 0q9-12 18 0M52 24q8-10 16 0q8-10 16 0M-40 30q8-10 16 0q8-10 16 0M20 48q7-9 14 0q7-9 14 0"/></g>
<g transform="translate(560 300)"><g class="f1"><g class="bob">${balloon('#2b52d6', '#fff6ee', '#e23b50')}</g></g></g>
<g transform="translate(900 420)"><g class="f2"><g class="bob"><g transform="scale(.6)">${balloon('#ffc861', '#ff7f9e', '#fff6ee')}</g></g></g></g>
<path fill="#6a4aa0" d="M0 ${QUAY}V640Q200 590 420 640T860 640T1240 630T1600 620V${QUAY}z"/>
<g fill="none" stroke-width="8" stroke-linecap="round"><path stroke="#9a6cc4" d="${dabs(60, 11, [0, 660, 1600, 130], 34, -5)}"/><path stroke="#4d3f94" d="${dabs(60, 47, [0, 660, 1600, 130], 34, -5)}"/></g>
<g transform="translate(1130 ${QUAY - 610})"><g class="beam"><path fill="url(#ray)" d="M0-5L560-66V66L0 5z"/></g></g>
<g stroke="#2f2560" stroke-width="3" stroke-linejoin="round">${HOUSES}</g>
<g transform="translate(1130 ${QUAY})">${TOWER}</g>
<g transform="translate(175 ${QUAY - 118})"><path fill="#1f3a8a" stroke="#2f2560" stroke-width="3" d="M0-34H280V118H0z"/><path fill="#ffe2a0" d="M18 34H112V104H18zM168 34H262V104H168zM124 34H156V118H124z"/><path stroke="#1f3a8a" stroke-width="4" d="M65 34V104M215 34V104"/>${AWNING}<text x="140" y="-9" font-family="Didot, Georgia, serif" font-size="24" font-weight="700" letter-spacing="2" text-anchor="middle" fill="#ffd98a">CAFÉ DE PARIS</text></g>
<g fill="none" stroke="#2a2150" stroke-width="7" stroke-linecap="round"><path d="M590 ${QUAY}V${QUAY - 150}M572 ${QUAY - 2}H608M480 ${QUAY}V${QUAY - 40}M462 ${QUAY - 40}H498"/></g>
<g transform="translate(590 ${QUAY - 168})" fill="none" stroke-width="7" stroke-linecap="round"><ellipse class="spin slow" rx="46" ry="42" pathLength="36" stroke="#ffc24d"/><ellipse class="spin" rx="32" ry="29" pathLength="24" stroke="#ffe07a"/><circle r="18" fill="#fffbe0" stroke="#2a2150" stroke-width="4"/></g>
<rect y="${QUAY}" width="1600" height="200" fill="url(#seine)"/>
<g fill="none" stroke-width="9" stroke-linecap="round" opacity=".75">${WATER}</g>
<g fill="none" stroke-width="7" stroke-linecap="round" opacity=".85">${LIGHT}</g>
<path fill="#e0a48c" stroke="#2f2560" stroke-width="3" d="M-5 ${QUAY}H1605V${QUAY + 18}H-5z"/>
<g transform="translate(900 ${QUAY + 74})"><g class="boat"><path fill="#fff6ee" stroke="#2f2560" stroke-width="3" d="M-104-34H84V-6H-104z"/><path fill="#ffdf8c" d="M-94-27h22v15h-22zM-62-27h22v15h-22zM-30-27h22v15h-22zM2-27h22v15h-22zM34-27h22v15h-22z"/><path fill="#e23b50" stroke="#2f2560" stroke-width="3" d="M-112-42H92V-33H-112z"/><path fill="#2444b8" stroke="#2f2560" stroke-width="3" d="M-150-8H132Q124 24 96 26H-108Q-140 22-150-8z"/><path stroke="#fff6ee" stroke-width="4" d="M-138 6H122"/></g></g>
<g class="sway"><path class="p1" fill="#ffb3cf" d="${petals(13, 70)}"/></g>
<path class="p2" fill="#ffd9e4" opacity=".8" d="${petals(11, 190)}"/>
</svg>`

export const register: Register = on => {
  on('session.start', async ($, e, next) => {
    const unpainted = problems.find(line => line.startsWith("Desktop won't paint"))
    if (unpainted !== undefined) {
      $.ui.toast(unpainted)
    }

    try {
      await $.theme.set(LOOK)
    } catch (error) {
      // A build without message styling still gets the colors and the scene.
      $.ui.log(String(error))
      await $.theme.set(BASE)
    }

    return next(e)
  })

  on('ui.render', { component: 'Backdrop' }, ($, e, next) => {
    if (e.props.scene !== 'painting' || (e.surface !== 'desktop' && e.surface !== 'mobile')) {
      return next(e)
    }
    const { Svg } = $.ui.resolve(e)

    return <Svg source={SCENE} alt="Paris as a swirling oil painting, with the Eiffel Tower sparkling" isInteractive />
  })
}
