import { useRef, useEffect, useState, useCallback } from 'react'
import './App.css'
import { supabase, loadProgress, incrementViews } from './lib/supabase'
import { useAutoSave } from './hooks/useAutoSave'
import { useBackgroundMusic } from './hooks/useBackgroundMusic'
import MusicPlayer from './components/MusicPlayer'
import { fillRegionByMap } from './utils/regionMap'
import { downloadRegionMapFromNCP } from './lib/ncp'
import { motion, AnimatePresence } from 'framer-motion'
import { Toaster, toast } from 'react-hot-toast'
import confetti from 'canvas-confetti'
import { useCompletionProgress } from './hooks/useCompletionProgress'
import { soundManager } from './utils/soundManager'
import { useStore } from './store/useStore'
import ProgressDisplay from './components/ProgressDisplay'
import RecentColors from './components/RecentColors'
import AdminTools from './components/AdminTools'

function App() {
  // Admin 도구
  if (window.location.hash === '#admin') {
    return <AdminTools />
  }

  const canvasRef = useRef(null);
  const containerRef = useRef(null);
  const [selectedColor, setSelectedColor] = useState('#FF6B6B');
  const [image, setImage] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [mode, setMode] = useState('fill');
  const [brushSize, setBrushSize] = useState(15);
  const [history, setHistory] = useState([]);
  const [historyStep, setHistoryStep] = useState(-1);
  const [showComplete, setShowComplete] = useState(false);
  const [showColorPicker, setShowColorPicker] = useState(false);
  const [showResetConfirm, setShowResetConfirm] = useState(false);
  const [isDrawing, setIsDrawing] = useState(false);
  const [showGallery, setShowGallery] = useState(true);
  const [currentImageName, setCurrentImageName] = useState('');
  const [currentImageId, setCurrentImageId] = useState(null);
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

  // 새로운 기능들
  const { progress, calculateProgress } = useCompletionProgress(canvasRef)
  const { recentColors: storedRecentColors, addRecentColor, soundEnabled, toggleSound } = useStore()

  // 음악
  const musicList = [
    { id: 1, name: '행복한 색칠', url: '/music/happy.mp3', emoji: '🎵' },
    { id: 2, name: '평화로운 시간', url: '/music/calm.mp3', emoji: '🌿' },
    { id: 3, name: '집중 모드', url: '/music/focus.mp3', emoji: '🧠' },
    { id: 4, name: '자연의 소리', url: '/music/nature.mp3', emoji: '🌲' },
  ];

  const music = useBackgroundMusic(musicList);

  // 여기에 나머지 기존 App.jsx 코드를 복사해주세요!
  // (loadImage, handleCanvasClick 등 모든 함수들)

  return (
    <>
      <Toaster position="top-center" />
      
      {!showGallery && currentImageId && (
        <ProgressDisplay progress={progress} />
      )}
      
      <div className="App">
        {/* 여기에 기존 JSX 코드 복사 */}
      </div>
    </>
  )
}

export default App
