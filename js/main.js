// main.js - 游戏主入口
// 注意：所有依赖的类都已通过 <script> 标签加载，并挂载在 window 对象上

// 从全局对象获取所有依赖的类

// 其他类如 DialogueSystem, MusicSystem 等将在 Game 构造函数内部通过 window 对象访问
// 创建Pixi.js应用实例
const app = new PIXI.Application({
    width: 1024,
    height: 768,
    backgroundColor: 0x000000, // 黑色背景
    resolution: window.devicePixelRatio || 1, // 适配高清屏
    autoDensity: true, // 自动密度
    antialias: true // 抗锯齿
});

// 将Pixi.js的画布添加到游戏容器中
const gameContainer = document.getElementById('game-container');
if (gameContainer) {
    gameContainer.appendChild(app.view);
} else {
    console.error('找不到 #game-container 元素！请检查HTML结构。');
    // 作为后备，直接添加到body
    document.body.appendChild(app.view);
}

// 创建游戏主实例
let game;
try {
    game = new Game(app);
    // 将游戏实例挂载到window，方便调试和HTML中的按钮调用
    window.game = game;
    console.log('游戏启动成功！');
} catch (error) {
    console.error('游戏初始化失败：', error);
    // 显示错误信息给玩家
    const errorText = new PIXI.Text('游戏初始化失败，请检查控制台。', {
        fontFamily: 'Arial',
        fontSize: 24,
        fill: 0xff0000,
        align: 'center'
    });
    errorText.anchor.set(0.5);
    errorText.x = app.screen.width / 2;
    errorText.y = app.screen.height / 2;
    app.stage.addChild(errorText);
}

// 窗口大小变化时调整画布（可选，但建议）
function resizeApp() {
    // 如果需要响应式布局，可以在这里添加逻辑
    // 例如：保持固定比例或填充容器
}

window.addEventListener('resize', resizeApp);
resizeApp(); // 初始调用一次

// 全局快捷键和工具函数（可以放在这里或Game类中）
document.addEventListener('keydown', (e) => {
    // F5 快速保存
    if (e.key === 'F5') {
        e.preventDefault();
        if (game && game.quickSave) {
            game.quickSave();
            console.log('快速保存已触发');
        }
    }
    // F8 快速加载
    if (e.key === 'F8') {
        e.preventDefault();
        if (game && game.quickLoad) {
            game.quickLoad();
            console.log('快速加载已触发');
        }
    }
    // ESC 返回标题（如果游戏支持）
    if (e.key === 'Escape') {
        if (game && game.showTitleScreen) {
            game.showTitleScreen();
        }
    }
});

// 监听来自HTML警告层的自定义事件（用于触发崩坏结局）
window.addEventListener('startMetaEnding', () => {
    if (game && game.startHiddenEnding) {
        console.log('接收到开始隐藏结局事件');
        game.startHiddenEnding();
    }
});

// 调试助手：将PIXI和game实例暴露给控制台
window.PIXI = PIXI;
// window.game 已经在上面赋值

console.log('Pixi.js 版本:', PIXI.VERSION);
console.log('渲染器类型:', app.renderer.type);