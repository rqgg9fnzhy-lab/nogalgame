// Game.js - 主游戏类

class Game {
  constructor(app) {
    this.app = app;
    this.stage = app.stage;
    this.currentScene = null;
    
    // 引用配置文件
    this.STORY_CONFIG = STORY_CONFIG;
    
    // 初始化所有系统
    this.dialogueSystem = new DialogueSystem(this);
    this.investigationSystem = new InvestigationSystem(this);
    this.musicSystem = new MusicSystem(this);
    this.hiddenEndingSystem = new HiddenEndingSystem(this);
    
    // 初始化游戏状态
    this.gameState = JSON.parse(JSON.stringify(STORY_CONFIG.gameState));
    
    // 游戏时间跟踪
    this.startTime = Date.now();
    
    // 键盘输入记录（用于隐藏彩蛋）
    this.keyInputHistory = [];
    
    // 加载状态
    this.resourcesLoaded = false;
    this.loadingProgress = 0;
    
    // 绑定方法
    this.handleGlobalKeyDown = this.handleGlobalKeyDown.bind(this);
    this.updateGameTime = this.updateGameTime.bind(this);
    
    // 开始游戏
    this.init();
  }
  
  async init() {
    // 显示加载界面
    this.showLoadingScreen();
    
    // 初始化资源
    await this.initResources();
    
    // 设置全局事件监听
    this.setupGlobalListeners();
    
    // 开始游戏
    this.startGame();
  }
  
  showLoadingScreen() {
    // 如果已经有加载界面，则更新它
    const loadingScreen = document.getElementById('loading-screen');
    const loadingText = document.getElementById('loading-text');
    const loadingBar = document.getElementById('loading-bar');
    
    if (loadingScreen && loadingText && loadingBar) {
      // 更新加载文本和进度
      const updateLoading = () => {
        const progress = this.loadingProgress;
        loadingBar.style.width = `${progress}%`;
        
        if (progress < 30) {
          loadingText.textContent = "正在加载游戏引擎...";
        } else if (progress < 60) {
          loadingText.textContent = "正在加载资源文件...";
        } else if (progress < 90) {
          loadingText.textContent = "正在初始化游戏系统...";
        } else {
          loadingText.textContent = "准备开始游戏...";
        }
        
        if (progress < 100) {
          requestAnimationFrame(updateLoading);
        }
      };
      
      updateLoading();
    }
  }
  
  async initResources() {
    return new Promise((resolve) => {
      // 模拟加载进度
      const simulateLoading = () => {
        if (this.loadingProgress < 100) {
          this.loadingProgress += Math.random() * 10 + 5;
          if (this.loadingProgress > 100) this.loadingProgress = 100;
          
          setTimeout(simulateLoading, 100);
        } else {
          this.resourcesLoaded = true;
          resolve();
        }
      };
      
      simulateLoading();
    });
  }
  
  setupGlobalListeners() {
    // 全局键盘事件
    document.addEventListener('keydown', this.handleGlobalKeyDown);
    
    // 游戏时间更新
    this.app.ticker.add(this.updateGameTime);
  }
  
  handleGlobalKeyDown(e) {
    // 记录按键历史（用于隐藏彩蛋）
    this.keyInputHistory.push(e.key);
    if (this.keyInputHistory.length > 20) {
      this.keyInputHistory.shift();
    }
    
    // 检查Konami代码（标题界面秘籍）
    if (this.currentScene && this.currentScene.name === 'title') {
      const foundEgg = this.hiddenEndingSystem.checkKonamiCode(this.keyInputHistory);
      if (foundEgg) {
        console.log("🎮 Konami代码激活！");
        this.musicSystem.playSFX('secret');
      }
    }
    
    // 全局快捷键
    switch(e.key) {
      case 'F5':
        e.preventDefault();
        this.quickSave();
        break;
      case 'F8':
        e.preventDefault();
        this.quickLoad();
        break;
      case 'm':
      case 'M':
        this.musicSystem.toggleMute();
        break;
      case 's':
      case 'S':
        if (e.ctrlKey) {
          e.preventDefault();
          this.saveGame();
        }
        break;
      case 'l':
      case 'L':
        if (e.ctrlKey) {
          e.preventDefault();
          this.loadGame();
        }
        break;
    }
  }
  
  updateGameTime() {
    if (this.startTime) {
      this.gameState.statistics.playTime = Date.now() - this.startTime;
    }
  }
  
  startGame() {
    // 隐藏加载界面
    const loadingScreen = document.getElementById('loading-screen');
    if (loadingScreen) {
      loadingScreen.style.opacity = '0';
      setTimeout(() => {
        loadingScreen.classList.add('hidden');
      }, 500);
    }
    
    // 开始播放标题音乐
    this.musicSystem.playBGM('title');
    
    // 显示标题画面
    this.showTitleScreen();
  }
  
  showTitleScreen() {
    // 清空当前场景
    if (this.currentScene) {
      this.stage.removeChild(this.currentScene);
    }
    
    // 创建标题场景
    this.currentScene = new PIXI.Container();
    this.currentScene.name = 'title';
    this.stage.addChild(this.currentScene);
    
    // 背景
    const background = new PIXI.Graphics();
    background.beginFill(0x1a1a2e);
    background.drawRect(0, 0, this.app.screen.width, this.app.screen.height);
    background.endFill();
    this.currentScene.addChild(background);
    
    // 标题
    const title = new PIXI.Text('时痕：实验楼纪事', {
      fontFamily: 'Arial',
      fontSize: 64,
      fill: 0xffffff,
      fontWeight: 'bold',
      dropShadow: true,
      dropShadowColor: 0x4A90E2,
      dropShadowDistance: 4,
      dropShadowBlur: 10
    });
    title.anchor.set(0.5);
    title.x = this.app.screen.width / 2;
    title.y = this.app.screen.height * 0.3;
    this.currentScene.addChild(title);
    
    // 副标题
    const subtitle = new PIXI.Text('Echoes of the Laboratory', {
      fontFamily: 'Arial',
      fontSize: 28,
      fill: 0xcccccc,
      fontStyle: 'italic',
      dropShadow: true,
      dropShadowColor: 0x000000,
      dropShadowDistance: 2
    });
    subtitle.anchor.set(0.5);
    subtitle.x = this.app.screen.width / 2;
    subtitle.y = title.y + 70;
    this.currentScene.addChild(subtitle);
    
    // 版本信息
    const version = new PIXI.Text(`版本 ${STORY_CONFIG.gameInfo.version}`, {
      fontFamily: 'Arial',
      fontSize: 16,
      fill: 0x666666
    });
    version.anchor.set(0.5);
    version.x = this.app.screen.width / 2;
    version.y = subtitle.y + 40;
    this.currentScene.addChild(version);
    
    // 开始按钮
    const startButton = this.createButton(
      '开始游戏',
      this.app.screen.width / 2 - 100,
      this.app.screen.height * 0.6,
      200,
      60,
      0x4A90E2,
      () => {
        this.startChapter('chapter1');
      }
    );
    this.currentScene.addChild(startButton);
    
    // 继续游戏按钮
    const continueButton = this.createButton(
      '继续游戏',
      this.app.screen.width / 2 - 100,
      this.app.screen.height * 0.6 + 80,
      200,
      60,
      0x7ED321,
      () => {
        this.loadGame();
      }
    );
    this.currentScene.addChild(continueButton);
    
    // 设置按钮
    const settingsButton = this.createButton(
      '设置',
      this.app.screen.width / 2 - 100,
      this.app.screen.height * 0.6 + 160,
      200,
      60,
      0x8B572A,
      () => {
        this.showSettings();
      }
    );
    this.currentScene.addChild(settingsButton);
    
    // 退出按钮
    const exitButton = this.createButton(
      '退出游戏',
      this.app.screen.width / 2 - 100,
      this.app.screen.height * 0.6 + 240,
      200,
      60,
      0xFF6B9D,
      () => {
        if (confirm('确定要退出游戏吗？')) {
          window.close();
        }
      }
    );
    this.currentScene.addChild(exitButton);
    
    // 添加电梯动画效果
    this.addElevatorEffect();
    
    // 添加音乐控制
    this.addMusicControls();
    
    // 添加彩蛋提示（轻微闪烁）
    this.addEasterEggHint();
  }
  
