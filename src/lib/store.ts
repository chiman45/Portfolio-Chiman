/**
 * Tiny mutable stores read inside render loops (no React re-renders).
 */

/** Last known pointer position in client pixels. `active` is false until a fine pointer moves. */
export const pointer = { x: 0, y: 0, active: false }

if (typeof window !== 'undefined') {
  pointer.x = window.innerWidth / 2
  pointer.y = window.innerHeight / 2
  window.addEventListener(
    'pointermove',
    (e) => {
      if (e.pointerType !== 'mouse') return
      pointer.x = e.clientX
      pointer.y = e.clientY
      pointer.active = true
    },
    { passive: true },
  )
}

/** Hero mech assembly amount: 1 = fully disassembled, 0 = assembled. Tweened by the Hero section. */
export const heroState = { explode: 1.25 }

/**
 * Whether the hero mech's armour is open (toggled by clicking the unit or its button).
 * A tiny external store so both the 3D scene and the DOM can read it.
 */
const armourListeners = new Set<() => void>()
export const armour = {
  open: false,
  toggle() {
    armour.open = !armour.open
    armourListeners.forEach((l) => l())
  },
  subscribe(listener: () => void) {
    armourListeners.add(listener)
    return () => {
      armourListeners.delete(listener)
    }
  },
  get: () => armour.open,
}

export function hasWebGL(): boolean {
  try {
    const c = document.createElement('canvas')
    return !!(c.getContext('webgl2') || c.getContext('webgl'))
  } catch {
    return false
  }
}
