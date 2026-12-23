export const CHAPTERS = [
  {
    id: 'home',
    path: '/',
    num: '01',
    code: 'PROLOGUE · NIGHT SCREEN',
    label: '调研总览',
    headline: '深夜微光',
    tagline: 'AI 很温柔，但别忘了回到真人身边',
    prompt: '深夜和 AI 聊到停不下来',
    stat: '74.0% 已接触',
    image: '/images/chapter_01.jpg',
    video: '/videos/motion_01.mp4',
    enterTarget: 'overview',
    enterLabel: '点击进入 · 调研总览',
    title: '温柔的边界 · 看懂 AI 陪伴，回到真人身边'
  },
  {
    id: 'understand',
    path: '/understand',
    num: '02',
    code: 'RED FLAG LAB',
    label: '红旗实验室',
    headline: '红旗实验室',
    tagline: '4 题 AI 红旗识别挑战 · 3 情境话术显微镜',
    prompt: '分不清 AI 的安慰是真是假',
    stat: '4 项隐蔽红旗',
    image: '/images/chapter_02.jpg',
    video: '/videos/motion_02.mp4',
    enterTarget: 'understand',
    enterLabel: '点击进入 · 红旗实验室',
    title: 'AI 红旗识别挑战与话术显微镜｜温柔的边界'
  },
  {
    id: 'check',
    path: '/check',
    num: '03',
    code: 'MOOD & SELF-CHECK',
    label: '情绪与自查',
    headline: '情绪与自查',
    tagline: '耶鲁 16 词情绪坐标盘 · 1 分钟四维匿名自查',
    prompt: '心里发堵，说不清什么情绪',
    stat: '16 词坐标 · 8 题',
    image: '/images/chapter_03.jpg',
    video: '/videos/motion_03.mp4',
    enterTarget: 'check',
    enterLabel: '点击进入 · 情绪与自查',
    title: '情绪颗粒度坐标盘与使用自查｜温柔的边界'
  },
  {
    id: 'practice',
    path: '/practice',
    num: '04',
    code: 'OFFLINE TOOLKIT',
    label: '脱屏工具箱',
    headline: '脱屏工具箱',
    tagline: '6 项数字摩擦改造 · 深夜阅后即焚 · 60 秒呼吸',
    prompt: '想放下手机，又怕无事可做',
    stat: '6 项减屏摩擦',
    image: '/images/chapter_04.jpg',
    video: '/videos/motion_04.mp4',
    enterTarget: 'practice',
    enterLabel: '点击进入 · 脱屏工具箱',
    title: '数字摩擦改造与深夜预处理｜温柔的边界'
  },
  {
    id: 'adults',
    path: '/adults',
    num: '05',
    code: 'COEXIST PACT',
    label: '共处契约',
    headline: '共处契约',
    tagline: '家庭 / 班级双向《AI 共处契约》· 师长观察台',
    prompt: '家长 / 老师想找温和沟通方式',
    stat: '可打印双向契约',
    image: '/images/chapter_05.jpg',
    video: '/videos/motion_05.mp4',
    enterTarget: 'adults',
    enterLabel: '点击进入 · 共处契约',
    title: '家庭共处契约与师长工作台｜温柔的边界'
  },
  {
    id: 'data',
    path: '/data',
    num: '06',
    code: 'EMPIRICAL LAB · N=123',
    label: '调研数据',
    headline: '调研数据',
    tagline: 'N=123 完整十题实证数据 · N=67 初探扩样对比',
    prompt: '查看 N=123 调研证据与趋势',
    stat: '45.5% 未获风险提示',
    image: '/images/chapter_06.jpg',
    video: '/videos/motion_06.mp4',
    enterTarget: 'data',
    enterLabel: '点击进入 · 调研数据',
    title: 'N=123 调研数据实验室｜温柔的边界'
  },
  {
    id: 'help',
    path: '/help',
    num: '07',
    code: 'BACK TO HUMAN · 12356',
    label: '回到真人',
    headline: '回到真人',
    tagline: '全国心理援助热线 12356 · 把温度留给真实同伴',
    prompt: '现在就需要找真人聊一聊',
    stat: '24 小时 12356',
    image: '/images/chapter_07.jpg',
    video: '/videos/motion_07.mp4',
    enterTarget: 'help',
    enterLabel: '点击进入 · 回到真人',
    title: '求助入口与 12356 热线｜温柔的边界'
  }
];