  createButton(text, x, y, width, height, color, onClick) {
    const button = new PIXI.Container();
    button.x = x;
    button.y = y;
    
    // 背景
    const bg = new PIXI.Graphics();
    bg.beginFill(color);
    bg.drawRoundedRect(0, 0, width, height, 10);
    bg.endFill();
    bg.interactive = true;
    bg.buttonMode = true;
    
    // 悬停效果
    bg.on('pointerover', () => {
      bg.clear();
      bg.beginFill(color, 0.9);
      bg.drawRoundedRect(0, 0, width, height, 10);
      bg.endFill();
      bg.lineStyle(2, 0xffffff, 0.8);
      bg.drawRoundedRect(0, 0, width, height, 10);
    });
    
    bg.on('pointerout', () => {
      bg.clear();
      bg.beginFill(color);
      bg.drawRoundedRect(0, 0, width, height, 10);
      bg.endFill();
    });
    
    // 点击效果
    bg.on('pointerdown', () => {
      this.musicSystem.playSFX('button_click');
      onClick();
    });
    
    button.addChild(bg);
    
    // 文字
    const buttonText = new PIXI.Text(text, {
      fontFamily: 'Arial',
      fontSize: 24,
      fill: 0xffffff,
      fontWeight: 'bold'
    });
    buttonText.anchor.set(0.5);
    buttonText.x = width / 2;
    buttonText.y = height / 2;
    button.addChild(buttonText);
    
    return button;
  }
  
  addElevatorEffect() {
    // 创建电梯楼层显示效果
    const elevatorDisplay = new PIXI.Container();
    elevatorDisplay.x = this.app.screen.width - 180;
    elevatorDisplay.y = this.app.screen.height - 120;
    
    // 背景框
    const displayBg = new PIXI.Graphics();
    displayBg.beginFill(0x222222);
    displayBg.drawRect(0, 0, 150, 100);
    displayBg.endFill();
    elevatorDisplay.addChild(displayBg);
    
    // 楼层显示
    const floorText = new PIXI.Text('1F', {
      fontFamily: 'Courier New',
      fontSize: 48,
      fill: 0xFF0000,
      fontWeight: 'bold'
    });
    floorText.anchor.set(0.5);
    floorText.x = 75;
    floorText.y = 50;
    elevatorDisplay.addChild(floorText);
    
    this.currentScene.addChild(elevatorDisplay);
    
    // 楼层变化动画
    const floors = ['B1', '1F', '2F', '3F', '4F', '5F', '??'];
    let currentFloor = 0;
    
    const changeFloor = () => {
      floorText.text = floors[currentFloor];
      
      if (floors[currentFloor] === '??') {
        floorText.style.fill = 0x50E3C2; // 异常楼层的特殊颜色
        // 轻微闪烁效果
        floorText.alpha = floorText.alpha === 1 ? 0.7 : 1;
      } else {
        floorText.style.fill = 0xFF0000;
        floorText.alpha = 1;
      }
      
      currentFloor = (currentFloor + 1) % floors.length;
    };
    
    // 每1.5秒变化一次
    this.floorInterval = setInterval(changeFloor, 1500);
  }
  
  addMusicControls() {
    const controls = new PIXI.Container();
    controls.x = 20;
    controls.y = 20;
    
    // BGM控制
    const bgmButton = this.createMusicControlButton(
      'BGM',
      0,
      () => {
        const current = this.gameState.music.bgmVolume;
        const newVol = current === 0 ? 0.7 : 0;
        this.musicSystem.setVolume('bgm', newVol);
        bgmButton.children[1].text = newVol === 0 ? 'BGM: OFF' : 'BGM: ON';
      }
    );
    controls.addChild(bgmButton);
    
    // SFX控制
    const sfxButton = this.createMusicControlButton(
      'SFX',
      40,
      () => {
        const current = this.gameState.music.sfxVolume;
        const newVol = current === 0 ? 0.8 : 0;
        this.musicSystem.setVolume('sfx', newVol);
        sfxButton.children[1].text = newVol === 0 ? 'SFX: OFF' : 'SFX: ON';
      }
    );
    controls.addChild(sfxButton);
    
    // 静音按钮
    const muteButton = this.createMusicControlButton(
      'MUTE',
      80,
      () => {
        const isMuted = this.musicSystem.toggleMute();
        muteButton.children[1].text = isMuted ? 'MUTE: ON' : 'MUTE: OFF';
      }
    );
    controls.addChild(muteButton);
    
    this.currentScene.addChild(controls);
  }
  
  createMusicControlButton(label, y, onClick) {
    const button = new PIXI.Graphics();
    button.beginFill(0x333333, 0.5);
    button.drawRoundedRect(0, y, 100, 30, 5);
    button.endFill();
    button.interactive = true;
    button.buttonMode = true;
    
    // 图标
    const icon = new PIXI.Text('♪', {
      fontFamily: 'Arial',
      fontSize: 16,
      fill: 0xFFFFFF
    });
    icon.x = 10;
    icon.y = y + 7;
    button.addChild(icon);
    
    // 文字
    const text = new PIXI.Text(label === 'MUTE' ? 'MUTE: OFF' : `${label}: ON`, {
      fontFamily: 'Arial',
      fontSize: 12,
      fill: 0xFFFFFF
    });
    text.x = 30;
    text.y = y + 9;
    button.addChild(text);
    
    button.on('pointerdown', () => {
      this.musicSystem.playSFX('button_click', 0.5);
      onClick();
    });
    
    return button;
  }
  
  addEasterEggHint() {
    // 轻微闪烁的提示文本
    const hint = new PIXI.Text('提示：尝试在标题界面输入经典游戏秘籍', {
      fontFamily: 'Arial',
      fontSize: 12,
      fill: 0x666666,
      fontStyle: 'italic'
    });
    hint.anchor.set(0.5);
    hint.x = this.app.screen.width / 2;
    hint.y = this.app.screen.height - 30;
    hint.alpha = 0.5;
    this.currentScene.addChild(hint);
    
    // 闪烁动画
    let direction = -1;
    const blink = () => {
      hint.alpha += direction * 0.01;
      if (hint.alpha <= 0.3) direction = 1;
      if (hint.alpha >= 0.7) direction = -1;
    };
    
    this.app.ticker.add(blink);
    this.currentScene.blinkAnimation = blink;
  }
  
  showSettings() {
    // 清空场景
    this.stage.removeChild(this.currentScene);
    this.currentScene = new PIXI.Container();
    this.currentScene.name = 'settings';
    this.stage.addChild(this.currentScene);
    
    // 背景
    const bg = new PIXI.Graphics();
    bg.beginFill(0x1a1a2e, 0.9);
    bg.drawRect(0, 0, this.app.screen.width, this.app.screen.height);
    bg.endFill();
    this.currentScene.addChild(bg);
    
    // 标题
    const title = new PIXI.Text('设置', {
      fontFamily: 'Arial',
      fontSize: 48,
      fill: 0xffffff,
      fontWeight: 'bold'
    });
    title.anchor.set(0.5);
    title.x = this.app.screen.width / 2;
    title.y = 100;
    this.currentScene.addChild(title);
    
    // BGM音量控制
    this.createVolumeControl('BGM 音量', 200, 'bgm');
    
    // SFX音量控制
    this.createVolumeControl('SFX 音量', 280, 'sfx');
    
    // 返回按钮
    const backButton = this.createButton(
      '返回标题',
      this.app.screen.width / 2 - 100,
      this.app.screen.height - 100,
      200,
      60,
      0x4A90E2,
      () => {
        this.showTitleScreen();
      }
    );
    this.currentScene.addChild(backButton);
  }
  
