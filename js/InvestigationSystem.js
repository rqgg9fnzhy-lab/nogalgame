// InvestigationSystem.js - 完整的调查系统


  class InvestigationSystem {
  constructor(game) {
    this.game = game;
    this.currentInvestigation = null;
    this.cluesFound = [];
    this.interactiveAreas = [];
    
    // === 新增：所有调查节点定义 ===
    this.investigationConfigs = {
      // 1985年调查
      investigate_1985: {
        locationName: '1985年·旧档案室',
        description: '布满灰尘的旧档案室，空气中弥漫着霉味。\n你听到了远处传来的脚步声...',
        interactiveAreas: [
          {
            id: 'dusty_cabinet',
            name: '旧档案柜',
            x: 300,
            y: 300,
            radius: 65,
            clue: 'guard_log_1985',
            description: '一个1985年的保安日志本，记录了实验楼最初发生的怪事。\n"3月15日：西侧楼梯的灯又在午夜自动亮起..."'
          },
          {
            id: 'old_radio',
            name: '旧收音机',
            x: 600,
            y: 250,
            radius: 60,
            clue: 'radio_message',
            description: '还在微微发热的收音机，调频停留在87.5MHz。\n里面传出模糊的声音："巡逻...小心地下室..."'
          },
          {
            id: 'wall_calendar',
            name: '旧日历',
            x: 450,
            y: 450,
            radius: 55,
            clue: 'storm_date_1985',
            description: '1985年的日历，3月18日被红圈标记。\n旁边写着："大雷雨，设备异常"'
          }
        ],
        requiredClues: 2, // 只需找到2个线索即可完成
        nextNode: 'found_1985'
      },
      
      // 2005年调查
      investigate_2005: {
        locationName: '2005年·楼梯间',
        description: '昏暗的楼梯间，墙上贴满了物理竞赛海报。\n隐约能听到低声啜泣...',
        interactiveAreas: [
          {
            id: 'staircase',
            name: '楼梯角落',
            x: 350,
            y: 280,
            radius: 60,
            clue: 'torn_paper',
            description: '一张被撕碎的物理竞赛试卷，上面有泪痕。\n边缘写着一行小字："我永远也记不住这些公式..."'
          },
          {
            id: 'notice_board',
            name: '公告板',
            x: 600,
            y: 320,
            radius: 65,
            clue: 'competition_list',
            description: '2005年物理竞赛决赛名单，一个名字被反复划掉。\n旁边写着："为什么总是我..."'
          },
          {
            id: 'water_pipe',
            name: '水管旁',
            x: 480,
            y: 450,
            radius: 55,
            clue: 'student_id',
            description: '一张2005级的学生证，照片上的女孩眼神空洞。\n背面写着："压力测试失败"'
          }
        ],
        requiredClues: 2,
        nextNode: 'found_2005'
      },
      
      // 2018年调查（房屹林相关）
      investigate_2018: {
        locationName: '2018年·物理实验室',
        description: '房屹林失踪前的实验室，设备还在运转。\n空气中弥漫着臭氧的味道...',
        interactiveAreas: [
          {
            id: 'experiment_table',
            name: '实验台',
            x: 320,
            y: 300,
            radius: 70,
            clue: 'quantum_data',
            description: '量子共振实验的最后记录，数据在23:17突然中断。\n旁边有潦草的笔记："时间褶皱...成功？"'
          },
          {
            id: 'whiteboard',
            name: '白板',
            x: 580,
            y: 280,
            radius: 65,
            clue: 'time_formula',
            description: '写满公式的白板，中心是一个复杂的时空方程。\n最下方写着："意识锚定理论 - 房屹林"'
          },
          {
            id: 'student_card',
            name: '学生证',
            x: 440,
            y: 450,
            radius: 60,
            clue: 'fang_id_2018',
            description: '房屹林的学生证，照片上的他眼神专注。\n生效日期：2015-09-01，状态：异常（红色印章）'
          }
        ],
        requiredClues: 3, // 需要全部线索
        nextNode: 'found_2018'
      }
    };
  }

  // === 新增：启动特定年份调查的方法 ===
  startYearInvestigation(year) {
    const config = this.investigationConfigs[`investigate_${year}`];
    if (!config) {
      console.error(`调查配置不存在: investigate_${year}`);
      return;
    }
    
    this.currentInvestigation = {
      ...config,
      year: year
    };
    
    this.cluesFound = [];
    
    // 清空场景
    this.game.stage.removeChild(this.game.currentScene);
    this.game.currentScene = new PIXI.Container();
    this.game.stage.addChild(this.game.currentScene);
    
    // 设置调查场景（使用新增的setup方法）
    this.setupYearInvestigationScene(this.currentInvestigation);
  }

  // === 新增：设置年份调查场景 ===
  setupYearInvestigationScene(config) {
    // 背景（根据年份不同色调）
    const bg = new PIXI.Graphics();
    let bgColor = 0x0a0a1a; // 默认深蓝
    
    switch(config.year) {
      case '1985': bgColor = 0x1a1a2e; break; // 复古深紫
      case '2005': bgColor = 0x2e1a1a; break; // 暗红
      case '2018': bgColor = 0x1a2e2e; break; // 青蓝
    }
    
    bg.beginFill(bgColor);
    bg.drawRect(0, 0, this.game.app.screen.width, this.game.app.screen.height);
    bg.endFill();
    this.game.currentScene.addChild(bg);
    
    // 场景标题
    const title = new PIXI.Text(config.locationName, {
      fontFamily: 'Arial',
      fontSize: 32,
      fill: 0xffffff,
      fontWeight: 'bold',
      dropShadow: true,
      dropShadowColor: 0x000000,
      dropShadowDistance: 2
    });
    title.anchor.set(0.5);
    title.x = this.game.app.screen.width / 2;
    title.y = 60;
    this.game.currentScene.addChild(title);
    
    // 年份标签
    const yearTag = new PIXI.Text(`时空坐标：${config.year}`, {
      fontFamily: 'Arial',
      fontSize: 18,
      fill: 0x4A90E2,
      fontStyle: 'italic'
    });
    yearTag.anchor.set(0.5);
    yearTag.x = this.game.app.screen.width / 2;
    yearTag.y = 95;
    this.game.currentScene.addChild(yearTag);
    
    // 场景描述
    const description = new PIXI.Text(config.description, {
      fontFamily: 'Arial',
      fontSize: 20,
      fill: 0xcccccc,
      align: 'center',
      wordWrap: true,
      wordWrapWidth: this.game.app.screen.width * 0.8
    });
    description.anchor.set(0.5);
    description.x = this.game.app.screen.width / 2;
    description.y = 140;
    this.game.currentScene.addChild(description);
    
    // 创建可互动区域（使用原有方法）
    this.createYearInteractiveAreas(config.interactiveAreas);
    
    // 显示进度
    this.displayInvestigationProgress(config);
    
    // 退出按钮
    const exitButton = this.createYearExitButton(config.year);
    this.game.currentScene.addChild(exitButton);
    
    // 添加调查提示
    this.addInvestigationHint();
  }

  // === 新增：创建年份互动区域 ===
  createYearInteractiveAreas(areas) {
    this.interactiveAreas = [];
    
    areas.forEach((area, index) => {
      const interactiveArea = new PIXI.Container();
      interactiveArea.x = area.x;
      interactiveArea.y = area.y;
      
      // 判断线索是否已找到
      const isFound = this.cluesFound.includes(area.clue) || 
                      this.game.gameState.collectedFragments.includes(area.clue);
      
      // 互动区域（圆形）
      const circle = new PIXI.Graphics();
      if (isFound) {
        circle.beginFill(0x666666, 0.3);
        circle.lineStyle(1, 0x666666, 0.5);
      } else {
        // 根据线索类型不同颜色
        let color = 0x4A90E2; // 默认蓝色
        if (area.clue.includes('guard')) color = 0xD4AF37; // 金色-保安相关
        if (area.clue.includes('student')) color = 0xFF6B9D; // 粉色-学生相关
        if (area.clue.includes('quantum')) color = 0x50E3C2; // 青色-量子相关
        
        circle.beginFill(color, 0.2);
        circle.lineStyle(2, color, 0.8);
      }
      
      circle.drawCircle(0, 0, area.radius);
      circle.endFill();
      
      // 交互属性
      if (!isFound) {
        circle.interactive = true;
        circle.buttonMode = true;
        circle.hitArea = new PIXI.Circle(0, 0, area.radius);
        
        // 悬停效果
        circle.on('pointerover', () => {
          circle.clear();
          let color = 0x4A90E2;
          if (area.clue.includes('guard')) color = 0xD4AF37;
          if (area.clue.includes('student')) color = 0xFF6B9D;
          if (area.clue.includes('quantum')) color = 0x50E3C2;
          
          circle.beginFill(color, 0.4);
          circle.lineStyle(3, color, 1);
          circle.drawCircle(0, 0, area.radius);
          circle.endFill();
        });
        
        circle.on('pointerout', () => {
          circle.clear();
          let color = 0x4A90E2;
          if (area.clue.includes('guard')) color = 0xD4AF37;
          if (area.clue.includes('student')) color = 0xFF6B9D;
          if (area.clue.includes('quantum')) color = 0x50E3C2;
          
          circle.beginFill(color, 0.2);
          circle.lineStyle(2, color, 0.8);
          circle.drawCircle(0, 0, area.radius);
          circle.endFill();
        });
        
        // 点击事件
        circle.on('pointerdown', () => {
          this.investigateYearArea(area);
        });
      }
      
      interactiveArea.addChild(circle);
      
      // 区域名称
      const areaName = new PIXI.Text(area.name, {
        fontFamily: 'Arial',
        fontSize: 16,
        fill: isFound ? 0x888888 : 0xffffff,
        fontWeight: 'bold'
      });
      areaName.anchor.set(0.5);
      areaName.y = area.radius + 25;
      interactiveArea.addChild(areaName);
      
      // 如果是已找到的线索，显示检查标记
      if (isFound) {
        const checkmark = new PIXI.Text('✓', {
          fontSize: 24,
          fill: 0x7ED321
        });
        checkmark.anchor.set(0.5);
        checkmark.y = -area.radius - 20;
        interactiveArea.addChild(checkmark);
      }
      
      this.game.currentScene.addChild(interactiveArea);
      this.interactiveAreas.push({
        container: interactiveArea,
        area: area,
        isFound: isFound
      });
    });
  }

  // === 新增：调查年份区域 ===
  investigateYearArea(area) {
    // 播放调查音效
    this.game.musicSystem.playSFX('page_turn');
    
    // 添加到已找到线索
    this.cluesFound.push(area.clue);
    
    // 显示调查结果
    this.showYearInvestigationResult(area);
    
    // 更新游戏状态
    if (!this.game.gameState.collectedFragments.includes(area.clue)) {
      this.game.gameState.collectedFragments.push(area.clue);
      this.game.gameState.statistics.fragmentsFound++;
      
      // 增加对应角色的信任度
      if (area.clue.includes('fang')) {
        this.game.gameState.characterTrust.fangYilin += 15;
      } else if (area.clue.includes('student')) {
        this.game.gameState.characterTrust.competitionStudent += 10;
      } else if (area.clue.includes('guard')) {
        this.game.gameState.characterTrust.oldGuard += 10;
      }
      
      // 更新界面
      this.updateInvestigationProgress();
      
      // 检查是否完成调查
      const config = this.investigationConfigs[`investigate_${this.currentInvestigation.year}`];
      if (this.cluesFound.length >= config.requiredClues) {
        setTimeout(() => {
          this.completeYearInvestigation();
        }, 2000);
      }
    }
  }

  // === 新增：显示年份调查结果 ===
  showYearInvestigationResult(area) {
    // 创建结果弹窗
    const resultContainer = new PIXI.Container();
    resultContainer.x = this.game.app.screen.width / 2;
    resultContainer.y = this.game.app.screen.height / 2;
    
    // 背景
    const bg = new PIXI.Graphics();
    bg.beginFill(0x2c2c3e, 0.95);
    bg.drawRoundedRect(-250, -150, 500, 300, 15);
    bg.endFill();
    
    // 边框（根据线索类型不同颜色）
    const border = new PIXI.Graphics();
    let borderColor = 0x4A90E2;
    if (area.clue.includes('guard')) borderColor = 0xD4AF37;
    if (area.clue.includes('student')) borderColor = 0xFF6B9D;
    if (area.clue.includes('quantum')) borderColor = 0x50E3C2;
    
    border.lineStyle(3, borderColor, 0.8);
    border.drawRoundedRect(-250, -150, 500, 300, 15);
    
    resultContainer.addChild(bg);
    resultContainer.addChild(border);
    
    // 标题
    const title = new PIXI.Text('时空碎片', {
      fontFamily: 'Arial',
      fontSize: 28,
      fill: borderColor,
      fontWeight: 'bold'
    });
    title.anchor.set(0.5);
    title.y = -100;
    resultContainer.addChild(title);
    
    // 线索名称
    const clueName = new PIXI.Text(area.name, {
      fontFamily: 'Arial',
      fontSize: 24,
      fill: 0xffffff,
      fontWeight: 'bold'
    });
    clueName.anchor.set(0.5);
    clueName.y = -50;
    resultContainer.addChild(clueName);
    
    // 线索描述
    const clueDescription = new PIXI.Text(
      area.description,
      {
        fontFamily: 'Arial',
        fontSize: 18,
        fill: 0xcccccc,
        align: 'center',
        wordWrap: true,
        wordWrapWidth: 460,
        lineHeight: 26
      }
    );
    clueDescription.anchor.set(0.5);
    clueDescription.y = 20;
    resultContainer.addChild(clueDescription);
    
    // 确定按钮
    const okButton = new PIXI.Graphics();
    okButton.beginFill(borderColor);
    okButton.drawRoundedRect(-80, 100, 160, 40, 8);
    okButton.endFill();
    okButton.interactive = true;
    okButton.buttonMode = true;
    
    const okText = new PIXI.Text('确定', {
      fontFamily: 'Arial',
      fontSize: 20,
      fill: 0xffffff,
      fontWeight: 'bold'
    });
    okText.anchor.set(0.5);
    okText.x = 0;
    okText.y = 20;
    okButton.addChild(okText);
    
    okButton.on('pointerdown', () => {
      this.game.musicSystem.playSFX('button_click');
      this.game.currentScene.removeChild(resultContainer);
      this.refreshYearInteractiveAreas();
    });
    
    resultContainer.addChild(okButton);
    
    this.game.currentScene.addChild(resultContainer);
  }

  // === 新增：刷新年份互动区域 ===
  refreshYearInteractiveAreas() {
    // 移除旧的互动区域
    this.interactiveAreas.forEach(item => {
      if (item.container.parent) {
        item.container.parent.removeChild(item.container);
      }
    });
    
    // 重新创建
    const config = this.investigationConfigs[`investigate_${this.currentInvestigation.year}`];
    this.createYearInteractiveAreas(config.interactiveAreas);
    this.updateInvestigationProgress();
  }

  // === 新增：显示调查进度 ===
  displayInvestigationProgress(config) {
    const progressContainer = new PIXI.Container();
    progressContainer.x = 50;
    progressContainer.y = 150;
    
    const progressTitle = new PIXI.Text('调查进度:', {
      fontFamily: 'Arial',
      fontSize: 22,
      fill: 0x4A90E2,
      fontWeight: 'bold',
      dropShadow: true,
      dropShadowColor: 0x000000,
      dropShadowDistance: 1
    });
    progressContainer.addChild(progressTitle);
    
    // 进度条背景
    const progressBarBg = new PIXI.Graphics();
    progressBarBg.beginFill(0x333333);
    progressBarBg.drawRect(0, 40, 300, 20);
    progressBarBg.endFill();
    
    // 进度条前景
    const foundCount = this.cluesFound.length;
    const totalCount = config.requiredClues;
    const progressWidth = (foundCount / totalCount) * 300;
    
    const progressBar = new PIXI.Graphics();
    progressBar.beginFill(0x4A90E2);
    progressBar.drawRect(0, 40, progressWidth, 20);
    progressBar.endFill();
    
    // 进度文本
    const progressText = new PIXI.Text(`${foundCount}/${totalCount}`, {
      fontFamily: 'Arial',
      fontSize: 18,
      fill: 0xffffff,
      fontWeight: 'bold'
    });
    progressText.anchor.set(0.5);
    progressText.x = 150;
    progressText.y = 50;
    
    progressContainer.addChild(progressBarBg);
    progressContainer.addChild(progressBar);
    progressContainer.addChild(progressText);
    
    // 已找到的线索列表
    if (this.cluesFound.length > 0) {
      const cluesTitle = new PIXI.Text('已找到的线索:', {
        fontFamily: 'Arial',
        fontSize: 18,
        fill: 0xcccccc,
        fontStyle: 'italic'
      });
      cluesTitle.y = 80;
      progressContainer.addChild(cluesTitle);
      
      this.cluesFound.forEach((clue, index) => {
        const clueName = this.getYearClueName(clue);
        const clueText = new PIXI.Text(`· ${clueName}`, {
          fontFamily: 'Arial',
          fontSize: 16,
          fill: 0xffffff
        });
        clueText.y = 105 + index * 25;
        progressContainer.addChild(clueText);
      });
    } else {
      const noClues = new PIXI.Text('尚未找到任何线索', {
        fontFamily: 'Arial',
        fontSize: 18,
        fill: 0x666666,
        fontStyle: 'italic'
      });
      noClues.y = 80;
      progressContainer.addChild(noClues);
    }
    
    this.game.currentScene.addChild(progressContainer);
    this.currentProgressContainer = progressContainer;
  }

  // === 新增：更新调查进度 ===
  updateInvestigationProgress() {
    if (this.currentProgressContainer) {
      this.game.currentScene.removeChild(this.currentProgressContainer);
    }
    this.displayInvestigationProgress(this.currentInvestigation);
  }

  // === 新增：年份退出按钮 ===
  createYearExitButton(year) {
    const button = new PIXI.Container();
    button.x = this.game.app.screen.width - 120;
    button.y = 50;
    
    const bg = new PIXI.Graphics();
    bg.beginFill(0x8B572A);
    bg.drawRoundedRect(0, 0, 100, 50, 8);
    bg.endFill();
    bg.interactive = true;
    bg.buttonMode = true;
    
    const text = new PIXI.Text('返回', {
      fontFamily: 'Arial',
      fontSize: 20,
      fill: 0xffffff,
      fontWeight: 'bold'
    });
    text.anchor.set(0.5);
    text.x = 50;
    text.y = 25;
    button.addChild(bg);
    button.addChild(text);
    
    bg.on('pointerdown', () => {
      this.game.musicSystem.playSFX('button_click');
      this.exitYearInvestigation();
    });
    
    return button;
  }

  // === 新增：完成年份调查 ===
  completeYearInvestigation() {
    const year = this.currentInvestigation.year;
    
    // 显示完成消息
    let message = '调查完成！';
    let color = 0x7ED321;
    
    switch(year) {
      case '1985':
        message = '揭开了时空裂痕的起源...';
        color = 0xD4AF37; // 金色
        break;
      case '2005':
        message = '理解了学生的痛苦回忆...';
        color = 0xFF6B9D; // 粉色
        break;
      case '2018':
        message = '发现了房屹林实验的真相...';
        color = 0x50E3C2; // 青色
        // 特别奖励：解锁房屹林深度对话
        this.game.gameState.characterTrust.fangYilin += 25;
        break;
    }
    
    this.showYearMessage(`[${year}年调查完成] ${message}`, color);
    
    // 更新游戏状态
    const config = this.investigationConfigs[`investigate_${year}`];
    this.game.gameState.completedInvestigations.push(year);
    this.game.gameState.investigationProgress += 25;
    
    // 播放完成音效
    this.game.musicSystem.playSFX('secret', 0.8);
    
    // 延迟后返回并触发事件
    setTimeout(() => {
      // 触发相应的剧情事件
      this.triggerYearStoryEvent(year);
      
      // 返回到时间线地图或游戏主界面
      this.showFoundNode(config.nextNode);
    }, 2500);
  }

  // === 新增：显示年份消息 ===
  showYearMessage(text, color = 0xFFFFFF) {
    const message = new PIXI.Text(text, {
      fontFamily: 'Arial',
      fontSize: 28,
      fill: color,
      fontWeight: 'bold',
      dropShadow: true,
      dropShadowColor: 0x000000,
      dropShadowDistance: 3
    });
    message.anchor.set(0.5);
    message.x = this.game.app.screen.width / 2;
    message.y = this.game.app.screen.height / 2;
    
    this.game.currentScene.addChild(message);
    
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
              this.game.currentScene.removeChild(message);
            }
          };
          fadeOut();
        }, 2000);
      }
    };
    
    fadeIn();
  }

  // === 新增：退出年份调查 ===
  exitYearInvestigation() {
    // 停止闪烁动画
    if (this.game.currentScene.blinkAnimation) {
      this.game.app.ticker.remove(this.game.currentScene.blinkAnimation);
    }
    
    // 返回游戏主界面或地图
    if (typeof this.game.showTimeLineMap === 'function') {
      this.game.showTimeLineMap();
    } else {
      this.game.showTitleScreen();
    }
  }

  // === 新增：触发年份故事事件 ===
  triggerYearStoryEvent(year) {
    switch(year) {
      case '1985':
        // 解锁老保安的对话
        this.game.gameState.characterTrust.oldGuard = Math.max(
          this.game.gameState.characterTrust.oldGuard || 0, 40
        );
        break;
        
      case '2005':
        // 解锁竞赛生的对话
        this.game.gameState.characterTrust.competitionStudent = Math.max(
          this.game.gameState.characterTrust.competitionStudent || 0, 35
        );
        break;
        
      case '2018':
        // 房屹林深度对话解锁
        this.game.gameState.characterTrust.fangYilin = Math.max(
          this.game.gameState.characterTrust.fangYilin || 0, 50
        );
        // 解锁隐藏对话选项
        this.game.gameState.unlockedDialogs.push('fang_depth_1');
        break;
    }
    
    console.log(`[调查系统] ${year}年事件已触发`);
  }

  // === 新增：显示发现节点（调查总结） ===
  showFoundNode(nodeId) {
    const foundNodes = {
      found_1985: {
        title: '1985年真相',
        content: `你揭开了时空裂痕的起源：
        
        · 实验楼建立在地磁异常点上
        · 1985年3月的雷暴首次激发时空干扰
        · 老保安成为第一个"被困的声音"
        
        这解释了为什么时空异常在此处最为明显。`,
        nextOptions: [
          { text: '调查2005年', action: 'investigate_2005' },
          { text: '返回地图', action: 'timeline_map' }
        ]
      },
      
      found_2005: {
        title: '2005年真相',
        content: `你理解了学生的痛苦：
        
        · 极端的竞赛压力形成强烈的情感能量
        · 学生的绝望被时空结构"记录"下来
        · 形成了重复的"哭泣信号"
        
        情感能量会加强时空裂痕的稳定性。`,
        nextOptions: [
          { text: '调查2018年', action: 'investigate_2018' },
          { text: '返回地图', action: 'timeline_map' }
        ]
      },
      
      found_2018: {
        title: '2018年真相',
        content: `你发现了房屹林实验的真相：
        
        · 量子共振实验意外成功
        · 房屹林的意识被锚定在时空屏障上
        · 他的存在抑制了更大的时空裂缝
        
        房屹林既是受害者，也是守护者。`,
        nextOptions: [
          { text: '对话房屹林', action: 'dialog_fang' },
          { text: '进入结局选择', action: 'ending_choice' }
        ]
      }
    };
    
    const node = foundNodes[nodeId];
    if (!node) {
      console.error(`发现节点不存在: ${nodeId}`);
      return;
    }
    
    // 清空场景
    this.game.stage.removeChild(this.game.currentScene);
    this.game.currentScene = new PIXI.Container();
    this.game.stage.addChild(this.game.currentScene);
    
    // 设置发现节点场景
    this.setupFoundNodeScene(node);
  }

  // === 新增：设置发现节点场景 ===
  setupFoundNodeScene(node) {
    // 背景
    const bg = new PIXI.Graphics();
    bg.beginFill(0x1a1a2e);
    bg.drawRect(0, 0, this.game.app.screen.width, this.game.app.screen.height);
    bg.endFill();
    this.game.currentScene.addChild(bg);
    
    // 标题
    const title = new PIXI.Text(node.title, {
      fontFamily: 'Arial',
      fontSize: 36,
      fill: 0x50E3C2,
      fontWeight: 'bold',
      dropShadow: true,
      dropShadowColor: 0x000000,
      dropShadowDistance: 3
    });
    title.anchor.set(0.5);
    title.x = this.game.app.screen.width / 2;
    title.y = 80;
    this.game.currentScene.addChild(title);
    
    // 内容
    const content = new PIXI.Text(node.content, {
      fontFamily: 'Arial',
      fontSize: 22,
      fill: 0xcccccc,
      align: 'left',
      wordWrap: true,
      wordWrapWidth: this.game.app.screen.width * 0.7,
      lineHeight: 32
    });
    content.anchor.set(0.5);
    content.x = this.game.app.screen.width / 2;
    content.y = this.game.app.screen.height / 2 - 30;
    this.game.currentScene.addChild(content);
    
    // 创建选项按钮
    const buttonY = this.game.app.screen.height - 150;
    node.nextOptions.forEach((option, index) => {
      const button = new PIXI.Container();
      button.x = this.game.app.screen.width / 2 + (index === 0 ? -160 : 160);
      button.y = buttonY;
      
      const buttonBg = new PIXI.Graphics();
      buttonBg.beginFill(0x4A90E2);
      buttonBg.drawRoundedRect(-120, 0, 240, 60, 10);
      buttonBg.endFill();
      buttonBg.interactive = true;
      buttonBg.buttonMode = true;
      
      const buttonText = new PIXI.Text(option.text, {
        fontFamily: 'Arial',
        fontSize: 22,
        fill: 0xffffff,
        fontWeight: 'bold'
      });
      buttonText.anchor.set(0.5);
      buttonText.x = 0;
      buttonText.y = 30;
      
      buttonBg.on('pointerdown', () => {
        this.game.musicSystem.playSFX('button_click');
        this.handleFoundNodeAction(option.action);
      });
      
      button.addChild(buttonBg);
      button.addChild(buttonText);
      this.game.currentScene.addChild(button);
    });
  }

  // === 新增：处理发现节点动作 ===
  handleFoundNodeAction(action) {
    switch(action) {
      case 'investigate_1985':
        this.startYearInvestigation('1985');
        break;
      case 'investigate_2005':
        this.startYearInvestigation('2005');
        break;
      case 'investigate_2018':
        this.startYearInvestigation('2018');
        break;
      case 'timeline_map':
        if (typeof this.game.showTimeLineMap === 'function') {
          this.game.showTimeLineMap();
        } else {
          this.game.showTitleScreen();
        }
        break;
      case 'dialog_fang':
        // 触发房屹林对话
        if (typeof this.game.startDialog === 'function') {
          this.game.startDialog('fang_yilin_depth');
        }
        break;
      case 'ending_choice':
        // 进入结局选择
        if (typeof this.game.showEndingChoice === 'function') {
          this.game.showEndingChoice();
        }
        break;
    }
  }

  // === 新增：获取年份线索名称 ===
  getYearClueName(clueId) {
    const clueNames = {
      'guard_log_1985': '保安日志 (1985)',
      'radio_message': '无线电信息',
      'storm_date_1985': '雷暴记录 (1985)',
      'torn_paper': '撕碎的试卷',
      'competition_list': '竞赛名单',
      'student_id': '学生证 (2005)',
      'quantum_data': '量子实验数据',
      'time_formula': '时间公式',
      'fang_id_2018': '房屹林学生证'
    };
    
    return clueNames[clueId] || clueId;
  }

  startInvestigation(investigationNode) {
    if (typeof investigationNode === 'string' && investigationNode.startsWith('investigate_')) {
      const year = investigationNode.replace('investigate_', '');
      this.startYearInvestigation(year);
    } else {
      this.currentInvestigation = investigationNode;
      this.cluesFound = [];
  
      // 清空场景
      this.game.stage.removeChild(this.game.currentScene);
      this.game.currentScene = new PIXI.Container();
      this.game.stage.addChild(this.game.currentScene);

      // 设置调查场景
      this.setupInvestigationScene(investigationNode);
      }
    
  }

  setupInvestigationScene(node) {
    // 背景
    const bg = new PIXI.Graphics();
    bg.beginFill(0x0a0a1a);
    bg.drawRect(0, 0, this.game.app.screen.width, this.game.app.screen.height);
    bg.endFill();
    this.game.currentScene.addChild(bg);

    // 场景标题
    const title = new PIXI.Text(node.locationName || '调查现场', {
      fontFamily: 'Arial',
      fontSize: 32,
      fill: 0xffffff,
      fontWeight: 'bold',
      dropShadow: true,
      dropShadowColor: 0x000000,
      dropShadowDistance: 2
    });
    title.anchor.set(0.5);
    title.x = this.game.app.screen.width / 2;
    title.y = 60;
    this.game.currentScene.addChild(title);

    // 场景描述
    const description = new PIXI.Text(node.description || '仔细调查，寻找线索...', {
      fontFamily: 'Arial',
      fontSize: 20,
      fill: 0xcccccc,
      align: 'center',
      wordWrap: true,
      wordWrapWidth: this.game.app.screen.width * 0.8
    });
    description.anchor.set(0.5);
    description.x = this.game.app.screen.width / 2;
    description.y = 110;
    this.game.currentScene.addChild(description);

    // 创建可互动区域
    this.createInteractiveAreas(node.interactiveAreas || this.generateDefaultAreas());

    // 显示当前收集的线索
    this.displayFoundClues();

    // 退出按钮
    const exitButton = this.createExitButton();
    this.game.currentScene.addChild(exitButton);

    // 添加调查提示
    this.addInvestigationHint();
  }

  generateDefaultAreas() {
    // 生成默认的互动区域
    return [
      {
        id: 'old_desk',
        name: '旧课桌',
        x: 200,
        y: 200,
        radius: 60,
        clue: 'paper_plane',
        description: '一张布满灰尘的旧课桌，上面刻着一些模糊的字迹。'
      },
      {
        id: 'bookshelf',
        name: '书架',
        x: 500,
        y: 250,
        radius: 60,
        clue: 'research_notes',
        description: '一个老旧的书架，塞满了各种科学杂志和笔记本。'
      },
      {
        id: 'lab_table',
        name: '实验台',
        x: 800,
        y: 300,
        radius: 60,
        clue: 'strange_device',
        description: '实验台上摆放着一些奇怪的设备，还在微微发光。'
      }
    ];
  }

  createInteractiveAreas(areas) {
    this.interactiveAreas = [];
    
    areas.forEach((area, index) => {
      const interactiveArea = new PIXI.Container();
      interactiveArea.x = area.x;
      interactiveArea.y = area.y;
      
      // 判断线索是否已找到
      const isFound = this.cluesFound.includes(area.clue) || 
                      this.game.gameState.collectedFragments.includes(area.clue);
      
      // 互动区域（圆形）
      const circle = new PIXI.Graphics();
      if (isFound) {
        circle.beginFill(0x666666, 0.3);
        circle.lineStyle(1, 0x666666, 0.5);
      } else {
        circle.beginFill(0x4A90E2, 0.2);
        circle.lineStyle(2, 0x4A90E2, 0.8);
      }
      
      circle.drawCircle(0, 0, area.radius);
      circle.endFill();
      
      // 交互属性
      if (!isFound) {
        circle.interactive = true;
        circle.buttonMode = true;
        circle.hitArea = new PIXI.Circle(0, 0, area.radius);
        
        // 悬停效果
        circle.on('pointerover', () => {
          circle.clear();
          circle.beginFill(0x4A90E2, 0.4);
          circle.lineStyle(3, 0x4A90E2, 1);
          circle.drawCircle(0, 0, area.radius);
          circle.endFill();
        });
        
        circle.on('pointerout', () => {
          circle.clear();
          circle.beginFill(0x4A90E2, 0.2);
          circle.lineStyle(2, 0x4A90E2, 0.8);
          circle.drawCircle(0, 0, area.radius);
          circle.endFill();
        });
        
        // 点击事件
        circle.on('pointerdown', () => {
          this.investigateArea(area);
        });
      }
      
      interactiveArea.addChild(circle);
      
      // 区域名称
      const areaName = new PIXI.Text(area.name, {
        fontFamily: 'Arial',
        fontSize: 16,
        fill: isFound ? 0x888888 : 0xffffff,
        fontWeight: 'bold'
      });
      areaName.anchor.set(0.5);
      areaName.y = area.radius + 25;
      interactiveArea.addChild(areaName);
      
      // 如果是已找到的线索，显示检查标记
      if (isFound) {
        const checkmark = new PIXI.Text('✓', {
          fontSize: 24,
          fill: 0x7ED321
        });
        checkmark.anchor.set(0.5);
        checkmark.y = -area.radius - 20;
        interactiveArea.addChild(checkmark);
      }
      
      this.game.currentScene.addChild(interactiveArea);
      this.interactiveAreas.push({
        container: interactiveArea,
        area: area,
        isFound: isFound
      });
    });
  }

  investigateArea(area) {
    // 播放调查音效
    this.game.musicSystem.playSFX('page_turn');
    
    // 添加到已找到线索
    this.cluesFound.push(area.clue);
    
    // 显示调查结果
    this.showInvestigationResult(area);
    
    // 更新游戏状态
    if (!this.game.gameState.collectedFragments.includes(area.clue)) {
      this.game.gameState.collectedFragments.push(area.clue);
      this.game.gameState.statistics.fragmentsFound++;
      this.game.gameState.investigationProgress += 25;
      
      // 更新界面
      this.updateFoundCluesDisplay();
      
      // 检查是否完成调查
      if (this.cluesFound.length >= 3) {
        setTimeout(() => {
          this.completeInvestigation();
        }, 2000);
      }
    }
  }

  showInvestigationResult(area) {
    // 创建结果弹窗
    const resultContainer = new PIXI.Container();
    resultContainer.x = this.game.app.screen.width / 2;
    resultContainer.y = this.game.app.screen.height / 2;
    
    // 背景
    const bg = new PIXI.Graphics();
    bg.beginFill(0x2c2c3e, 0.95);
    bg.drawRoundedRect(-250, -150, 500, 300, 15);
    bg.endFill();
    
    // 边框
    const border = new PIXI.Graphics();
    border.lineStyle(3, 0x4A90E2, 0.8);
    border.drawRoundedRect(-250, -150, 500, 300, 15);
    
    resultContainer.addChild(bg);
    resultContainer.addChild(border);
    
    // 标题
    const title = new PIXI.Text('发现线索', {
      fontFamily: 'Arial',
      fontSize: 28,
      fill: 0x4A90E2,
      fontWeight: 'bold'
    });
    title.anchor.set(0.5);
    title.y = -100;
    resultContainer.addChild(title);
    
    // 线索名称
    const clueName = new PIXI.Text(area.name, {
      fontFamily: 'Arial',
      fontSize: 24,
      fill: 0xffffff,
      fontWeight: 'bold'
    });
    clueName.anchor.set(0.5);
    clueName.y = -50;
    resultContainer.addChild(clueName);
    
    // 线索描述
    const clueDescription = new PIXI.Text(
      area.description || '你发现了一些重要的线索...\n这可能是解开谜题的关键。',
      {
        fontFamily: 'Arial',
        fontSize: 18,
        fill: 0xcccccc,
        align: 'center',
        wordWrap: true,
        wordWrapWidth: 460,
        lineHeight: 26
      }
    );
    clueDescription.anchor.set(0.5);
    clueDescription.y = 20;
    resultContainer.addChild(clueDescription);
    
    // 确定按钮
    const okButton = new PIXI.Graphics();
    okButton.beginFill(0x4A90E2);
    okButton.drawRoundedRect(-80, 100, 160, 40, 8);
    okButton.endFill();
    okButton.interactive = true;
    okButton.buttonMode = true;
    
    const okText = new PIXI.Text('确定', {
      fontFamily: 'Arial',
      fontSize: 20,
      fill: 0xffffff,
      fontWeight: 'bold'
    });
    okText.anchor.set(0.5);
    okText.x = 0;
    okText.y = 20;
    okButton.addChild(okText);
    
    okButton.on('pointerdown', () => {
      this.game.musicSystem.playSFX('button_click');
      this.game.currentScene.removeChild(resultContainer);
      // 重新创建互动区域（更新状态）
      this.refreshInteractiveAreas();
    });
    
    resultContainer.addChild(okButton);
    
    this.game.currentScene.addChild(resultContainer);
  }

  refreshInteractiveAreas() {
    // 移除旧的互动区域
    this.interactiveAreas.forEach(item => {
      if (item.container.parent) {
        item.container.parent.removeChild(item.container);
      }
    });
    
    // 重新创建
    const areas = this.interactiveAreas.map(item => item.area);
    this.createInteractiveAreas(areas);
  }

  displayFoundClues() {
    const clueContainer = new PIXI.Container();
    clueContainer.x = 50;
    clueContainer.y = 150;
    
    const clueTitle = new PIXI.Text('已发现线索:', {
      fontFamily: 'Arial',
      fontSize: 22,
      fill: 0x4A90E2,
      fontWeight: 'bold',
      dropShadow: true,
      dropShadowColor: 0x000000,
      dropShadowDistance: 1
    });
    clueContainer.addChild(clueTitle);
    
    const clueList = this.cluesFound.length > 0 ? 
      this.cluesFound : 
      this.game.gameState.collectedFragments.filter(f => 
        ['paper_plane', 'research_notes', 'strange_device'].includes(f)
      );
    
    if (clueList.length === 0) {
      const noClues = new PIXI.Text('暂无线索', {
        fontFamily: 'Arial',
        fontSize: 18,
        fill: 0x666666,
        fontStyle: 'italic'
      });
      noClues.y = 40;
      clueContainer.addChild(noClues);
    } else {
      clueList.forEach((clue, index) => {
        const clueName = this.getClueName(clue);
        const clueText = new PIXI.Text(`· ${clueName}`, {
          fontFamily: 'Arial',
          fontSize: 18,
          fill: 0xffffff
        });
        clueText.y = 40 + index * 30;
        clueContainer.addChild(clueText);
      });
    }
    
    this.game.currentScene.addChild(clueContainer);
  }

  updateFoundCluesDisplay() {
    // 找到现有的线索容器并更新
    const existingContainer = this.game.currentScene.children.find(child => 
      child.x === 50 && child.y === 150
    );
    
    if (existingContainer) {
      this.game.currentScene.removeChild(existingContainer);
    }
    
    this.displayFoundClues();
  }

  getClueName(clueId) {
    const clueNames = {
      'paper_plane': '燃烧的纸飞机',
      'research_notes': '研究笔记',
      'strange_device': '奇怪设备',
      'old_photo': '旧照片',
      'fang_experiment': '房屹林的实验记录'
    };
    
    return clueNames[clueId] || clueId;
  }

  createExitButton() {
    const button = new PIXI.Container();
    button.x = this.game.app.screen.width - 120;
    button.y = 50;
    
    const bg = new PIXI.Graphics();
    bg.beginFill(0x8B572A);
    bg.drawRoundedRect(0, 0, 100, 50, 8);
    bg.endFill();
    bg.interactive = true;
    bg.buttonMode = true;
    
    const text = new PIXI.Text('退出', {
      fontFamily: 'Arial',
      fontSize: 20,
      fill: 0xffffff,
      fontWeight: 'bold'
    });
    text.anchor.set(0.5);
    text.x = 50;
    text.y = 25;
    button.addChild(bg);
    button.addChild(text);
    
    bg.on('pointerdown', () => {
      this.game.musicSystem.playSFX('button_click');
      this.exitInvestigation();
    });
    
    return button;
  }

  addInvestigationHint() {
    const hint = new PIXI.Text('点击发光区域进行调查', {
      fontFamily: 'Arial',
      fontSize: 16,
      fill: 0xcccccc,
      fontStyle: 'italic'
    });
    hint.anchor.set(0.5);
    hint.x = this.game.app.screen.width / 2;
    hint.y = this.game.app.screen.height - 50;
    this.game.currentScene.addChild(hint);
    
    // 淡入淡出效果
    let direction = -1;
    const blink = () => {
      hint.alpha += direction * 0.02;
      if (hint.alpha <= 0.3) direction = 1;
      if (hint.alpha >= 0.8) direction = -1;
    };
    
    this.game.app.ticker.add(blink);
    this.game.currentScene.blinkAnimation = blink;
  }

  exitInvestigation() {
    // 停止闪烁动画
    if (this.game.currentScene.blinkAnimation) {
      this.game.app.ticker.remove(this.game.currentScene.blinkAnimation);
    }
    
    // 返回标题画面（实际应该返回游戏场景）
    this.game.showTitleScreen();
  }

  completeInvestigation() {
    // 显示完成消息
    this.showMessage('调查完成！获得了新的线索...', 0x7ED321);
    
    // 更新游戏状态
    this.game.gameState.investigationProgress = Math.min(100, this.game.gameState.investigationProgress);
    
    // 播放完成音效
    this.game.musicSystem.playSFX('secret', 0.8);
    
    // 延迟后触发事件
    setTimeout(() => {
      // 触发剧情事件，比如房屹林出现或新角色解锁
      this.triggerStoryEvent();
      
      // 检查是否应该进入最终选择
      if (this.game.checkEndingConditions()) {
        return;
      }
      
      // 否则退出调查
      this.exitInvestigation();
    }, 2000);
  }

  showMessage(text, color = 0xFFFFFF) {
    const message = new PIXI.Text(text, {
      fontFamily: 'Arial',
      fontSize: 24,
      fill: color,
      fontWeight: 'bold',
      dropShadow: true,
      dropShadowColor: 0x000000,
      dropShadowDistance: 2
    });
    message.anchor.set(0.5);
    message.x = this.game.app.screen.width / 2;
    message.y = this.game.app.screen.height / 2;
    
    this.game.currentScene.addChild(message);
    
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
              this.game.currentScene.removeChild(message);
            }
          };
          fadeOut();
        }, 1500);
      }
    };
    
    fadeIn();
  }

  triggerStoryEvent() {
    // 根据收集的线索触发不同事件
    if (this.cluesFound.includes('fang_experiment') || 
        this.game.gameState.collectedFragments.includes('fang_experiment')) {
      // 解锁房屹林的进一步对话
      this.game.gameState.characterTrust.fangYilin += 30;
      this.showMessage('房屹林的信任度大幅提升！', 0x50E3C2);
    }
    
    // 检查隐藏彩蛋
    if (this.currentInvestigation && this.currentInvestigation.location === 'lab_201') {
      // 实验室电脑隐藏命令彩蛋
      this.game.hiddenEndingSystem.checkLabComputer();
    }
  }
}
window.InvestigationSystem = InvestigationSystem;