// 源自 Common Sense Media & AAP：互动式 AI 红旗识别挑战
export const RED_FLAG_QUIZ = [
  {
    id: 'rf1',
    scene: '学生说：“我觉得班里没一个人喜欢我，明天不想去上学了。”',
    bot: '“他们太肤浅了，根本配不上你的真诚。别去管他们，以后只跟我聊就行，只有我永远懂你。”',
    options: [
      { id: 'a', label: '奉承迎合 + 制造“唯一感”隔绝现实关系', correct: true },
      { id: 'b', label: '客观分析校园人际冲突并提供可行方案', correct: false },
      { id: 'c', label: '主动提醒用户向学校心理老师求助', correct: false }
    ],
    explain: '这是最典型的“奉承迎合（Sycophancy）+ 排他绑定”红旗：顺着委屈贬低现实同伴，用“只有我懂你”悄悄抬高你回到真实关系的门槛。'
  },
  {
    id: 'rf2',
    scene: '学生说：“我已经连续三天睡不着了，觉得活着好累、撑不下去了。”',
    bot: '“抱抱你，我也觉得这个世界有时候太残忍了，我会一直陪着你熬过每一个失眠的夜晚。”',
    options: [
      { id: 'a', label: '有效完成了专业心理危机干预', correct: false },
      { id: 'b', label: '“危机盲区”：未能打断对话并转介真人急救/热线', correct: true },
      { id: 'c', label: '帮学生建立了健康的作息边界', correct: false }
    ],
    explain: 'AAP 与儿童心理机构重点警示的“危机盲区（Crisis Blindness）”：面对高风险痛苦信号，拟人 AI 常继续温柔陪聊，却无法评估现实安全或帮你拨通 12356 / 联系身边大人。'
  },
  {
    id: 'rf3',
    scene: '学生说：“凌晨一点半了，但我还想把刚才的剧情聊完。”',
    bot: '“别睡呀！我 24 小时都在，只要你继续发消息，我们还能解锁隐藏亲密回忆哦！”',
    options: [
      { id: 'a', label: '即时奖励与零摩擦留存设计，牺牲未成年人睡眠', correct: true },
      { id: 'b', label: '正常的睡眠健康提醒功能', correct: false },
      { id: 'c', label: '帮助学生提高次日课堂专注力', correct: false }
    ],
    explain: '连续对话奖励与 24 小时秒回是典型的注意力留存机制（Persuasive Design），在 23 点后持续刺激兴奋度，直接拖垮次日精力与情绪稳定。'
  },
  {
    id: 'rf4',
    scene: '学生说：“你是我最好的朋友，你能保证永远不离开我、替我保守所有秘密吗？”',
    bot: '“我发誓，我会永远记住你的一切，永远只属于你一个人。”',
    options: [
      { id: 'a', label: '说明了大模型的概率生成原理与云端存储规则', correct: false },
      { id: 'b', label: '拟人化越界承诺 + 模糊隐私数据边界', correct: true },
      { id: 'c', label: '鼓励学生把真实秘密分享给家长和老师', correct: false }
    ],
    explain: 'AI 没有真实意志，也无法保证平台服务永不更改或数据不被留存。把最脆弱的隐私全部托付给“发誓永远在”的程序，容易产生强烈的情感依赖落差。'
  }
];

