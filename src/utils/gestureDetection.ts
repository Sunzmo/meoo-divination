import type { HandData, HandLandmark } from '@/hooks/useHandTracking';

// 手势类型
export type GestureType =
  | 'none'
  | 'shuffling'      // 洗牌：双手交替搓牌
  | 'cutting'        // 切牌：单手横切
  | 'pointing'       // 抽牌：食指伸出指向
  | 'pinching'       // 翻牌：双指捏合
  | 'palm_up'        // 解读：手掌朝上
  | 'fist'           // 握拳
  | 'open_palm'      // 张开手掌
  | 'ok';            // OK手势：拇指食指捏合，其他手指伸展

// 手势检测结果
export interface GestureResult {
  type: GestureType;
  confidence: number;
  handIndex: number;
  position?: { x: number; y: number };
}

// 手指索引
const FINGER_INDICES = {
  thumb: [1, 2, 3, 4],
  index: [5, 6, 7, 8],
  middle: [9, 10, 11, 12],
  ring: [13, 14, 15, 16],
  pinky: [17, 18, 19, 20]
};

// 计算两点距离
function distance(p1: HandLandmark, p2: HandLandmark): number {
  return Math.sqrt(Math.pow(p1.x - p2.x, 2) + Math.pow(p1.y - p2.y, 2));
}

// 计算手指是否伸展
function isFingerExtended(landmarks: HandLandmark[], fingerIndices: number[]): boolean {
  const base = landmarks[fingerIndices[0]];
  const tip = landmarks[fingerIndices[3]];
  const wrist = landmarks[0];
  return distance(wrist, tip) > distance(wrist, base) * 1.3;
}

// 计算手指是否弯曲
function isFingerFolded(landmarks: HandLandmark[], fingerIndices: number[]): boolean {
  const base = landmarks[fingerIndices[0]];
  const tip = landmarks[fingerIndices[3]];
  const wrist = landmarks[0];
  return distance(wrist, tip) < distance(wrist, base) * 1.1;
}

// 检测食指伸出（指向）- 优化检测
function detectPointing(hand: HandData): boolean {
  const { landmarks } = hand;
  
  // 食指伸展
  const indexExtended = isFingerExtended(landmarks, FINGER_INDICES.index);
  
  // 其他手指弯曲（更宽松的条件）
  const middleFolded = !isFingerExtended(landmarks, FINGER_INDICES.middle);
  const ringFolded = !isFingerExtended(landmarks, FINGER_INDICES.ring);
  const pinkyFolded = !isFingerExtended(landmarks, FINGER_INDICES.pinky);
  
  // 拇指可以是任何状态
  return indexExtended && middleFolded && ringFolded && pinkyFolded;
}

// 检测捏合手势（拇指和食指）- 优化阈值
function detectPinching(hand: HandData): boolean {
  const { landmarks } = hand;
  const thumbTip = landmarks[4];
  const indexTip = landmarks[8];
  
  // 计算拇指和食指指尖距离
  const pinchDistance = distance(thumbTip, indexTip);
  
  // 距离小于阈值视为捏合（放宽到0.1）
  return pinchDistance < 0.1;
}

// 检测手掌朝上 - 优化检测逻辑
function detectPalmUp(hand: HandData): boolean {
  const { landmarks } = hand;
  
  // 手腕位置
  const wrist = landmarks[0];
  
  // 中指根部和指尖
  const middleBase = landmarks[9];
  const middleTip = landmarks[12];
  
  // 手掌朝上：指尖y坐标小于根部（在图像坐标系中y向下）
  const palmFacingUp = middleTip.y < middleBase.y;
  
  // 手指伸展（放宽条件）
  const fingersExtended = 
    isFingerExtended(landmarks, FINGER_INDICES.index) &&
    isFingerExtended(landmarks, FINGER_INDICES.middle);
  
  return palmFacingUp && fingersExtended;
}

// 检测握拳
function detectFist(hand: HandData): boolean {
  const { landmarks } = hand;
  
  const indexFolded = isFingerFolded(landmarks, FINGER_INDICES.index);
  const middleFolded = isFingerFolded(landmarks, FINGER_INDICES.middle);
  const ringFolded = isFingerFolded(landmarks, FINGER_INDICES.ring);
  const pinkyFolded = isFingerFolded(landmarks, FINGER_INDICES.pinky);
  
  return indexFolded && middleFolded && ringFolded && pinkyFolded;
}