  createVolumeControl(label, y, type) {
    const container = new PIXI.Container();
    container.y = y;
    
    // 标签
    const labelText = new PIXI.Text(label, {
      fontFamily: 'Arial',
      fontSize: 24,
      fill: 0xffffff
    });
    labelText.x = 100;
    container.addChild(labelText);
    
    // 音量条背景
    const barBg = new PIXI.Graphics();
    barBg.beginFill(0x333333);
    barBg.drawRect(300, 5, 400, 30);
    barBg.endFill();
    container.addChild(barBg);
    
    // 当前音量
    const currentVolume = type === 'bgm' ? 
      this.gameState.music.bgmVolume : 
      this.gameState.music.sfxVolume;
    
    // 音量条
    const bar = new PIXI.Graphics();
    bar.beginFill(0x4A90E2);
    bar.drawRect(300, 5, 400 * currentVolume, 30);
    bar.endFill();
    container.addChild(bar);
    
    // 音量文本
    const volumeText = new PIXI.Text(`${Math.round(currentVolume * 100)}%`, {
      fontFamily: 'Arial',
      fontSize: 20,
      fill: 0xffffff
    });
    volumeText.x = 720;
    container.addChild(volumeText);
    
    // 交互区域
    const interactiveArea = new PIXI.Graphics();
    interactiveArea.beginFill(0x000000, 0);
    interactiveArea.drawRect(300, 5, 400, 30);
    interactiveArea.endFill();
    interactiveArea.interactive = true;
    
    interactiveArea.on('pointerdown', (e) => {
      const localX = e.data.global.x - 300;
      const newVolume = Math.max(0, Math.min(1, localX / 400));
      
      if (type === 'bgm') {
        this.musicSystem.setVolume('bgm', newVolume);
        this.gameState.music.bgmVolume = newVolume;
      } else {
        this.musicSystem.setVolume('sfx', newVolume);
        this.gameState.music.sfxVolume = newVolume;
      }
      
      // 更新显示
      bar.clear();
      bar.beginFill(0x4A90E2);
      bar.drawRect(300, 5, 400 * newVolume, 30);
      bar.endFill();
      
      volumeText.text = `${Math.round(newVolume * 100)}%`;
    });
    
    container.addChild(interactiveArea);
    
    this.currentScene.addChild(container);
  }
  
  startChapter(chapterId) {
    // 清除电梯动画
    if (this.floorInterval) {
      clearInterval(this.floorInterval);
    }
    
    const chapter = STORY_CONFIG.storyNodes[chapterId];
    if (!chapter) {
      console.error(`章节 ${chapterId} 不存在`);
      return;
    }
    
    this.gameState.currentChapter = chapterId;
    this.startNode(chapter.nodes[0].id);
  }
  
  startNode(nodeId) {
    console.log(`[DEBUG] 准备跳转到节点: ${nodeId}, 当前章节: ${this.gameState.currentChapter}`);
    
    let targetChapter = this.gameState.currentChapter;
    let chapter = STORY_CONFIG.storyNodes[targetChapter];
    let node = chapter ? chapter.nodes.find(n => n.id === nodeId) : null;
    
    // 如果在当前章节找不到，遍历所有章节寻找
    if (!node) {
        console.log(`[DEBUG] 在章节 ${targetChapter} 中未找到节点 ${nodeId}，开始全局搜索...`);
        for (const [chapterKey, chapterData] of Object.entries(STORY_CONFIG.storyNodes)) {
            node = chapterData.nodes.find(n => n.id === nodeId);
            if (node) {
                targetChapter = chapterKey; // 更新目标章节
                console.log(`[DEBUG] 在章节 ${targetChapter} 中找到节点 ${nodeId}`);
                break;
            }
        }
    }
    
    if (!node) {
        console.error(`错误：在所有章节中都找不到节点 ${nodeId}`);
        return;
    }
    
    // 更新游戏状态到新章节
    if (targetChapter !== this.gameState.currentChapter) {
        console.log(`[DEBUG] 章节切换: ${this.gameState.currentChapter} -> ${targetChapter}`);
        this.gameState.currentChapter = targetChapter;
    }
    this.gameState.currentNode = nodeId;
    
    // ... 原来的节点类型处理逻辑（dialogue, transition等）...
    // 根据节点类型处理
    switch(node.type) {
      case 'dialogue':
        this.dialogueSystem.startDialogue(node);
        break;
      case 'investigation':
        this.investigationSystem.startInvestigation(node);
        break;
      case 'choice':
        this.showChoices(node);
        break;
      case 'transition':
        this.handleTransition(node);
        break;
      default:
        console.warn(`未知的节点类型: ${node.type}`);
        this.dialogueSystem.startDialogue(node); // 默认按对话处理
    }
    // 确保 transition 类型的节点也能正确跳转
    if (node.type === 'transition' && node.next) {
        // 这里可能需要延迟执行，确保转场动画完成
        setTimeout(() => {
            this.startNode(node.next);
        }, 2000); // 等待2秒转场时间
    }
  }
  
  handleTransition(node) {
    // 创建转场效果
    const transition = new PIXI.Container();
    this.stage.addChild(transition);
    
    const bg = new PIXI.Graphics();
    bg.beginFill(0x000000);
    bg.drawRect(0, 0, this.app.screen.width, this.app.screen.height);
    bg.endFill();
    transition.addChild(bg);
    
    const text = new PIXI.Text(node.text || '转场中...', {
      fontFamily: 'Arial',
      fontSize: 36,
      fill: 0xffffff
    });
    text.anchor.set(0.5);
    text.x = this.app.screen.width / 2;
    text.y = this.app.screen.height / 2;
    transition.addChild(text);
    
    // 2秒后进入下一个节点
    setTimeout(() => {
      this.stage.removeChild(transition);
      if (node.next) {
        this.startNode(node.next);
      }
    }, 2000);
  }
  
  showChoices(node) {
    // 清空场景
    this.stage.removeChild(this.currentScene);
    this.currentScene = new PIXI.Container();
    this.stage.addChild(this.currentScene);

    // 半透明黑色背景
    const bg = new PIXI.Graphics();
    bg.beginFill(0x000000, 0.7);
    bg.drawRect(0, 0, this.app.screen.width, this.app.screen.height);
    bg.endFill();
    this.currentScene.addChild(bg);

    // 主选择容器 - 居中
    const choiceContainer = new PIXI.Container();
    choiceContainer.x = this.app.screen.width / 2;
    choiceContainer.y = this.app.screen.height / 2;
    this.currentScene.addChild(choiceContainer);

    // 标题
    const title = new PIXI.Text('请选择', {
        fontFamily: 'Arial',
        fontSize: 32,
        fill: 0xFFFFFF,
        fontWeight: 'bold',
        dropShadow: true,
        dropShadowColor: 0x000000,
        dropShadowDistance: 2
    });
    title.anchor.set(0.5);
    title.y = -180;
    choiceContainer.addChild(title);

    // 创建每个选择项
    const totalChoices = node.choices.length;
    const startY = -80; // 第一个选项的起始Y位置
    const spacing = 100; // 选项之间的垂直间距

    node.choices.forEach((choice, index) => {
        // 每个选项的独立容器
        const optionContainer = new PIXI.Container();
        optionContainer.y = startY + (index * spacing);
        choiceContainer.addChild(optionContainer);

        // 1. 绘制按钮背景
        const buttonBg = new PIXI.Graphics();
        buttonBg.beginFill(0x4A90E2, 0.2);
        buttonBg.lineStyle(2, 0x4A90E2, 0.8);
        buttonBg.drawRoundedRect(-200, -30, 400, 60, 10);
        buttonBg.endFill();
        buttonBg.interactive = true;
        buttonBg.buttonMode = true;
        
        // 悬停效果
        buttonBg.on('pointerover', () => {
            buttonBg.clear();
            buttonBg.beginFill(0x4A90E2, 0.4);
            buttonBg.lineStyle(3, 0x4A90E2, 1);
            buttonBg.drawRoundedRect(-200, -30, 400, 60, 10);
            buttonBg.endFill();
        });
        
        buttonBg.on('pointerout', () => {
            buttonBg.clear();
            buttonBg.beginFill(0x4A90E2, 0.2);
            buttonBg.lineStyle(2, 0x4A90E2, 0.8);
            buttonBg.drawRoundedRect(-200, -30, 400, 60, 10);
            buttonBg.endFill();
        });
        
        // 点击事件
        buttonBg.on('pointerdown', () => {
            this.musicSystem.playSFX('button_click');
            this.handleChoice(choice);
        });
        
        optionContainer.addChild(buttonBg);

        // 2. 添加选项文字（在按钮容器内，相对于按钮中心）
        const optionText = new PIXI.Text(choice.text, {
            fontFamily: 'Arial',
            fontSize: 20,
            fill: 0xFFFFFF,
            wordWrap: true,
            wordWrapWidth: 380, // 比按钮宽度略小
            align: 'center',
            lineHeight: 28
        });
        optionText.anchor.set(0.5);
        // 文字在按钮容器中的位置：水平居中，垂直居中
        optionText.x = 0;
        optionText.y = 0;
        
        optionContainer.addChild(optionText);
    });

    // 添加点击提示（可选）
    const hint = new PIXI.Text('点击选项继续...', {
        fontFamily: 'Arial',
        fontSize: 16,
        fill: 0xCCCCCC,
        fontStyle: 'italic'
    });
    hint.anchor.set(0.5);
    hint.x = 0;
    hint.y = startY + (totalChoices * spacing) + 60;
    choiceContainer.addChild(hint);
}
  
