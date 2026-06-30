/**
 * 猫咪塔罗占卜 - 类型定义
 */

// 塔罗牌
export interface TarotCard {
  id: number;
  name: string;
  nameEn: string;
  arcana: 'major' | 'minor';
  suit?: 'wands' | 'cups' | 'swords' | 'pentacles';
  number?: number;
  image: string;
  keywords: string[];
  meaningUpright: string;
  meaningReversed: string;
  element?: 'fire' | 'water' | 'air' | 'earth';
  planet?: string;
  zodiac?: string;
}

// 占卜状态
export type DivinationPhase = 
  | 'welcome'      // 欢迎页
  | 'question'     // 输入问题
  | 'shuffling'    // 洗牌中
  | 'cutting'      // 切牌
  | 'selecting'    // 选牌
  | 'revealing'    // 翻牌揭示
  | 'interpreting' // 解读中
  | 'result';      // 结果展示

// 牌阵类型
export type SpreadType = 'single' | 'three' | 'celtic';

// 牌位
export interface CardPosition {
  index: number;
  name: string;
  description: string;
  card?: TarotCard;
  reversed: boolean;
}

// 占卜类型
export type DivinationType = 'tarot' | 'fortune' | 'shengbei';

// 占卜结果
export interface DivinationResult {
  id?: string;
  timestamp: number;
  type: DivinationType;
  question: string;
  spreadType?: SpreadType;
  positions?: CardPosition[];
  interpretation: string;
  // 求签专用
  fortuneStick?: {
    number: number;
    poem: string;
    meaning: string;
  };
  // 圣杯专用
  shengbeiResult?: {
    combination: string[];
    meaning: string;
  };
}

// 猫咪占卜师对话
export interface CatDialogue {
  id: string;
  text: string;
  emotion: 'neutral' | 'happy' | 'mysterious' | 'surprised' | 'wise';
  timing?: number;
}

// 用户问题
export interface UserQuestion {
  text: string;
  category?: 'love' | 'career' | 'wealth' | 'health' | 'general';
}

// 动画状态
export interface AnimationState {
  isShuffling: boolean;
  isCutting: boolean;
  isRevealing: boolean;
  currentCardIndex: number;
}

// 游戏状态
export interface GameState {
  phase: DivinationPhase;
  question: string;
  selectedCards: TarotCard[];
  revealedCards: boolean[];
  currentInterpretation: string;
}
