/**
 * Region Map 생성 유틸리티
 * 이미지를 분석하여 각 영역에 ID를 부여
 */

/**
 * 이미지에서 Region Map 생성
 * @param {string} imageUrl - 이미지 URL
 * @returns {Promise<{regionMap: Uint8Array, regions: Array, width: number, height: number}>}
 */
export async function generateRegionMap(imageUrl) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    
    img.onload = () => {
      const canvas = document.createElement('canvas');
      const ctx = canvas.getContext('2d', { willReadFrequently: true });
      
      canvas.width = img.width;
      canvas.height = img.height;
      ctx.drawImage(img, 0, 0);
      
      const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
      const pixels = imageData.data;
      
      console.log('🔍 Region 분석 시작:', canvas.width, 'x', canvas.height);
      const startTime = Date.now();
      
      // Region Map 초기화 (0 = 미처리)
      const regionMap = new Uint8Array(canvas.width * canvas.height);
      const regions = [];
      let currentRegionId = 1;
      
      // 모든 픽셀 검사
      for (let y = 0; y < canvas.height; y++) {
        for (let x = 0; x < canvas.width; x++) {
          const idx = y * canvas.width + x;
          
          // 이미 처리되었거나 선(검은색)이면 스킵
          if (regionMap[idx] !== 0) continue;
          
          const pos = idx * 4;
          const r = pixels[pos];
          const g = pixels[pos + 1];
          const b = pixels[pos + 2];
          
          // 검은색 선은 스킵
          if (r < 50 && g < 50 && b < 50) {
            continue;
          }
          
          // 새 영역 발견! Flood Fill로 영역 표시
          const region = floodFillRegion(
            pixels, 
            regionMap, 
            x, y, 
            canvas.width, 
            canvas.height, 
            currentRegionId,
            { r, g, b }
          );
          
          if (region.pixelCount > 10) { // 최소 10픽셀 이상
            regions.push({
              id: currentRegionId,
              pixelCount: region.pixelCount,
              color: { r, g, b }
            });
            currentRegionId++;
          }
        }
      }
      
      const elapsed = Date.now() - startTime;
      console.log(`✅ Region 분석 완료: ${regions.length}개 영역, ${elapsed}ms`);
      
      resolve({
        regionMap,
        regions,
        width: canvas.width,
        height: canvas.height
      });
    };
    
    img.onerror = () => reject(new Error('이미지 로드 실패'));
    img.src = imageUrl;
  });
}

/**
 * Flood Fill로 영역 표시
 */
function floodFillRegion(pixels, regionMap, startX, startY, width, height, regionId, startColor) {
  const stack = [[startX, startY]];
  const visited = new Set();
  let pixelCount = 0;
  const tolerance = 30;
  
  while (stack.length > 0) {
    const [x, y] = stack.pop();
    
    if (x < 0 || x >= width || y < 0 || y >= height) continue;
    
    const idx = y * width + x;
    const key = `${x},${y}`;
    
    if (visited.has(key) || regionMap[idx] !== 0) continue;
    visited.add(key);
    
    const pos = idx * 4;
    const r = pixels[pos];
    const g = pixels[pos + 1];
    const b = pixels[pos + 2];
    
    // 색상 비교
    if (
      Math.abs(r - startColor.r) <= tolerance &&
      Math.abs(g - startColor.g) <= tolerance &&
      Math.abs(b - startColor.b) <= tolerance
    ) {
      regionMap[idx] = regionId;
      pixelCount++;
      
      // 상하좌우 추가
      stack.push([x + 1, y]);
      stack.push([x - 1, y]);
      stack.push([x, y + 1]);
      stack.push([x, y - 1]);
    }
  }
  
  return { pixelCount };
}

/**
 * Region Map을 압축 (optional)
 */
export function compressRegionMap(regionMap) {
  // Run-Length Encoding 또는 LZ4 압축
  // 나중에 필요하면 구현
  return regionMap;
}

/**
 * Region Map에서 색칠하기
 */
export function fillRegionByMap(ctx, regionMap, regionId, color, width, height) {
  const imageData = ctx.getImageData(0, 0, width, height);
  const pixels = imageData.data;
  
  const rgb = hexToRgb(color);
  let count = 0;
  
  for (let i = 0; i < regionMap.length; i++) {
    if (regionMap[i] === regionId) {
      const pos = i * 4;
      pixels[pos] = rgb.r;
      pixels[pos + 1] = rgb.g;
      pixels[pos + 2] = rgb.b;
      pixels[pos + 3] = 255;
      count++;
    }
  }
  
  ctx.putImageData(imageData, 0, 0);
  return count;
}

function hexToRgb(hex) {
  const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
  return result ? {
    r: parseInt(result[1], 16),
    g: parseInt(result[2], 16),
    b: parseInt(result[3], 16)
  } : { r: 0, g: 0, b: 0 };
}
