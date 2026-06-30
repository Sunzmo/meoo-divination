import { useState, useCallback, useEffect } from 'react';
import { cardBackImage } from '@/data/tarotCards';
import { CameraPreview } from './CameraPreview';
import type { GestureResult } from '@/utils/gestureDetection';
import type { HandData } from '@/hooks/useHandTracking';

interface CuttingDeckProps {
  onComplete: () => void;
}

export function CuttingDeck({ onComplete }: CuttingDeckProps) {
  const [isCut, setIsCut] = useState(false);
  const [cutProgress, setCutProgress] = useState(0);
  const [showGestureHint, setShowGestureHint] = useState(true);

  // 手势检测回调
  const handleGestureDetected = useCallback((gesture: GestureResult, hands: HandData[]) => {
    if (gesture.type === 'cutting' && gesture.confidence > 0.6 && !isCut) {
      setIsCut(true);
      setShowGestureHint(false);
      
      // 切牌动画
      let progress = 0;
      const interval = setInterval(() => {
        progress += 10;
        setCutProgress(progress);
        if (progress >= 100) {
          clearInterval(interval);
          setTimeout(onComplete, 500);
        }
      }, 50);
    }
  }, [isCut, onComplete]);

  return (
    <div className="flex flex-col items-center justify-center gap-6">
      {/* 摄像头预览 */}
      <CameraPreview
        onGestureDetected={handleGestureDetected}
        enabled={true}
        showPreview={true}
        gestureHint={showGestureHint ? "单手横切划过牌堆" : ""}
      />

      {/* 切牌动画区域 */}
      <div className="relative w-80 h-60 flex items-center justify-center">
        {/* 左侧牌堆 */}
        <div 
          className="absolute transition-all duration-500"
          style={{
            left: isCut ? '20px' : '50%',
            transform: isCut ? 'translateX(0)' : 'translateX(-50%)',
            zIndex: 10,
          }}
        >
          <div className="relative">
            {[...Array(3)].map((_, i) => (
              <div
                key={i}
                className="absolute rounded-xl overflow-hidden shadow-2xl"
                style={{
                  width: '100px',
                  height: '150px',
                  left: `${i}px`,
                  top: `${i}px`,
                  zIndex: 3 - i,
                }}
              >
                <img
                  src={cardBackImage}
                  alt="塔罗牌"
                  className="w-full h-full object-cover"
                />
              </div>
            ))}
            <div 
              className="relative rounded-xl overflow-hidden shadow-2xl"
              style={{ width: '100px', height: '150px' }}
            >
              <img
                src={cardBackImage}
                alt="塔罗牌"
                className="w-full h-full object-cover"
              />
            </div>
          </div>
        </div>

        {/* 右侧牌堆 */}
        <div 
          className="absolute transition-all duration-500"
          style={{
            right: isCut ? '20px' : '50%',
            transform: isCut ? 'translateX(0)' : 'translateX(50%)',
            zIndex: 10,
          }}
        >
          <div className="relative">
            {[...Array(3)].map((_, i) => (
              <div
                key={i}
                className="absolute rounded-xl overflow-hidden shadow-2xl"
                style={{
                  width: '100px',
                  height: '150px',
                  left: `${i}px`,
                  top: `${i}px`,
                  zIndex: 3 - i,
                }}
              >
                <img
                  src={cardBackImage}
                  alt="塔罗牌"
                  className="w-full h-full object-cover"
                />
              </div>
            ))}
            <div 
              className="relative rounded-xl overflow-hidden shadow-2xl"
              style={{ width: '100px', height: '150px' }}
            >
              <img
                src={cardBackImage}
                alt="塔罗牌"
                className="w-full h-full object-cover"
              />
            </div>
          </div>
        </div>

        {/* 切牌手势轨迹 */}
        {isCut && (
          <div 
            className="absolute h-0.5 bg-gradient-to-r from-transparent via-[#c9a227] to-transparent"
            style={{
              width: '60%',
              top: '50%',
              opacity: cutProgress < 50 ? 1 : 0,
              transition: 'opacity 0.3s',
            }}
          />
        )}

        {/* 手势引导箭头 */}
        {!isCut && (
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 pointer-events-none">
            <div className="flex items-center gap-2 text-[#c9a227]/50 animate-pulse">
              <span className="text-2xl">←</span>
              <span className="text-sm">横切</span>
              <span className="text-2xl">→</span>
            </div>
          </div>
        )}
      </div>

      {/* 猫咪引导语 */}
      <div className="cat-dialogue max-w-md text-center">
        <p className="text-lg leading-relaxed">
          {!isCut ? (
            <>
              <span className="text-glow-gold">「</span>
              现在切牌吧！用手在空中横切划过...
              <span className="text-glow-gold">」</span>
            </>
          ) : (
            <>
              <span className="text-glow-gold">「</span>
              切牌完成！能量已经重新排列...
              <span className="text-glow-gold">」</span>
            </>
          )}
        </p>
        <p className="text-sm text-[#9a8f7a] mt-2">
          手势提示：单手从左到右快速横切
        </p>
      </div>

      {/* 进度指示 */}
      {isCut && (
        <div className="w-48">
          <div className="flex justify-between text-sm mb-2 text-[#9a8f7a]">
            <span>切牌中</span>
            <span>{cutProgress}%</span>
          </div>
          <div className="h-1 bg-[#1a1a1a] rounded-full overflow-hidden">
            <div 
              className="h-full bg-[#c9a227] transition-all duration-100"
              style={{ width: `${cutProgress}%` }}
            />
          </div>
        </div>
      )}

      {/* 神秘符文装饰 */}
      <div className="flex gap-4 text-[#c9a227] opacity-40 text-2xl">
        <span className="star-twinkle">✦</span>
        <span className="star-twinkle" style={{ animationDelay: '0.3s' }}>✧</span>
        <span className="star-twinkle" style={{ animationDelay: '0.6s' }}>✦</span>
      </div>
    </div>
  );
}