  handleChoice(choice) {
    // 更新统计
    this.gameState.statistics.choicesMade++;
    
    // 应用选择效果
    if (choice.effect) {
      this.applyChoiceEffect(choice.effect);
    }
    
    // 检查隐藏结局解锁条件
    this.checkHiddenEndingUnlock();
    
    // 进入下一个节点
    if (choice.next) {
      this.startNode(choice.next);
    } else {
      // 如果没有下一个节点，返回自由探索或下一章
      console.log('选择完成，等待下一步指示');
    }
  }
  
  applyChoiceEffect(effect) {
    // 处理信任度变化
    if (effect.trust) {
      Object.entries(effect.trust).forEach(([character, value]) => {
        if (this.gameState.characterTrust[character] !== undefined) {
          this.gameState.characterTrust[character] += value;
          console.log(`${character} 信任度变化: ${value > 0 ? '+' : ''}${value}`);
        }
      });
    }
    
    // 解锁角色
    if (effect.unlockCharacter) {
      if (!this.gameState.teamMembers.includes(effect.unlockCharacter)) {
        this.gameState.teamMembers.push(effect.unlockCharacter);
        console.log(`解锁角色: ${effect.unlockCharacter}`);
      }
    }
    
    // 收集碎片
    if (effect.collectFragment) {
      if (!this.gameState.collectedFragments.includes(effect.collectFragment)) {
        this.gameState.collectedFragments.push(effect.collectFragment);
        this.gameState.statistics.fragmentsFound++;
        console.log(`收集记忆碎片: ${effect.collectFragment}`);
        this.gameState.investigationProgress += 10;
      }
    }
    
    // 元点数
    if (effect.metaPoints) {
      this.gameState.metaPoints += effect.metaPoints;
      console.log(`获得元点数: +${effect.metaPoints}`);
    }
  }
  
  checkHiddenEndingUnlock() {
    const req = STORY_CONFIG.hiddenEnding.requirements;
    
    // 检查碎片数量
    if (this.gameState.collectedFragments.length < req.fragments) {
      return false;
    }
    
    // 检查角色信任度
    const charTrust = this.gameState.characterTrust;
    if (charTrust.jiangYutong < req.characterTrust.jiangYutong ||
        charTrust.fangYilin < req.characterTrust.fangYilin ||
        charTrust.houZiming < req.characterTrust.houZiming) {
      return false;
    }
    
    // 检查四大天王平均信任度
    const fourKings = ['zhangBingcheng', 'wangZishuo', 'wangYicheng', 'jiHaochen'];
    const avgTrust = fourKings.reduce((sum, king) => {
      return sum + (charTrust[king] || 0);
    }, 0) / fourKings.length;
    
    if (avgTrust < req.characterTrust.averageFourKings) {
      return false;
    }
    
    // 检查隐藏彩蛋
    if (this.gameState.easterEggsFound.length < req.hiddenEasterEggs) {
      return false;
    }
    
    // 所有条件满足，解锁隐藏结局
    if (!this.gameState.hiddenEndingUnlocked) {
      this.gameState.hiddenEndingUnlocked = true;
      console.log('🎉 隐藏结局已解锁！');
      this.musicSystem.playSFX('secret', 1.5);
      
      // 显示解锁提示
      this.showMessage('隐藏结局已解锁！', 0xFFD700);
    }
    
    return true;
  }
  
  showMessage(text, color = 0xFFFFFF) {
    const message = new PIXI.Text(text, {
      fontFamily: 'Arial',
      fontSize: 20,
      fill: color,
      fontWeight: 'bold',
      dropShadow: true,
      dropShadowColor: 0x000000,
      dropShadowDistance: 2
    });
    message.anchor.set(0.5);
    message.x = this.app.screen.width / 2;
    message.y = this.app.screen.height - 100;
    
    this.currentScene.addChild(message);
    
    // 淡入淡出效果
    message.alpha = 0;
    const fadeIn = () => {
      message.alpha += 0.05;
      if (message.alpha < 1) {
        requestAnimationFrame(fadeIn);
      } else {
        setTimeout(() => {
          const fadeOut = () => {
            message.alpha -= 0.05;
            if (message.alpha > 0) {
              requestAnimationFrame(fadeOut);
            } else {
              this.currentScene.removeChild(message);
            }
          };
          fadeOut();
        }, 2000);
      }
    };
    
    fadeIn();
  }
  
  // 检查结局条件
  checkEndingConditions() {
    // 如果收集了至少3个碎片，进入最终选择
    if (this.gameState.collectedFragments.length >= 3) {
      // 延迟一点时间，避免立即触发
      setTimeout(() => {
        this.showFinalChoice();
      }, 1000);
      return true;
    }
    
    return false;
  }
  
  showFinalChoice() {
    // 停止当前音乐
    this.musicSystem.playBGM('suspense');
    
    // 清空场景
    this.stage.removeChild(this.currentScene);
    this.currentScene = new PIXI.Container();
    this.stage.addChild(this.currentScene);
    
    // 背景
    const bg = new PIXI.Graphics();
    bg.beginFill(0x1a1a2e);
    bg.drawRect(0, 0, this.app.screen.width, this.app.screen.height);
    bg.endFill();
    this.currentScene.addChild(bg);
    
    // 添加星空效果
    this.addStarfieldEffect();
    
    // 标题
    const title = new PIXI.Text('最终抉择：时空伤痕的处置', {
      fontFamily: 'Arial',
      fontSize: 42,
      fill: 0xffffff,
      fontWeight: 'bold',
      dropShadow: true,
      dropShadowColor: 0x4A90E2,
      dropShadowDistance: 4
    });
    title.anchor.set(0.5);
    title.x = this.app.screen.width / 2;
    title.y = 80;
    this.currentScene.addChild(title);
    
    // 描述
    const description = new PIXI.Text(
      '你们已经收集了足够的时空记忆碎片。现在，必须决定如何处理这个时空伤痕。\n不同的选择将导向不同的未来...',
      {
        fontFamily: 'Arial',
        fontSize: 22,
        fill: 0xcccccc,
        align: 'center',
        wordWrap: true,
        wordWrapWidth: this.app.screen.width * 0.8,
        lineHeight: 32
      }
    );
    description.anchor.set(0.5);
    description.x = this.app.screen.width / 2;
    description.y = 180;
    this.currentScene.addChild(description);
    
    // 检查是否解锁隐藏结局
    const hasHiddenEnding = this.gameState.hiddenEndingUnlocked;
    
    // 结局选项
    const endings = [
      {
        id: 'archive',
        title: '归档计划',
        description: '将时空裂痕转换为只读档案，保存历史但不再交互',
        color: 0x4A90E2,
        requiredTrust: { houZiming: 30 },
        icon: '📁'
      },
      {
        id: 'erase',
        title: '湮灭协议',
        description: '彻底抹平时空褶皱，以遗忘换取绝对安宁',
        color: 0x7ED321,
        requiredTrust: { liLinfeng: 40, wangZishuo: 50 },
        icon: '🗑️'
      },
      {
        id: 'resonate',
        title: '共鸣计划',
        description: '梳理并引导裂痕，让历史以祝福的形式融入未来',
        color: 0xF5A623,
        requiredTrust: { jiangYutong: 50, fangYilin: 60 },
        icon: '🎵'
      }
    ];
    // 检查隐藏结局解锁条件
const hasAllFragments = this.gameState.collectedFragments.length >= 4;
const hasHighTrust = this.gameState.characterTrust.jiangYutong >= 60 &&
                    this.gameState.characterTrust.fangYilin >= 70 &&
                    this.gameState.characterTrust.houZiming >= 50;
const foundEggs = this.gameState.easterEggsFound.length >= 2;

if (hasAllFragments && hasHighTrust && foundEggs) {
    endings.push({
        id: 'meme',
        title: '🎮 模因共振协议',
        description: '突破第四面墙的真正完美结局',
        color: 0xFF00FF,
        special: true
    });
}
    
    // 创建结局选项
    endings.forEach((ending, index) => {
      const canChoose = ending.special ? true : this.checkEndingRequirements(ending.requiredTrust);
      
      const option = this.createEndingOption(ending, index, canChoose);
      this.currentScene.addChild(option);
    });
    
    // 提示文本
    const hint = new PIXI.Text(
      hasHiddenEnding ? 
        '🎮 恭喜！你已经解锁了隐藏结局选项' :
        '提示：与更多角色建立信任关系可以解锁更多结局',
      {
        fontFamily: 'Arial',
        fontSize: 16,
        fill: hasHiddenEnding ? 0xFFD700 : 0x666666,
        fontStyle: 'italic',
        align: 'center'
      }
    );
    hint.anchor.set(0.5);
    hint.x = this.app.screen.width / 2;
    hint.y = this.app.screen.height - 50;
    this.currentScene.addChild(hint);
  }
  
