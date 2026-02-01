// MusicSystem.js - 完整的音乐系统
class MusicSystem {
  constructor(game) {
    this.game = game;
    this.currentBGM = null;
    this.sfxCache = new Map();
    this.muted = false;
    
    // 音乐曲目配置
    this.tracks = {
      title: {
        name: "标题音乐",
        url: "assets/music/title.mp3",
        volume: 0.6,
        loop: true
      },
      exploration: {
        name: "探索音乐",
        url: "assets/music/exploration.mp3",
        volume: 0.5,
        loop: true
      },
      suspense: {
        name: "悬疑音乐",
        url: "assets/music/suspense.mp3",
        volume: 0.6,
        loop: true
      },
      dialogue: {
        name: "对话音乐",
        url: "assets/music/dialogue.mp3",
        volume: 0.4,
        loop: true
      },
      ending_archive: {
        name: "结局A音乐",
        url: "assets/music/ending_archive.mp3",
        volume: 0.7,
        loop: false
      },
      ending_erase: {
        name: "结局B音乐",
        url: "assets/music/ending_erase.mp3",
        volume: 0.7,
        loop: false
      },
      ending_resonate: {
        name: "结局C音乐",
        url: "assets/music/ending_resonate.mp3",
        volume: 0.7,
        loop: false
      },
      ending_meme: {
        name: "隐藏结局音乐",
        url: "assets/music/ending_meme.mp3",
        volume: 0.7,
        loop: false
      },
      fourth_wall: {
        name: "第四面墙音乐",
        url: "assets/music/fourth_wall.mp3",
        volume: 0.8,
        loop: false
      }
    };
    
    // 音效配置
    this.sounds = {
      button_click: "assets/sfx/button_click.mp3",
      elevator_ding: "assets/sfx/elevator_ding.mp3",
      page_turn: "assets/sfx/page_turn.mp3",
      glitch: "assets/sfx/glitch.mp3",
      code_typing: "assets/sfx/code_typing.mp3",
      error: "assets/sfx/error.mp3",
      secret: "assets/sfx/secret.mp3"
    };
  }
  
  playBGM(trackName, fadeDuration = 1000) {
    // 如果静音，不播放
    if (this.muted) return;
    
    const track = this.tracks[trackName];
    if (!track) {
      console.error(`曲目 ${trackName} 不存在`);
      return;
    }
    
    // 如果正在播放相同的曲目，不重复播放
    if (this.currentBGM && this.currentBGM.src && 
        this.currentBGM.src.includes(track.url.replace('assets/music/', ''))) {
      return;
    }
    
    // 淡出当前音乐
    if (this.currentBGM) {
      this.fadeOut(this.currentBGM, fadeDuration, () => {
        this.currentBGM = null;
        this.loadAndPlay(track);
      });
    } else {
      this.loadAndPlay(track);
    }
  }
  
  loadAndPlay(track) {
    // 创建Audio对象
    const audio = new Audio(track.url);
    audio.volume = track.volume * this.game.gameState.music.bgmVolume;
    audio.loop = track.loop;
    audio.muted = this.muted;
    
    // 预加载
    audio.addEventListener('canplaythrough', () => {
      audio.play().catch(e => {
        console.warn("自动播放被阻止，需要用户交互:", e);
      });
    });
    
    audio.addEventListener('error', (e) => {
      console.error(`加载音频 ${track.url} 失败:`, e);
      // 使用备用方案：不播放音乐
    });
    
    this.currentBGM = audio;
    this.game.gameState.music.currentTrack = track.name;
  }
  
  fadeOut(audio, duration, callback) {
    const initialVolume = audio.volume;
    const steps = duration / 50; // 每50ms一步
    const stepDecrease = initialVolume / steps;
    
    const fadeInterval = setInterval(() => {
      if (audio.volume > stepDecrease) {
        audio.volume -= stepDecrease;
      } else {
        audio.volume = 0;
        clearInterval(fadeInterval);
        audio.pause();
        if (callback) callback();
      }
    }, 50);
  }
  
  playSFX(soundName, volume = 1.0) {
    if (this.muted) return;
    
    const soundUrl = this.sounds[soundName];
    if (!soundUrl) {
      console.error(`音效 ${soundName} 不存在`);
      return;
    }
    
    // 使用缓存
    if (!this.sfxCache.has(soundName)) {
      const audio = new Audio(soundUrl);
      this.sfxCache.set(soundName, audio);
    }
    
    const sfx = this.sfxCache.get(soundName);
    sfx.volume = volume * this.game.gameState.music.sfxVolume;
    sfx.currentTime = 0;
    
    sfx.play().catch(e => {
      console.warn("音效播放失败:", e);
    });
  }
  
  setVolume(type, value) {
    if (type === 'bgm') {
      this.game.gameState.music.bgmVolume = value;
      if (this.currentBGM) {
        this.currentBGM.volume = value;
      }
    } else if (type === 'sfx') {
      this.game.gameState.music.sfxVolume = value;
    }
  }
  
  toggleMute() {
    this.muted = !this.muted;
    this.game.gameState.music.isMuted = this.muted;
    
    if (this.currentBGM) {
      this.currentBGM.muted = this.muted;
    }
    
    // 静音所有音效
    this.sfxCache.forEach(sfx => {
      sfx.muted = this.muted;
    });
    
    return this.muted;
  }
  
  // 特殊音效：第四面墙破裂效果
  playFourthWallEffect() {
    this.playSFX('glitch');
    
    setTimeout(() => {
      this.playSFX('error');
    }, 300);
    
    setTimeout(() => {
      this.playSFX('code_typing', 0.3);
    }, 600);
  }
  
  // 停止当前音乐
  stopBGM() {
    if (this.currentBGM) {
      this.currentBGM.pause();
      this.currentBGM.currentTime = 0;
      this.currentBGM = null;
    }
  }
  
  // 暂停/恢复音乐
  pauseBGM() {
    if (this.currentBGM && !this.currentBGM.paused) {
      this.currentBGM.pause();
    }
  }
  
  resumeBGM() {
    if (this.currentBGM && this.currentBGM.paused && !this.muted) {
      this.currentBGM.play().catch(e => {
        console.warn("恢复音乐失败:", e);
      });
    }
  }
}
window.MusicSystem = MusicSystem;