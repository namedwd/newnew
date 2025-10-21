/**
 * NCP Object Storage 연동
 */

const NCP_ENDPOINT = import.meta.env.VITE_NCP_ENDPOINT
const NCP_BUCKET = import.meta.env.VITE_NCP_BUCKET_NAME
const NCP_ACCESS_KEY = import.meta.env.VITE_NCP_ACCESS_KEY
const NCP_SECRET_KEY = import.meta.env.VITE_NCP_SECRET_KEY

/**
 * NCP에 Region Map 업로드
 * 참고: NCP Object Storage는 S3 호환 API 사용
 */
export async function uploadRegionMapToNCP(imageId, regionMapData) {
  const fileName = `coloring/regions/${imageId}.bin`
  const url = `${NCP_ENDPOINT}/${NCP_BUCKET}/${fileName}`
  
  console.log('📤 NCP 업로드:', fileName)
  
  try {
    // S3 호환 API 사용
    const response = await fetch(url, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/octet-stream',
        'x-amz-acl': 'public-read'
      },
      body: regionMapData.buffer
    })
    
    if (!response.ok) {
      throw new Error(`업로드 실패: ${response.status}`)
    }
    
    console.log('✅ NCP 업로드 성공:', url)
    return url
  } catch (error) {
    console.error('❌ NCP 업로드 실패:', error)
    throw error
  }
}

/**
 * NCP에서 Region Map 다운로드
 */
export async function downloadRegionMapFromNCP(imageId) {
  const url = getNCPRegionMapUrl(imageId)
  
  console.log('📥 NCP 다운로드:', url)
  
  try {
    const response = await fetch(url)
    
    if (!response.ok) {
      console.warn('⚠️ Region Map 없음:', imageId)
      return null
    }
    
    const arrayBuffer = await response.arrayBuffer()
    console.log('✅ NCP 다운로드 성공:', arrayBuffer.byteLength, 'bytes')
    
    return new Uint8Array(arrayBuffer)
  } catch (error) {
    console.error('❌ NCP 다운로드 실패:', error)
    return null
  }
}

/**
 * 이미지 URL 
 */
export function getNCPImageUrl(fileName) {
  return `${NCP_ENDPOINT}/${NCP_BUCKET}/coloring/images/${fileName}`
}

/**
 * Region Map URL
 */
export function getNCPRegionMapUrl(imageId) {
  return `${NCP_ENDPOINT}/${NCP_BUCKET}/coloring/regions/${imageId}.bin`
}