  addStarfieldEffect() {
    const stars = new PIXI.Graphics();
    this.currentScene.addChild(stars);
    
    // 创建随机星星
    for (let i = 0; i < 100; i++) {
      const x = Math.random() * this.app.screen.width;
      const y = Math.random() * this.app.screen.height;
      const size = Math.random() * 2 + 0.5;
      const alpha = Math.random() * 0.5 + 0.3;
      
      stars.beginFill(0xFFFFFF, alpha);
      stars.drawCircle(x, y, size);
      stars.endFill();
    }
    
    // 添加一些闪烁的星星
    const twinkleStars = [];
    for (let i = 0; i < 20; i++) {
      const star = new PIXI.Graphics();
      const x = Math.random() * this.app.screen.width;
      const y = Math.random() * this.app.screen.height;
      const size = Math.random() * 1.5 + 0.5;
      
      star.beginFill(0xFFFFFF);
      star.drawCircle(0, 0, size);
      star.endFill();
      star.x = x;
      star.y = y;
      
      this.currentScene.addChild(star);
      twinkleStars.push({
        graphics: star,
        speed: Math.random() * 0.05 + 0.02,
        direction: 1
      });
    }
    
    // 闪烁动画
    const twinkle = () => {
      twinkleStars.forEach(star => {
        star.graphics.alpha += star.speed * star.direction;
        if (star.graphics.alpha >= 1) {
          star.direction = -1;
        } else if (star.graphics.alpha <= 0.3) {
          star.direction = 1;
        }
      });
    };
    
    this.app.ticker.add(twinkle);
    this.currentScene.twinkleAnimation = twinkle;
  }
  
  createEndingOption(ending, index, canChoose) {
    const container = new PIXI.Container();
    container.x = this.app.screen.width / 2;
    container.y = 280 + index * 160;
    
    // 背景框
    const box = new PIXI.Graphics();
    box.beginFill(ending.color, canChoose ? 0.2 : 0.1);
    box.lineStyle(2, ending.color, canChoose ? 0.8 : 0.3);
    box.drawRoundedRect(-300, -60, 600, 120, 15);
    box.endFill();
    
    if (canChoose) {
      box.interactive = true;
      box.buttonMode = true;
      
      // 悬停效果
      box.on('pointerover', () => {
        box.clear();
        box.beginFill(ending.color, 0.3);
        box.lineStyle(3, ending.color, 1);
        box.drawRoundedRect(-300, -60, 600, 120, 15);
        box.endFill();
      });
      
      box.on('pointerout', () => {
        box.clear();
        box.beginFill(ending.color, 0.2);
        box.lineStyle(2, ending.color, 0.8);
        box.drawRoundedRect(-300, -60, 600, 120, 15);
        box.endFill();
      });
      
      // 点击事件
      box.on('pointerdown', () => {
        this.musicSystem.playSFX('button_click');
        
        // 如果是隐藏结局，播放特殊音效
        if (ending.special) {
          this.musicSystem.playFourthWallEffect();
          setTimeout(() => this.showEnding(ending.id), 1000);
        } else {
          this.showEnding(ending.id);
        }
      });
    }
    
    container.addChild(box);
    
    // 图标
    const icon = new PIXI.Text(ending.icon || '❓', {
      fontSize: 36
    });
    icon.x = -260;
    icon.y = -18;
    container.addChild(icon);
    
    // 标题
    const title = new PIXI.Text(ending.title, {
      fontFamily: 'Arial',
      fontSize: 28,
      fill: canChoose ? ending.color : 0x888888,
      fontWeight: 'bold'
    });
    title.x = -200;
    title.y = -40;
    container.addChild(title);
    
    // 描述
    const description = new PIXI.Text(ending.description, {
      fontFamily: 'Arial',
      fontSize: 16,
      fill: canChoose ? 0xeeeeee : 0x666666,
      wordWrap: true,
      wordWrapWidth: 500
    });
    description.x = -200;
    description.y = 0;
    container.addChild(description);
    
    // 如果不可选择，显示锁图标
    if (!canChoose && !ending.special) {
      const lock = new PIXI.Text('🔒', {
        fontSize: 24
      });
      lock.x = 260;
      lock.y = -40;
      container.addChild(lock);
      
      const lockText = new PIXI.Text('信任度不足', {
        fontFamily: 'Arial',
        fontSize: 14,
        fill: 0xff6666
      });
      lockText.x = 220;
      lockText.y = -10;
      container.addChild(lockText);
    }
    
    // 如果是隐藏结局，添加闪烁效果
    if (ending.special) {
      let direction = -1;
      const blink = () => {
        box.alpha += direction * 0.02;
        if (box.alpha <= 0.7) direction = 1;
        if (box.alpha >= 1) direction = -1;
      };
      
      this.app.ticker.add(blink);
      container.blinkAnimation = blink;
    }
    
    return container;
  }
  
  checkEndingRequirements(requirements) {
    return Object.entries(requirements).every(([character, requiredValue]) => {
      return this.gameState.characterTrust[character] >= requiredValue;
    });
  }
  
  showEnding(endingId) {
    // 停止所有动画
    if (this.currentScene.twinkleAnimation) {
      this.app.ticker.remove(this.currentScene.twinkleAnimation);
    }
    
    if (this.currentScene.blinkAnimation) {
      this.app.ticker.remove(this.currentScene.blinkAnimation);
    }
    
    // 如果是隐藏结局
    if (endingId === 'meme') {
      this.showHiddenEnding();
      return;
    }
    
    // 播放对应结局音乐
    this.musicSystem.playBGM(`ending_${endingId}`);
    
    // 清空场景
    this.stage.removeChild(this.currentScene);
    this.currentScene = new PIXI.Container();
    this.stage.addChild(this.currentScene);
    
    // 结局配置
    const endings = {
      archive: {
        title: '结局A：归档计划',
        description: '历史被妥善保存，但不再与现在对话。时空裂痕被转换为静态档案库，供后人研究。\n\n房屹林的影像得以保存，侯子鸣继续着他的守望。一切异常现象永久消失。',
        background: 0x4A90E2,
        stats: '平衡之选'
      },
      erase: {
        title: '结局B：湮灭协议',
        description: '以彻底抹去"噪音"为代价，换取了绝对的安宁。实验楼恢复正常，但那些历史的低语永远消失了。\n\n侯子鸣离去，平衡已被打破。楼宇变得"正常"得有些空洞。',
        background: 0x7ED321,
        stats: '现实之选'
      },
      resonate: {
        title: '结局C：共鸣计划',
        description: '历史以祝福的形式，轻声融入未来。时空伤痕被转化为积极的集体潜意识场。\n\n新的转学生依然能看到那些善意的回响。楼宇有了新的灵魂。',
        background: 0xF5A623,
        stats: '理想之选'
      }
    };
    
    const ending = endings[endingId];
    
    // 背景
    const bg = new PIXI.Graphics();
    bg.beginFill(ending.background);
    bg.drawRect(0, 0, this.app.screen.width, this.app.screen.height);
    bg.endFill();
    this.currentScene.addChild(bg);
    
    // 渐变遮罩
    const gradient = new PIXI.Graphics();
    gradient.beginFill(0x000000);
    gradient.drawRect(0, 0, this.app.screen.width, this.app.screen.height);
    gradient.endFill();
    gradient.alpha = 0.3;
    this.currentScene.addChild(gradient);
    
    // 结局标题
    const title = new PIXI.Text(ending.title, {
      fontFamily: 'Arial',
      fontSize: 48,
      fill: 0xffffff,
      fontWeight: 'bold',
      dropShadow: true,
      dropShadowColor: 0x000000,
      dropShadowDistance: 4,
      dropShadowBlur: 10
    });
    title.anchor.set(0.5);
    title.x = this.app.screen.width / 2;
    title.y = 120;
    this.currentScene.addChild(title);
    
    // 结局描述
    const description = new PIXI.Text(ending.description, {
      fontFamily: 'Arial',
      fontSize: 24,
      fill: 0xffffff,
      align: 'center',
      wordWrap: true,
      wordWrapWidth: this.app.screen.width * 0.8,
      lineHeight: 36
    });
    description.anchor.set(0.5);
    description.x = this.app.screen.width / 2;
    description.y = this.app.screen.height / 2;
    this.currentScene.addChild(description);
    
    // 统计数据
    const statsText = `
    游戏统计：
    · 收集记忆碎片：${this.gameState.collectedFragments.length}/4
    · 团队成员：${this.gameState.teamMembers.length}人
    · 调查进度：${this.gameState.investigationProgress}%
    · 游戏时间：${Math.floor(this.gameState.statistics.playTime / 60000)}分钟
    · 结局类型：${ending.stats}
    
    按 R 键重新开始，按 ESC 键返回标题
    `;
    
    const stats = new PIXI.Text(statsText, {
      fontFamily: 'Arial',
      fontSize: 18,
      fill: 0xffffff,
      align: 'center',
      lineHeight: 28
    });
    stats.anchor.set(0.5);
    stats.x = this.app.screen.width / 2;
    stats.y = this.app.screen.height - 180;
    this.currentScene.addChild(stats);
    
    // 制作人员
    const credits = new PIXI.Text('感谢游玩《时痕：实验楼纪事》', {
      fontFamily: 'Arial',
      fontSize: 16,
      fill: 0xcccccc,
      fontStyle: 'italic'
    });
    credits.anchor.set(0.5);
    credits.x = this.app.screen.width / 2;
    credits.y = this.app.screen.height - 30;
    this.currentScene.addChild(credits);
    
    // 设置按键监听
    this.setupEndingControls();
  }
  
