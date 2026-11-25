import { useEventListener, useResizeObserver } from '@vueuse/core'

export interface FontSizeFit {
  size: number
  overflows: boolean
}

export const fontSizeCssOf = (size: number) => `calc(${size} * var(--tv-h))`

const overflows = (box: HTMLElement) => box.scrollHeight > box.clientHeight || box.scrollWidth > box.clientWidth

const overflowsAt = (box: HTMLElement, size: number) => {
  box.style.fontSize = fontSizeCssOf(size)
  box.style.overflow = 'hidden'
  const result = overflows(box)
  box.style.overflow = ''
  return result
}

const sameFit = (first: FontSizeFit, second: FontSizeFit) => first.size === second.size && first.overflows === second.overflows

export const useFittedFontSize = (
  box: MaybeRefOrGetter<HTMLElement | null>,
  content: () => unknown,
  chosenSize: () => number | null
) => {
  const fit = shallowRef<FontSizeFit>({ size: chosenSize() ?? WORKOUT_FONT_SIZE_RANGE.min, overflows: false })

  const refit = () => {
    const element = toValue(box)
    if (!element) return
    const size = chosenSize() ?? largestFittingSize(WORKOUT_FONT_SIZE_RANGE, candidate => !overflowsAt(element, candidate))
    const fitted = { size, overflows: overflowsAt(element, size) }
    if (!sameFit(fitted, fit.value)) fit.value = fitted
  }

  watch([() => JSON.stringify(content()), chosenSize], refit, { flush: 'post' })
  useResizeObserver(box, refit)
  useEventListener(document.fonts, 'loadingdone', refit)
  onMounted(() => document.fonts.ready.then(refit))

  return fit
}
