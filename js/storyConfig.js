// storyConfig.js - 完整的游戏配置
const STORY_CONFIG = {
  // 游戏基本信息
  gameInfo: {
    title: "时痕：实验楼纪事",
    version: "1.0.0",
    developer: "模拟战争工作室",
    description: "一个关于时空、记忆与选择的视觉小说游戏"
  },
  
  // 角色配置
  characters: {
    player: {
      name: "转学生",
      title: "主人公",
      description: "刚转入省实验中学的学生，拥有敏锐的感知力和开放的心态",
      color: 0xFFFFFF
    },
    jiangYutong: {
      name: "姜雨彤",
      title: "灵异社社长",
      description: "相信超自然现象，第一个主动接触玩家的角色",
      color: 0xFF6B9D,
      trustRequired: 60,
      role: "情感共鸣者"
    },
    zhangBingcheng: {
      name: "张秉诚",
      title: "历史社社长",
      description: "校史与档案专家，严谨的逻辑派",
      color: 0x4A90E2,
      trustRequired: 40,
      role: "档案与校史专家"
    },
    wangZishuo: {
      name: "王梓硕",
      title: "物理社社长",
      description: "现象分析与理论派，试图用科学解释一切",
      color: 0x7ED321,
      trustRequired: 50,
      role: "现象分析与理论派"
    },
    wangYicheng: {
      name: "王翊丞",
      title: "技术宅",
      description: "设备改装与黑客高手",
      color: 0x9013FE,
      trustRequired: 40,
      role: "设备与黑客"
    },
    jiHaochen: {
      name: "姬昊辰",
      title: "辩论社主力",
      description: "心理学爱好者，逻辑与对话分析专家",
      color: 0xF8E71C,
      trustRequired: 40,
      role: "逻辑分析与对话引导"
    },
    fangYilin: {
      name: "房屹林",
      title: "2018届优秀毕业生",
      description: "时空裂痕中的被困者，关键信息源",
      color: 0x50E3C2,
      trustRequired: 70,
      role: "过去的精英/关键信息源",
      status: "trapped"
    },
    liLinfeng: {
      name: "李林峰",
      title: "学生会副会长",
      description: "现实主义者，团队的资源协调者",
      color: 0x8B572A,
      trustRequired: 40,
      role: "现实主义者"
    },
    houZiming: {
      name: "侯子鸣",
      title: "神秘观测者",
      description: "校史守护者，知晓内情但立场不明",
      color: 0x000000,
      trustRequired: 50,
      role: "校史守护者/监管人",
      mystery: true
    }
  },
  
  // 剧情节点配置
    // 剧情节点配置
  storyNodes: {
    // 第一章：转校生与初次共鸣
    chapter1: {
      name: "转校生与初次共鸣",
      description: "转学生的第一天，发现实验楼的异常",
      nodes: [
        {
          id: "intro",
          type: "dialogue",
          characters: ["player"],
          text: "今天是我转学到省实验中学的第一天。周围的一切都很陌生...\n这座有着几十年历史的实验楼，据说有很多奇怪的传说。",
          background: "school_gate",
          next: "first_day"
        },
        {
          id: "first_day",
          type: "dialogue",
          characters: ["player"],
          text: "晚上想起来有本书落在实验室，只好回来取。\n整栋楼静悄悄的，只有我的脚步声在走廊里回响。",
          background: "elevator_night",
          next: "elevator_encounter"
        },
        {
          id: "elevator_encounter",
          type: "dialogue",
          characters: ["player"],
          text: "电梯...怎么自己动了？\n我明明按了1楼，它却在-1楼停了下来。\n等等，实验楼有-1楼吗？",
          background: "elevator_night",
          effect: "elevator_shake",
          next: "meet_jiang"
        },
        {
          id: "meet_jiang",
          type: "dialogue",
          characters: ["player", "jiangYutong"],
          text: {
            player: "谁在那里？！",
            jiangYutong: "别紧张，我是姜雨彤。你也看到了，对吗？电梯的异常。"
          },
          background: "elevator_night",
          choices: [
            {
              text: "什么异常？我不明白你在说什么",
              next: "choice_deny",
              effect: {
                trust: { jiangYutong: -10 }
              }
            },
            {
              text: "你也看到了？那个不存在的楼层",
              next: "choice_accept",
              effect: {
                trust: { jiangYutong: 20 },
                unlockCharacter: "jiangYutong"
              }
            }
          ]
        },
        {
          id: "choice_accept",
          type: "dialogue",
          characters: ["jiangYutong"],
          text: "果然...欢迎来到省实验的'里世界'。\n我已经观察这栋楼的异常很久了，但很少有人能真正'看到'。\n有兴趣加入我的调查吗？",
          choices: [
            {
              text: "我需要更多信息",
              next: "ask_more_info"
            },
            {
              text: "听起来很有趣，我加入",
              next: "join_investigation",
              effect: {
                trust: { jiangYutong: 10 }
              }
            }
          ]
        },
        {
          id: "join_investigation",
          type: "dialogue",
          characters: ["jiangYutong"],
          text: "太好了！明天放学后，我在灵异社的活动室等你。\n我会介绍其他成员给你认识。\n记住，这件事不要告诉别人...至少现在不要。",
          next: "chapter1_end"
        },
        {
          id: "chapter1_end",
          type: "transition",
          text: "第一章结束",
          next: "chapter2_start"
        }
      ]
    }, // ✅ 这是分隔 chapter1 和 chapter2 的正确逗号
    
    chapter2: {
        name: "团队集结",
        description: "结识调查团队的成员",
        nodes: [
            {
                id: "chapter2_start",
                type: "dialogue",
                characters: ["player", "jiangYutong"],
                text: {
                    player: "这里就是灵异社的活动室？比我想象的要...专业得多。",
                    jiangYutong: "因为我们不只是研究'鬼故事'。来，我介绍大家给你认识。"
                },
                background: "club_room",
                next: "meet_zhang"
            },
            {
                id: "meet_zhang",
                type: "dialogue",
                characters: ["zhangBingcheng"],
                text: "我是张秉诚，历史社的。听说实验楼又有新‘动静’了？我的档案或许能帮上忙。",
                background: "club_room",
                next: "meet_wang1"
            },
            {
                id: "meet_wang1",
                type: "dialogue",
                characters: ["wangZishuo"],
                text: "王梓硕，物理社。所有异常现象都符合某种物理规律，我会建立模型来分析它。",
                background: "club_room",
                next: "meet_wang2"
            },
            {
                id: "meet_wang2",
                type: "dialogue",
                characters: ["wangYicheng"],
                text: "我是王翊丞，负责设备。需要改装监控或者破解什么老旧系统，可以找我。",
                background: "club_room",
                next: "meet_ji"
            },
            {
                id: "meet_ji",
                type: "dialogue",
                characters: ["jiHaochen"],
                text: "姬昊辰。我擅长分析和对话，能帮我们理清线索，也能从‘他们’的话里听出弦外之音。",
                background: "club_room",
                next: "chapter2_end"
            },
            {
                id: "chapter2_end",
                type: "transition",
                text: "团队集结完毕。调查，正式开始。",
                next: "chapter3_start"
            }
        ]
    },
chapter3: {
    name: "碎片回响",
    description: "团队分工，开始收集时空记忆碎片",
    nodes: [
        {
            id: "chapter3_start",
            type: "dialogue",
            characters: ["player", "jiangYutong", "zhangBingcheng", "wangZishuo", "wangYicheng", "jiHaochen"],
            text: {
                player: "大家都到齐了。我们该从哪里开始？",
                jiangYutong: "根据之前的感应，这栋楼里至少有四个强烈的‘回响点’。我们需要分头调查。",
                zhangBingcheng: "我查了校志。1978年的‘纸飞机社团’、1985年的一位夜班保安、2005年的一位竞赛生，还有…2018年房学长的实验事故。",
                wangZishuo: "从物理角度看，这些地点应该仍有可检测的残余能量场。",
                jiHaochen: "收集信息时，我会留意这些事件中人物的情绪线索。执念往往是指向真相的路标。"
            },
            background: "club_room",
            next: "choose_investigation" // 指向选择界面，不是直接调查
        },
        // === 核心修正：选择调查目标 ===
        {
            id: "choose_investigation",
            type: "dialogue",
            characters: ["player", "jiangYutong"],
            text: {
                player: `目前收集了 ${this?.gameState?.collectedFragments?.length || 0}/4 个碎片。接下来调查哪个？`,
                jiangYutong: "每个碎片都能让我们更接近真相。小心选择。"
            },
            background: "club_room",
            choices: [
                {
                    text: "1978年 - 旧教室的纸飞机社团（未调查）",
                    next: "investigate_1978",
                    condition: () => !this.gameState.collectedFragments.includes("paper_plane")
                },
                {
                    text: "1985年 - 地下室的巡逻保安（未调查）", 
                    next: "investigate_1985",
                    condition: () => !this.gameState.collectedFragments.includes("guard_patrol")
                },
                {
                    text: "2005年 - 楼梯间的竞赛生（未调查）",
                    next: "investigate_2005",
                    condition: () => !this.gameState.collectedFragments.includes("crying_student")
                },
                {
                    text: "2018年 - 房学长的实验室（未调查）",
                    next: "investigate_2018",
                    condition: () => !this.gameState.collectedFragments.includes("fang_experiment")
                },
                {
                    text: "已经收集了足够碎片，准备深入核心",
                    next: "check_progress", // 检查是否集齐
                    condition: () => this.gameState.collectedFragments.length >= 2 // 至少2个才能选择
                }
            ]
        },
        // === 调查节点（修正版）===

// 1978年调查节点
{
    id: "investigate_1978",
    type: "investigation",
    locationName: "旧教室 (1978)",
    description: "第三排课桌下，似乎刻着什么东西...",
    background: "old_classroom",
    interactiveAreas: [
        { x: 300, y: 400, radius: 40, clue: "paper_plane", name: "刻字的课桌" },
        { x: 500, y: 300, radius: 40, clue: "paper_plane_2", name: "未擦净的黑板" },
        { x: 700, y: 450, radius: 40, clue: "paper_plane_3", name: "墙角的松动砖块" }
    ],
    next: "found_1978"
},
{
    id: "found_1978",
    type: "dialogue",
    characters: ["player", "zhangBingcheng"],
    text: {
        player: "我看到了…一群学生在这里秘密集会，他们折着纸飞机...",
        zhangBingcheng: "纸飞机社团…这份被压抑的集体热情，可能就是第一道‘裂痕’。"
    },
    background: "old_classroom",
    next: function() {
        // 添加主碎片
        if (!this.gameState.collectedFragments.includes("paper_plane")) {
            this.gameState.collectedFragments.push("paper_plane");
        }
        return "after_fragment_1978";
    }
},

// 1985年调查节点
{
    id: "investigate_1985",
    type: "investigation",
    locationName: "旧档案室 (1985)",
    description: "昏暗的档案室，空气中弥漫着灰尘和回忆...",
    background: "old_archive_room",
    interactiveAreas: [
        { x: 320, y: 380, radius: 45, clue: "guard_patrol", name: "保安日志" },
        { x: 520, y: 320, radius: 40, clue: "guard_radio", name: "旧收音机" },
        { x: 680, y: 420, radius: 40, clue: "guard_calendar", name: "旧日历" }
    ],
    next: "found_1985"
},
{
    id: "found_1985",
    type: "dialogue",
    characters: ["player", "zhangBingcheng"],
    text: {
        player: "1985年...保安日志里记录了最早的电灯异常...",
        zhangBingcheng: "看来1985年的雷暴是关键..."
    },
    background: "old_archive_room",
    next: function() {
        if (!this.gameState.collectedFragments.includes("guard_patrol")) {
            this.gameState.collectedFragments.push("guard_patrol");
        }
        return "after_fragment_1985";
    }
},

// 2005年调查节点
{
    id: "investigate_2005",
    type: "investigation",
    locationName: "楼梯间 (2005)",
    description: "压抑的楼梯间，墙上贴满物理竞赛海报...",
    background: "staircase_2005",
    interactiveAreas: [
        { x: 280, y: 350, radius: 40, clue: "crying_student", name: "撕碎的试卷" },
        { x: 500, y: 280, radius: 45, clue: "student_list", name: "公告板名单" },
        { x: 720, y: 390, radius: 40, clue: "student_id", name: "掉落的学生证" }
    ],
    next: "found_2005"
},
{
    id: "found_2005",
    type: "dialogue",
    characters: ["player", "zhangBingcheng"],
    text: {
        player: "一个女生的绝望...物理竞赛的压力让她崩溃...",
        zhangBingcheng: "2005年，刘雨欣。这种极端情感形成了强烈的'情绪印记'..."
    },
    background: "staircase_2005",
    next: function() {
        if (!this.gameState.collectedFragments.includes("crying_student")) {
            this.gameState.collectedFragments.push("crying_student");
        }
        return "after_fragment_2005";
    }
},

// 2018年调查节点
{
    id: "investigate_2018",
    type: "investigation",
    locationName: "物理实验室 (2018)",
    description: "房屹林失踪前的实验室，设备仍在微微闪烁...",
    background: "physics_lab_2018",
    interactiveAreas: [
        { x: 300, y: 350, radius: 50, clue: "fang_experiment", name: "实验记录" },
        { x: 550, y: 300, radius: 45, clue: "fang_formula", name: "公式白板" },
        { x: 750, y: 400, radius: 40, clue: "fang_card", name: "学生证" }
    ],
    next: "found_2018"
},
{
    id: "found_2018",
    type: "dialogue",
    characters: ["player", "zhangBingcheng", "fangYilin"],
    text: {
        player: "量子共振实验...他成功了，但也失败了...",
        zhangBingcheng: "房屹林没有'消失'，他成了时空结构的一部分...",
        fangYilin: "...现在你知道了。"
    },
    background: "physics_lab_2018",
    next: function() {
        if (!this.gameState.collectedFragments.includes("fang_experiment")) {
            this.gameState.collectedFragments.push("fang_experiment");
        }
        return "after_fragment_2018";
    }
},
{
    id: "after_fragment_2018",
    type: "dialogue",
    characters: ["fangYilin"],
    text: {
        fangYilin: "你集齐了所有碎片。现在你面临选择：释放我（可能引发更大混乱），或维持现状（我将继续守护）。"
    },
    choices: [
        { 
            text: "尝试释放房屹林", 
            next: "ending_attempt_release",
            effect: function() {
                this.gameState.endings.unlocked.push("attempt_release");
                this.gameState.characterTrust.fangYilin += 20;
            },
            condition: function() {
                return this.gameState.collectedFragments.length >= 9;
            }
        },
        { 
            text: "维持现状，让他继续守护", 
            next: "ending_continue_guard",
            effect: function() {
                this.gameState.endings.unlocked.push("guardian_end");
                this.gameState.statistics.endingChoice = "guardian";
            }
        },
        { 
            text: "我需要更多信息", 
            next: "timeline_map",
            effect: function() {
                this.gameState.unlockedAreas.push("all_investigations_complete");
            }
        }
    ]
},

// ===== 补充：房屹林对话节点 =====
{
    id: "dialog_fang_ask_2005",
    type: "dialogue",
    characters: ["player", "fangYilin"],
    text: {
        player: "关于2005年那个女生...她的情绪能量是否影响了时空？",
        fangYilin: "是的。强烈的情绪如同'敲击'，会让时空结构产生'疲劳裂纹'。她的绝望，加上1985年的雷暴扰动，形成了稳定的共振频率。"
    },
    choices: [
        { 
            text: "你的实验是为了修复这个？", 
            next: "dialog_fang_experiment_detail"
        },
        { 
            text: "所以每个人都是'囚徒'？", 
            next: "dialog_fang_prisoner"
        },
        { 
            text: "返回调查", 
            next: "investigate_2005"
        }
    ]
},

// ===== 补充：时间线地图节点 =====
{
    id: "timeline_map",
    type: "investigation",
    locationName: "时空脉络图",
    description: "所有时间线的连接点在此显现...",
    background: "timeline_map_bg",
    interactiveAreas: [
        { 
            x: 200, y: 300, radius: 50, 
            clue: "timeline_1978", name: "1978",
            condition: function() { return true; } // 已解锁
        },
        { 
            x: 400, y: 250, radius: 50, 
            clue: "timeline_1985", name: "1985",
            condition: function() { 
                return this.gameState.collectedFragments.includes("fragment_1978"); 
            }
        },
        { 
            x: 600, y: 300, radius: 50, 
            clue: "timeline_2005", name: "2005",
            condition: function() { 
                return this.gameState.collectedFragments.includes("fragment_1985"); 
            }
        },
        { 
            x: 800, y: 350, radius: 50, 
            clue: "timeline_2018", name: "2018",
            condition: function() { 
                return this.gameState.collectedFragments.includes("fragment_2005"); 
            }
        }
    ],
    next: "timeline_map_choice"
},
{
    id: "timeline_map_choice",
    type: "dialogue",
    characters: ["player"],
    text: {
        player: "选择要调查的时间节点..."
    },
    choices: [
        { 
            text: "1978：纸飞机社团", 
            next: "investigate_1978",
            condition: function() { return true; }
        },
        { 
            text: "1985：保安与雷暴", 
            next: "investigate_1985",
            condition: function() { 
                return this.gameState.collectedFragments.includes("fragment_1978"); 
            }
        },
        { 
            text: "2005：竞赛生崩溃", 
            next: "investigate_2005",
            condition: function() { 
                return this.gameState.collectedFragments.includes("fragment_1985"); 
            }
        },
        { 
            text: "2018：房屹林实验", 
            next: "investigate_2018",
            condition: function() { 
                return this.gameState.collectedFragments.includes("fragment_2005"); 
            }
        }
    ]
},
        // === 核心修正：碎片收集后的处理 ===
        {
            id: "after_fragment",
            type: "dialogue", 
            characters: ["fangYilin"],
            text: "（电梯显示器的影像波动）又一块碎片…拼图正在完整。当你们接近真相时，我的存在也会更加清晰。继续…收集所有碎片。",
            background: "elevator_night",
            effect: "glitch",
            next: "check_all_fragments" // 检查是否集齐
        },
        // === 核心修正：进度检查节点 ===
        {
            id: "check_all_fragments",
            type: "dialogue",
            characters: ["player"],
            text: `已收集 ${this?.gameState?.collectedFragments?.length || 0}/4 个记忆碎片。`,
            background: "club_room",
            next: () => {
                // 动态决定下一个节点
                const fragments = this.gameState.collectedFragments;
                if (fragments.length >= 4) {
                    return "all_fragments_collected"; // 集齐了，进入第四章
                } else {
                    return "choose_investigation"; // 没集齐，继续选择调查
                }
            }
        },
        {
            id: "all_fragments_collected",
            type: "dialogue",
            characters: ["jiangYutong", "fangYilin"],
            text: {
                jiangYutong: "所有碎片都收集齐了！我能感觉到…楼里的‘回响’正在共鸣。",
                fangYilin: "（影像前所未有地清晰）是的…拼图完成了。现在，我能引导你们看到完整的图景。来我的实验室…是时候面对核心了。"
            },
            background: "lab_201",
            next: "chapter4_start" // 正确进入第四章
        },
        // === 检查进度节点（用于选择中的“准备深入核心”）===
        {
            id: "check_progress",
            type: "dialogue",
            characters: ["player", "liLinfeng"],
            text: {
                player: `我们已经收集了 ${this?.gameState?.collectedFragments?.length || 0}/4 个碎片。`,
                liLinfeng: "根据房学长的指引，我们需要所有碎片才能安全地接触核心。我建议继续收集。"
            },
            background: "club_room",
            next: "choose_investigation" // 返回选择
        }
    ]
},

// ========== 第四章：裂痕深处 ==========
chapter4: {
    name: "裂痕深处",
    description: "收集更多碎片，神秘人现身，逼近核心真相",
    nodes: [
        {
            id: "chapter4_start",
            type: "dialogue",
            characters: ["player", "jiangYutong", "liLinfeng"],
            text: {
                player: "最近楼里的异常现象越来越频繁了。",
                jiangYutong: "能量在增强。就像伤口被触碰时的反应。",
                liLinfeng: "学生会接到了好几起‘设备异常’的报告。我们必须加快速度，在事态失控前找到根本解决方法。我联系到了一间闲置的地下仓库，可以作为我们的临时指挥所。"
            },
            background: "basement",
            next: "hou_first_warning"
        },
        {
            id: "hou_first_warning",
            type: "dialogue",
            characters: ["player"],
            text: "（在前往仓库的转角，一张黑色的便签贴在墙上，字迹凌厉）\n\n“探寻者：\n你们已拾起不应被触碰的回忆。\n‘2018共振实验’是锚点，亦是禁区。\n继续前行，或将唤醒所有沉睡的伤痕。\n——H”",
            background: "basement",
            next: "team_discuss_hou"
        },
        {
            id: "team_discuss_hou",
            type: "dialogue",
            characters: ["player", "wangZishuo", "jiHaochen"],
            text: {
                player: "这个‘H’，是敌是友？",
                wangZishuo: "便签纸张是校办20年前的库存品。他能用这种纸，说明对学校极其了解。",
                jiHaochen: "语气带着警告，但没有直接威胁。更像是一个…守望者？他在担心我们‘唤醒’更多东西。"
            },
            background: "basement",
            next: "investigate_2018_lab"
        },
        {
            id: "investigate_2018_lab",
            type: "investigation",
            locationName: "201实验室 (2018)",
            description: "房屹林发生事故的实验室。仪器似乎还残留着当年的能量。",
            background: "lab_201",
            interactiveAreas: [
                { x: 400, y: 350, radius: 50, clue: "broken_oscilloscope", name: "烧毁的示波器" },
                { x: 600, y: 250, radius: 50, clue: "experiment_log", name: "加密的实验日志" },
                { x: 300, y: 500, radius: 50, clue: "resonance_core", name: "扭曲的共振核心" }
            ],
            next: "fang_appears_2"
        },
        {
            id: "fang_appears_2",
            type: "dialogue",
            characters: ["fangYilin"],
            text: "（影像几乎凝实，他站在破损的仪器旁）你们来了。这里就是一切的…焦点。我的实验并非失败，而是过于成功。我们意外地与这栋楼记录的所有过去产生了共振。我成了共振的‘节点’，被困在了那一刻。要终止这一切，需要…重构当时的参数，或关闭共振。",
            background: "lab_201",
            effect: "time_warp",
            next: "hou_confrontation"
        },
        {
            id: "hou_confrontation",
            type: "dialogue",
            characters: ["houZiming"],
            text: "（灯光骤然一暗，侯子鸣从阴影中走出）房屹林，你诱导他们来此，是想让他们替你按下‘重启’键吗？但系统的平衡一旦彻底打破，整栋楼的历史记忆都可能湮灭。",
            background: "lab_201",
            next: "critical_choice"
        },
        {
            id: "critical_choice",
            type: "dialogue",
            characters: ["player", "fangYilin", "houZiming"],
            text: {
                fangYilin: "这不是诱导。是寻求帮助。我的状态是痛苦的禁锢。但侯子鸣说得对，方法需要慎重。",
                houZiming: "玩家，现在你手握碎片，连接两端。是寻求彻底解放（可能伴随风险），还是维持现状的平衡（持续付出代价），或是…寻找我们都未曾设想的第三条路？"
            },
            background: "lab_201",
            choices: [
                {
                    text: "我们必须解放房学长，彻底解决问题。",
                    next: "path_liberate",
                    effect: { trust: { fangYilin: 20 }, metaPoints: 10 }
                },
                {
                    text: "不能冒险，优先维持稳定。",
                    next: "path_preserve",
                    effect: { trust: { houZiming: 20 }, metaPoints: 10 }
                },
                {
                    text: "我需要了解更多，才能做决定。",
                    next: "path_understand"
                }
            ]
        },
        {
            id: "chapter4_end",
            type: "transition",
            text: "最终的抉择，近在眼前。所有道路，都通向地下的初始之地。",
            next: "chapter5_start"
        }
    ]
},

// ========== 第五章：时痕抉择 ==========
chapter5: {
    name: "时痕抉择",
    description: "抵达时空裂痕的根源，做出最终选择",
    nodes: [
        {
            id: "chapter5_start",
            type: "dialogue",
            characters: ["player", "all"],
            text: "（团队跟随房屹林和侯子鸣的指引，来到实验楼地基深处的防空洞。一个缓慢旋转的、由无数光影碎片构成的复杂结构悬浮在中央。）",
            background: "basement",
            next: "truth_revealed"
        },
        {
            id: "truth_revealed",
            type: "dialogue",
            characters: ["fangYilin", "houZiming"],
            text: {
                fangYilin: "看，这就是‘时痕’的本体。一个因天然地磁与人类情感共鸣而诞生的、非主动意识的记录仪。我的实验像一把钥匙，插入了锁孔，打开了播放开关。",
                houZiming: "而我，是这把锁最初的‘看守’。我的家族使命是防止它被滥用，也防止它被破坏。现在，钥匙和看守，都把选择权交给了你，玩家。"
            },
            background: "meta_glitch_bg",
            effect: "glitch",
            next: "final_explanation"
        },
        {
            id: "final_explanation",
            type: "dialogue",
            characters: ["houZiming"],
            text: "三个方案：\n\n一、【归档计划】：将裂痕转换为静态档案。历史得以保存，但不再有回响。房屹林的影像将入库，我继续守望。\n\n二、【湮灭协议】：反向冲击，抹平所有褶皱。彻底安宁，但所有记忆，包括房屹林的，将永远消失。我的使命终结。\n\n三、【共鸣计划】：引导能量，让低语变为祝福。裂痕成为灵感之源，但需要永续的调和。房屹林获得新的存在形式，我找到新的职责。",
            background: "meta_glitch_bg",
            next: "team_last_words"
        },
        {
            id: "team_last_words",
            type: "dialogue",
            characters: ["jiangYutong", "liLinfeng"],
            text: {
                jiangYutong: "无论你怎么选，我们都和你一起承担。这是我们共同的故事。",
                liLinfeng: "学生会…不，朋友会，支持你的决定。"
            },
            background: "meta_glitch_bg",
            next: "FINAL_CHOICE" // 这里将跳转到Game.js中的showFinalChoice方法，不是具体节点
        }
    ]
},
  }, // 这是整个 storyNodes 对象的结束
  
  // 时空记忆碎片系统
  memoryFragments: {
    1978: {
      id: "paper_plane",
      name: "燃烧的纸飞机",
      description: "1978年秘密社团活动的残留影像",
      location: "old_classroom",
      characters: ["unknown_students_1978"],
      clue: "社团的印记在第三排课桌下",
      effect: {
        trust: { zhangBingcheng: 15 },
        metaPoints: 5
      }
    },
    1985: {
      id: "guard_patrol",
      name: "永远的巡逻",
      description: "1980年代老保安的执念",
      location: "basement",
      characters: ["old_guard"],
      clue: "钥匙在值班室的老钟后面",
      effect: {
        trust: { wangZishuo: 10 },
        metaPoints: 5
      }
    },
    2005: {
      id: "crying_student",
      name: "楼梯间的低语",
      description: "2005年竞赛生的压力残留",
      location: "staircase_3f",
      characters: ["competition_student"],
      clue: "公式笔记本在通风管道",
      effect: {
        trust: { jiHaochen: 15 },
        metaPoints: 5
      }
    },
    2018: {
      id: "fang_experiment",
      name: "共振实验",
      description: "房屹林的关键实验记录",
      location: "lab_201",
      characters: ["fangYilin"],
      clue: "数据备份在服务器RAID5阵列",
      effect: {
        trust: { fangYilin: 30, wangYicheng: 20 },
        metaPoints: 10
      }
    }
  },
  
  // 隐藏结局配置
  hiddenEnding: {
    name: "模因共振协议",
    id: "meme_resonance",
    title: "🎮 模因共振协议",
    description: "突破第四面墙的真正完美结局",
    
    // 达成条件（简化版）
    requirements: {
      // 只需要主线4个碎片
      fragments: 4,
      
      // 角色信任要求（降低）
      characterTrust: {
        jiangYutong: 60,   // 从80降低到60
        fangYilin: 70,     // 从90降低到70
        houZiming: 50,     // 从100降低到50
        // 四大天王平均信任度40即可
        averageFourKings: 40
      },
      
      // 需要找到2个隐藏彩蛋（3选2）
      hiddenEasterEggs: 2
    },
    
    // 隐藏彩蛋位置（简化版）
    easterEggs: [
      {
        id: "elevator_code",
        name: "电梯密码",
        hint: "在电梯里尝试输入一些神秘数字组合",
        code: ["4", "8", "15", "16", "23", "42"], // 《迷失》梗
        unlocked: false,
        points: 10
      },
      {
        id: "title_konami",
        name: "标题界面秘籍",
        hint: "在标题界面尝试经典游戏秘籍",
        code: ["ArrowUp", "ArrowUp", "ArrowDown", "ArrowDown", 
               "ArrowLeft", "ArrowRight", "ArrowLeft", "ArrowRight", "b", "a"],
        unlocked: false,
        points: 10
      },
      {
        id: "dev_note",
        name: "开发者笔记",
        hint: "在实验室电脑上查看隐藏文件",
        location: "lab_201",
        command: "cat .hidden/dev_note.md",
        unlocked: false,
        points: 10
      }
    ],
    
    // 元叙事对话序列
    metaDialogues: [
      {
        character: "houZiming",
        text: "检测到异常高的完成度...玩家？是你吗？",
        effect: "glitch"
      },
      {
        character: "fangYilin",
        text: "我的实验数据...正在被解析为JSON格式？",
        effect: "code_overflow"
      },
      {
        character: "jiangYutong",
        text: "所以我们的故事...只是一个游戏吗？",
        effect: "pixelate"
      },
      {
        character: "wangZishuo",
        text: "根据计算，我们存在的概率是...1/∞？",
        effect: "math_error"
      },
      {
        character: "liLinfeng",
        text: "那学生会的预算呢？也是虚拟的吗？",
        effect: "none"
      }
    ],
    
    // 元结局选项
    metaChoices: [
      {
        id: "continue",
        title: "继续游戏",
        description: "把第四面墙修好，我们继续",
        color: 0x4A90E2,
        endingText: "游戏重新开始，但所有角色保留了打破第四面墙的记忆。\n在后续对话中，他们会偶尔说出令人玩味的台词。"
      },
      {
        id: "remix",
        title: "重构现实",
        description: "获得开发者控制台（有限功能）",
        color: 0x7ED321,
        endingText: "你获得了有限的开发者权限。\n可以调整游戏参数，让故事朝你想要的方向发展。"
      },
      {
        id: "new_project",
        title: "结束与新生",
        description: "编译成新的故事",
        color: 0xFF00FF,
        endingText: "所有角色数据被导出，准备开始新的冒险。\n一个名为'goodbye.txt'的文件出现在游戏目录中。"
      }
    ]
  },
  
  // 游戏初始状态
  gameState: {
    // 进度相关
    currentChapter: "chapter1",
    currentNode: "intro",
    
    // 收集品
    collectedFragments: [],
    easterEggsFound: [],
    
    // 角色信任度（初始为0）
    characterTrust: {
      jiangYutong: 0,
      zhangBingcheng: 0,
      wangZishuo: 0,
      wangYicheng: 0,
      jiHaochen: 0,
      fangYilin: 0,
      liLinfeng: 0,
      houZiming: 0
    },
    
    // 团队状态
    teamMembers: [],
    investigationProgress: 0,
    
    // 隐藏结局相关
    hiddenEndingUnlocked: false,
    metaPoints: 0,
    
    // 音乐系统状态
    music: {
      bgmVolume: 0.7,
      sfxVolume: 0.8,
      currentTrack: null,
      isMuted: false
    },
    
    // 存档相关
    saveSlots: {
      slot1: null,
      slot2: null,
      slot3: null,
      quickSave: null
    },
    
    // 统计信息
    statistics: {
      playTime: 0,
      choicesMade: 0,
      fragmentsFound: 0,
      dialoguesViewed: 0
    }
  }
};
window.STORY_CONFIG = STORY_CONFIG;