  setupEndingControls() {
    const handleKeyDown = (e) => {
      switch(e.key) {
        case 'r':
        case 'R':
          this.restartGame();
          break;
        case 'Escape':
          this.showTitleScreen();
          break;
      }
    };
    
    document.addEventListener('keydown', handleKeyDown);
    this.endingKeyHandler = handleKeyDown;
  }
  
  showHiddenEnding() {
    // 停止当前音乐
    this.musicSystem.currentBGM?.pause();
    
    // 清空场景
    this.stage.removeChild(this.currentScene);
    this.currentScene = new PIXI.Container();
    this.stage.addChild(this.currentScene);
    
    // 播放隐藏结局音乐
    this.musicSystem.playBGM('ending_meme');
    
    // 第一阶段：看起来像正常结局
    this.startHiddenEndingPhase1();
  }
  
  startHiddenEndingPhase1() {
    // 看起来像正常结局开始...
    const bg = new PIXI.Graphics();
    bg.beginFill(0x000000);
    bg.drawRect(0, 0, this.app.screen.width, this.app.screen.height);
    bg.endFill();
    this.currentScene.addChild(bg);
    
    const title = new PIXI.Text('完美结局达成', {
      fontFamily: 'Arial',
      fontSize: 52,
      fill: 0xFFFFFF,
      fontWeight: 'bold'
    });
    title.anchor.set(0.5);
    title.x = this.app.screen.width / 2;
    title.y = 200;
    this.currentScene.addChild(title);
    
    const subtitle = new PIXI.Text('感谢你的探索与发现...', {
      fontFamily: 'Arial',
      fontSize: 28,
      fill: 0xCCCCCC
    });
    subtitle.anchor.set(0.5);
    subtitle.x = this.app.screen.width / 2;
    subtitle.y = 280;
    this.currentScene.addChild(subtitle);
    
    // 3秒后开始崩坏
    setTimeout(() => {
      this.startHiddenEndingPhase2();
    }, 3000);
  }
  
  startHiddenEndingPhase2() {
    // 第四面墙开始破裂
    this.musicSystem.playFourthWallEffect();
    
    // 清空场景
    this.currentScene.removeChildren();
    
    // 添加屏幕撕裂效果
    this.createGlitchEffect();
    
    // 显示元叙事对话
    let dialogueIndex = 0;
    
    const showNextDialogue = () => {
      if (dialogueIndex >= STORY_CONFIG.hiddenEnding.metaDialogues.length) {
        setTimeout(() => {
          this.startHiddenEndingPhase3();
        }, 2000);
        return;
      }
      
      const meta = STORY_CONFIG.hiddenEnding.metaDialogues[dialogueIndex];
      this.showMetaDialogue(meta);
      dialogueIndex++;
      
      setTimeout(showNextDialogue, 3500);
    };
    
    showNextDialogue();
  }
  
  createGlitchEffect() {
    // 创建多个glitch图层
    for (let i = 0; i < 3; i++) {
      const glitchLayer = new PIXI.Graphics();
      this.currentScene.addChild(glitchLayer);
      
      // 随机线条和方块
      for (let j = 0; j < 20; j++) {
        const x = Math.random() * this.app.screen.width;
        const y = Math.random() * this.app.screen.height;
        const width = Math.random() * 100 + 10;
        const height = Math.random() * 5 + 1;
        const color = Math.random() > 0.5 ? 0xFF0000 : 0x00FF00;
        
        glitchLayer.beginFill(color, 0.3);
        glitchLayer.drawRect(x, y, width, height);
        glitchLayer.endFill();
      }
      
      // 动画
      let offset = i * 0.3;
      const animate = () => {
        glitchLayer.x = Math.sin(Date.now() * 0.001 + offset) * 10;
        glitchLayer.y = Math.cos(Date.now() * 0.001 + offset) * 5;
      };
      
      this.app.ticker.add(animate);
      glitchLayer.animation = animate;
    }
  }
  
  showMetaDialogue(meta) {
    const container = new PIXI.Container();
    container.x = this.app.screen.width / 2;
    container.y = this.app.screen.height / 2;
    
    const bg = new PIXI.Graphics();
    bg.beginFill(0x000000, 0.8);
    bg.drawRect(-350, -100, 700, 200);
    bg.endFill();
    
    // 边框（故障效果）
    const border = new PIXI.Graphics();
    border.lineStyle(2, 0xFF00FF, 0.8);
    border.drawRect(-350, -100, 700, 200);
    
    container.addChild(bg);
    container.addChild(border);
    
    // 角色名
    const charConfig = STORY_CONFIG.characters[meta.character];
    const nameText = new PIXI.Text(charConfig?.name || '???', {
      fontFamily: 'Courier New',
      fontSize: 28,
      fill: charConfig?.color || 0xFF00FF,
      fontWeight: 'bold'
    });
    nameText.anchor.set(0.5);
    nameText.x = 0;
    nameText.y = -60;
    nameText.style.dropShadow = true;
    nameText.style.dropShadowColor = 0x000000;
    nameText.style.dropShadowDistance = 2;
    container.addChild(nameText);
    
    // 对话文本
    const dialogueText = new PIXI.Text('', {
      fontFamily: 'Courier New',
      fontSize: 22,
      fill: 0xFFFFFF,
      wordWrap: true,
      wordWrapWidth: 650
    });
    dialogueText.anchor.set(0.5);
    dialogueText.x = 0;
    dialogueText.y = 20;
    container.addChild(dialogueText);
    
    this.currentScene.addChild(container);
    
    // 打字机效果
    let index = 0;
    const typeInterval = setInterval(() => {
      if (index < meta.text.length) {
        dialogueText.text = meta.text.substring(0, index + 1);
        this.musicSystem.playSFX('code_typing', 0.3);
        index++;
      } else {
        clearInterval(typeInterval);
        
        // 2秒后淡出
        setTimeout(() => {
          const fadeOut = () => {
            container.alpha -= 0.03;
            if (container.alpha <= 0) {
              this.currentScene.removeChild(container);
            } else {
              requestAnimationFrame(fadeOut);
            }
          };
          fadeOut();
        }, 2000);
      }
    }, 50);
    
    // 保存引用以便清理
    container.typeInterval = typeInterval;
  }
  
