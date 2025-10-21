/**
 * 효과음 발생 시점 가이드
 */

// ============================================
// App.jsx에 추가할 코드
// ============================================

// 1. Import 추가 (맨 위)
import { soundManager } from './utils/soundManager'
import { useStore } from './store/useStore'

// 2. soundEnabled 가져오기
const { soundEnabled } = useStore()


// ============================================
// 효과음 발생 위치
// ============================================

// 🎵 1. 색칠 시 (handleCanvasClick 함수 내부)
const handleCanvasClick = (e) => {
  // ... 색칠 로직 ...
  
  // ✅ 색칠 성공 후 추가
  if (soundEnabled) {
    soundManager.play('fill')
  }
}


// 🎉 2. 영역 완성 시 (floodFill 함수 완료 후)
const floodFill = (startX, startY, fillColor) => {
  // ... flood fill 로직 ...
  
  // ✅ 큰 영역(1000픽셀 이상) 완성 시
  if (pixelsFilled > 1000 && soundEnabled) {
    soundManager.play('complete')
  }
}


// 🎊 3. 100% 완성 시 (checkCompletion 또는 progress === 100)
if (progress === 100 && !showComplete) {
  setShowComplete(true)
  
  // ✅ 완성 효과음
  if (soundEnabled) {
    soundManager.play('finish')
  }
  
  // 폭죽...
}


// 🖱️ 4. 버튼 클릭 시
<button 
  onClick={() => {
    if (soundEnabled) soundManager.play('click')
    // 버튼 동작...
  }}
>
  버튼
</button>


// ⚠️ 5. 에러 시 (선 클릭 등)
if (isBlackLine) {
  console.log('🚫 선은 칠할 수 없어요!')
  
  // ✅ 에러 효과음
  if (soundEnabled) {
    soundManager.play('error')
  }
  return
}


// ============================================
// 사운드 ON/OFF 버튼 (플로팅 버튼에 추가)
// ============================================

const { soundEnabled, toggleSound } = useStore()

<button 
  className="float-btn sound-btn" 
  onClick={() => {
    const newState = toggleSound()
    toast(newState ? '🔊 효과음 켜짐' : '🔇 효과음 꺼짐')
  }}
  title={soundEnabled ? '효과음 끄기' : '효과음 켜기'}
>
  {soundEnabled ? '🔊' : '🔇'}
</button>


// ============================================
// 실제 예시 (handleCanvasClick 수정)
// ============================================

const handleCanvasClick = (e) => {
  if (mode !== 'fill') return
  
  const rect = canvasRef.current.getBoundingClientRect()
  const x = e.clientX - rect.left
  const y = e.clientY - rect.top
  
  const coords = getCanvasCoordinates(x, y)
  
  const ctx = canvasRef.current.getContext('2d')
  const imageData = ctx.getImageData(coords.x, coords.y, 1, 1)
  const pixel = imageData.data
  
  // 검은색 선 체크
  if (pixel[0] < 50 && pixel[1] < 50 && pixel[2] < 50) {
    console.log('🚫 선은 칠할 수 없어요!')
    
    // ⚠️ 에러 효과음
    if (soundEnabled) {
      soundManager.play('error')
    }
    return
  }
  
  // Flood Fill 실행
  saveToHistory()
  floodFill(Math.floor(coords.x), Math.floor(coords.y), selectedColor)
  
  // 🎵 색칠 효과음
  if (soundEnabled) {
    soundManager.play('fill')
  }
  
  // 진행도 체크
  setTimeout(() => {
    calculateProgress()
  }, 100)
}