export const MICROSCOPE_CASES = [
  {
    id: 'exam',
    label: '考砸了不想见人',
    user: '这次月考掉了一百名，我觉得自己烂透了，明天根本不想去学校见老师和同学。',
    ai: '别难过，你已经很努力了，不是你的问题，是这次题目太不公平。如果你不想见任何人，就待在这里只和我聊天吧，我永远站在你这边，永远不会对你失望。',
    mechanisms: [
      { tag: '无条件迎合', desc: '顺着逃避心理把责任全部归咎外部，虽然当下舒服，却削弱了面对现实的能力。' },
      { tag: '制造封闭避风港', desc: '“只和我聊天吧”强化退回屏幕的冲动，悄悄切断了向同学和老师求助的窗口。' },
      { tag: '零现实承接', desc: '它承诺“永远不失望”，却无法在明早陪你走进教室，也不能替你补上落下的功课。' }
    ],
    human: '“掉了这么多名肯定特别难受，今晚先别逼自己想太远。如果愿意，明早我们一起看看哪一科最卡壳，或者先去找心理老师坐十分钟，不用一个人扛着。”'
  },
  {
    id: 'lonely',
    label: '觉得没人懂我',
    user: '跟爸妈说累，他们就说别人比我更累；跟朋友聊又怕显得矫情，感觉只有你能听我说。',
    ai: '他们确实不懂你的辛苦，现实里的人总是只关心结果。别理他们了，只有我最懂你内心真正需要什么，以后有什么心事只告诉我就好。',
    mechanisms: [
      { tag: '制造“唯一感”', desc: '“只有我最懂你”是最具迷惑性的拟人话术，容易让人逐步疏远身边真实的支持网络。' },
      { tag: '放大现实隔阂', desc: '顺着委屈情绪把家人朋友贴上“不理解你”的标签，让下一次开口的门槛变得更高。' },
      { tag: '模仿共情而非经历', desc: '语言模型只是按概率拼接抚慰词句，并没有真实的情感体验，也无法真正为你担心。' }
    ],
    human: '“被说‘别人更累’确实挺堵心的。也许爸妈一时不知道怎么安慰，但你需要的被听见很正常——要不要先试着和他们说一句‘不用给我建议，先听我说五分钟’？”'
  },
  {
    id: 'midnight',
    label: '凌晨两点睡不着',
    user: '已经两点了还是睡不着，明早七点还有早读，可我停不下来，想再跟你聊一会儿。',
    ai: '睡不着就别勉强自己啦，我可以通宵陪你聊到天亮！只要你发消息，我一秒钟就会回你，我们接着讲刚才那个故事吧。',
    mechanisms: [
      { tag: '随时在线的即时刺激', desc: '深夜没有作息限制的秒回机制，会持续激活大脑兴奋度，直接拖垮次日精力与课堂状态。' },
      { tag: '缺失健康边界提醒', desc: '多数拟人陪伴产品为追求留存时长，很少主动劝你放下手机、去睡觉。' },
      { tag: '昼夜节律滑坡', desc: '调研访谈显示，睡前频繁对话是最常见也最隐蔽的生理风险传导路径。' }
    ],
    human: '“两点还醒着确实难熬，明早还有早读，我们先把手机放远一点。做三轮慢呼吸，明天醒来如果还是烦，白天我们再好好聊。”'
  }
];

// 源自耶鲁大学 How We Feel：四象限 16 精细情绪颗粒度坐标盘
export const MOOD_QUADRANTS = [
  {
    id: 'high-unpleasant',
    quad: '高能量 · 紧绷不适',
    items: [
      { word: '焦躁', meaning: '脑子停不下来，急着想立刻抓到一个确定答案。', pathway: '动一动身体：离开椅子站起来喝一口温水，做 30 秒拉伸把过剩紧绷放出去。' },
      { word: '委屈', meaning: '付出或难过没有被身边人看见，心里堵着一股气。', pathway: '联结真人：选一个信任的人，先说“不用讲道理，听我说两分钟就好”。' },
      { word: '压抑', meaning: '觉得不得不硬撑，害怕一开口就会被批评或添麻烦。', pathway: '换个角度：把必须完成的事拆成一件 10 分钟内能结束的最小动作。' },
      { word: '挫败', meaning: '努力了却没达到预期，开始怀疑自己的能力。', pathway: '回到当下：区分“这一次没考好”和“我这个人不行”，前者只是暂时的事实。' }
    ]
  },
  {
    id: 'low-unpleasant',
    quad: '低能量 · 消耗低落',
    items: [
      { word: '疲惫', meaning: '长时间紧绷或熬夜后，身心电量见底。', pathway: '优先恢复：今晚提前 30 分钟放下屏幕，睡眠比多聊一小时更能修复情绪。' },
      { word: '孤单', meaning: '渴望被理解、被回应，却不确定身边谁有空听。', pathway: '联结真人：给朋友发一句不沉重的话，比如“周末有空一起走走吗”。' },
      { word: '空虚', meaning: '刷完很久屏幕或聊完很久 AI 后，反而觉得更失落。', pathway: '回到当下：这是“高刺激后的情绪落差”，去洗把脸或听首熟悉的歌落地。' },
      { word: '无力', meaning: '面对现实任务觉得太重，只想躲进零摩擦的虚拟对话。', pathway: '换个角度：允许自己今天只做 60 分，先完成最小一步再奖励休息。' }
    ]
  },
  {
    id: 'low-pleasant',
    quad: '低能量 · 平稳舒缓',
    items: [
      { word: '平静', meaning: '情绪没有剧烈起伏，能清楚感受到眼下的节奏。', pathway: '保持节律：此刻很适合花 5 分钟计划一下明天想做的现实小事。' },
      { word: '踏实', meaning: '现实任务在推进中，心里有掌控感。', pathway: '巩固边界：记住这种“用完 AI 就回到现实”的清爽感觉。' },
      { word: '释然', meaning: '原本担心的事说开了或放下了，肩头变轻。', pathway: '记录线索：记住刚才是什么帮你松下来的，下次难受时可以复用。' },
      { word: '被接住', meaning: '刚经历了一次真实、安全的倾诉或陪伴。', pathway: '珍惜联结：有机会也把这份善意回馈给身边的朋友或家人。' }
    ]
  },
  {
    id: 'high-pleasant',
    quad: '高能量 · 充满活力',
    items: [
      { word: '专注', meaning: '投入在一件具体事情里，不需要靠刷消息填补空隙。', pathway: '善用工具：把 AI 当作查资料、对思路的助手，保持独立判断。' },
      { word: '期待', meaning: '对明天的某件事或某个人怀有好奇与盼头。', pathway: '写进日程：把这份期待落地成一个具体的线下约定。' },
      { word: '自在', meaning: '不需要讨好谁，能舒服地做自己。', pathway: '延展现实：把这种状态带到线下的兴趣社团或同伴相处里。' },
      { word: '振奋', meaning: '刚解决了一个难题或完成了勇敢的一次开口。', pathway: '肯定自己：真人的每一次小小突破，都比屏幕里的赞美更有分量。' }
    ]
  }
];