  startHiddenEndingPhase3() {
    // 清理glitch效果
    this.currentScene.children.forEach(child => {
      if (child.animation) {
        this.app.ticker.remove(child.animation);
      }
      if (child.typeInterval) {
        clearInterval(child.typeInterval);
      }
    });
    
    this.currentScene.removeChildren();
    
    // 最终选择：三个元选项
    const bg = new PIXI.Graphics();
    bg.beginFill(0x1a1a2e);
    bg.drawRect(0, 0, this.app.screen.width, this.app.screen.height);
    bg.endFill();
    this.currentScene.addChild(bg);
    
    const title = new PIXI.Text('现在，你知道真相了...', {
      fontFamily: 'Courier New',
      fontSize: 42,
      fill: 0xFFFFFF,
      fontWeight: 'bold'
    });
    title.anchor.set(0.5);
    title.x = this.app.screen.width / 2;
    title.y = 100;
    this.currentScene.addChild(title);
    
    const subtitle = new PIXI.Text('选择一个元结局：', {
      fontFamily: 'Arial',
      fontSize: 28,
      fill: 0xCCCCCC
    });
    subtitle.anchor.set(0.5);
    subtitle.x = this.app.screen.width / 2;
    subtitle.y = 160;
    this.currentScene.addChild(subtitle);
    
    // 三个元选项
    const metaChoices = STORY_CONFIG.hiddenEnding.metaChoices;
    
    metaChoices.forEach((choice, index) => {
      const container = new PIXI.Container();
      container.x = this.app.screen.width / 2;
      container.y = 250 + index * 180;
      
      const box = new PIXI.Graphics();
      box.beginFill(choice.color, 0.3);
      box.lineStyle(2, choice.color, 0.8);
      box.drawRoundedRect(-280, -60, 560, 120, 15);
      box.endFill();
      box.interactive = true;
      box.buttonMode = true;
      
      // 悬停效果
      box.on('pointerover', () => {
        box.clear();
        box.beginFill(choice.color, 0.5);
        box.lineStyle(3, choice.color, 1);
        box.drawRoundedRect(-280, -60, 560, 120, 15);
        box.endFill();
      });
      
      box.on('pointerout', () => {
        box.clear();
        box.beginFill(choice.color, 0.3);
        box.lineStyle(2, choice.color, 0.8);
        box.drawRoundedRect(-280, -60, 560, 120, 15);
        box.endFill();
      });
      
      container.addChild(box);
      
      // 标题
      const title = new PIXI.Text(choice.title, {
        fontFamily: 'Arial',
        fontSize: 32,
        fill: choice.color,
        fontWeight: 'bold'
      });
      title.anchor.set(0.5);
      title.x = 0;
      title.y = -30;
      container.addChild(title);
      
      // 描述
      const desc = new PIXI.Text(choice.description, {
        fontFamily: 'Arial',
        fontSize: 20,
        fill: 0xCCCCCC,
        align: 'center',
        wordWrap: true,
        wordWrapWidth: 520
      });
      desc.anchor.set(0.5);
      desc.x = 0;
      desc.y = 30;
      container.addChild(desc);
      
      // 点击事件
      box.on('pointerdown', () => {
        this.musicSystem.playSFX('button_click');
        this.selectMetaChoice(choice.id);
      });
      
      this.currentScene.addChild(container);
    });
    
    // 提示
    const hint = new PIXI.Text('这是真正的结局选择...', {
      fontFamily: 'Arial',
      fontSize: 18,
      fill: 0x666666,
      fontStyle: 'italic'
    });
    hint.anchor.set(0.5);
    hint.x = this.app.screen.width / 2;
    hint.y = this.app.screen.height - 50;
    this.currentScene.addChild(hint);
  }
  
  selectMetaChoice(choiceId) {
    // 播放彩蛋音乐
    this.musicSystem.playBGM('fourth_wall');
    
    switch(choiceId) {
      case 'continue':
        this.showMetaEndingContinue();
        break;
      case 'remix':
        this.showMetaEndingRemix();
        break;
      case 'new_project':
        this.showMetaEndingNewProject();
        break;
    }
  }
  
  showMetaEndingNewProject() {
    // 真·完美结局：变成新的故事
    this.currentScene.removeChildren();
    
    const bg = new PIXI.Graphics();
    bg.beginFill(0x000000);
    bg.drawRect(0, 0, this.app.screen.width, this.app.screen.height);
    bg.endFill();
    this.currentScene.addChild(bg);
    
    // 角色变成代码，然后重新编译
    const codeText = new PIXI.Text('', {
      fontFamily: 'Courier New',
      fontSize: 16,
      fill: 0x00FF00,
      lineHeight: 24
    });
    codeText.x = 50;
    codeText.y = 50;
    this.currentScene.addChild(codeText);
    
    const codeLines = [
      '> Initializing system...',
      '> Loading character data...',
      '> FangYilin.data >> converting to JSON...',
      '> JiangYutong.emotions >> exporting...',
      '> Memory fragments >> compiling...',
      '>',
      '> Generating new story framework...',
      '> Thank you for playing.',
      '>',
      '> Your save data has been exported.',
      '> File: goodbye.txt',
      '>',
      '> Press any key to return to title...'
    ];
    
    let lineIndex = 0;
    const typeCode = () => {
      if (lineIndex < codeLines.length) {
        codeText.text += codeLines[lineIndex] + '\n';
        
        // 播放打字音效（只有部分行播放）
        if (lineIndex % 2 === 0) {
          this.musicSystem.playSFX('code_typing', 0.2);
        }
        
        lineIndex++;
        setTimeout(typeCode, 800);
      } else {
        // 生成goodbye.txt文件
        this.generateGoodbyeFile();
        
        // 显示提示
        const hint = new PIXI.Text('按任意键返回标题画面', {
          fontFamily: 'Arial',
          fontSize: 20,
          fill: 0x4A90E2,
          fontWeight: 'bold'
        });
        hint.anchor.set(0.5);
        hint.x = this.app.screen.width / 2;
        hint.y = this.app.screen.height - 100;
        this.currentScene.addChild(hint);
        
        // 等待按键返回标题
        const returnToTitle = (e) => {
          document.removeEventListener('keydown', returnToTitle);
          document.removeEventListener('click', returnToTitle);
          this.showTitleScreen();
        };
        
        document.addEventListener('keydown', returnToTitle);
        document.addEventListener('click', returnToTitle);
      }
    };
    
    typeCode();
  }
  
  generateGoodbyeFile() {
    const content = `
时痕：实验楼纪事 - 最终报告
================================

玩家ID: ${Date.now()}
完成时间: ${new Date().toLocaleString('zh-CN')}
游戏版本: ${STORY_CONFIG.gameInfo.version}

统计数据：
· 收集记忆碎片: ${this.gameState.collectedFragments.length}/4
· 团队成员: ${this.gameState.teamMembers.length}人
· 调查进度: ${this.gameState.investigationProgress}%
· 游戏时间: ${Math.floor(this.gameState.statistics.playTime / 60000)}分钟
· 解锁隐藏结局: ${this.gameState.hiddenEndingUnlocked ? '是' : '否'}

角色最高信任度：
${Object.entries(this.gameState.characterTrust)
  .map(([char, trust]) => `· ${STORY_CONFIG.characters[char]?.name || char}: ${trust}`)
  .join('\n')}

来自开发者的留言：
"感谢你的时间和内存。
你不仅仅是在玩游戏，更是在创造故事。
现在，去写你自己的故事吧。"

P.S. 这个游戏是用Pixi.js开发的。
如果你对游戏开发感兴趣，网上有很多优秀的教程。

--------------------------------
感谢游玩《时痕：实验楼纪事》
再见，或者...下次再见。
`;

    // 创建虚拟文件下载
    const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    
    // 创建下载链接
    const link = document.createElement('a');
    link.href = url;
    link.download = 'goodbye.txt';
    link.style.display = 'none';
    document.body.appendChild(link);
    
    // 模拟点击下载
    link.click();
    
    // 清理
    setTimeout(() => {
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
    }, 100);
    
    // 在游戏中显示提示
    const message = new PIXI.Text('文件已保存: goodbye.txt', {
      fontFamily: 'Arial',
      fontSize: 18,
      fill: 0x4A90E2
    });
    message.anchor.set(0.5);
    message.x = this.app.screen.width / 2;
    message.y = this.app.screen.height - 150;
    this.currentScene.addChild(message);
  }
  
  showMetaEndingContinue() {
    // 这个结局：继续游戏，但角色保留了记忆
    this.currentScene.removeChildren();
    
    const bg = new PIXI.Graphics();
    bg.beginFill(0x1a1a2e);
    bg.drawRect(0, 0, this.app.screen.width, this.app.screen.height);
    bg.endFill();
    this.currentScene.addChild(bg);
    
    const title = new PIXI.Text('继续游戏', {
      fontFamily: 'Arial',
      fontSize: 48,
      fill: 0x4A90E2,
      fontWeight: 'bold'
    });
    title.anchor.set(0.5);
    title.x = this.app.screen.width / 2;
    title.y = 200;
    this.currentScene.addChild(title);
    
    const description = new PIXI.Text(
      '你选择了继续游戏。\n\n第四面墙被修复了，但角色们保留了这段记忆。\n在未来的对话中，他们可能会偶尔说出一些打破次元壁的话...\n\n游戏将从最近的检查点重新开始。',
      {
        fontFamily: 'Arial',
        fontSize: 24,
        fill: 0xCCCCCC,
        align: 'center',
        wordWrap: true,
        wordWrapWidth: this.app.screen.width * 0.8,
        lineHeight: 36
      }
    );
    description.anchor.set(0.5);
    description.x = this.app.screen.width / 2;
    description.y = this.app.screen.height / 2;
    this.currentScene.addChild(description);
    
    // 继续按钮
    const continueButton = this.createButton(
      '开始新游戏+',
      this.app.screen.width / 2 - 100,
      this.app.screen.height - 150,
      200,
      60,
      0x4A90E2,
      () => {
        // 重置游戏状态但保留一些元数据
        this.gameState.metaPoints += 50;
        this.showTitleScreen();
      }
    );
    this.currentScene.addChild(continueButton);
  }
  
