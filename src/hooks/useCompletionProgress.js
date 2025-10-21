import { useState, useEffect } from 'react'

/**
 * 완성도 계산 Hook
 */
export function useCompletionProgress(canvasRef) {
  const [progress, setProgress] = useState(0)
  const [coloredPixels, setColoredPixels] = useState(0)
  const [totalPixels, setTotalPixels] = useState(0)

  const calculateProgress = () => {
    if (!canvasRef.current) return

    const canvas = canvasRef.current
    const ctx = canvas.getContext('2d', { willReadFrequently: true })
    const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height)
    const pixels = imageData.data

    let colored = 0
    let total = 0

    for (let i = 0; i < pixels.length; i += 4) {
      const r = pixels[i]
      const g = pixels[i + 1]
      const b = pixels[i + 2]

      // 검은색 선은 제외
      if (r < 50 && g < 50 && b < 50) {
        continue
      }

      total++

      // 흰색이 아니면 색칠된 것
      if (!(r > 240 && g > 240 && b > 240)) {
        colored++
      }
    }

    setColoredPixels(colored)
    setTotalPixels(total)
    setProgress(total > 0 ? Math.round((colored / total) * 100) : 0)
  }

  return {
    progress,
    coloredPixels,
    totalPixels,
    calculateProgress
  }
}