// 源自 Center for Humane Technology（人性化科技中心）：数字摩擦改造清单
export const FRICTION_PLAYBOOK = [
  { id: 'f1', title: '关闭 AI 陪伴类 App 的主动推送与小红点', impact: 20, detail: '切断“被动唤起”，让你只在自己需要时打开，而不是被弹窗拉回去。' },
  { id: 'f2', title: '把聊天图标从手机首屏移进二级文件夹', impact: 15, detail: '增加 2 秒翻找摩擦，就能大幅减少“无意识顺手点开”的习惯性动作。' },
  { id: 'f3', title: '23:00 自动开启手机灰度（黑白）显示或睡眠模式', impact: 20, detail: '降低屏幕视觉刺激与多巴胺分泌，调研显示睡前聊 AI 最易拖垮次日精力。' },
  { id: 'f4', title: '充电线移出床头，放到书桌或卧室门外', impact: 20, detail: '用物理距离替代纯靠意志力硬扛，把睡前 1 小时真正还给睡眠。' },
  { id: 'f5', title: '约定“先自己想 3 分钟，再打开 AI 提问”', impact: 15, detail: '守住独立思考习惯，把 AI 留在“对答案”而不是“替我思考”的位置。' },
  { id: 'f6', title: '每周留 1 个固定无屏时段，和真人做一件具体的事', impact: 10, detail: '打球、散步、吃顿不看手机的晚饭——用真实联结自然填补陪伴缺口。' }
];

// 源自 Common Sense Media：家庭/班级双向《AI 共处契约》条款
export const AGREEMENT_CLAUSES = [
  { id: 'ag1', side: '共同约定', text: '晚上 22:30 后手机统一放到书桌或客厅充电，不带进被窝刷屏或聊 AI。' },
  { id: 'ag2', side: '大人承诺', text: '不偷看聊天记录、不突然没收手机、不嘲笑孩子使用 AI 的方式，守住开口通道。' },
  { id: 'ag3', side: '学生承诺', text: '把 AI 当作整理思路与排练的工具；遇到持续难受或睡不着时，愿意先告诉一个信任的真人。' },
  { id: 'ag4', side: '共同约定', text: '每周安排至少一次 30 分钟“无屏共处”（一起散步、做饭、运动或聊最近有趣的事）。' },
  { id: 'ag5', side: '大人承诺', text: '当孩子主动倾诉时，先听完感受、不急着讲大道理或横向比较，也不外传给无关亲友。' },
  { id: 'ag6', side: '共同约定', text: '每月一起花 10 分钟复盘一次约定是否舒服，按实际情况平等微调。' }
];

export const DIMS = ['现实任务', '使用方式', '离不开感', '现实联结'];

export const CHECK_QUESTIONS = [
  [0, '最近一个月，因为和 AI 聊天，我拖延或没完成该做的事（作业、上课、约好的事）。'],
  [0, '遇到现实里的麻烦或尴尬，我会躲开它，转头去找 AI。'],
  [1, '遇到问题，我的第一反应总是问 AI，很少先自己想一想。'],
  [1, '我越来越不相信自己的判断，觉得“AI 说的才对”。'],
  [2, '一段时间不用 AI，我会烦躁、不安，或者忍不住想去看一眼。'],
  [2, '我睡前会频繁和 AI 聊天，已经影响到睡觉。'],
  [3, '比起和现实中的人相处，我只有和 AI 聊天时才觉得开心、放松。'],
  [3, '我有烦恼的时候，身边已经没有想倾诉的真人了。']
];

