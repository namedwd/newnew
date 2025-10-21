import { useRef, useEffect, useState, useCallback } from 'react'
import './App.css'
import { supabase, loadProgress, incrementViews } from './lib/supabase'
import { useAutoSave } from './hooks/useAutoSave'
import { useBackgroundMusic } from './hooks/useBackgroundMusic'
import MusicPlayer from './components/MusicPlayer'
import { fillRegionByMap } from './utils/regionMap'
import { downloadRegionMapFromNCP } from './lib/ncp'
import { toast, Toaster } from 'react-hot-toast'
import ContinueDialog from './components/ContinueDialog'
import { soundManager } from './utils/soundManager'

function App() {
  const canvasRef = useRef(null);
  const containerRef = useRef(null);
  const [selectedColor, setSelectedColor] = useState('#FF6B6B');
  const [image, setImage] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [mode, setMode] = useState('fill');
  const [brushSize, setBrushSize] = useState(15);
  const [history, setHistory] = useState([]);
  const [historyStep, setHistoryStep] = useState(-1);
  const [progress, setProgress] = useState(0);
  const [showComplete, setShowComplete] = useState(false);
  const [showColorPicker, setShowColorPicker] = useState(false);
  const [showResetConfirm, setShowResetConfirm] = useState(false);
  const [isDrawing, setIsDrawing] = useState(false);
  const [showGallery, setShowGallery] = useState(true);
  const [currentImageName, setCurrentImageName] = useState('');
  const [currentImageId, setCurrentImageId] = useState(null);
  const [recentColors, setRecentColors] = useState([]);
  const [startTime, setStartTime] = useState(null);
  
  const [scale, setScale] = useState(1);
  const [position, setPosition] = useState({ x: 0, y: 0 });
  const [isPanning, setIsPanning] = useState(false);
  const [panStart, setPanStart] = useState({ x: 0, y: 0 });
  const [lastTouch, setLastTouch] = useState({ x: 0, y: 0 });
  const [lastDistance, setLastDistance] = useState(0);
  const [initialPinchDistance, setInitialPinchDistance] = useState(0);
  const [initialScale, setInitialScale] = useState(1);
  const [imageGallery, setImageGallery] = useState([]);
  const [currentRegionMap, setCurrentRegionMap] = useState(null);
  const [useRegionMap, setUseRegionMap] = useState(false);
  const [showContinueDialog, setShowContinueDialog] = useState(false);
  const [savedProgress, setSavedProgress] = useState(null);

  // 음악 목록 (실제 파일 2개만 사용)
  const musicList = [
    { id: 1, name: '행복한 색칠', url: '/music/happy.mp3', emoji: '🎵' },
    { id: 2, name: '평화로운 시간', url: '/music/calm.mp3', emoji: '🌿' },
  ];

  const music = useBackgroundMusic(musicList);

  // DB에서 이미지 불러오기
  useEffect(() => {
    async function loadImages() {
      console.log('📥 이미지 갤러리 불러오기...');
      const { data, error } = await supabase
        .from('coloring_images')
        .select('id, title, file_url, difficulty, categories(display_name, icon)')
        .order('created_at', { ascending: false });
      
      if (error) {
        console.error('❌ 이미지 불러오기 실패:', error);
        return;
      }
      
      // 갤러리 형식으로 변환
      const gallery = data.map(img => ({
        id: img.id,
        name: img.title,
        thumbnail: img.file_url,
        difficulty: img.difficulty === 'easy' ? '쉬움' : img.difficulty === 'medium' ? '보통' : '어려움',
        emoji: img.categories?.icon || '🎨'
      }));
      
      console.log('✅ 이미지', gallery.length, '개 로드 완료!');
      setImageGallery(gallery);
    }
    
    loadImages();
  }, []);

  // 확장된 색상 팔레트
  const colors = [
    { name: '흰색', color: '#FFFFFF' },
    { name: '아이보리', color: '#FFFEF0' },
    { name: '베이지', color: '#F5E6D3' },
    { name: '연분홍', color: '#FFE5E5' },
    { name: '연보라', color: '#E5D9FF' },
    { name: '하늘', color: '#E0F4FF' },
    
    { name: '빨강', color: '#FF6B6B' },
    { name: '주황', color: '#FF8B3D' },
    { name: '노랑', color: '#FFD93D' },
    { name: '연두', color: '#95E1D3' },
    { name: '초록', color: '#6BCF7F' },
    { name: '민트', color: '#4ECDC4' },
    
    { name: '파랑', color: '#5B8DEE' },
    { name: '남색', color: '#3E5CB8' },
    { name: '보라', color: '#C77DFF' },
    { name: '분홍', color: '#FFB3D9' },
    { name: '자주', color: '#E03E8C' },
    { name: '살구', color: '#FFB199' },
    
    { name: '갈색', color: '#A0826D' },
    { name: '황토', color: '#C19A6B' },
    { name: '회색', color: '#95A5A6' },
    { name: '진회색', color: '#5D6D7E' },
    { name: '검정', color: '#2D3436' },
    { name: '금색', color: '#FFD700' },
  ];

  // 자주 쓰는 색 (하단 고정)
  const [quickColors, setQuickColors] = useState([
    '#FF6B6B', // 빨강
    '#FFD93D', // 노랑
    '#6BCF7F', // 초록
    '#5B8DEE', // 파랑
    '#2D3436', // 검정
    '#FFFFFF', // 흰색
  ]);

  const handleImageSelect = async (imageData) => {
    console.log('🎨 이미지 선택됨:', imageData.name);
    setCurrentImageName(imageData.name);
    setCurrentImageId(imageData.id);
    setStartTime(Date.now());
    
    // 진행도 체크
    const savedData = await loadProgress(imageData.id);
    
    console.log('💾 저장된 데이터:', savedData);
    
    if (savedData && savedData.progress_percent > 0) {
      // 0% 초과 진행된 작업이 있으면
      console.log('✅ 이어하기 다이얼로그 표시!');
      setShowGallery(false); // 갤러리 숨기기!
      setSavedProgress(savedData);
      setShowContinueDialog(true);
    } else {
      // 진행도 없으면 바로 시작
      console.log('🆕 새로 시작!');
      setShowGallery(false);
      setTimeout(() => {
        loadImage(imageData);
      }, 100);
    }
  };

  // 자동 저장을 위한 진행도 데이터 생성
  const getProgressData = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return null;
    
    const timeSpent = startTime ? Math.floor((Date.now() - startTime) / 1000) : 0;
    
    return {
      canvas: canvas.toDataURL('image/png', 0.7),
      progress: progress,
      colors: recentColors,
      timeSpent: timeSpent
    };
  }, [progress, recentColors, startTime]);

  // 이어하기
  const handleContinue = () => {
    if (!savedProgress) return;
    
    setShowContinueDialog(false);
    setShowGallery(false);
    
    // 이미지 데이터 찾기
    const imageData = imageGallery.find(img => img.id === currentImageId);
    if (!imageData) return;
    
    // 원본 이미지 먼저 로드해서 Canvas 크기 설정
    const originalImg = new Image();
    originalImg.crossOrigin = 'anonymous';
    originalImg.src = imageData.thumbnail;
    
    originalImg.onload = () => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      
      // Canvas 크기 설정 (loadImage와 동일한 로직)
      const MAX_SIZE = 800;
      const maxWidth = Math.min(window.innerWidth - 32, MAX_SIZE);
      const maxHeight = Math.min(window.innerHeight - 220, MAX_SIZE);
      
      let width = originalImg.width;
      let height = originalImg.height;
      
      if (width > maxWidth || height > maxHeight) {
        const ratio = Math.min(maxWidth / width, maxHeight / height);
        width = Math.floor(width * ratio);
        height = Math.floor(height * ratio);
      }
      
      canvas.width = width;
      canvas.height = height;
      
      // 저장된 진행도 복원
      const savedImg = new Image();
      savedImg.crossOrigin = 'anonymous';
      savedImg.src = savedProgress.progress_data;
      
      savedImg.onload = () => {
        const ctx = canvas.getContext('2d');
        ctx.drawImage(savedImg, 0, 0, canvas.width, canvas.height);
        
        setImage(originalImg);
        setProgress(savedProgress.progress_percent || 0);
        setRecentColors(savedProgress.colors_used || []);
        
        // 히스토리 초기화
        setHistory([]);
        setHistoryStep(-1);
        setTimeout(() => {
          saveToHistory();
          calculateProgress();
        }, 100);
        
        toast.success('✨ 이전 작업을 불러왔어요!');
      };
    };
  };

  // 새로 시작
  const handleStartNew = async () => {
    if (!savedProgress) return;
    
    setShowContinueDialog(false);
    setShowGallery(false);
    
    // 기존 진행도 삭제
    await supabase
      .from('user_progress')
      .delete()
      .eq('id', savedProgress.id);
    
    // 새로 시작
    const imageData = imageGallery.find(img => img.id === currentImageId);
    if (imageData) {
      setTimeout(() => {
        loadImage(imageData);
        toast.success('🔄 새로 시작합니다!');
      }, 100);
    }
  };

  // 자동 저장 Hook 사용
  const { manualSave } = useAutoSave(
    currentImageId,
    getProgressData,
    3000 // 3초마다 저장
  );

  // 저장된 진행도 불러오기
  const loadSavedProgress = async (imageId) => {
    try {
      console.log('💾 진행도 불러오기 시도...');
      const savedData = await loadProgress(imageId);
      
      if (!savedData) {
        console.log('🆕 저장된 진행도 없음');
        return;
      }
      
      console.log('✅ 진행도 발견!', savedData.progress_percent + '%');
      
      const canvas = canvasRef.current;
      if (!canvas) return;
      
      const ctx = canvas.getContext('2d');
      const img = new Image();
      img.src = savedData.progress_data;
      
      img.onload = () => {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        ctx.drawImage(img, 0, 0);
        setProgress(savedData.progress_percent || 0);
        setRecentColors(savedData.colors_used || []);
        console.log('🎉 진행도 복원 성공!');
        
        // 히스토리 초기화
        saveToHistory();
        calculateProgress();
      };
    } catch (error) {
      console.error('❌ 진행도 불러오기 실패:', error);
    }
  };

  const loadImage = useCallback((imageData) => {
    const canvas = canvasRef.current;
    if (!canvas) {
      console.error('❌ Canvas를 찾을 수 없습니다');
      return;
    }
    
    const ctx = canvas.getContext('2d', { willReadFrequently: true });
    
    setIsLoading(true);
    console.log('📥 이미지 로딩 시작:', imageData.name);
    
    const img = new Image();
    img.src = imageData.thumbnail;
    
    img.onerror = () => {
      console.error('❌ 이미지 로드 실패:', imageData.thumbnail);
      alert('이미지를 불러올 수 없습니다: ' + imageData.thumbnail);
      setIsLoading(false);
    };
    
    img.onload = () => {
      console.log('✅ 원본 이미지 크기:', img.width, 'x', img.height);
      
      const MAX_SIZE = 800;
      const maxWidth = Math.min(window.innerWidth - 32, MAX_SIZE);
      const maxHeight = Math.min(window.innerHeight - 220, MAX_SIZE);
      
      let width = img.width;
      let height = img.height;
      
      if (width > maxWidth || height > maxHeight) {
        const ratio = Math.min(maxWidth / width, maxHeight / height);
        width = Math.floor(width * ratio);
        height = Math.floor(height * ratio);
      }
      
      console.log('🖼️ Canvas 크기:', width, 'x', height);
      
      canvas.width = width;
      canvas.height = height;
      
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
      setImage(img);
      setIsLoading(false);
      
      console.log('🎉 이미지 로드 완료!');
      
      // 조회수 증가
      if (imageData.id) {
        incrementViews(imageData.id);
      }
      
      // 저장된 진행도 불러오기
      if (imageData.id) {
        loadSavedProgress(imageData.id);
      }
      
      setHistory([]);
      setHistoryStep(-1);
      setTimeout(() => {
        saveToHistory();
        calculateProgress();
      }, 100);
    };
  }, []);

  const saveToHistory = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    
    const dataUrl = canvas.toDataURL();
    setHistory(prev => {
      const newHistory = prev.slice(0, historyStep + 1);
      return [...newHistory, dataUrl];
    });
    setHistoryStep(prev => prev + 1);
  }, [historyStep]);

  const handleUndo = () => {
    if (historyStep > 0) {
      const canvas = canvasRef.current;
      const ctx = canvas.getContext('2d');
      const img = new Image();
      img.src = history[historyStep - 1];
      img.onload = () => {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        ctx.drawImage(img, 0, 0);
        setHistoryStep(prev => prev - 1);
        calculateProgress();
      };
    }
  };

  const handleRedo = () => {
    if (historyStep < history.length - 1) {
      const canvas = canvasRef.current;
      const ctx = canvas.getContext('2d');
      const img = new Image();
      img.src = history[historyStep + 1];
      img.onload = () => {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        ctx.drawImage(img, 0, 0);
        setHistoryStep(prev => prev + 1);
        calculateProgress();
      };
    }
  };

  const calculateProgress = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas || !image) return;
    
    const ctx = canvas.getContext('2d', { willReadFrequently: true });
    const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
    const pixels = imageData.data;
    
    let coloredPixels = 0;
    let totalPixels = 0;
    
    for (let i = 0; i < pixels.length; i += 4) {
      const r = pixels[i];
      const g = pixels[i + 1];
      const b = pixels[i + 2];
      const a = pixels[i + 3];
      
      if (a > 0) {
        totalPixels++;
        if (!(r > 240 && g > 240 && b > 240)) {
          coloredPixels++;
        }
      }
    }
    
    const progressPercent = Math.round((coloredPixels / totalPixels) * 100);
    setProgress(progressPercent);
    
    if (progressPercent === 100 && !showComplete) {
      setShowComplete(true);
      setTimeout(() => setShowComplete(false), 3000);
    }
  }, [image, showComplete]);

  const addToRecentColors = (color) => {
    setRecentColors(prev => {
      const filtered = prev.filter(c => c !== color);
      return [color, ...filtered].slice(0, 6);
    });
  };

  const handleColorSelect = (color) => {
    setSelectedColor(color);
    addToRecentColors(color);
  };

  const floodFill = useCallback((startX, startY, fillColor) => {
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d', { willReadFrequently: true });
    const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
    const pixels = imageData.data;
    
    const startPos = (startY * canvas.width + startX) * 4;
    const startR = pixels[startPos];
    const startG = pixels[startPos + 1];
    const startB = pixels[startPos + 2];
    
    // 🛡️ 선 보호: 검은색 또는 어두운 영역은 칠할 수 없음
    if (startR < 50 && startG < 50 && startB < 50) {
      console.log('🚫 선은 칠할 수 없어요!');
      // 사용자에게 피드백
      const canvas = canvasRef.current;
      const flashOverlay = document.createElement('div');
      flashOverlay.style.cssText = `
        position: fixed;
        top: 50%;
        left: 50%;
        transform: translate(-50%, -50%);
        background: rgba(255, 0, 0, 0.8);
        color: white;
        padding: 12px 24px;
        border-radius: 8px;
        font-weight: bold;
        z-index: 10000;
        animation: fadeOut 1s forwards;
      `;
      flashOverlay.textContent = '선은 칠할 수 없어요!';
      document.body.appendChild(flashOverlay);
      setTimeout(() => flashOverlay.remove(), 1000);
      return;
    }
    
    const fillRGB = hexToRgb(fillColor);
    
    if (startR === fillRGB.r && startG === fillRGB.g && startB === fillRGB.b) {
      return;
    }
    
    const stack = [[startX, startY]];
    const visited = new Set();
    
    while (stack.length > 0) {
      const [x, y] = stack.pop();
      
      if (x < 0 || x >= canvas.width || y < 0 || y >= canvas.height) continue;
      
      const key = `${x},${y}`;
      if (visited.has(key)) continue;
      visited.add(key);
      
      const pos = (y * canvas.width + x) * 4;
      const r = pixels[pos];
      const g = pixels[pos + 1];
      const b = pixels[pos + 2];
      
      const tolerance = 30;  // 40 → 30 (더 정확)
      if (
        Math.abs(r - startR) <= tolerance &&
        Math.abs(g - startG) <= tolerance &&
        Math.abs(b - startB) <= tolerance
      ) {
        pixels[pos] = fillRGB.r;
        pixels[pos + 1] = fillRGB.g;
        pixels[pos + 2] = fillRGB.b;
        pixels[pos + 3] = 255;
        
        stack.push([x + 1, y]);
        stack.push([x - 1, y]);
        stack.push([x, y + 1]);
        stack.push([x, y - 1]);
      }
    }
    
    ctx.putImageData(imageData, 0, 0);
    saveToHistory();
    calculateProgress();
  }, [saveToHistory, calculateProgress]);

  const drawBrush = useCallback((x, y) => {
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    
    ctx.fillStyle = selectedColor;
    ctx.beginPath();
    ctx.arc(x, y, brushSize, 0, Math.PI * 2);
    ctx.fill();
  }, [selectedColor, brushSize]);

  const hexToRgb = (hex) => {
    const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
    return result ? {
      r: parseInt(result[1], 16),
      g: parseInt(result[2], 16),
      b: parseInt(result[3], 16)
    } : null;
  };

  const getDistance = (touch1, touch2) => {
    const dx = touch1.clientX - touch2.clientX;
    const dy = touch1.clientY - touch2.clientY;
    return Math.sqrt(dx * dx + dy * dy);
  };

  const getCanvasCoordinates = (clientX, clientY) => {
    const canvas = canvasRef.current;
    const rect = canvas.getBoundingClientRect();
    
    // Canvas의 실제 크기와 화면 크기 비율
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;
    
    // 클릭 위치를 Canvas 좌표로 변환
    const x = (clientX - rect.left) * scaleX;
    const y = (clientY - rect.top) * scaleY;
    
    return { x, y };
  };

  const handleTouchStart = (e) => {
    if (e.touches.length === 2) {
      // 핀치 줌 시작
      const distance = getDistance(e.touches[0], e.touches[1]);
      setInitialPinchDistance(distance);
      setLastDistance(distance);
      setInitialScale(scale);
      setIsPanning(false);
      e.preventDefault();
    } else if (e.touches.length === 1) {
      if (mode === 'brush') {
        // 브러시 모드
        setIsDrawing(true);
        const touch = e.touches[0];
        const coords = getCanvasCoordinates(touch.clientX, touch.clientY);
        drawBrush(coords.x, coords.y);
        e.preventDefault();
      } else if (scale > 1) {
        // 확대되어 있으면 패닝 가능
        setIsPanning(true);
        setPanStart({
          x: e.touches[0].clientX - position.x,
          y: e.touches[0].clientY - position.y
        });
        e.preventDefault();
      }
    }
  };

  const handleTouchMove = (e) => {
    if (e.touches.length === 2) {
      // 핀치 줌
      const distance = getDistance(e.touches[0], e.touches[1]);
      const scaleDelta = distance / initialPinchDistance;
      const newScale = Math.min(Math.max(initialScale * scaleDelta, 0.5), 5);
      setScale(newScale);
      e.preventDefault();
    } else if (e.touches.length === 1) {
      if (mode === 'brush' && isDrawing) {
        // 브러시 그리기
        const touch = e.touches[0];
        const coords = getCanvasCoordinates(touch.clientX, touch.clientY);
        drawBrush(coords.x, coords.y);
      } else if (isPanning && scale > 1) {
        // 패닝
        setPosition({
          x: e.touches[0].clientX - panStart.x,
          y: e.touches[0].clientY - panStart.y
        });
      }
      e.preventDefault();
    }
  };

  const handleTouchEnd = (e) => {
    if (mode === 'brush' && isDrawing) {
      setIsDrawing(false);
      saveToHistory();
      calculateProgress();
    }
    setIsPanning(false);
    
    // 핀치 줌이 끝나면 초기화
    if (e.touches.length < 2) {
      setInitialPinchDistance(0);
    }
  };

  // 마우스 휠 확대/축소 (PC)
  const handleWheel = (e) => {
    if (e.ctrlKey || e.metaKey) {
      e.preventDefault();
      const delta = e.deltaY > 0 ? 0.9 : 1.1;
      setScale(prev => Math.min(Math.max(prev * delta, 0.5), 5));
    }
  };

  // 마우스 드래그 (PC)
  const handleMouseDown = (e) => {
    if (mode === 'fill' && scale > 1 && e.button === 0) {
      setIsPanning(true);
      setPanStart({
        x: e.clientX - position.x,
        y: e.clientY - position.y
      });
    }
  };

  const handleMouseMove = (e) => {
    if (isPanning && scale > 1) {
      setPosition({
        x: e.clientX - panStart.x,
        y: e.clientY - panStart.y
      });
    }
  };

  const handleMouseUp = () => {
    setIsPanning(false);
  };

  const handleCanvasClick = (e) => {
    if (isLoading || mode !== 'fill') return;
    
    const coords = getCanvasCoordinates(e.clientX, e.clientY);
    floodFill(Math.floor(coords.x), Math.floor(coords.y), selectedColor);
  };

  const handleReset = () => {
    if (image) {
      const canvas = canvasRef.current;
      const ctx = canvas.getContext('2d');
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(image, 0, 0, canvas.width, canvas.height);
      setScale(1);
      setPosition({ x: 0, y: 0 });
      saveToHistory();
      calculateProgress();
      setShowResetConfirm(false);
    }
  };

  const handleSave = async () => {
    // 먼저 진행도 저장
    if (manualSave) {
      await manualSave();
    }
    
    // 이미지 다운로드
    const canvas = canvasRef.current;
    const link = document.createElement('a');
    link.download = `toss-coloring-${currentImageName}.png`;
    link.href = canvas.toDataURL();
    link.click();
    
    // 저장 성공 피드백
    const feedback = document.createElement('div');
    feedback.style.cssText = `
      position: fixed;
      top: 50%;
      left: 50%;
      transform: translate(-50%, -50%);
      background: rgba(34, 197, 94, 0.9);
      color: white;
      padding: 16px 32px;
      border-radius: 12px;
      font-weight: bold;
      z-index: 10000;
      animation: fadeOut 2s forwards;
    `;
    feedback.textContent = '💾 저장 완료!';
    document.body.appendChild(feedback);
    setTimeout(() => feedback.remove(), 2000);
  };

  const handleBackToGallery = () => {
    console.log('🔙 갤러리로 돌아가기');
    setShowGallery(true);
    setProgress(0);
    setHistory([]);
    setHistoryStep(-1);
  };

  if (showGallery) {
    return (
      <div className="app gallery-view">
        <div className="gallery-header">
          <h1>🎨 토스 컬러링</h1>
          <p>원하는 그림을 선택하세요</p>
        </div>
        
        <div className="gallery-grid">
          {imageGallery.map((img) => (
            <div 
              key={img.id} 
              className="gallery-item"
              onClick={() => handleImageSelect(img)}
              style={{ cursor: 'pointer' }}
            >
              <div className="gallery-thumbnail">
                <img src={img.thumbnail} alt={img.name} />
                <div className="gallery-overlay">
                  <div className="gallery-emoji">{img.emoji}</div>
                </div>
              </div>
              <div className="gallery-info">
                <h3>{img.name}</h3>
                <span className="difficulty">{img.difficulty}</span>
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <>
      <Toaster position="top-center" />
      
      {showContinueDialog && savedProgress && (
        <ContinueDialog
          progress={savedProgress.progress_percent}
          onContinue={handleContinue}
          onStartNew={handleStartNew}
        />
      )}
      
      <div className="app">
      <div className="top-bar">
        <button className="back-btn" onClick={handleBackToGallery}>
          ← 갤러리
        </button>
        <div className="progress-info">
          <span className="progress-text">{progress}%</span>
          <div className="progress-bar-small">
            <div className="progress-fill-small" style={{ width: `${progress}%` }} />
          </div>
        </div>
      </div>

      {showComplete && (
        <div className="complete-animation">
          <div className="complete-content">
            <div className="confetti">🎉</div>
            <h2>완성! 🎊</h2>
            <p>멋진 작품이에요!</p>
          </div>
        </div>
      )}

      {showResetConfirm && (
        <div className="confirm-popup" onClick={() => setShowResetConfirm(false)}>
          <div className="confirm-box" onClick={(e) => e.stopPropagation()}>
            <h3>⚠️ 초기화</h3>
            <p>모든 작업이 지워집니다.</p>
            <p>정말 초기화하시겠어요?</p>
            <div className="confirm-buttons">
              <button className="btn-cancel" onClick={() => setShowResetConfirm(false)}>
                취소
              </button>
              <button className="btn-confirm" onClick={handleReset}>
                초기화
              </button>
            </div>
          </div>
        </div>
      )}

      <div 
        className="canvas-container" 
        ref={containerRef}
        style={{
          transform: `scale(${scale})`,
          transformOrigin: 'center center',
          transition: isPanning ? 'none' : 'transform 0.1s ease-out',
          position: 'relative',
          left: `${position.x}px`,
          top: `${position.y}px`
        }}
      >
        {isLoading && <div className="loading">이미지 로딩 중...</div>}
        <canvas
          ref={canvasRef}
          onClick={mode === 'fill' ? handleCanvasClick : null}
          onTouchStart={handleTouchStart}
          onTouchMove={handleTouchMove}
          onTouchEnd={handleTouchEnd}
          onWheel={handleWheel}
          onMouseDown={handleMouseDown}
          onMouseMove={handleMouseMove}
          onMouseUp={handleMouseUp}
          onMouseLeave={handleMouseUp}
          style={{ 
            cursor: isPanning ? 'grabbing' : (scale > 1 ? 'grab' : (mode === 'fill' ? 'crosshair' : 'default')),
            touchAction: 'none',
            display: isLoading ? 'none' : 'block'
          }}
        />
      </div>

      <div className="floating-buttons">
        <button 
          className="float-btn undo-btn" 
          onClick={handleUndo} 
          disabled={historyStep <= 0}
          title="되돌리기"
        >
          ⟲
        </button>
        <button 
          className="float-btn redo-btn" 
          onClick={handleRedo} 
          disabled={historyStep >= history.length - 1}
          title="다시하기"
        >
          ⟳
        </button>
        <button 
          className="float-btn menu-btn" 
          onClick={() => setShowResetConfirm(true)}
          title="초기화"
        >
          🔄
        </button>
        <button 
          className="float-btn save-btn" 
          onClick={handleSave}
          title="저장"
        >
          💾
        </button>
      </div>

      <div className="bottom-controls">
        {/* 모드 선택 */}
        <div className="mode-tabs">
          <button 
            className={`mode-tab ${mode === 'fill' ? 'active' : ''}`}
            onClick={() => setMode('fill')}
          >
            🪣 채우기
          </button>
          <button 
            className={`mode-tab ${mode === 'brush' ? 'active' : ''}`}
            onClick={() => setMode('brush')}
          >
            🖌️ 브러시
          </button>
        </div>

        {/* 브러시 크기 */}
        {mode === 'brush' && (
          <div className="brush-control">
            <span>크기</span>
            <input 
              type="range" 
              min="5" 
              max="40" 
              value={brushSize}
              onChange={(e) => setBrushSize(Number(e.target.value))}
            />
            <span>{brushSize}</span>
          </div>
        )}

        {/* 자주 쓰는 색 (고정) */}
        <div className="quick-colors">
          {quickColors.map((color) => (
            <button
              key={color}
              className={`quick-color-btn ${selectedColor === color ? 'active' : ''}`}
              style={{ 
                backgroundColor: color,
                border: color === '#FFFFFF' ? '2px solid #ddd' : '2px solid transparent'
              }}
              onClick={() => handleColorSelect(color)}
            />
          ))}
          
          {/* 커스텀 색상 선택 */}
          <label className="custom-color-btn">
            <input 
              type="color" 
              value={selectedColor}
              onChange={(e) => handleColorSelect(e.target.value)}
              style={{ display: 'none' }}
            />
            <div className="custom-color-display">
              🎨
            </div>
          </label>
          
          {/* 더보기 버튼 */}
          <button
            className="more-colors-btn"
            onClick={() => setShowColorPicker(!showColorPicker)}
          >
            {showColorPicker ? '✕' : '···'}
          </button>
        </div>

        {/* 최근 사용 색상 */}
        {recentColors.length > 0 && (
          <div className="recent-colors">
            <span className="recent-label">최근</span>
            {recentColors.map((color, idx) => (
              <button
                key={`${color}-${idx}`}
                className="recent-color-btn"
                style={{ 
                  backgroundColor: color,
                  border: color === '#FFFFFF' ? '1px solid #ddd' : 'none'
                }}
                onClick={() => handleColorSelect(color)}
              />
            ))}
          </div>
        )}

        {/* 전체 색상 팔레트 (펼쳤을 때) */}
        {showColorPicker && (
          <div className="all-colors-grid">
            {colors.map((c) => (
              <button
                key={c.color}
                className={`color-grid-btn ${selectedColor === c.color ? 'active' : ''}`}
                style={{ 
                  backgroundColor: c.color,
                  border: c.color === '#FFFFFF' ? '2px solid #ddd' : '2px solid transparent'
                }}
                onClick={() => {
                  handleColorSelect(c.color);
                  setShowColorPicker(false);
                }}
                title={c.name}
              >
                {selectedColor === c.color && <span className="check">✓</span>}
              </button>
            ))}
          </div>
        )}

        {/* 확대/축소 */}
        {mode === 'fill' && !showColorPicker && (
          <div className="zoom-bar">
            <button onClick={() => setScale(s => Math.max(s - 0.3, 0.5))}>－</button>
            <span>{Math.round(scale * 100)}%</span>
            <button onClick={() => setScale(s => Math.min(s + 0.3, 5))}>＋</button>
            {scale > 1 && (
              <button 
                className="zoom-reset"
                onClick={() => {
                  setScale(1);
                  setPosition({ x: 0, y: 0 });
                }}
                title="확대 초기화"
              >
                ↺
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  </>
  )
}

export default App
