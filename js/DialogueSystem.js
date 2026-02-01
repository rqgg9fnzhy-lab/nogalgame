// DialogueSystem.js - 完整的对话系统


class DialogueSystem {
  constructor(game) {
    this.game = game;
    this.app = game.app;
    this.stage = game.stage;
    this.dialogueContainer = null;
    this.currentDialogue = null;
    this.isTyping = false;
    this.typeSpeed = 30; // 字符/毫秒
    this.currentText = '';
    this.currentCharacter = null;
  }

  startDialogue(dialogueNode) {
    this.currentDialogue = dialogueNode;
    this.currentCharacter = Array.isArray(dialogueNode.characters) ? dialogueNode.characters[0] : dialogueNode.characters;

    // 清空当前场景
    this.stage.removeChild(this.game.currentScene);
    this.game.currentScene = new PIXI.Container();
    this.stage.addChild(this.game.currentScene);

    // 设置背景
    if (dialogueNode.background) {
      // 如果有背景图资源，使用背景图
      if (this.game.resources && this.game.resources[dialogueNode.background]) {
        const bgSprite = new PIXI.Sprite(this.game.resources[dialogueNode.background].texture);
        bgSprite.width = this.app.screen.width;
        bgSprite.height = this.app.screen.height;
        this.game.currentScene.addChild(bgSprite);
      } else {
        // 否则使用纯色背景
        const bg = new PIXI.Graphics();
        bg.beginFill(0x1a1a2e);
        bg.drawRect(0, 0, this.app.screen.width, this.app.screen.height);
        bg.endFill();
        this.game.currentScene.addChild(bg);
      }
    } else {
      // 默认背景
      const bg = new PIXI.Graphics();
      bg.beginFill(0x1a1a2e);
      bg.drawRect(0, 0, this.app.screen.width, this.app.screen.height);
      bg.endFill();
      this.game.currentScene.addChild(bg);
    }

    // 创建对话容器
    this.dialogueContainer = new PIXI.Container();
    this.game.currentScene.addChild(this.dialogueContainer);

    // 显示角色立绘
    this.displayCharacters(dialogueNode.characters);

    // 显示对话文本
    this.displayDialogueText(dialogueNode);

    // 如果有特效
    if (dialogueNode.effect) {
      this.playEffect(dialogueNode.effect);
    }
  }

  displayCharacters(characterKeys) {
    // 1. 处理输入，转为数组
    const characters = Array.isArray(characterKeys) ? characterKeys : [characterKeys];
    
    // 2. 筛选出需要实际显示的角色（排除玩家）
    const displayCharacters = characters.filter(charKey => charKey !== 'player');
    const totalChars = displayCharacters.length; // 这是正确的显示角色总数

    // 如果没有要显示的角色，直接返回
    if (totalChars === 0) return;

    const characterContainer = new PIXI.Container();
    characterContainer.y = 100;

    // 3. 遍历需要“显示”的角色数组，而不是原始数组
    displayCharacters.forEach((charKey, displayIndex) => {
        const charConfig = this.game.STORY_CONFIG.characters[charKey];
        if (!charConfig) return;

        // 4. 使用 displayIndex 来计算位置（从0开始）
        // 公式解释：将屏幕宽度分成 (totalChars + 1) 等份，角色放在第 (displayIndex + 1) 个等分点
        const xPos = (displayIndex + 1) * (this.app.screen.width / (totalChars + 1));

        // 角色立绘（图形占位）
        const sprite = new PIXI.Graphics();
        sprite.beginFill(charConfig.color || 0x666666);
        sprite.drawCircle(0, 0, 60);
        sprite.endFill();

        // 高亮当前说话的角色
        if (charKey === this.currentCharacter) {
            const highlight = new PIXI.Graphics();
            highlight.lineStyle(3, 0xFFFF00, 0.8);
            highlight.drawCircle(0, 0, 65);
            sprite.addChild(highlight);
        }

        // 角色名字
        const nameText = new PIXI.Text(charConfig.name, {
            fontFamily: 'Arial',
            fontSize: 18,
            fill: 0xffffff,
            fontWeight: 'bold'
        });
        nameText.anchor.set(0.5);
        nameText.y = 70;

        sprite.x = xPos;
        sprite.y = 100;
        sprite.addChild(nameText);

        characterContainer.addChild(sprite);
    });

    this.dialogueContainer.addChild(characterContainer);
}

  displayDialogueText(dialogueNode) {
    // 创建对话框
    const dialogueBox = new PIXI.Graphics();
    dialogueBox.beginFill(0x000000, 0.7);
    dialogueBox.drawRoundedRect(50, this.app.screen.height - 250, 
                               this.app.screen.width - 100, 200, 10);
    dialogueBox.endFill();
    this.dialogueContainer.addChild(dialogueBox);

    // 说话者名字
    const speaker = this.currentCharacter;
    if (speaker !== 'player') {
      const charConfig = this.game.STORY_CONFIG.characters[speaker];
      const speakerName = new PIXI.Text(charConfig?.name || '???', {
        fontFamily: 'Arial',
        fontSize: 24,
        fill: charConfig?.color || 0xffffff,
        fontWeight: 'bold'
      });
      speakerName.x = 70;
      speakerName.y = this.app.screen.height - 230;
      this.dialogueContainer.addChild(speakerName);
    }

    // 对话文本
    let textContent = '';
    if (typeof dialogueNode.text === 'string') {
      textContent = dialogueNode.text;
    } else if (typeof dialogueNode.text === 'object' && dialogueNode.text[speaker]) {
      textContent = dialogueNode.text[speaker];
    } else {
      textContent = '...';
    }

    this.currentText = textContent;
    this.displayTypingText(textContent, 70, this.app.screen.height - 190);

    // 继续提示
    this.showContinuePrompt();
  }

