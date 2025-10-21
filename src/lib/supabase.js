import { createClient } from '@supabase/supabase-js'

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY

if (!supabaseUrl || !supabaseAnonKey) {
  throw new Error('Supabase 환경변수가 설정되지 않았습니다!')
}

export const supabase = createClient(supabaseUrl, supabaseAnonKey)

// 사용자 ID 가져오기 (토스 앱 or 세션)
export function getUserId() {
  // TODO: 토스 앱인토스에서는 토스 SDK로 user_id 가져오기
  // if (window.Toss) {
  //   return window.Toss.getUserId()
  // }
  
  // 웹 환경: localStorage에서 세션 ID
  let sessionId = localStorage.getItem('coloring_session_id')
  if (!sessionId) {
    sessionId = crypto.randomUUID()
    localStorage.setItem('coloring_session_id', sessionId)
  }
  return { type: 'session', id: sessionId }
}

// 진행도 저장
export async function saveProgress(imageId, progressData) {
  const userId = getUserId()
  
  const data = {
    image_id: imageId,
    progress_data: progressData.canvas,
    progress_percent: progressData.progress,
    colors_used: progressData.colors || [],
    time_spent: progressData.timeSpent || 0,
    last_updated: new Date().toISOString()
  }
  
  if (userId.type === 'user') {
    data.user_id = userId.id
    data.session_id = null
  } else {
    data.user_id = null
    data.session_id = userId.id
  }
  
  // 먼저 기존 데이터 확인
  const existing = await loadProgress(imageId)
  
  if (existing) {
    // 업데이트
    const { error } = await supabase
      .from('user_progress')
      .update(data)
      .eq('id', existing.id)
    
    if (error) {
      console.error('진행도 업데이트 실패:', error)
      return false
    }
  } else {
    // 새로 생성
    const { error } = await supabase
      .from('user_progress')
      .insert(data)
    
    if (error) {
      console.error('진행도 생성 실패:', error)
      return false
    }
  }
  
  return true
}

// 진행도 불러오기
export async function loadProgress(imageId) {
  const userId = getUserId()
  
  let query = supabase
    .from('user_progress')
    .select('*')
    .eq('image_id', imageId)
  
  if (userId.type === 'user') {
    query = query.eq('user_id', userId.id)
  } else {
    query = query.eq('session_id', userId.id)
  }
  
  const { data, error } = await query.maybeSingle() // single 대신 maybeSingle!
  
  if (error) {
    console.log('저장된 진행도 없음:', error.message)
    return null
  }
  
  return data
}

// 이미지 목록 가져오기
export async function getImages(options = {}) {
  const { category, limit = 20, offset = 0 } = options
  
  let query = supabase
    .from('coloring_images')
    .select('*, categories(name, display_name, icon)')
    .order('created_at', { ascending: false })
    .range(offset, offset + limit - 1)
  
  if (category) {
    query = query.eq('category_id', category)
  }
  
  const { data, error } = await query
  
  if (error) {
    console.error('이미지 불러오기 실패:', error)
    return []
  }
  
  return data
}

// 카테고리 목록 가져오기
export async function getCategories() {
  const { data, error } = await supabase
    .from('categories')
    .select('*')
    .eq('is_active', true)
    .order('order_index')
  
  if (error) {
    console.error('카테고리 불러오기 실패:', error)
    return []
  }
  
  return data
}

// 조회수 증가
export async function incrementViews(imageId) {
  const { error } = await supabase.rpc('increment_views', {
    image_id: imageId
  })
  
  if (error) {
    console.error('조회수 증가 실패:', error)
  }
}

// 완성 카운트 증가
export async function incrementCompleted(imageId) {
  const { error } = await supabase.rpc('increment_completed', {
    image_id: imageId
  })
  
  if (error) {
    console.error('완성 카운트 증가 실패:', error)
  }
}
