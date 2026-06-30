import { createFileRoute } from '@tanstack/react-router';
import { useState, useCallback } from 'react';
import { TechHomePage } from '@/components/TechHomePage';
import { TarotFlow } from '@/components/TarotFlow';
import { FortuneFlow } from '@/components/FortuneFlow';
import { ShengbeiFlow } from '@/components/ShengbeiFlow';
import { ResultPage } from '@/components/ResultPage';
import type { DivinationType, DivinationResult } from '@/types';

export const Route = createFileRoute('/')({
  component: DivinationApp,
});

type AppPhase = 'home' | 'divination' | 'result';

function DivinationApp() {
  const [phase, setPhase] = useState<AppPhase>('home');
  const [divinationType, setDivinationType] = useState<DivinationType>('tarot');
  const [useGesture, setUseGesture] = useState<boolean>(true);
  const [result, setResult] = useState<DivinationResult | null>(null);

  // 选择占卜类型和方式，直接进入占卜
  const handleSelectType = useCallback((type: DivinationType, gesture: boolean) => {
    setDivinationType(type);
    setUseGesture(gesture);
    setPhase('divination');
  }, []);

  // 占卜完成
  const handleDivinationComplete = useCallback((divinationResult: DivinationResult) => {
    setResult(divinationResult);
    setPhase('result');
  }, []);

  // 返回首页
  const handleBackToHome = useCallback(() => {
    setPhase('home');
    setResult(null);
  }, []);

  // 再占一次
  const handleRestart = useCallback(() => {
    setPhase('divination');
    setResult(null);
  }, []);

  // 渲染当前阶段
  const renderPhase = () => {
    switch (phase) {
      case 'home':
        return <TechHomePage onSelectType={handleSelectType} />;
      case 'divination':
        if (divinationType === 'tarot') {
          return (
            <TarotFlow
              onComplete={handleDivinationComplete}
              onBack={handleBackToHome}
              useGesture={useGesture}
            />
          );
        } else if (divinationType === 'fortune') {
          return (
            <FortuneFlow
              onComplete={handleDivinationComplete}
              onBack={handleBackToHome}
              useGesture={useGesture}
            />
          );
        } else if (divinationType === 'shengbei') {
          return (
            <ShengbeiFlow
              onComplete={handleDivinationComplete}
              onBack={handleBackToHome}
              useGesture={useGesture}
            />
          );
        }
        return null;
      case 'result':
        return result ? (
          <ResultPage
            result={result}
            onRestart={handleRestart}
            onBackToHome={handleBackToHome}
          />
        ) : null;
      default:
        return <TechHomePage onSelectType={handleSelectType} />;
    }
  };

  return (
    <div className="min-h-screen mystical-bg text-[#c9a227]">
      {/* 背景装饰 */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden">
        {/* 星光 */}
        {[...Array(20)].map((_, i) => (
          <div
            key={i}
            className="absolute star-twinkle"
            style={{
              left: `${Math.random() * 100}%`,
              top: `${Math.random() * 100}%`,
              animationDelay: `${Math.random() * 2}s`,
              width: `${2 + Math.random() * 3}px`,
              height: `${2 + Math.random() * 3}px`,
              background: '#c9a227',
              borderRadius: '50%',
              opacity: 0.3 + Math.random() * 0.7
            }}
          />
        ))}

        {/* 神秘光晕 */}
        <div
          className="absolute top-1/4 left-1/4 w-96 h-96 rounded-full animate-glow-pulse"
          style={{
            background: 'radial-gradient(circle, rgba(45,27,78,0.3) 0%, transparent 70%)',
            filter: 'blur(60px)'
          }}
        />
        <div
          className="absolute bottom-1/4 right-1/4 w-80 h-80 rounded-full animate-glow-pulse"
          style={{
            background: 'radial-gradient(circle, rgba(139,26,26,0.2) 0%, transparent 70%)',
            filter: 'blur(50px)',
            animationDelay: '1s'
          }}
        />
      </div>

      {/* 主内容区 */}
      <main className="relative z-10 min-h-screen flex flex-col">
        {/* 顶部导航 */}
        {phase !== 'home' && (
          <header className="py-4 px-4 flex items-center justify-between">
            <button
              onClick={handleBackToHome}
              className="text-[#9a8f7a] hover:text-[#c9a227] transition-colors text-sm flex items-center gap-1"
            >
              ← 返回
            </button>
        <h1 className="text-lg font-serif text-glow-gold">
            {phase === 'divination' && '进行占卜'}
            {phase === 'result' && '占卜结果'}
          </h1>
            <div className="w-12" />
          </header>
        )}

        {/* 阶段内容 */}
        <div className="flex-1 flex items-center justify-center px-4 py-4">
          {renderPhase()}
        </div>

        {/* 底部装饰 */}
        <footer className="py-4 text-center text-sm text-[#9a8f7a] opacity-60">
          <p>心诚则灵 · 喵星人指引</p>
        </footer>
      </main>
    </div>
  );
}