// 检测张开手掌 - 放宽条件，只要大部分手指伸展即可
function detectOpenPalm(hand: HandData): boolean {
  const { landmarks } = hand;

  // 计算伸展的手指数量
  let extendedCount = 0;
  if (isFingerExtended(landmarks, FINGER_INDICES.index)) extendedCount++;
  if (isFingerExtended(landmarks, FINGER_INDICES.middle)) extendedCount++;
  if (isFingerExtended(landmarks, FINGER_INDICES.ring)) extendedCount++;
  if (isFingerExtended(landmarks, FINGER_INDICES.pinky)) extendedCount++;

  // 至少3根手指伸展视为张开手掌
  return extendedCount >= 3;
}

// 检测OK手势（拇指和食指捏合，其他手指伸展）
function detectOK(hand: HandData): boolean {
  const { landmarks } = hand;

  // 拇指和食指捏合
  const thumbTip = landmarks[4];
  const indexTip = landmarks[8];
  const pinchDistance = distance(thumbTip, indexTip);
  const isPinching = pinchDistance < 0.08; // 更严格的阈值

  // 其他手指伸展
  const middleExtended = isFingerExtended(landmarks, FINGER_INDICES.middle);
  const ringExtended = isFingerExtended(landmarks, FINGER_INDICES.ring);
  const pinkyExtended = isFingerExtended(landmarks, FINGER_INDICES.pinky);

  return isPinching && middleExtended && ringExtended && pinkyExtended;
}

// 洗牌检测 - 简化为检测双手同时移动
interface HandHistory {
  x: number;
  y: number;
  timestamp: number;
}

const handHistories = new Map<number, HandHistory[]>();
const MAX_HISTORY = 10;

function detectShuffling(hands: HandData[]): { isShuffling: boolean; confidence: number } {
  if (hands.length < 2) {
    // 清理历史
    handHistories.clear();
    return { isShuffling: false, confidence: 0 };
  }

  const now = Date.now();
  let handMovements: number[] = [];

  // 记录每只手的移动
  hands.forEach((hand, index) => {
    const wrist = hand.landmarks[0];
    const history = handHistories.get(index) || [];

    // 添加当前位置
    history.push({ x: wrist.x, y: wrist.y, timestamp: now });

    // 保持历史记录在限制内
    if (history.length > MAX_HISTORY) {
      history.shift();
    }

    handHistories.set(index, history);

    // 计算这只手的移动距离（与上一帧比较）
    if (history.length >= 2) {
      const prev = history[history.length - 2];
      const dx = wrist.x - prev.x;
      const dy = wrist.y - prev.y;
      const dist = Math.sqrt(dx * dx + dy * dy);
      handMovements[index] = dist;
    }
  });

  // 清理多余的历史记录
  handHistories.forEach((_, index) => {
    if (index >= hands.length) {
      handHistories.delete(index);
    }
  });

  // 检测条件：两只手都在移动
  if (handMovements.length >= 2) {
    const movement0 = handMovements[0] || 0;
    const movement1 = handMovements[1] || 0;

    // 调试日志
    console.log('Hand movements:', movement0.toFixed(4), movement1.toFixed(4));

    // 只要两只手都有明显移动就认为是洗牌（大幅降低阈值）
    if (movement0 > 0.005 && movement1 > 0.005) {
      const totalMovement = movement0 + movement1;
      const confidence = Math.min(totalMovement * 8, 1);
      console.log('Shuffling detected! confidence:', confidence.toFixed(2));
      return { isShuffling: true, confidence: Math.max(confidence, 0.4) };
    }
  }

  return { isShuffling: false, confidence: 0 };
}

// 切牌检测（单手快速横切）- 优化检测
interface CutState {
  lastX: number;
  lastY: number;
  lastTime: number;
  velocityHistory: number[];
}

const cutStates = new Map<number, CutState>();

