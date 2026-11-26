import { useEventListener } from '@vueuse/core'

const DRAG_THRESHOLD_PX = 4
const PRIMARY_BUTTON = 0
const ONLY_PRIMARY_BUTTON_PRESSED = 1

interface WheelGesture {
  pointerId: number
  startY: number
  startScrollTop: number
}

export const useWheelDrag = (scroller: MaybeRefOrGetter<HTMLElement | null>, release: (scrollTop: number) => void) => {
  let gesture: WheelGesture | null = null
  let dragging = false
  let swallowsClick = false

  const grab = (element: HTMLElement, pointerId: number) => {
    dragging = true
    element.setPointerCapture(pointerId)
    element.style.scrollSnapType = 'none'
  }

  const start = (event: PointerEvent) => {
    const element = toValue(scroller)
    swallowsClick = false
    if (!element || event.pointerType === 'touch' || event.button !== PRIMARY_BUTTON) return
    gesture = { pointerId: event.pointerId, startY: event.clientY, startScrollTop: element.scrollTop }
  }

  const move = (event: PointerEvent) => {
    const element = toValue(scroller)
    if (!element || event.pointerId !== gesture?.pointerId || event.buttons !== ONLY_PRIMARY_BUTTON_PRESSED) return
    const distance = event.clientY - gesture.startY
    if (!dragging && Math.abs(distance) <= DRAG_THRESHOLD_PX) return
    if (!dragging) grab(element, event.pointerId)
    element.scrollTop = gesture.startScrollTop - distance
  }

  const end = (event: PointerEvent) => {
    const element = toValue(scroller)
    if (!element || event.pointerId !== gesture?.pointerId) return
    gesture = null
    if (!dragging) return
    dragging = false
    swallowsClick = true
    release(element.scrollTop)
    element.style.scrollSnapType = ''
  }

  const swallowClickAfterDrag = (event: MouseEvent) => {
    if (!swallowsClick) return
    swallowsClick = false
    event.stopPropagation()
  }

  useEventListener(window, 'pointermove', move)
  useEventListener(window, ['pointerup', 'pointercancel'], end)

  return { isDragging: () => dragging, start, swallowClickAfterDrag }
}
