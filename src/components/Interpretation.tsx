import { useState, useEffect, useCallback } from 'react';
import type { CardPosition } from '@/types';
import { CameraPreview } from './CameraPreview';
import type { GestureResult } from '@/utils/gestureDetection';
import type { HandData } from '@/hooks/useHandTracking';

interface InterpretationProps {
  question: string;
  positions: CardPosition[];
  interpretation: string;
  onRestart: () => void;
}

export function Interpretation({
  question,
  positions,
  interpretation,
  onRestart
}: InterpretationProps) {
  const [displayedText, setDisplayedText] = useState('');
  const [isTypingComplete, setIsTypingComplete] = useState(false);
  const [palmDetected, setPalmDetected] = useState(false);
  const [gestureHint, setGestureHint] = useState("手掌朝上展示，接受解读");

  // 打字机效果
  useEffect(() => {
    if (!interpretation) return;
    
    setDisplayedText('');
    setIsTypingComplete(false);
    setPalmDetected(false);
    
    let index = 0;
    const timer = setInterval(() => {
      if (index < interpretation.length) {
        setDisplayedText(prev => prev + interpretation[index]);
        index++;
      } else {
        setIsTypingComplete(true);
        clearInterval(timer);
      }
    }, 30);

    return () => clearInterval(timer);
  }, [interpretation]);

  // 手势检测回调
  const handleGestureDetected = useCallback((gesture: GestureResult, hands: HandData[]) => {
    // 手掌朝上接受解读
    if (gesture.type === 'palm_up' && gesture.confidence > 0.6) {
      setPalmDetected(true);
      setGestureHint("解读已接收 ✓");
      
      // 加速打字机效果
      if (!isTypingComplete) {
        // 这里可以添加加速逻辑
      }
    }
  }, [isTypingComplete]);

  const safePositions = positions?.length ? positions : [];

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

      {/* 问题展示 */}
      <div className="text-center mb-6">
        <p className="text-[#9a8f7a] text-sm mb-2">你的问题</p>
        <h2 className="text-xl md:text-2xl font-serif text-[#c9a227] text-glow-gold">
          「{question || '...'}」
        </h2>
        <p className="text-[#9a8f7a] text-xs mt-2">
          手掌朝上接受猫咪占卜师的解读
        </p>
      </div>

      {/* 牌阵结果 */}
      <div className="mb-6">
        <div className="flex flex-wrap justify-center gap-4 md:gap-6">
          {safePositions.map((pos, index) => (
            <div key={index} className="flex flex-col items-center">
              <div className="mb-2 text-center">
                <span className="text-[#c9a227] font-serif text-sm">
                  {pos.name}
                </span>
                <span className="text-[#9a8f7a] text-xs ml-2">
                  {pos.reversed ? '逆位' : '正位'}
                </span>
              </div>
            <div className="w-24 h-36 md:w-32 md:h-48 rounded-lg overflow-hidden border-2 border-[#c9a227]/40 shadow-lg relative">
              {pos.card?.image ? (
                <>
                  {/* 牌面图片 - 单独旋转 */}
                  <div
                    className="absolute inset-0"
                    style={{ transform: pos.reversed ? 'rotate(180deg)' : 'none' }}
                  >
                    <img
                      src={pos.card.image}
                      alt={pos.card.name}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  {/* 牌名文字叠加 - 不旋转 */}
                  <div className="absolute inset-0 flex flex-col justify-between p-1 pointer-events-none">
                    {/* 顶部英文牌名 */}
                    <div className="text-center">
                      <span className="text-[8px] font-medium text-white/90 bg-black/60 px-1 py-0.5 rounded backdrop-blur-sm uppercase tracking-wider">
                        {pos.card.nameEn}
                      </span>
                    </div>
                    {/* 底部中文牌名 */}
                    <div className="text-center">
                      <span className="text-[10px] font-bold text-white/90 bg-black/60 px-2 py-0.5 rounded backdrop-blur-sm">
                        {pos.card.name}
                      </span>
                    </div>
                  </div>
                </>
              ) : (
                <div className="w-full h-full bg-gradient-to-br from-[#1a0f2e] to-[#0d0618] flex items-center justify-center">
                  <span className="text-[#c9a227] text-2xl opacity-50">✦</span>
                </div>
              )}
            </div>
              <p className="mt-2 text-[#c9a227] font-serif text-sm max-w-[120px] text-center">
                {pos.card?.name}
              </p>
            </div>
          ))}
        </div>
      </div>

      {/* 解读文字 */}
      <div className="card-gothic p-6 md:p-8 mb-6">
        <h3 className="text-lg font-serif text-[#c9a227] mb-4 flex items-center gap-2">
          <span className="text-2xl">🔮</span>
          猫咪占卜师的解读
          {palmDetected && (
            <span className="text-sm text-[#8b1a1a] ml-2">✓ 已接收</span>
          )}
        </h3>
        <div className="text-[#f5f0e1] font-serif leading-relaxed whitespace-pre-wrap min-h-[120px]">
          {displayedText}
          {!isTypingComplete && (
            <span className="animate-pulse text-[#c9a227]">|</span>
          )}
        </div>
      </div>

      {/* 重新开始按钮 */}
      {isTypingComplete && (
        <div className="text-center animate-in fade-in duration-500">
          <button
            onClick={onRestart}
            className="btn-gothic text-sm"
          >
            再次占卜
          </button>
        </div>
      )}
    </div>
  );
}
