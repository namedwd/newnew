import { useState } from 'react'
import { generateRegionMap } from '../utils/regionMap'
import { supabase } from '../lib/supabase'
import { uploadRegionMapToNCP, getNCPRegionMapUrl } from '../lib/ncp'
import './AdminTools.css'

export default function AdminTools() {
  const [processing, setProcessing] = useState(false)
  const [log, setLog] = useState([])
  
  const addLog = (message) => {
    setLog(prev => [...prev, `${new Date().toLocaleTimeString()}: ${message}`])
  }

  const processAllImages = async () => {
    setProcessing(true)
    setLog([])
    addLog('📥 이미지 목록 불러오는 중...')
    
    try {
      // DB에서 모든 이미지 가져오기
      const { data: images, error } = await supabase
        .from('coloring_images')
        .select('id, title, file_url')
        .is('region_map_url', null) // Region Map 없는 것만
      
      if (error) throw error
      
      addLog(`✅ ${images.length}개 이미지 발견`)
      
      for (let i = 0; i < images.length; i++) {
        const img = images[i]
        addLog(`🔄 [${i+1}/${images.length}] ${img.title} 처리 중...`)
        
        try {
          // Region Map 생성
          const result = await generateRegionMap(img.file_url)
          addLog(`  └─ ${result.regions.length}개 영역 발견`)
          
          // NCP에 업로드
          const ncpUrl = await uploadRegionMapToNCP(img.id, result.regionMap)
          addLog(`  └─ NCP 업로드 완료`)
          
          // DB에 URL 저장
          await supabase
            .from('coloring_images')
            .update({ 
              region_map_url: ncpUrl,
              region_count: result.regions.length,
              width: result.width,
              height: result.height,
              use_region_map: true
            })
            .eq('id', img.id)
          
          addLog(`  └─ ✅ 완료!`)
          
        } catch (err) {
          addLog(`  └─ ❌ 실패: ${err.message}`)
        }
      }
      
      addLog('🎉 모든 이미지 처리 완료!')
      
    } catch (error) {
      addLog(`❌ 오류: ${error.message}`)
    } finally {
      setProcessing(false)
    }
  }

  return (
    <div className="admin-tools">
      <div className="admin-header">
        <h1>🛠️ 관리자 도구</h1>
        <p>이미지를 Region Map으로 전처리합니다</p>
      </div>

      <div className="admin-actions">
        <button 
          className="btn-process"
          onClick={processAllImages}
          disabled={processing}
        >
          {processing ? '⏳ 처리 중...' : '🚀 모든 이미지 전처리'}
        </button>
      </div>

      <div className="admin-log">
        <h3>처리 로그</h3>
        <div className="log-content">
          {log.length === 0 && <p className="log-empty">로그가 비어있습니다</p>}
          {log.map((msg, i) => (
            <div key={i} className="log-item">{msg}</div>
          ))}
        </div>
      </div>

      <div className="admin-info">
        <h3>ℹ️ Region Map이란?</h3>
        <ul>
          <li>각 영역에 고유 ID를 부여한 맵</li>
          <li>클릭 시 Flood Fill 대신 즉시 색칠</li>
          <li>성능: 100-500ms → 10ms (50배 빠름!)</li>
          <li>파일 크기: 600x600 = 360KB</li>
        </ul>
      </div>
    </div>
  )
}
