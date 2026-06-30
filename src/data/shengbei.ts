// 掷圣杯数据
export type ShengbeiResult = 'sheng' | 'xiao' | 'yin';

export interface ShengbeiThrow {
  result: ShengbeiResult;
  name: string;
  description: string;
  meaning: string;
}

// 圣杯结果定义
export const shengbeiResults: Record<ShengbeiResult, ShengbeiThrow> = {
  sheng: {
    result: 'sheng',
    name: '圣杯',
    description: '一正一反',
    meaning: '神明同意，事情可成，吉利顺遂'
  },
  xiao: {
    result: 'xiao',
    name: '笑杯',
    description: '两平面朝上',
    meaning: '神明笑而不答，事情不明，需再请示'
  },
  yin: {
    result: 'yin',
    name: '阴杯',
    description: '两凸面朝上',
    meaning: '神明不同意，事情不可行，需谨慎'
  }
};

// 掷圣杯（随机结果）
export function throwShengbei(): ShengbeiThrow {
  const results: ShengbeiResult[] = ['sheng', 'xiao', 'yin'];
  const randomResult = results[Math.floor(Math.random() * results.length)];
  return shengbeiResults[randomResult];
}

// 三次掷杯的综合解读
export function interpretShengbeiThrows(throws: ShengbeiThrow[]): string {
  const shengCount = throws.filter(t => t.result === 'sheng').length;
  const xiaoCount = throws.filter(t => t.result === 'xiao').length;
  const yinCount = throws.filter(t => t.result === 'yin').length;

  // 三次圣杯
  if (shengCount === 3) {
    return '三次圣杯，神明十分应允！此事大吉大利，可以放心去做，必得成功。';
  }

  // 两次圣杯
  if (shengCount === 2) {
    if (xiaoCount === 1) {
      return '两圣一笑，神明基本同意，但仍有疑虑。宜再仔细斟酌，谨慎行事，终能如愿。';
    }
    if (yinCount === 1) {
      return '两圣一阴，神明同意但有警示。此事可行，但需防范风险，不可大意。';
    }
  }

  // 一次圣杯
  if (shengCount === 1) {
    if (xiaoCount === 2) {
      return '一圣两笑，神明态度不明。此事尚有变数，建议暂缓，待时机成熟再议。';
    }
    if (yinCount === 2) {
      return '一圣两阴，神明不太赞同。此事阻碍较多，宜另寻他法，或暂时放弃。';
    }
    if (xiaoCount === 1 && yinCount === 1) {
      return '一圣一笑一阴，神明态度犹豫。此事吉凶参半，需看个人造化，谨慎为上。';
    }
  }

  // 无圣杯
  if (shengCount === 0) {
    if (xiaoCount === 3) {
      return '三次笑杯，神明笑而不答。此事天机不可泄露，需自己领悟，或换个方式再问。';
    }
    if (yinCount === 3) {
      return '三次阴杯，神明明确表示不可。此事不宜进行，强行为之恐有不利，宜另作打算。';
    }
    if (xiaoCount === 2 && yinCount === 1) {
      return '两笑一阴，神明不置可否。此事前景不明，建议静观其变，不要轻举妄动。';
    }
    if (xiaoCount === 1 && yinCount === 2) {
      return '一笑两阴，神明暗示不宜。此事困难重重，即使成功也需付出很大代价，请三思。';
    }
  }

  return '圣杯所示，此事吉凶未定，还需结合实际情况，谨慎决断。';
}

// 获取圣杯图标
export function getShengbeiIcon(result: ShengbeiResult): string {
  switch (result) {
    case 'sheng':
      return '✓';
    case 'xiao':
      return '○';
    case 'yin':
      return '✗';
    default:
      return '?';
  }
}

// 获取圣杯颜色
export function getShengbeiColor(result: ShengbeiResult): string {
  switch (result) {
    case 'sheng':
      return '#4a7c59'; // 绿色
    case 'xiao':
      return '#c9a227'; // 金色
    case 'yin':
      return '#8b1a1a'; // 红色
    default:
      return '#9a8f7a';
  }
}
