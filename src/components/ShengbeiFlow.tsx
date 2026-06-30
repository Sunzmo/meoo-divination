import { useState, useEffect, useCallback } from 'react';
import { CameraPreview } from './CameraPreview';
import { CatGuide } from './CatGuide';
import { throwShengbei, interpretShengbeiThrows, getShengbeiIcon, getShengbeiColor, type ShengbeiThrow } from '@/data/shengbei';
import type { DivinationResult } from '@/types';
import type { GestureResult } from '@/utils/gestureDetection';
import type { HandData } from '@/hooks/useHandTracking';

interface ShengbeiFlowProps {
  onComplete: (result: DivinationResult) => void;
  onBack: () => void;
  useGesture?: boolean;
}

type ShengbeiPhase = 'thinking' | 'holding' | 'throwing' | 'result';

export function ShengbeiFlow({ onComplete, onBack, useGesture = true }: ShengbeiFlowProps) {
  const [phase, setPhase] = useState<ShengbeiPhase>('thinking');
  const [question, setQuestion] = useState('');
  const [throws, setThrows] = useState<ShengbeiThrow[]>([]);
  const [currentThrow, setCurrentThrow] = useState<ShengbeiThrow | null>(null);
  const [isThrowing, setIsThrowing] = useState(false);
  const [interpretation, setInterpretation] = useState('');

  // 手势检测
  const handleGestureDetected = useCallback((gesture: GestureResult, hands: HandData[]) => {
    // 持杯阶段：检测握拳手势
    if (phase === 'holding' && gesture.type === 'fist' && hands.length >= 1) {
      setTimeout(() => {
        setPhase('throwing');
      }, 1000);
    }

    // 掷杯阶段：检测快速下甩动作（模拟掷出）
    if (phase === 'throwing' && !isThrowing && hands.length >= 1) {
      // 检测手部快速向下移动
      const hand = hands[0];
      if (hand.landmarks[0].y > 0.7) { // 手在画面下方
        performThrow();
      }
    }
  }, [phase, isThrowing]);

  // 执行掷杯
  const performThrow = () => {
    setIsThrowing(true);

    // 掷杯动画2秒
    setTimeout(() => {
      const result = throwShengbei();
      setCurrentThrow(result);
      setThrows(prev => [...prev, result]);
      setIsThrowing(false);

      // 如果已经掷了3次，显示结果
      if (throws.length >= 2) {
        setTimeout(() => {
          setPhase('result');
          const interp = interpretShengbeiThrows([...throws, result]);
          setInterpretation(interp);

          // 完成
          const divinationResult: DivinationResult = {
            type: 'shengbei',
            question,
            interpretation: interp,
            timestamp: Date.now(),
            shengbeiResult: {
              combination: [...throws, result].map(t => t.name),
              meaning: interp
            }
          };
          onComplete(divinationResult);
        }, 1500);
      } else {
        // 继续下一次
        setTimeout(() => {
          setCurrentThrow(null);
          setPhase('holding');
        }, 2000);
      }
    }, 2000);
  };

  // 渲染各阶段
  const renderPhase = () => {
    switch (phase) {
      case 'thinking':
        return (
          <div className="text-center">
            <div className="mb-8">
              <div className="text-6xl mb-4">🌙</div>
              <h3 className="text-2xl font-serif text-glow-gold mb-4">想好你的问题</h3>
              <p className="text-[#9a8f7a]">喵～掷圣杯前，请先想好你要问的事情</p>
              <p className="text-[#9a8f7a] text-sm mt-2">只能问一件事哦</p>
            </div>

            {/* 问题输入 */}
            <div className="max-w-md mx-auto mb-8">
              <textarea
                value={question}
                onChange={(e) => setQuestion(e.target.value)}
                placeholder="在此输入你想问的问题..."
                className="w-full h-24 p-4 rounded-xl bg-[#1a1a1a]/60 border border-[#c9a227]/30 text-[#f5f0e1] placeholder-[#9a8f7a]/50 resize-none focus:outline-none focus:border-[#c9a227]"
              />
            </div>

            <button
              onClick={() => setPhase('holding')}
              disabled={!question.trim()}
              className="py-3 px-8 rounded-xl bg-[#c9a227] text-[#0a0a0a] font-medium disabled:opacity-50 hover:bg-[#d4b43a] transition-colors"
            >
              我想好了
            </button>
          </div>
        );

      case 'holding':
        return (
          <div className="text-center">
            <div className="mb-8">
              <div className="text-6xl mb-4">✊</div>
              <h3 className="text-2xl font-serif text-glow-gold mb-4">持杯</h3>
              <p className="text-[#9a8f7a]">喵～做持杯手势，准备掷出</p>
            </div>

            {/* 圣杯展示 */}
            <div className="flex justify-center gap-4 mb-8">
              <div className="w-16 h-16 rounded-full bg-gradient-to-br from-[#4a7c59] to-[#2d5a3d] border-2 border-[#c9a227]/50 flex items-center justify-center">
                <span className="text-2xl">🌙</span>
              </div>
              <div className="w-16 h-16 rounded-full bg-gradient-to-br from-[#4a7c59] to-[#2d5a3d] border-2 border-[#c9a227]/50 flex items-center justify-center">
                <span className="text-2xl">🌙</span>
              </div>
            </div>

            {/* 摄像头 */}
            <div className="flex justify-center mb-4">
              <CameraPreview
                onGestureDetected={handleGestureDetected}
                enabled={true}
                showPreview={true}
                gestureHint="握拳持杯"
              />
            </div>

            <p className="text-sm text-[#9a8f7a]">请握拳，模拟手持圣杯</p>

            {/* 已掷次数 */}
            {throws.length > 0 && (
              <div className="mt-6">
                <p className="text-sm text-[#9a8f7a] mb-2">已掷 {throws.length}/3 次</p>
                <div className="flex justify-center gap-2">
                  {throws.map((t, i) => (
                    <div
                      key={i}
                      className="w-10 h-10 rounded-full flex items-center justify-center text-lg font-bold"
                      style={{ backgroundColor: getShengbeiColor(t.result) }}
                    >
                      {getShengbeiIcon(t.result)}
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        );

      case 'throwing':
        return (
          <div className="text-center">
            <div className="mb-8">
              <h3 className="text-2xl font-serif text-glow-gold mb-4">掷杯</h3>
              <p className="text-[#9a8f7a]">喵～用力掷出圣杯吧！</p>
            </div>

            {/* 掷杯动画 */}
            <div className="relative h-48 mb-8">
              {isThrowing ? (
                <div className="flex justify-center gap-8">
                  <div className="w-16 h-16 rounded-full bg-gradient-to-br from-[#4a7c59] to-[#2d5a3d] border-2 border-[#c9a227] animate-toss-left" />
                  <div className="w-16 h-16 rounded-full bg-gradient-to-br from-[#4a7c59] to-[#2d5a3d] border-2 border-[#c9a227] animate-toss-right" />
                </div>
              ) : currentThrow ? (
                <div className="flex justify-center gap-8">
                  <div
                    className="w-20 h-20 rounded-full border-4 flex items-center justify-center text-3xl font-bold animate-bounce"
                    style={{
                      backgroundColor: getShengbeiColor(currentThrow.result),
                      borderColor: getShengbeiColor(currentThrow.result),
                      color: '#0a0a0a'
                    }}
                  >
                    {getShengbeiIcon(currentThrow.result)}
                  </div>
                </div>
              ) : (
                <div className="flex justify-center gap-4">
                  <div className="w-16 h-16 rounded-full bg-gradient-to-br from-[#4a7c59] to-[#2d5a3d] border-2 border-[#c9a227]/50 flex items-center justify-center animate-pulse">
                    <span className="text-2xl">🌙</span>
                  </div>
                  <div className="w-16 h-16 rounded-full bg-gradient-to-br from-[#4a7c59] to-[#2d5a3d] border-2 border-[#c9a227]/50 flex items-center justify-center animate-pulse">
                    <span className="text-2xl">🌙</span>
                  </div>
                </div>
              )}
            </div>

            {/* 摄像头 */}
            <div className="flex justify-center">
              <CameraPreview
                onGestureDetected={handleGestureDetected}
                enabled={true}
                showPreview={true}
                gestureHint="向下甩手掷杯"
              />
            </div>

            {/* 已掷次数 */}
            <div className="mt-6">
              <p className="text-sm text-[#9a8f7a] mb-2">第 {throws.length + 1}/3 掷</p>
              {throws.length > 0 && (
                <div className="flex justify-center gap-2">
                  {throws.map((t, i) => (
                    <div
                      key={i}
                      className="w-10 h-10 rounded-full flex items-center justify-center text-lg font-bold"
                      style={{ backgroundColor: getShengbeiColor(t.result) }}
                    >
                      {getShengbeiIcon(t.result)}
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        );

      case 'result':
        return (
          <div className="text-center max-w-md mx-auto">
            <div className="mb-6">
              <div className="text-5xl mb-4">🌙</div>
              <h3 className="text-2xl font-serif text-glow-gold mb-4">掷杯结果</h3>
            </div>

            {/* 三次结果 */}
            <div className="flex justify-center gap-4 mb-6">
              {throws.map((t, i) => (
                <div key={i} className="text-center">
                  <div
                    className="w-16 h-16 rounded-full border-4 flex items-center justify-center text-2xl font-bold mb-2"
                    style={{
                      backgroundColor: getShengbeiColor(t.result),
                      borderColor: getShengbeiColor(t.result),
                      color: '#0a0a0a'
                    }}
                  >
                    {getShengbeiIcon(t.result)}
                  </div>
                  <p className="text-xs text-[#9a8f7a]">{t.name}</p>
                </div>
              ))}
            </div>

            {/* 结果说明 */}
            <div className="bg-[#1a1a1a]/60 border border-[#c9a227]/30 rounded-xl p-6 mb-6">
              <h4 className="text-[#c9a227] font-serif mb-3">综合解读</h4>
              <p className="text-[#f5f0e1] leading-relaxed">{interpretation}</p>
            </div>

            {/* 各次说明 */}
            <div className="space-y-2 mb-6">
              {throws.map((t, i) => (
                <div key={i} className="flex items-center gap-3 text-sm">
                  <span className="text-[#9a8f7a]">第{i + 1}次：</span>
                  <span style={{ color: getShengbeiColor(t.result) }}>{t.name}</span>
                  <span className="text-[#9a8f7a]/70">- {t.meaning}</span>
                </div>
              ))}
            </div>
          </div>
        );
    }
  };

  return (
    <div className="w-full max-w-2xl mx-auto">
      {/* 阶段指示 */}
      <div className="flex items-center justify-center gap-2 mb-6">
        {['thinking', 'holding', 'throwing', 'result'].map((p, index) => {
          const phases: ShengbeiPhase[] = ['thinking', 'holding', 'throwing', 'result'];
          const currentIndex = phases.indexOf(phase);
          const isActive = phases.indexOf(p as ShengbeiPhase) === currentIndex;
          const isPast = phases.indexOf(p as ShengbeiPhase) < currentIndex;

          return (
            <div key={p} className="flex items-center">
              <div
                className={`w-3 h-3 rounded-full transition-colors ${
                  isActive ? 'bg-[#c9a227]' : isPast ? 'bg-[#c9a227]/50' : 'bg-[#9a8f7a]/30'
                }`}
              />
              {index < 3 && <div className="w-8 h-0.5 bg-[#9a8f7a]/20 mx-1" />}
            </div>
          );
        })}
      </div>

      {/* 猫咪引导 */}
      <CatGuide
        phase={phase === 'thinking' ? 'welcome' : phase === 'result' ? 'result' : 'shuffling'}
      />

      {/* 阶段内容 */}
      <div className="flex-1 flex items-center justify-center py-8">
        {renderPhase()}
      </div>
    </div>
  );
}
