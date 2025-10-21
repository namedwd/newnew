import { useRef, useEffect, useState } from 'react'

/**
 * 배경 음악 Hook
 */
export function useBackgroundMusic(musicList) {
  const [currentTrack, setCurrentTrack] = useState(0)
  const [isPlaying, setIsPlaying] = useState(false)
  const [volume, setVolume] = useState(0.3)
  const audioRef = useRef(null)

  useEffect(() => {
    audioRef.current = new Audio()
    audioRef.current.volume = volume
    audioRef.current.loop = false

    // 곡 끝나면 다음 곡
    const handleEnded = () => {
      setCurrentTrack(prev => (prev + 1) % musicList.length)
    }

    audioRef.current.addEventListener('ended', handleEnded)

    return () => {
      if (audioRef.current) {
        audioRef.current.pause()
        audioRef.current.removeEventListener('ended', handleEnded)
      }
    }
  }, [musicList.length])

  // 트랙 변경 시
  useEffect(() => {
    if (!audioRef.current || !musicList[currentTrack]) return

    audioRef.current.src = musicList[currentTrack].url
    if (isPlaying) {
      audioRef.current.play().catch(err => {
        console.error('음악 재생 실패:', err)
        setIsPlaying(false)
      })
    }
  }, [currentTrack, musicList, isPlaying])

  // 볼륨 변경
  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.volume = volume
    }
  }, [volume])

  const play = () => {
    if (audioRef.current) {
      audioRef.current.play().then(() => {
        setIsPlaying(true)
      }).catch(err => {
        console.error('음악 재생 실패:', err)
      })
    }
  }

  const pause = () => {
    if (audioRef.current) {
      audioRef.current.pause()
      setIsPlaying(false)
    }
  }

  const toggle = () => {
    if (isPlaying) {
      pause()
    } else {
      play()
    }
  }

  const next = () => {
    setCurrentTrack(prev => (prev + 1) % musicList.length)
  }

  const prev = () => {
    setCurrentTrack(prev => (prev - 1 + musicList.length) % musicList.length)
  }

  const selectTrack = (index) => {
    setCurrentTrack(index)
  }

  return {
    currentTrack,
    isPlaying,
    volume,
    setVolume,
    play,
    pause,
    toggle,
    next,
    prev,
    selectTrack,
    currentMusic: musicList[currentTrack]
  }
}
