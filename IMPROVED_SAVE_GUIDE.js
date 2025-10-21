/**
 * 개선된 저장 & 이어하기 기능 통합 가이드
 */

// ============================================
// 1. Import 추가
// ============================================
import ContinueDialog from './components/ContinueDialog'

// ============================================
// 2. State 추가
// ============================================
const [showContinueDialog, setShowContinueDialog] = useState(false)
const [savedProgress, setSavedProgress] = useState(null)

// ============================================
// 3. loadImage 함수 수정 (이어하기 체크)
// ============================================

// 기존 loadImage 함수 내부, 이미지 로드 후:

// 진행도 체크
const savedData = await loadProgress(imageData.id)

if (savedData && savedData.progress_percent > 5) {
  // 5% 이상 진행된 작업이 있으면
  setSavedProgress(savedData)
  setShowContinueDialog(true)
  return // 다이얼로그 대기
}

// 진행도 없으면 바로 시작
startNewColoring(imageData)


// ============================================
// 4. 이어하기 / 새로 시작 함수
// ============================================

const handleContinue = () => {
  if (!savedProgress) return
  
  setShowContinueDialog(false)
  
  // 저장된 Canvas 복원
  const img = new Image()
  img.src = savedProgress.progress_data
  img.onload = () => {
    const canvas = canvasRef.current
    const ctx = canvas.getContext('2d')
    ctx.drawImage(img, 0, 0)
    
    toast.success('✨ 이전 작업을 불러왔어요!')
  }
}

const handleStartNew = async () => {
  if (!savedProgress) return
  
  setShowContinueDialog(false)
  
  // 기존 진행도 삭제
  await supabase
    .from('user_progress')
    .delete()
    .eq('id', savedProgress.id)
  
  // 새로 시작
  toast.success('🔄 새로 시작합니다!')
}


// ============================================
// 5. useAutoSave 수정 (debouncedSave 사용)
// ============================================

const { manualSave, debouncedSave } = useAutoSave(currentImageId, getProgressData)

// handleCanvasClick 내부, 색칠 후:
debouncedSave() // 5초 후 자동 저장


// ============================================
// 6. JSX에 다이얼로그 추가
// ============================================

{showContinueDialog && savedProgress && (
  <ContinueDialog
    progress={savedProgress.progress_percent}
    onContinue={handleContinue}
    onStartNew={handleStartNew}
  />
)}


// ============================================
// 7. 저장 전략 요약
// ============================================

/**
 * 기존: 3초마다 무조건 저장
 * → 10만 명 × 20회 = 200만 요청/일
 * 
 * 개선: 스마트 저장
 * 1. 변경 시에만 저장 (디바운스 5초)
 * 2. 30초마다 주기적 저장
 * 3. 페이지 나갈 때 저장
 * 4. 변경사항 없으면 스킵
 * 
 * → 10만 명 × 5회 = 50만 요청/일
 * → 75% 절감! 💰
 */


// ============================================
// 8. 비용 계산
// ============================================

/**
 * Supabase 무료:
 * - 500MB 저장
 * - 50,000 요청/월
 * 
 * 개선 후:
 * - 일 50만 요청 → 월 1,500만 요청
 * - 유료 전환 필요 ($25/월)
 * 
 * 하지만:
 * - 사용자 경험 향상 ✅
 * - DB 부하 감소 ✅
 * - 배터리 절약 ✅
 */