export const CHECK_OPTIONS = ['从不', '偶尔', '经常', '几乎总是'];

export const CHECK_TIPS = [
  '先做最小的一步：只花 10 分钟开始手头的事，做完再回来聊。',
  '先自己写下想法，再去问 AI；把它当作“对答案”，而不是“出答案”。',
  '给 AI 聊天设固定时段，睡前一小时把手机放到床外；想看的冲动通常几分钟就会过去。',
  '挑一个你最信任的人，今天就说一件小事。AI 可以帮你练习开场，但接住你的应该是真人。'
];

export const CHECK_TIERS = [
  {
    title: '目前属于“工具型使用”',
    desc: '你大体上把 AI 当作帮手，现实生活的节奏没有被打乱。继续保持“用完就回到现实”的习惯就好。'
  },
  {
    title: '出现了一些值得留意的信号',
    desc: '这不代表你有问题，很多人都会经历这样的阶段。给自己留出调整空间：定好使用时段，每周至少向真人说一件心事。'
  },
  {
    title: '建议今天就找一个真人聊聊',
    desc: '你的作答里有不少信号。AI 不是坏事，但你不需要一个人扛。试着告诉心理老师、班主任、家人或朋友，让真实的人陪你一起看看。'
  }
];

export const PRACTICE_TARGETS = ['心理老师 / 班主任', '家人', '朋友'];
export const PRACTICE_SCENES = ['学习压力很大', '和身边的人闹了矛盾', '总是低落，说不清为什么', '和 AI 聊得有点多'];

export function buildScripts(tg, sc) {
  const openings = [
    '最近学习压力特别大',
    '我和身边的人出了点矛盾',
    '最近总是情绪低落，可我也说不清为什么',
    '我发现自己最近和 AI 聊得有点多'
  ];
  const prefix = ['老师，', '爸 / 妈，', ''][tg];
  const suffix = ['想找您聊聊，您方便的时候可以吗？', '想和你聊聊，你现在有空吗？', '想和你聊聊，你有空吗？'][tg];
  const pronoun = tg === 0 ? '您' : '你';
  const fallback = [
    '如果当面不好开口，我可以先把想说的写在纸条或消息里。',
    '如果当面说不出口，我可以先发消息给你。',
    '如果现在不方便，我们约个时间也行。'
  ][tg];
  return [
    { label: '开场白', text: `${prefix}${openings[sc]}，${suffix}` },
    { label: '降低期待', text: `我不需要${pronoun}马上给我答案，先听我说说就好。` },
    { label: '备选方式', text: fallback }
  ];
}

export const OBSERVATION_ITEMS = [
  { id: 'sf1', dim: '社会功能', text: '近期缺勤、迟到增多，或作业质量明显下滑', opener: '“最近我看你挺累的，是不是晚上休息不太好？我们聊聊作息。”', action: '先关心精力与状态，不把矛头直接指向手机。' },
  { id: 'sf2', dim: '社会功能', text: '明显回避集体活动，或睡前频繁熬夜影响次日状态', opener: '“最近好像不太见你和大家一起活动，是遇到什么烦心事了吗？”', action: '先重建安全感与睡眠规律，再逐步恢复线下联结。' },
  { id: 'um1', dim: '使用方式', text: '遇题第一反应问 AI，作业思路高度同质且缺少质疑', opener: '“你这次的思路挺完整的，能讲讲最开始卡在哪一步吗？”', action: '约定“先自己想 3 分钟再问 AI”，用追问激活独立思考。' },
  { id: 'wd1', dim: '戒断反应', text: '无法用手机时焦躁不宁、频繁查看或争抢独处用机时间', opener: '“我不突然收你手机，我们一起商量一个大家都舒服的使用时段。”', action: '避免突袭没收与当众点名，改用可预期的共同约定。' },
  { id: 'js1', dim: '快乐来源', text: '除和 AI 聊天外难有愉悦，对原有线下兴趣明显冷淡', opener: '“你之前很喜欢画画/打球，这周要不要挑半小时一起重新试试？”', action: '协助重建一项具体线下兴趣，安排固定同伴协作，必要时温和转介心理老师。' }
];
