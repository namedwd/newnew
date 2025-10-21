import { Howl } from 'howler'

/**
 * 사운드 효과 관리
 */
class SoundManager {
  constructor() {
    this.enabled = true
    this.sounds = {}
    
    // 사운드 초기화 (실제 파일은 나중에 추가)
    this.initSounds()
  }

  initSounds() {
    // 실제 사운드 파일 사용
    this.sounds.fill = new Howl({
      src: ['/sounds/fill.mp3'],
      volume: 0.3
    })

    this.sounds.complete = new Howl({
      src: ['/sounds/complete.mp3'],
      volume: 0.5
    })
    
    this.sounds.finish = new Howl({
      src: ['/sounds/finish.mp3'],
      volume: 0.7
    })

    this.sounds.click = new Howl({
      src: ['/sounds/click.mp3'],
      volume: 0.2
    })
    
    this.sounds.error = new Howl({
      src: ['/sounds/error.mp3'],
      volume: 0.3
    })
  }

  play(soundName) {
    if (!this.enabled) return
    if (!this.sounds[soundName]) return
    
    try {
      this.sounds[soundName].play()
    } catch (error) {
      console.warn('사운드 재생 실패:', error)
    }
  }

  setEnabled(enabled) {
    this.enabled = enabled
  }

  toggle() {
    this.enabled = !this.enabled
    return this.enabled
  }
}

export const soundManager = new SoundManager()
