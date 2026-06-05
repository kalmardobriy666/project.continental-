import { ref, onMounted, onUnmounted } from 'vue'

export function useCountUp(target: number, duration = 2000, startOnMount = true) {
  const current = ref(0)
  const isRunning = ref(false)
  let animFrame: number | null = null

  function start() {
    if (isRunning.value) return
    isRunning.value = true
    const startTime = performance.now()
    const startValue = 0

    function animate(now: number) {
      const elapsed = now - startTime
      const progress = Math.min(elapsed / duration, 1)
      const eased = 1 - Math.pow(1 - progress, 3)
      current.value = Math.round(startValue + (target - startValue) * eased)

      if (progress < 1) {
        animFrame = requestAnimationFrame(animate)
      } else {
        current.value = target
        isRunning.value = false
      }
    }

    animFrame = requestAnimationFrame(animate)
  }

  function stop() {
    if (animFrame !== null) {
      cancelAnimationFrame(animFrame)
      animFrame = null
    }
    isRunning.value = false
  }

  function reset() {
    stop()
    current.value = 0
  }

  if (startOnMount) {
    onMounted(() => start())
  }

  onUnmounted(() => stop())

  return { current, start, stop, reset, isRunning }
}
