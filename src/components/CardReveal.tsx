import { useState, useEffect, useCallback } from 'react';
import type { CardPosition } from '@/types';
import { CameraPreview } from './CameraPreview';
import type { GestureResult } from '@/utils/gestureDetection';
import type { HandData } from '@/hooks/useHandTracking';

interface CardRevealProps {
  positions: CardPosition[];
  currentIndex: number;
  onComplete: () => void;
  onNextCard: () => void;
}

export function CardReveal({ positions, currentIndex, onComplete, onNextCard }: CardRevealProps) {
  const [flippedCards, setFlippedCards] = useState<boolean[]>([]);
  const [showInfo, setShowInfo] = useState(false);
  const [isPinching, setIsPinching] = useState(false);
  const [gestureHint, setGestureHint] = useState("双指捏合翻牌");

  // 初始化翻转状态
  useEffect(() => {
    setFlippedCards(new Array(positions?.length || 0).fill(false));
    setShowInfo(false);
    setGestureHint("双指捏合翻牌");
  }, [positions?.length, currentIndex]);

  // 当前牌位
  const currentPosition = positions?.[currentIndex];
  const isLastCard = currentIndex >= (positions?.length || 0) - 1;

  // 翻牌
  const flipCard = useCallback(() => {
    if (!currentPosition || flippedCards[currentIndex]) return;
    
    const newFlipped = [...flippedCards];
    newFlipped[currentIndex] = true;
    setFlippedCards(newFlipped);
    
    // 延迟显示信息
    setTimeout(() => setShowInfo(true), 600);
    setGestureHint(isLastCard ? "手掌朝上查看解读" : "手掌朝上下一张");
  }, [currentPosition, flippedCards, currentIndex, isLastCard]);

  // 下一张
  const nextCard = useCallback(() => {
    setShowInfo(false);
    setIsPinching(false);
    
    if (isLastCard) {
      onComplete();
    } else {
      onNextCard();
    }
  }, [isLastCard, onComplete, onNextCard]);

  // 手势检测回调
  const handleGestureDetected = useCallback((gesture: GestureResult, hands: HandData[]) => {
    // 捏合翻牌
    if (gesture.type === 'pinching' && !flippedCards[currentIndex]) {
      setIsPinching(true);
      setTimeout(() => {
        flipCard();
        setIsPinching(false);
      }, 500);
    }
    
    // 手掌朝上进入下一张或完成
    if (gesture.type === 'palm_up' && flippedCards[currentIndex] && showInfo) {
      setTimeout(nextCard, 500);
    }
  }, [flipCard, nextCard, flippedCards, currentIndex, showInfo]);

  // 全部翻完自动完成
  useEffect(() => {
    if (flippedCards.every(Boolean) && flippedCards.length > 0) {
      setTimeout(onComplete, 2000);
    }
  }, [flippedCards, onComplete]);

  if (!currentPosition) return null;

  const card = currentPosition.card!;
  const isReversed = currentPosition.reversed;

  return (
    <div className="w-full max-w-4xl mx-auto">
      {/* 摄像头预览 */}
      <div className="flex justify-center mb-4">
        <CameraPreview
          onGestureDetected={handleGestureDetected}
          enabled={true}
          showPreview={true}
          gestureHint={gestureHint}
        />
      </div>

      {/* 标题 */}
      <div className="text-center mb-6">
        <h2 className="text-2xl font-serif text-glow-gold mb-2">
          揭示命运之牌
        </h2>
        <p className="text-[#9a8f7a] text-sm">
          第 {currentIndex + 1} / {positions.length} 张 · {currentPosition.name}
        </p>
        <p className="text-[#9a8f7a] text-xs mt-1">
          {!flippedCards[currentIndex] ? '双指捏合翻牌' : showInfo ? '手掌朝上继续' : ''}
        </p>
      </div>

      {/* 牌阵展示 */}
      <div className="flex justify-center items-center gap-4 mb-6 flex-wrap">
        {positions.map((pos, idx) => {
          const isCurrent = idx === currentIndex;
          const isFlipped = flippedCards[idx];
          const isPast = idx < currentIndex;

          return (
            <div
              key={idx}
              className={`relative transition-all duration-500 ${
                isCurrent ? 'scale-110 z-10' : isPast ? 'scale-90 opacity-60' : 'scale-90 opacity-40'
              }`}
            >
              {/* 牌位标签 */}
              <div className="absolute -top-8 left-1/2 -translate-x-1/2 text-xs text-[#9a8f7a] whitespace-nowrap">
                {pos.name}
              </div>

              {/* 卡牌容器 */}
              <div 
                className="card-flip-container w-32 h-48 md:w-40 md:h-60 cursor-pointer"
                onClick={() => isCurrent && flipCard()}
              >
                <div className={`card-flip-inner ${isFlipped ? 'flipped' : ''}`}>
                  {/* 牌背 - 纯CSS设计 */}
                  <div className="card-flip-front absolute inset-0 rounded-lg overflow-hidden border-2 border-[#c9a227]/50"
                    style={{
                      background: 'radial-gradient(ellipse at center, #1a0f2e 0%, #0d0618 100%)',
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
                    {isCurrent && !isFlipped && (
                      <div className="absolute inset-0 flex items-center justify-center">
                        <div className={`w-12 h-12 rounded-full bg-[#c9a227]/20 ${isPinching ? 'animate-ping' : 'animate-pulse'}`} />
                      </div>
                    )}
                  </div>

                  {/* 牌面 - 图片+文字 */}
                  <div className="card-flip-back absolute inset-0 tarot-card rounded-lg overflow-hidden">
                    {/* 牌面图片 - 单独旋转 */}
                    <div
                      className="absolute inset-0"
                      style={{ transform: isReversed ? 'rotate(180deg)' : 'none' }}
                    >
                      <img
                        src={card.image}
                        alt={card.name}
                        className="w-full h-full object-cover"
                      />
                    </div>
                    {/* 牌名文字叠加 - 不旋转，保持正向 */}
                    <div className="absolute inset-0 flex flex-col justify-between p-2 pointer-events-none">
                      {/* 顶部英文牌名 */}
                      <div className="text-center">
                        <span className="text-[9px] md:text-[10px] font-medium text-white/90 bg-black/50 px-1.5 py-0.5 rounded backdrop-blur-sm uppercase tracking-wider">
                          {card.nameEn}
                        </span>
                      </div>
                      {/* 底部中文牌名 */}
                      <div className="text-center">
                        <span className="text-[11px] md:text-xs font-bold text-white/90 bg-black/50 px-2 py-0.5 rounded backdrop-blur-sm">
                          {card.name}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* 当前牌信息 */}
      {showInfo && (
        <div className="card-gothic max-w-md mx-auto p-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
          <div className="text-center">
            {/* 牌名 */}
            <h3 className="text-xl font-serif text-glow-gold mb-1">
              {card.name}
            </h3>
            <p className="text-xs text-[#9a8f7a] uppercase tracking-widest mb-4">
              {card.nameEn}
            </p>

            {/* 正逆位 */}
            <div className={`inline-flex items-center gap-2 px-4 py-2 border-2 mb-4 ${
              isReversed 
                ? 'border-[#8b1a1a] text-[#8b1a1a]' 
                : 'border-[#c9a227] text-[#c9a227]'
            }`}>
              <span className="text-sm font-serif">
                {isReversed ? '逆位' : '正位'}
              </span>
            </div>

            {/* 关键词 */}
            <div className="flex flex-wrap justify-center gap-2 mb-4">
              {card.keywords?.slice(0, 3).map((keyword, idx) => (
                <span
                  key={idx}
                  className="px-2 py-1 text-xs border border-[#c9a227]/40 text-[#c9a227]/80"
                >
                  {keyword}
                </span>
              ))}
            </div>

            {/* 含义 */}
            <p className="text-sm text-[#f5f0e1]/90 leading-relaxed">
              {isReversed ? card.meaningReversed : card.meaningUpright}
            </p>
          </div>
        </div>
      )}

      {/* 操作按钮 */}
      <div className="flex justify-center gap-4 mt-6">
        {!flippedCards[currentIndex] ? (
          <button
            onClick={flipCard}
            className="btn-gothic animate-pulse"
          >
            点击翻牌
          </button>
        ) : !showInfo ? (
          <button
            onClick={() => setShowInfo(true)}
            className="btn-gothic"
          >
            查看牌意
          </button>
        ) : (
          <button
            onClick={nextCard}
            className="btn-gothic bg-[#c9a227] text-[#0a0a0a]"
          >
            {isLastCard ? '查看解读 →' : '下一张 →'}
          </button>
        )}
      </div>

      {/* 提示 */}
      <div className="text-center mt-4">
        {!flippedCards[currentIndex] ? (
          <p className="text-sm text-[#c9a227] animate-pulse">
            👆 点击上方按钮或卡牌进行翻牌
          </p>
        ) : !showInfo ? (
          <p className="text-sm text-[#9a8f7a]">
            翻牌成功！点击查看牌意
          </p>
        ) : isLastCard ? (
          <p className="text-sm text-[#c9a227] animate-pulse">
            🎉 最后一张！点击查看完整解读
          </p>
        ) : (
          <p className="text-sm text-[#9a8f7a]">
            继续下一张牌
          </p>
        )}
      </div>
    </div>
  );
}