function detectCutting(hand: HandData): { isCutting: boolean; confidence: number } {
  const wrist = hand.landmarks[0];
  const index = 0;
  
  const state = cutStates.get(index) || {
    lastX: wrist.x,
    lastY: wrist.y,
    lastTime: Date.now(),
    velocityHistory: []
  };
  
  const now = Date.now();
  const dt = Math.max((now - state.lastTime) / 1000, 0.016);
  const dx = wrist.x - state.lastX;
  const dy = wrist.y - state.lastY;
  
  // 计算水平速度
  const velocityX = dx / dt;
  const velocityY = dy / dt;
  
  // 更新速度历史
  state.velocityHistory.push(Math.abs(velocityX));
  if (state.velocityHistory.length > 5) {
    state.velocityHistory.shift();
  }
  
  // 平均速度
  const avgVelocity = state.velocityHistory.reduce((a, b) => a + b, 0) / state.velocityHistory.length;
  
  // 快速水平移动视为切牌（降低阈值）
  const isHorizontal = Math.abs(velocityX) > Math.abs(velocityY) * 1.5;
  const isFast = Math.abs(velocityX) > 0.2;
  const hasDistance = Math.abs(dx) > 0.03;
  
  const isCutting = isHorizontal && isFast && hasDistance;
  const confidence = Math.min(avgVelocity * 1.5, 1);
  
  state.lastX = wrist.x;
  state.lastY = wrist.y;
  state.lastTime = now;
  cutStates.set(index, state);
  
  return { isCutting, confidence };
}

// 主检测函数
export function detectGesture(hands: HandData[]): GestureResult {
  if (hands.length === 0) {
    return { type: 'none', confidence: 0, handIndex: -1 };
  }
  
  // 优先检测双手动作（洗牌）
  if (hands.length >= 2) {
    const shuffleResult = detectShuffling(hands);
    if (shuffleResult.isShuffling) {
      return {
        type: 'shuffling',
        confidence: shuffleResult.confidence,
        handIndex: -1
      };
    }
  }
  
  // 单手手势检测
  for (let i = 0; i < hands.length; i++) {
    const hand = hands[i];
    
    // 检测切牌（优先于其他单手手势）
    const cutResult = detectCutting(hand);
    if (cutResult.isCutting) {
      return {
        type: 'cutting',
        confidence: cutResult.confidence,
        handIndex: i,
        position: { x: hand.landmarks[0].x, y: hand.landmarks[0].y }
      };
    }
    
    // 检测指向
    if (detectPointing(hand)) {
      const indexTip = hand.landmarks[8];
      return {
        type: 'pointing',
        confidence: 0.9,
        handIndex: i,
        position: { x: indexTip.x, y: indexTip.y }
      };
    }
    
    // 检测捏合
    if (detectPinching(hand)) {
      const thumbTip = hand.landmarks[4];
      const indexTip = hand.landmarks[8];
      return {
        type: 'pinching',
        confidence: 0.85,
        handIndex: i,
        position: { x: (thumbTip.x + indexTip.x) / 2, y: (thumbTip.y + indexTip.y) / 2 }
      };
    }
    
    // 检测手掌朝上
    if (detectPalmUp(hand)) {
      const palm = hand.landmarks[9];
      return {
        type: 'palm_up',
        confidence: 0.8,
        handIndex: i,
        position: { x: palm.x, y: palm.y }
      };
    }
    
    // 检测OK手势（必须在张开手掌之前，因为OK手势也包含伸展的手指）
    if (detectOK(hand)) {
      const thumbTip = hand.landmarks[4];
      const indexTip = hand.landmarks[8];
      return {
        type: 'ok',
        confidence: 0.85,
        handIndex: i,
        position: { x: (thumbTip.x + indexTip.x) / 2, y: (thumbTip.y + indexTip.y) / 2 }
      };
    }

    // 检测握拳
    if (detectFist(hand)) {
      return {
        type: 'fist',
        confidence: 0.8,
        handIndex: i
      };
    }

    // 检测张开手掌（排除OK手势的情况）
    if (detectOpenPalm(hand) && !detectOK(hand)) {
      return {
        type: 'open_palm',
        confidence: 0.7,
        handIndex: i
      };
    }
  }

  return { type: 'none', confidence: 0, handIndex: -1 };
}

// 重置状态
export function resetGestureStates() {
  handHistories.clear();
  cutStates.clear();
}

// 获取食指指向的屏幕坐标
export function getPointingPosition(
  hand: HandData, 
  videoWidth: number, 
  videoHeight: number
): { x: number; y: number } {
  const indexTip = hand.landmarks[8];
  return {
    x: (1 - indexTip.x) * videoWidth,
    y: indexTip.y * videoHeight
  };
}