  displayTypingText(text, x, y) {
    const textDisplay = new PIXI.Text('', {
      fontFamily: 'Arial',
      fontSize: 22,
      fill: 0xffffff,
      wordWrap: true,
      wordWrapWidth: this.app.screen.width - 140,
      lineHeight: 32
    });
    textDisplay.x = x;
    textDisplay.y = y;

    this.dialogueContainer.addChild(textDisplay);

    // 打字机效果
    let currentChar = 0;
    this.isTyping = true;

    const typeInterval = setInterval(() => {
      if (currentChar < text.length) {
        textDisplay.text = text.substring(0, currentChar + 1);
        // 播放打字音效（每3个字符一次）
        if (currentChar % 3 === 0) {
          this.game.musicSystem.playSFX('code_typing', 0.1);
        }
        currentChar++;
      } else {
        clearInterval(typeInterval);
        this.isTyping = false;
      }
    }, this.typeSpeed);

    this.currentTypeInterval = typeInterval;
  }

  showContinuePrompt() {
    const prompt = new PIXI.Text('点击继续...', {
      fontFamily: 'Arial',
      fontSize: 18,
      fill: 0xcccccc,
      fontStyle: 'italic'
    });
    prompt.anchor.set(1);
    prompt.x = this.app.screen.width - 70;
    prompt.y = this.app.screen.height - 70;
    this.dialogueContainer.addChild(prompt);

    // 闪烁动画
    let direction = -1;
    const blink = () => {
      prompt.alpha += direction * 0.05;
      if (prompt.alpha <= 0.3) direction = 1;
      if (prompt.alpha >= 1) direction = -1;
    };

    this.blinkInterval = setInterval(blink, 100);

    // 点击继续
    this.game.currentScene.interactive = true;
    this.game.currentScene.on('pointerdown', () => {
      this.continueDialogue();
    });
  }

  continueDialogue() {
    if (this.isTyping) {
      // 快速完成打字
      if (this.currentTypeInterval) {
        clearInterval(this.currentTypeInterval);
        this.isTyping = false;
        
        // 立即显示完整文本
        const textDisplay = this.dialogueContainer.children.find(child => 
          child instanceof PIXI.Text && child.text !== '点击继续...'
        );
        if (textDisplay) {
          textDisplay.text = this.currentText;
        }
      }
      return;
    }

    // 清理
    if (this.blinkInterval) {
      clearInterval(this.blinkInterval);
    }

    this.game.currentScene.off('pointerdown');

    // 进入下一个节点
    if (this.currentDialogue.next) {
      if (typeof this.currentDialogue.next === 'string') {
        this.game.startNode(this.currentDialogue.next);
      } else if (Array.isArray(this.currentDialogue.next)) {
        // 随机选择或逻辑判断
        const nextNode = this.currentDialogue.next[0];
        this.game.startNode(nextNode);
      }
    } else if (this.currentDialogue.choices) {
      this.game.showChoices(this.currentDialogue);
    } else {
      // 如果没有后续节点，返回自由探索
      console.log('对话结束');
      this.game.showTitleScreen(); // 暂时返回标题
    }
  }

  playEffect(effectName) {
    switch(effectName) {
      case 'elevator_shake':
        this.shakeScreen();
        break;
      case 'glitch':
        this.glitchEffect();
        break;
      case 'time_warp':
        this.timeWarpEffect();
        break;
      default:
        console.log(`播放特效: ${effectName}`);
    }
  }

  shakeScreen() {
    const originalX = this.game.currentScene.x;
    const originalY = this.game.currentScene.y;

    let shakeIntensity = 10;
    const shakeInterval = setInterval(() => {
      this.game.currentScene.x = originalX + (Math.random() - 0.5) * shakeIntensity * 2;
      this.game.currentScene.y = originalY + (Math.random() - 0.5) * shakeIntensity * 2;
      shakeIntensity *= 0.9;

      if (shakeIntensity < 0.5) {
        clearInterval(shakeInterval);
        this.game.currentScene.x = originalX;
        this.game.currentScene.y = originalY;
      }
    }, 16); // 约60fps
  }

  glitchEffect() {
    // 创建多个glitch矩形
    for (let i = 0; i < 5; i++) {
      const glitchRect = new PIXI.Graphics();
      const x = Math.random() * this.app.screen.width;
      const y = Math.random() * this.app.screen.height;
      const width = Math.random() * 100 + 50;
      const height = Math.random() * 10 + 5;
      const color = Math.random() > 0.5 ? 0xFF0000 : 0x00FF00;

      glitchRect.beginFill(color, 0.5);
      glitchRect.drawRect(x, y, width, height);
      glitchRect.endFill();

      this.dialogueContainer.addChild(glitchRect);

      // 1秒后移除
      setTimeout(() => {
        if (glitchRect.parent) {
          glitchRect.parent.removeChild(glitchRect);
        }
      }, 100);
    }

    // 播放glitch音效
    this.game.musicSystem.playSFX('glitch');
  }

  timeWarpEffect() {
    // 创建时间扭曲滤镜效果
    const filter = new PIXI.filters.BlurFilter();
    filter.blur = 5;
    this.game.currentScene.filters = [filter];

    // 逐渐恢复
    let blurAmount = 5;
    const reduceBlur = () => {
      blurAmount *= 0.9;
      filter.blur = blurAmount;

      if (blurAmount > 0.1) {
        requestAnimationFrame(reduceBlur);
      } else {
        this.game.currentScene.filters = null;
      }
    };

    reduceBlur();
  }
}
window.DialogueSystem = DialogueSystem;