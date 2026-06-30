// 观音灵签数据
export interface FortuneStick {
  number: number;
  title: string;
  poem: string;
  meaning: string;
  fortune: '上上' | '上吉' | '中吉' | '中平' | '下下';
}

export const fortuneSticks: FortuneStick[] = [
  {
    number: 1,
    title: '第一签 钟离成道',
    poem: '开天辟地作良缘，吉日良时万物全；\n若得此签非小可，人行中正帝王宣。',
    meaning: '此签为开天辟地之象，凡事大吉大利。得此签者，福缘深厚，时机正好，只要行正道，必得贵人相助，前途无量。',
    fortune: '上上'
  },
  {
    number: 2,
    title: '第二签 苏秦不第',
    poem: '鲸鱼未变守江河，不可升腾更望高；\n异日峥嵘身变化，许君一跃跳龙门。',
    meaning: '此签为潜龙勿用之象，宜守不宜攻。目前时机未到，应耐心等待，充实自己，待时而动，终有飞黄腾达之日。',
    fortune: '中平'
  },
  {
    number: 3,
    title: '第三签 董永卖身',
    poem: '临风冒雨去还乡，正是其身似燕儿；\n衔得泥来欲作垒，到头垒坏复须泥。',
    meaning: '此签为劳而无功之象，凡事须防劳心劳力。目前所求之事，恐难如愿，宜守旧，不宜妄动，以免徒劳无功。',
    fortune: '下下'
  },
  {
    number: 4,
    title: '第四签 玉莲会十朋',
    poem: '千年古镜复重圆，女再求夫男再婚；\n自此门庭重改换，更添福禄在儿孙。',
    meaning: '此签为破镜重圆之象，凡事成就。失物可寻，旧情可续，事业可复，只要心诚，终能如愿，且更胜从前。',
    fortune: '上吉'
  },
  {
    number: 5,
    title: '第五签 刘晨遇仙',
    poem: '一锥草地要求泉，努力求之得最难；\n无意俄然遇知己，相逢携手上青天。',
    meaning: '此签为意外得助之象，凡事不必强求。刻意追求反难得，顺其自然反有意外之喜，贵人自来相助。',
    fortune: '中吉'
  },
  {
    number: 6,
    title: '第六签 仁贵遇主',
    poem: '投身岩下铜鸟居，须是还他大丈夫；\n取得营谋谁可知，遍身刀箭得成功。',
    meaning: '此签为历经艰辛终成功之象。凡事须经过一番努力，虽有险阻，终能克服，成就大业。',
    fortune: '中吉'
  },
  {
    number: 7,
    title: '第七签 苏娘走难',
    poem: '奔波役役重重险，带水拖泥又渡山；\n更虑他方求别用，千山万水未能还。',
    meaning: '此签为奔波劳碌之象，凡事多阻碍。目前处境艰难，宜守不宜攻，静待时机，不可轻举妄动。',
    fortune: '下下'
  },
  {
    number: 8,
    title: '第八签 斐度还带',
    poem: '茂林松柏正兴旺，雨雪风霜总莫为；\n异日忽然成大用，功名作个栋梁材。',
    meaning: '此签为栋梁之材之象，凡事有贵气。目前虽处低位，但根基稳固，终有大用之时，宜培养实力。',
    fortune: '上吉'
  },
  {
    number: 9,
    title: '第九签 孔明点将',
    poem: '烦君勿作私心事，此意偏宜说问公；\n一片明心光皎洁，宛如皎月正当中。',
    meaning: '此签为光明正大之象，凡事公开则吉。心中不可有私，行事光明磊落，自然得福。',
    fortune: '上上'
  },
  {
    number: 10,
    title: '第十签 庞涓观阵',
    poem: '石藏无价玉和珍，只管他乡外客寻；\n宛如持灯更觅火，不如收拾枉劳心。',
    meaning: '此签为舍近求远之象，凡事宜守旧。所求之物其实近在眼前，不必远求，珍惜眼前所有。',
    fortune: '中平'
  },
  {
    number: 11,
    title: '第十一签 书荐姜维',
    poem: '欲求好事喜非常，暂且安闲守分张；\n自后遇时通大道，相逢自有好商量。',
    meaning: '此签为待时而动之象，凡事不可急躁。目前宜守分，待时机成熟，自然水到渠成。',
    fortune: '中吉'
  },
  {
    number: 12,
    title: '第十二签 武吉遇师',
    poem: '否极泰来咫尺间，暂交君子出于山；\n若逢虎兔佳音信，立志忙中事即闲。',
    meaning: '此签为否极泰来之象，凡事逢凶化吉。目前虽处逆境，但转机在即，不久将有好事发生。',
    fortune: '上吉'
  },
  {
    number: 13,
    title: '第十三签 罗通拜帅',
    poem: '自小生身富贵家，眼前万事总奢华；\n要君赐受金鱼袋，四海传名足可夸。',
    meaning: '此签为富贵荣华之象，凡事大吉。出身富贵，万事顺遂，更得贵人提携，名声远播。',
    fortune: '上上'
  },
  {
    number: 14,
    title: '第十四签 子牙弃官',
    poem: '宛如仙鹤出樊笼，脱得樊笼路路通；\n南北东西无阻隔，任君直上九霄宫。',
    meaning: '此签为脱困得志之象，凡事亨通。如出樊笼，自由自在，前途无量，可大展宏图。',
    fortune: '上上'
  },
  {
    number: 15,
    title: '第十五签 苏秦得志',
    poem: '触人口气最难吞，忽有灾危祸及身；\n若能谨慎须防避，可免风波泪满巾。',
    meaning: '此签为谨言慎行之象，凡事须防口舌。言语招祸，宜谨慎言行，以免惹祸上身。',
    fortune: '中平'
  },
  {
    number: 16,
    title: '第十六签 叶梦熊朝帝',
    poem: '攒眉思虑暂时开，咫尺云开见日来；\n宛似污泥中片玉，良工一举出尘埃。',
    meaning: '此签为云开见日之象，凡事逢凶化吉。忧愁将散，好事将至，如出污泥之玉，终见光明。',
    fortune: '上吉'
  },
  {
    number: 17,
    title: '第十七签 话梅止渴',
    poem: '莫听闲言说是非，晨昏只好念阿弥；\n若将妄语为真实，画饼如何疗得饥。',
    meaning: '此签为不可轻信之象，凡事须辨真伪。闲言碎语不可听，虚妄之事不可信，宜脚踏实地。',
    fortune: '中平'
  },
  {
    number: 18,
    title: '第十八签 曹国舅为仙',
    poem: '金乌西坠兔东升，日夜循环至古今；\n僧道得知无不利，士农工商各从心。',
    meaning: '此签为循环往复之象，凡事顺其自然。日月交替，四时循环，各安其业，自然得福。',
    fortune: '中吉'
  },
  {
    number: 19,
    title: '第十九签 苏秦六国封相',
    poem: '世上功名不自由，营求富贵几时休；\n命里有时终须有，命里无时莫强求。',
    meaning: '此签为听天由命之象，凡事顺其自然。功名富贵，皆有定数，不可强求，宜安分守己。',
    fortune: '中平'
  },
  {
    number: 20,
    title: '第二十签 严子陵登钓台',
    poem: '吉吉吉，益益益，不必多忧，自有佳期。',
    meaning: '此签为万事大吉之象，凡事不必忧虑。吉兆连连，好事将至，安心等待即可。',
    fortune: '上上'
  }
];

// 随机抽取一支签
export function drawFortuneStick(): FortuneStick {
  const randomIndex = Math.floor(Math.random() * fortuneSticks.length);
  return fortuneSticks[randomIndex];
}

// 根据签号获取签
export function getFortuneStickByNumber(number: number): FortuneStick | undefined {
  return fortuneSticks.find(stick => stick.number === number);
}
