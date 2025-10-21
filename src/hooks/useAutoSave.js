import { useEffect, useRef, useCallback } from 'react'
import { saveProgress } from '../lib/supabase'

/**
 * 최적화된 자동 저장 Hook
 * - 색칠 후 5초 대기 후 저장 (디바운스)
 * - 페이지 나갈 때 저장
 * - 변경사항 없으면 스킵
 */
export function useAutoSave(imageId, getProgressData) {
  const lastSaveRef = useRef(null)
  const debounceTimerRef = useRef(null)
  const backupTimerRef = useRef(null)
  
  const doSave = useCallback(async () => {
    if (!imageId) return false
    
    try {
      const progressData = getProgressData()
      
      // progressData 유효성 체크
      if (!progressData || !progressData.canvas) {
        return false
      }
      
      // 데이터 변경 확인
      const currentData = JSON.stringify(progressData)
      if (currentData === lastSaveRef.current) {
        return false // 변경사항 없음
      }
      
      console.log('💾 자동 저장 중...', progressData.progress + '%')
      const success = await saveProgress(imageId, progressData)
      
      if (success) {
        lastSaveRef.current = currentData
        console.log('✅ 저장 완료!')
        return true
      }
      return false
    } catch (error) {
      console.error('❌ 자동 저장 실패:', error)
      return false
    }
  }, [imageId, getProgressData])
  
  // 백업 저장 (2분마다 - 안전망)
  useEffect(() => {
    if (!imageId) return
    
    backupTimerRef.current = setInterval(() => {
      doSave()
    }, 120000) // 2분
    
    return () => {
      if (backupTimerRef.current) {
        clearInterval(backupTimerRef.current)
      }
    }
  }, [imageId, doSave])
  
  // 페이지 이탈 시 저장
  useEffect(() => {
    const handleBeforeUnload = (e) => {
      doSave()
    }
    
    const handleVisibilityChange = () => {
      if (document.hidden) {
        doSave()
      }
    }
    
    window.addEventListener('beforeunload', handleBeforeUnload)
    document.addEventListener('visibilitychange', handleVisibilityChange)
    
    return () => {
      window.removeEventListener('beforeunload', handleBeforeUnload)
      document.removeEventListener('visibilitychange', handleVisibilityChange)
      // 마지막 저장
      doSave()
    }
  }, [doSave])
  
  // 디바운스 저장 (색칠 후 5초 대기)
  const debouncedSave = useCallback(() => {
    if (debounceTimerRef.current) {
      clearTimeout(debounceTimerRef.current)
    }
    
    debounceTimerRef.current = setTimeout(() => {
      doSave()
    }, 5000) // 5초 대기
  }, [doSave])
  
  return { 
    manualSave: doSave,
    debouncedSave 
  }
}
