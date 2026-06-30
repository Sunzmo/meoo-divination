import { useState, useCallback, useRef, useEffect } from 'react';
import type { TarotCard, SpreadType } from '@/types';
import { cardBackImage } from '@/data/tarotCards';
import { CameraPreview } from './CameraPreview';
import type { GestureResult } from '@/utils/gestureDetection';
import type { HandData } from '@/hooks/useHandTracking';

interface CardSelectionProps {
  cards: TarotCard[];
  spreadType: SpreadType;
  onComplete: () => void;
  onCardsSelected: (selectedCards: TarotCard[]) => void;
  useGesture?: boolean;
}

export function CardSelection({ cards, spreadType, onComplete, onCardsSelected, useGesture = true }: CardSelectionProps) {
  const [selectedIndices, setSelectedIndices] = useState<number[]>([]);
  const [gestureHint, setGestureHint] = useState("手掌左右晃动转动牌轮，手指指向选中，握拳取消");
  const [rotation, setRotation] = useState(0);
  const [isDragging, setIsDragging] = useState(false);
  const [dragStartX, setDragStartX] = useState(0);
  const [dragStartRotation, setDragStartRotation] = useState(0);
  const [pointedCardIndex, setPointedCardIndex] = useState<number | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const targetCount = spreadType === 'single' ? 1 : spreadType === 'three' ? 3 : 1;

  // 手掌晃动历史记录
  const palmHistoryRef = useRef<{ x: number; timestamp: number }[]>([]);
  const MAX_PALM_HISTORY = 8;

  const wheelRadius = 280;
  const cardWidth = 70;
  const cardHeight = 110;

  const getCardPosition = (index: number, total: number) => {
    const angleStep = 360 / total;
    const angle = index * angleStep + rotation;
    const radian = (angle * Math.PI) / 180;
    const x = Math.sin(radian) * wheelRadius;
    const y = -Math.cos(radian) * wheelRadius * 0.6;
    return { x, y, rotation: angle, angle };
  };

  // 检测手掌左右晃动
  const detectPalmWaving = useCallback((hand: HandData): { isWaving: boolean; direction: number; speed: number } => {
    const palm = hand.landmarks[9]; // 手掌中心
    const now = Date.now();
    const history = palmHistoryRef.current;

    // 添加当前位置到历史
    history.push({ x: palm.x, timestamp: now });
    if (history.length > MAX_PALM_HISTORY) {
      history.shift();
    }

    if (history.length < 4) {
      return { isWaving: false, direction: 0, speed: 0 };
    }

    // 计算水平移动
    let totalDeltaX = 0;
    for (let i = 1; i < history.length; i++) {
      totalDeltaX += history[i].x - history[i - 1].x;
    }

    const timeSpan = history[history.length - 1].timestamp - history[0].timestamp;
    const avgSpeed = timeSpan > 0 ? Math.abs(totalDeltaX) / timeSpan * 1000 : 0;

    // 检测是否在晃动（左右移动）
    const isWaving = avgSpeed > 0.3; // 阈值
    const direction = totalDeltaX > 0 ? -1 : 1; // 镜像翻转，所以方向相反

    return { isWaving, direction, speed: avgSpeed };
  }, []);

  // 检测手指指向哪张牌
  const detectPointingCard = useCallback((hand: HandData): number | null => {
    const indexTip = hand.landmarks[8];
    const total = cards.length;
    const angleStep = 360 / total;

    // 计算手指指向的角度
    const centerX = 0.5;
    const centerY = 0.5;
    const dx = (1 - indexTip.x) - centerX; // 镜像翻转
    const dy = indexTip.y - centerY;
    let fingerAngle = Math.atan2(dx, -dy) * (180 / Math.PI);
    if (fingerAngle < 0) fingerAngle += 360;

    // 考虑当前旋转，找到最接近手指角度的牌
    const normalizedRotation = ((rotation % 360) + 360) % 360;
    const targetAngle = (fingerAngle - normalizedRotation + 360) % 360;
    const index = Math.round(targetAngle / angleStep) % total;

    // 检查手指是否在牌轮区域附近
    const distanceFromCenter = Math.sqrt(dx * dx + dy * dy);
    if (distanceFromCenter < 0.15 || distanceFromCenter > 0.6) {
      return null;
    }

    return index;
  }, [cards.length, rotation]);

  // 手势检测
  const handleGestureDetected = useCallback((gesture: GestureResult, hands: HandData[]) => {
    if (!useGesture || hands.length === 0) return;

    const hand = hands[gesture.handIndex] || hands[0];

    // 手掌左右晃动 - 转动牌轮
    if (gesture.type === 'open_palm') {
      const waveResult = detectPalmWaving(hand);
      if (waveResult.isWaving) {
        const rotationSpeed = waveResult.speed * 3;
        setRotation(prev => prev + rotationSpeed);
        setGestureHint('牌轮转动中...');
      } else {
        setGestureHint('手掌左右晃动转动牌轮');
      }
      // 清空指向
      setPointedCardIndex(null);
    }

    // 手指指向 - 选中牌
    if (gesture.type === 'pointing') {
      const pointedIndex = detectPointingCard(hand);
      setPointedCardIndex(pointedIndex);

      if (pointedIndex !== null && !selectedIndices.includes(pointedIndex)) {
        if (selectedIndices.length < targetCount) {
          setSelectedIndices(prev => [...prev, pointedIndex]);
          setGestureHint(`已选择第 ${selectedIndices.length + 1} 张牌`);
        }
      }
    }

    // 握拳 - 取消选择
    if (gesture.type === 'fist') {
      palmHistoryRef.current = [];
      setPointedCardIndex(null);
      if (selectedIndices.length > 0) {
        setSelectedIndices(prev => prev.slice(0, -1));
        setGestureHint('已取消选择');
      }
    }
  }, [useGesture, detectPalmWaving, detectPointingCard, selectedIndices, targetCount]);

  // 鼠标拖拽旋转
  const handleMouseDown = (e: React.MouseEvent) => {
    if (useGesture) return;
    setIsDragging(true);
    setDragStartX(e.clientX);
    setDragStartRotation(rotation);
  };

  const handleMouseMove = useCallback((e: MouseEvent) => {
    if (!isDragging || useGesture) return;
    const deltaX = e.clientX - dragStartX;
    setRotation(dragStartRotation + deltaX * 0.5);
  }, [isDragging, dragStartX, dragStartRotation, useGesture]);

  const handleMouseUp = useCallback(() => {
    setIsDragging(false);
  }, []);

  useEffect(() => {
    if (isDragging) {
      window.addEventListener('mousemove', handleMouseMove);
      window.addEventListener('mouseup', handleMouseUp);
    }
    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseup', handleMouseUp);
    };
  }, [isDragging, handleMouseMove, handleMouseUp]);

  // 鼠标点击选择
  const handleCardClick = (index: number) => {
    if (useGesture) return;
    if (selectedIndices.includes(index)) {
      setSelectedIndices(prev => prev.filter(i => i !== index));
    } else if (selectedIndices.length < targetCount) {
      setSelectedIndices(prev => [...prev, index]);
    }
  };

  const isComplete = selectedIndices.length === targetCount;

  useEffect(() => {
    if (isComplete && selectedIndices.length > 0) {
      const selected = selectedIndices.map(index => cards[index]);
      onCardsSelected(selected);
    }
  }, [isComplete, selectedIndices, cards, onCardsSelected]);

  return (
    <div className="w-full max-w-4xl mx-auto">
      {useGesture && (
        <div className="flex justify-center mb-4">
          <CameraPreview
            onGestureDetected={handleGestureDetected}
            enabled={true}
            showPreview={true}
            gestureHint={gestureHint}
          />
        </div>
      )}

      <div className="text-center mb-6">
        <h2 className="text-2xl font-serif text-glow-gold mb-2">
          凭直觉选择{targetCount}张牌
        </h2>
        <p className="text-[#9a8f7a] text-sm">
          已选择 {selectedIndices.length} / {targetCount} 张
        </p>
        <p className="text-[#9a8f7a] text-xs mt-1">
          {useGesture ? "手掌左右晃动转动 → 手指指向选中 → 握拳取消" : "拖拽旋转牌轮 → 点击牌选择"}
        </p>
      </div>

      <div
        ref={containerRef}
        className="relative h-[450px] flex items-center justify-center mb-8 overflow-hidden cursor-grab active:cursor-grabbing"
        onMouseDown={handleMouseDown}
      >
        {/* 中心装饰 */}
        <div className="absolute w-32 h-32 rounded-full bg-gradient-to-br from-[#c9a227]/20 to-[#8b1a1a]/20 border-2 border-[#c9a227]/30 flex items-center justify-center z-0">
          <div className="text-4xl">✨</div>
        </div>

        {/* 牌轮 */}
        <div className="relative w-full h-full flex items-center justify-center">
          {cards.map((card, index) => {
            const pos = getCardPosition(index, cards.length);
            const isSelected = selectedIndices.includes(index);
            const isPointed = pointedCardIndex === index;
            const isInFront = pos.angle % 360 > 180;

            return (
              <div
                key={card.id}
                className="absolute transition-all duration-300 ease-out"
                style={{
                  width: `${cardWidth}px`,
                  height: `${cardHeight}px`,
                  transform: `translate(${pos.x}px, ${pos.y}px) rotate(${pos.rotation}deg) ${isSelected ? 'scale(1.15)' : isPointed ? 'scale(1.1)' : 'scale(1)'}`,
                  zIndex: isSelected ? 100 : isPointed ? 90 : isInFront ? 50 : 10,
                  opacity: selectedIndices.length >= targetCount && !isSelected ? 0.4 : isInFront ? 1 : 0.7,
                  cursor: !useGesture ? 'pointer' : 'default',
                }}
                onClick={() => handleCardClick(index)}
              >
                {/* 选中光环 */}
                {isSelected && (
                  <div className="absolute -inset-3 rounded-xl bg-[#c9a227]/40 blur-lg" />
                )}

                {/* 指向高亮 */}
                {isPointed && !isSelected && (
                  <div className="absolute -inset-2 rounded-xl bg-[#8b1a1a]/30 blur-md animate-pulse" />
                )}

                {/* 牌背 - 纯CSS设计 */}
                <div
                  className="w-full h-full rounded-lg overflow-hidden border-2 transition-all duration-300 shadow-xl tarot-card-back-pattern"
                  style={{
                    borderColor: isSelected ? '#c9a227' : isPointed ? '#8b1a1a' : 'rgba(201,162,39,0.5)',
                    boxShadow: isSelected
                      ? '0 0 40px rgba(201,162,39,0.6)'
                      : isPointed
                      ? '0 0 25px rgba(139,26,26,0.5)'
                      : '0 4px 15px rgba(0,0,0,0.4)',
                    background: `
                      radial-gradient(ellipse at center, #1a0f2e 0%, #0d0618 100%)
                    `,
                  }}
                >
                  {/* 牌背装饰图案 */}
                  <div className="absolute inset-2 border border-[#c9a227]/30 rounded" />
                  <div className="absolute inset-4 border border-[#c9a227]/20 rounded" />
                  {/* 中心神秘符号 */}
                  <div className="absolute inset-0 flex items-center justify-center">
                    <div className="w-12 h-12 rounded-full border-2 border-[#c9a227]/50 flex items-center justify-center">
                      <div className="w-8 h-8 rounded-full border border-[#c9a227]/30 flex items-center justify-center">
                        <span className="text-[#c9a227] text-lg opacity-70">✦</span>
                      </div>
                    </div>
                  </div>
                  {/* 四角装饰 */}
                  <div className="absolute top-2 left-2 w-3 h-3 border-t border-l border-[#c9a227]/40" />
                  <div className="absolute top-2 right-2 w-3 h-3 border-t border-r border-[#c9a227]/40" />
                  <div className="absolute bottom-2 left-2 w-3 h-3 border-b border-l border-[#c9a227]/40" />
                  <div className="absolute bottom-2 right-2 w-3 h-3 border-b border-r border-[#c9a227]/40" />
                </div>

                {/* 选中标记 */}
                {isSelected && (
                  <div className="absolute -top-2 -right-2 w-7 h-7 rounded-full bg-[#c9a227] flex items-center justify-center text-[#0a0a0a] font-bold text-xs shadow-lg border-2 border-[#0a0a0a]">
                    {selectedIndices.indexOf(index) + 1}
                  </div>
                )}

                {/* 指向标记 */}
                {isPointed && !isSelected && (
                  <div className="absolute -top-2 -right-2 w-7 h-7 rounded-full bg-[#8b1a1a] flex items-center justify-center text-[#c9a227] text-xs shadow-lg border-2 border-[#0a0a0a] animate-pulse">
                    👆
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {/* 旋转提示 */}
        <div className="absolute bottom-4 left-1/2 -translate-x-1/2 text-xs text-[#9a8f7a]/60">
          {useGesture ? "手掌左右晃动转动牌轮" : "拖拽鼠标旋转牌轮"}
        </div>
      </div>

      {/* 选中预览 - 显示牌面 */}
      {selectedIndices.length > 0 && (
        <div className="flex justify-center gap-4 mb-6">
          {selectedIndices.map((cardIndex, i) => {
            const selectedCard = cards[cardIndex];
            return (
              <div key={i} className="text-center">
                <div className="w-16 h-24 rounded-lg overflow-hidden border-2 border-[#c9a227] shadow-lg shadow-[#c9a227]/20 relative">
                  {/* 显示选中牌的牌面 */}
                  <img
                    src={selectedCard.image}
                    alt={selectedCard.name}
                    className="w-full h-full object-cover"
                  />
                  {/* 牌名文字叠加 - 顶部英文，底部中文 */}
                  <div className="absolute inset-0 flex flex-col justify-between p-0.5 pointer-events-none">
                    {/* 顶部英文牌名 */}
                    <div className="text-center">
                      <span className="text-[5px] font-medium text-white/90 bg-black/60 px-1 py-0.5 rounded backdrop-blur-sm uppercase tracking-wider">
                        {selectedCard.nameEn}
                      </span>
                    </div>
                    {/* 底部中文牌名 */}
                    <div className="text-center">
                      <span className="text-[7px] font-bold text-white/90 bg-black/60 px-1 py-0.5 rounded backdrop-blur-sm">
                        {selectedCard.name}
                      </span>
                    </div>
                  </div>
                </div>
                <span className="text-xs text-[#c9a227] mt-1 block">
                  {spreadType === 'three'
                    ? ['过去', '现在', '未来'][i]
                    : '指引'}
                </span>
              </div>
            );
          })}
        </div>
      )}

      {/* 完成按钮 */}
      <div className="text-center">
        <button
          onClick={onComplete}
          disabled={!isComplete}
          className="btn-gothic disabled:opacity-40 disabled:cursor-not-allowed"
        >
          开始揭示
        </button>
      </div>
    </div>
  );
}
