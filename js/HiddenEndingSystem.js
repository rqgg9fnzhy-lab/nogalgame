// HiddenEndingSystem.js - 完整的隐藏结局系统
class HiddenEndingSystem {
  constructor(game) {
    this.game = game;
    this.easterEggs = new Map();
    this.keyHistory = [];
    this.elevatorInputHistory = [];
    
    this.initEasterEggs();
  }
  
  initEasterEggs() {
    // 初始化所有隐藏彩蛋
    const eggs = this.game.STORY_CONFIG.hiddenEnding.easterEggs;
    if (eggs) {
      eggs.forEach(egg => {
        this.easterEggs.set(egg.id, {
          ...egg,
          unlocked: false,
          progress: 0
        });
      });
    }
  }
  
  // 检查Konami代码
  checkKonamiCode(keyHistory) {
    const konamiCode = ["ArrowUp", "ArrowUp", "ArrowDown", "ArrowDown", 
                       "ArrowLeft", "ArrowRight", "ArrowLeft", "ArrowRight", "b", "a"];
    
    if (keyHistory.length < konamiCode.length) return false;
    
    const recentKeys = keyHistory.slice(-konamiCode.length);
    const isMatch = recentKeys.every((key, index) => key === konamiCode[index]);
    
    if (isMatch) {
      this.unlockEasterEgg('title_konami');
      return true;
    }
    
    return false;
  }
  
  // 检查电梯密码
  checkElevatorCode(inputHistory) {
    const lostCode = ["4", "8", "15", "16", "23", "42"];
    
    if (inputHistory.length < lostCode.length) return false;
    
    const recentInputs = inputHistory.slice(-lostCode.length);
    const isMatch = recentInputs.every((input, index) => input === lostCode[index]);
    
    if (isMatch) {
      this.unlockEasterEgg('elevator_code');
      return true;
    }
    
    return false;
  }
  
  // 检查实验室电脑命令
  checkLabComputer(command) {
    if (command === 'cat .hidden/dev_note.md') {
      this.unlockEasterEgg('dev_note');
      return true;
    }
    
    return false;
  }
  
  unlockEasterEgg(eggId) {
    const egg = this.easterEggs.get(eggId);
    if (!egg || egg.unlocked) return;
    
    egg.unlocked = true;
    
    // 添加到游戏状态
    if (!this.game.gameState.easterEggsFound.includes(eggId)) {
      this.game.gameState.easterEggsFound.push(eggId);
      this.game.gameState.metaPoints += egg.points || 10;
      
      // 显示解锁消息
      this.showEasterEggUnlocked(egg);
      
      // 播放音效
      this.game.musicSystem.playSFX('secret', 1.5);
      
      console.log(`🎉 隐藏彩蛋解锁: ${egg.name}`);
    }
  }
  
  showEasterEggUnlocked(egg) {
    // 创建解锁提示
    const container = new PIXI.Container();
    container.x = this.game.app.screen.width / 2;
    container.y = this.game.app.screen.height / 2;
    
    // 背景
    const bg = new PIXI.Graphics();
    bg.beginFill(0xFFD700, 0.9);
    bg.drawRoundedRect(-250, -120, 500, 240, 20);
    bg.endFill();
    
    // 边框
    const border = new PIXI.Graphics();
    border.lineStyle(4, 0x000000, 0.8);
    border.drawRoundedRect(-250, -120, 500, 240, 20);
    
    container.addChild(bg);
    container.addChild(border);
    
    // 图标
    const icon = new PIXI.Text('🎮', {
      fontSize: 64
    });
    icon.anchor.set(0.5);
    icon.x = 0;
    icon.y = -70;
    container.addChild(icon);
    
    // 标题
    const title = new PIXI.Text('隐藏彩蛋发现！', {
      fontFamily: 'Arial',
      fontSize: 32,
      fill: 0x000000,
      fontWeight: 'bold'
    });
    title.anchor.set(0.5);
    title.x = 0;
    title.y = -20;
    container.addChild(title);
    
    // 彩蛋名称
    const eggName = new PIXI.Text(egg.name, {
      fontFamily: 'Arial',
      fontSize: 24,
      fill: 0x000000,
      fontWeight: 'bold'
    });
    eggName.anchor.set(0.5);
    eggName.x = 0;
    eggName.y = 30;
    container.addChild(eggName);
    
    // 提示
    const hint = new PIXI.Text(egg.hint, {
      fontFamily: 'Arial',
      fontSize: 18,
      fill: 0x333333,
      align: 'center',
      wordWrap: true,
      wordWrapWidth: 460
    });
    hint.anchor.set(0.5);
    hint.x = 0;
    hint.y = 80;
    container.addChild(hint);
    
    this.game.currentScene.addChild(container);
    
    // 5秒后消失
    setTimeout(() => {
      const fadeOut = () => {
        container.alpha -= 0.05;
        if (container.alpha > 0) {
          requestAnimationFrame(fadeOut);
        } else {
          if (container.parent) {
            container.parent.removeChild(container);
          }
        }
      };
      fadeOut();
    }, 5000);
  }
  
  // 处理键盘输入（用于标题界面秘籍）
  handleKeyInput(key) {
    this.keyHistory.push(key);
    if (this.keyHistory.length > 20) {
      this.keyHistory.shift();
    }
    
    return this.checkKonamiCode(this.keyHistory);
  }
  
  // 处理电梯输入
  handleElevatorInput(floorNumber) {
    this.elevatorInputHistory.push(floorNumber.toString());
    if (this.elevatorInputHistory.length > 10) {
      this.elevatorInputHistory.shift();
    }
    
    return this.checkElevatorCode(this.elevatorInputHistory);
  }
  
  // 检查隐藏结局是否解锁
  isHiddenEndingUnlocked() {
    return this.game.gameState.hiddenEndingUnlocked;
  }
  
  // 获取解锁进度
  getUnlockProgress() {
    const totalEggs = this.easterEggs.size;
    const foundEggs = this.game.gameState.easterEggsFound.length;
    
    return {
      found: foundEggs,
      total: totalEggs,
      percentage: totalEggs > 0 ? (foundEggs / totalEggs) * 100 : 0
    };
  }
  
  // 重置输入历史
  resetInputHistory() {
    this.keyHistory = [];
    this.elevatorInputHistory = [];
  }
}
window.HiddenEndingSystem = HiddenEndingSystem;