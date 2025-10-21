import { useState } from 'react'
import './MusicPlayer.css'

export default function MusicPlayer({ music, musicList }) {
  const [showPlaylist, setShowPlaylist] = useState(false)

  return (
    <>
      {/* 음악 플레이어 버튼 */}
      <button 
        className="float-btn music-btn" 
        onClick={music.toggle}
        title={music.isPlaying ? '음악 일시정지' : '음악 재생'}
      >
        {music.isPlaying ? '🔊' : '🔇'}
      </button>

      {/* 음악 컨트롤 (하단) */}
      {music.isPlaying && (
        <div className="music-control">
          <button 
            className="music-info"
            onClick={() => setShowPlaylist(!showPlaylist)}
          >
            <span className="music-emoji">{music.currentMusic?.emoji}</span>
            <span className="music-name">{music.currentMusic?.name}</span>
          </button>
          
          <div className="music-buttons">
            <button onClick={music.prev} title="이전 곡">⏮</button>
            <button onClick={music.toggle} title={music.isPlaying ? '일시정지' : '재생'}>
              {music.isPlaying ? '⏸' : '▶'}
            </button>
            <button onClick={music.next} title="다음 곡">⏭</button>
          </div>
          
          <div className="volume-control">
            <span>🔉</span>
            <input 
              type="range" 
              min="0" 
              max="100" 
              value={music.volume * 100}
              onChange={(e) => music.setVolume(Number(e.target.value) / 100)}
            />
          </div>
        </div>
      )}

      {/* 플레이리스트 */}
      {showPlaylist && (
        <div className="playlist-popup" onClick={() => setShowPlaylist(false)}>
          <div className="playlist-box" onClick={(e) => e.stopPropagation()}>
            <div className="playlist-header">
              <h3>🎵 플레이리스트</h3>
              <button onClick={() => setShowPlaylist(false)}>✕</button>
            </div>
            <div className="playlist-items">
              {musicList.map((track, index) => (
                <button
                  key={track.id}
                  className={`playlist-item ${music.currentTrack === index ? 'active' : ''}`}
                  onClick={() => {
                    music.selectTrack(index)
                    setShowPlaylist(false)
                  }}
                >
                  <span className="track-emoji">{track.emoji}</span>
                  <span className="track-name">{track.name}</span>
                  {music.currentTrack === index && music.isPlaying && (
                    <span className="playing-indicator">🎶</span>
                  )}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </>
  )
}