  showMetaEndingRemix() {
    // 这个结局：获得开发者控制台
    this.currentScene.removeChildren();
    
    const bg = new PIXI.Graphics();
    bg.beginFill(0x0a0a1a);
    bg.drawRect(0, 0, this.app.screen.width, this.app.screen.height);
    bg.endFill();
    this.currentScene.addChild(bg);
    
    // 控制台样式
    const consoleBg = new PIXI.Graphics();
    consoleBg.beginFill(0x000000, 0.9);
    consoleBg.drawRect(50, 50, this.app.screen.width - 100, this.app.screen.height - 100);
    consoleBg.endFill();
    this.currentScene.addChild(consoleBg);
    
    const title = new PIXI.Text('开发者控制台 (有限权限)', {
      fontFamily: 'Courier New',
      fontSize: 24,
      fill: 0x00FF00,
      fontWeight: 'bold'
    });
    title.x = 70;
    title.y = 70;
    this.currentScene.addChild(title);
    
    // 控制台输出
    const output = new PIXI.Text('> 欢迎，开发者。\n> 你可以调整以下参数：', {
      fontFamily: 'Courier New',
      fontSize: 18,
      fill: 0xCCCCCC,
      lineHeight: 24
    });
    output.x = 70;
    output.y = 120;
    this.currentScene.addChild(output);
    
    // 可调整的参数
    const params = [
      { label: '姜雨彤信任度', key: 'jiangYutong', min: 0, max: 100, value: this.gameState.characterTrust.jiangYutong },
      { label: '房屹林信任度', key: 'fangYilin', min: 0, max: 100, value: this.gameState.characterTrust.fangYilin },
      { label: '调查进度', key: 'investigationProgress', min: 0, max: 100, value: this.gameState.investigationProgress },
      { label: 'BGM音量', key: 'bgmVolume', min: 0, max: 100, value: Math.round(this.gameState.music.bgmVolume * 100) }
    ];
    
    params.forEach((param, index) => {
      const y = 200 + index * 60;
      
      // 标签
      const label = new PIXI.Text(param.label, {
        fontFamily: 'Arial',
        fontSize: 18,
        fill: 0xFFFFFF
      });
      label.x = 70;
      label.y = y;
      this.currentScene.addChild(label);
      
      // 当前值
      const valueText = new PIXI.Text(`${param.value}`, {
        fontFamily: 'Courier New',
        fontSize: 18,
        fill: 0x00FF00
      });
      valueText.x = 250;
      valueText.y = y;
      this.currentScene.addChild(valueText);
      
      // 滑块
      const sliderBg = new PIXI.Graphics();
      sliderBg.beginFill(0x333333);
      sliderBg.drawRect(300, y, 300, 20);
      sliderBg.endFill();
      this.currentScene.addChild(sliderBg);
      
      const slider = new PIXI.Graphics();
      slider.beginFill(0x4A90E2);
      slider.drawRect(300, y, (param.value / 100) * 300, 20);
      slider.endFill();
      slider.interactive = true;
      
      const updateSlider = (x) => {
        const localX = Math.max(0, Math.min(300, x - 300));
        const newValue = Math.round((localX / 300) * 100);
        
        slider.clear();
        slider.beginFill(0x4A90E2);
        slider.drawRect(300, y, localX, 20);
        slider.endFill();
        
        valueText.text = `${newValue}`;
        
        // 更新游戏状态
        if (param.key === 'bgmVolume') {
          this.musicSystem.setVolume('bgm', newValue / 100);
          this.gameState.music.bgmVolume = newValue / 100;
        } else if (param.key === 'investigationProgress') {
          this.gameState[param.key] = newValue;
        } else {
          this.gameState.characterTrust[param.key] = newValue;
        }
      };
      
      slider.on('pointerdown', (e) => {
        updateSlider(e.data.global.x);
        
        const moveHandler = (e) => {
          updateSlider(e.data.global.x);
        };
        
        const upHandler = () => {
          this.currentScene.off('pointermove', moveHandler);
          this.currentScene.off('pointerup', upHandler);
        };
        
        this.currentScene.on('pointermove', moveHandler);
        this.currentScene.on('pointerup', upHandler);
      });
      
      this.currentScene.addChild(slider);
    });
    
    // 应用按钮
    const applyButton = this.createButton(
      '应用设置',
      this.app.screen.width - 250,
      this.app.screen.height - 100,
      180,
      50,
      0x7ED321,
      () => {
        this.showMessage('设置已应用！', 0x7ED321);
      }
    );
    this.currentScene.addChild(applyButton);
    
    // 返回按钮
    const backButton = this.createButton(
      '返回标题',
      this.app.screen.width - 450,
      this.app.screen.height - 100,
      180,
      50,
      0x4A90E2,
      () => {
        this.showTitleScreen();
      }
    );
    this.currentScene.addChild(backButton);
  }
  
  // 存档/读档功能
  quickSave() {
    const saveData = {
      gameState: this.gameState,
      timestamp: Date.now(),
      location: this.gameState.currentNode
    };
    
    localStorage.setItem('timeEchoes_quickSave', JSON.stringify(saveData));
    this.showMessage('快速存档完成！', 0x7ED321);
  }
  
  quickLoad() {
    const saveData = localStorage.getItem('timeEchoes_quickSave');
    if (saveData) {
      try {
        const data = JSON.parse(saveData);
        this.gameState = data.gameState;
        this.showMessage('快速读档完成！', 0x7ED321);
        
        // 如果有关卡信息，跳转到该关卡
        if (data.location) {
          this.startNode(data.location);
        } else {
          this.showTitleScreen();
        }
      } catch (e) {
        console.error('读档失败:', e);
        this.showMessage('读档失败！', 0xFF6B9D);
      }
    } else {
      this.showMessage('没有找到存档！', 0xFF6B9D);
    }
  }
  
  saveGame() {
    const saveData = {
      gameState: this.gameState,
      timestamp: Date.now(),
      version: STORY_CONFIG.gameInfo.version
    };
    
    const dataStr = JSON.stringify(saveData);
    const dataUri = 'data:application/json;charset=utf-8,'+ encodeURIComponent(dataStr);
    
    const exportName = `timeEchoes_save_${Date.now()}.json`;
    
    const linkElement = document.createElement('a');
    linkElement.setAttribute('href', dataUri);
    linkElement.setAttribute('download', exportName);
    linkElement.click();
    
    this.showMessage('游戏已保存！', 0x7ED321);
  }
  
  loadGame() {
    // 创建文件输入
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = '.json';
    
    input.onchange = (e) => {
      const file = e.target.files[0];
      if (!file) return;
      
      const reader = new FileReader();
      reader.onload = (event) => {
        try {
          const saveData = JSON.parse(event.target.result);
          
          // 检查版本兼容性
          if (saveData.version !== STORY_CONFIG.gameInfo.version) {
            if (!confirm('存档版本不同，可能无法完全兼容。继续加载吗？')) {
              return;
            }
          }
          
          this.gameState = saveData.gameState;
          this.showMessage('存档加载成功！', 0x7ED321);
          
          // 返回标题画面
          this.showTitleScreen();
        } catch (error) {
          console.error('加载存档失败:', error);
          this.showMessage('存档文件损坏！', 0xFF6B9D);
        }
      };
      
      reader.readAsText(file);
    };
    
    input.click();
  }
  
  restartGame() {
    if (this.endingKeyHandler) {
      document.removeEventListener('keydown', this.endingKeyHandler);
    }
    
    // 重置游戏状态
    this.gameState = JSON.parse(JSON.stringify(STORY_CONFIG.gameState));
    this.startTime = Date.now();
    
    // 重新开始游戏
    this.showTitleScreen();
  }
}
window.Game = Game;