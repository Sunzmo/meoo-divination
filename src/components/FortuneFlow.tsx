import { useState, useEffect, useCallback, useRef } from 'react';
import { CameraPreview } from './CameraPreview';
import { CatGuide } from './CatGuide';
import { drawFortuneStick, type FortuneStick } from '@/data/fortuneSticks';
import type { DivinationResult } from '@/types';
import type { GestureResult } from '@/utils/gestureDetection';
import type { HandData } from '@/hooks/useHandTracking';

interface FortuneFlowProps {
  onComplete: (result: DivinationResult) => void;
  onBack: () => void;
  useGesture?: boolean;
}

type FortunePhase = 'praying' | 'shaking' | 'catching' | 'revealing' | 'interpreting';

export function FortuneFlow({ onComplete, onBack, useGesture = true }: FortuneFlowProps) {
  const [phase, setPhase] = useState<FortunePhase>('praying');
  const [question, setQuestion] = useState('');
  const [stick, setStick] = useState<FortuneStick | null>(null);
  const [shakeProgress, setShakeProgress] = useState(0);
  const [isShaking, setIsShaking] = useState(false);
  const [caught, setCaught] = useState(false);
  const [interpretation, setInterpretation] = useState('');
  const [detectedHands, setDetectedHands] = useState(0);

  const shakeIntervalRef = useRef<NodeJS.Timeout | null>(null);

  // 手势检测 - 检测双手合十
  const handleGestureDetected = useCallback((gesture: GestureResult, hands: HandData[]) => {
    setDetectedHands(hands.length);

    // 祈祷阶段：检测双手（合十）
    if (phase === 'praying' && hands.length >= 2) {
      // 双手靠近视为合十
      if (hands.length >= 2) {
        setTimeout(() => {
          setPhase('shaking');
          startShaking();
        }, 1500);
      }
    }

    // 摇签阶段：检测单手摇晃动作
    if (phase === 'shaking' && hands.length >= 1 && !isShaking) {
      setIsShaking(true);
    }

    // 接签阶段：检测伸手动作（手掌张开）
    if (phase === 'catching' && gesture.type === 'palm_up' && !caught) {
      setCaught(true);
      setTimeout(() => {
        setPhase('revealing');
      }, 1000);
    }
  }, [phase, isShaking, caught]);

  // 开始摇签动画
  const startShaking = () => {
    setIsShaking(true);
    let progress = 0;
    shakeIntervalRef.current = setInterval(() => {
      progress += 2;
      setShakeProgress(progress);
      if (progress >= 100) {
        if (shakeIntervalRef.current) {
          clearInterval(shakeIntervalRef.current);
        }
        // 摇签完成，抽取签
        const drawnStick = drawFortuneStick();
        setStick(drawnStick);
        setPhase('catching');
      }
    }, 100);
  };

  // 清理定时器
  useEffect(() => {
    return () => {
      if (shakeIntervalRef.current) {
        clearInterval(shakeIntervalRef.current);
      }
    };
  }, []);

  // 生成解读
  useEffect(() => {
    if (phase === 'revealing' && stick) {
      setTimeout(() => {
        const interp = generateFortuneInterpretation(stick, question);
        setInterpretation(interp);
        setPhase('interpreting');

        // 完成
        const result: DivinationResult = {
          type: 'fortune',
          question,
          interpretation: interp,
          timestamp: Date.now(),
          fortuneStick: {
            number: stick.number,
            poem: stick.poem,
            meaning: stick.meaning
          }
        };
        onComplete(result);
      }, 2000);
    }
  }, [phase, stick, question, onComplete]);

  // 生成签文解读
  const generateFortuneInterpretation = (stick: FortuneStick, question: string): string => {
    return `关于你的问题「${question}」，观音菩萨给出第${stick.number}签：

【${stick.title}】

签诗：
${stick.poem}

签意：
${stick.meaning}

此签为${stick.fortune}之签，${getFortuneAdvice(stick.fortune)}

愿菩萨保佑，心想事成。喵～✨`;
  };

  const getFortuneAdvice = (fortune: string): string => {
    switch (fortune) {
      case '上上':
        return '凡事大吉大利，贵人相助，前途无量。';
      case '上吉':
        return '诸事顺遂，心想事成，宜把握时机。';
      case '中吉':
        return '虽有波折，终能如愿，宜耐心等待。';
      case '中平':
        return '吉凶参半，宜守不宜攻，谨慎为上。';
      case '下下':
        return '目前多阻碍，宜守旧，静待时机。';
      default:
        return '顺其自然，随遇而安。';
    }
  };

  // 渲染各阶段
  const renderPhase = () => {
    switch (phase) {
      case 'praying':
        return (
          <div className="text-center">
            <div className="mb-8">
              <div className="text-6xl mb-4">🙏</div>
              <h3 className="text-2xl font-serif text-glow-gold mb-4">诚心祈祷</h3>
              <p className="text-[#9a8f7a] mb-6">喵～请先合掌，在心中默念你的问题</p>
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

            {/* 摄像头预览 */}
            <div className="flex justify-center mb-6">
              <CameraPreview
                onGestureDetected={handleGestureDetected}
                enabled={true}
                showPreview={true}
                gestureHint="双手合十祈祷"
              />
            </div>

            <p className="text-sm text-[#9a8f7a]">
              {detectedHands >= 2 ? '检测到双手，准备摇签...' : '请双手合十，诚心祈祷'}
            </p>
          </div>
        );

      case 'shaking':
        return (
          <div className="text-center">
            <div className="mb-8">
              <div className="text-6xl mb-4 animate-bounce">🎋</div>
              <h3 className="text-2xl font-serif text-glow-gold mb-4">摇签筒</h3>
              <p className="text-[#9a8f7a]">喵～轻轻摇晃签筒，心诚则灵哦～</p>
            </div>

            {/* 签筒动画 */}
            <div className="relative w-32 h-48 mx-auto mb-8">
              <div
                className={`absolute inset-0 rounded-2xl border-4 border-[#8b4513] bg-gradient-to-b from-[#d2691e] to-[#8b4513] ${
                  isShaking ? 'animate-shake' : ''
                }`}
              >
                {/* 签筒纹理 */}
                <div className="absolute inset-2 border border-[#f5f0e1]/20 rounded-xl" />
                <div className="absolute top-4 left-0 right-0 text-center">
                  <span className="text-[#f5f0e1] font-serif text-lg">签筒</span>
                </div>
              </div>

              {/* 签支 */}
              {shakeProgress > 30 && (
                <div className="absolute -top-4 left-1/2 -translate-x-1/2 w-2 h-16 bg-[#f5f0e1] rounded-full animate-pulse" />
              )}
            </div>

            {/* 进度条 */}
            <div className="w-64 mx-auto mb-4">
              <div className="h-2 bg-[#1a1a1a] rounded-full overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-[#c9a227] to-[#d4b43a] transition-all duration-100"
                  style={{ width: `${shakeProgress}%` }}
                />
              </div>
              <p className="text-xs text-[#9a8f7a] mt-2">{shakeProgress}%</p>
            </div>

            {/* 摄像头 */}
            <div className="flex justify-center">
              <CameraPreview
                onGestureDetected={handleGestureDetected}
                enabled={true}
                showPreview={true}
                gestureHint="摇晃签筒"
              />
            </div>
          </div>
        );

      case 'catching':
        return (
          <div className="text-center">
            <div className="mb-8">
              <div className="text-6xl mb-4">✋</div>
              <h3 className="text-2xl font-serif text-glow-gold mb-4">接签</h3>
              <p className="text-[#9a8f7a]">喵～伸出手，接住你的签吧！</p>
            </div>

            {/* 落下的签 */}
            <div className={`relative mb-8 transition-all duration-1000 ${caught ? 'opacity-0' : 'animate-fall'}`}>
              <div className="w-8 h-32 mx-auto bg-[#f5f0e1] rounded-lg border-2 border-[#c9a227] flex items-center justify-center">
                <span className="text-[#8b4513] font-serif text-2xl">?</span>
              </div>
            </div>

            {/* 摄像头 */}
            <div className="flex justify-center">
              <CameraPreview
                onGestureDetected={handleGestureDetected}
                enabled={true}
                showPreview={true}
                gestureHint="伸手接签"
              />
            </div>
          </div>
        );

      case 'revealing':
      case 'interpreting':
        return (
          <div className="text-center max-w-md mx-auto">
            {stick && (
              <>
                <div className="mb-6">
                  <div className="text-5xl mb-4">📜</div>
                  <h3 className="text-2xl font-serif text-glow-gold mb-2">
                    第{stick.number}签
                  </h3>
                  <p className="text-[#c9a227] text-lg">{stick.title}</p>
                  <span
                    className="inline-block mt-2 px-3 py-1 rounded-full text-sm"
                    style={{
                      backgroundColor: getFortuneColor(stick.fortune),
                      color: '#0a0a0a'
                    }}
                  >
                    {stick.fortune}
                  </span>
                </div>

                {/* 签诗 */}
                <div className="bg-[#1a1a1a]/60 border border-[#c9a227]/30 rounded-xl p-6 mb-6">
                  <p className="text-[#f5f0e1] font-serif text-lg leading-relaxed whitespace-pre-line">
                    {stick.poem}
                  </p>
                </div>

                {/* 解读 */}
                {interpretation && (
                  <div className="text-left">
                    <h4 className="text-[#c9a227] font-serif mb-2">签意解读</h4>
                    <p className="text-[#9a8f7a] text-sm leading-relaxed whitespace-pre-line">
                      {interpretation}
                    </p>
                  </div>
                )}
              </>
            )}
          </div>
        );
    }
  };

  const getFortuneColor = (fortune: string): string => {
    switch (fortune) {
      case '上上':
        return '#c9a227';
      case '上吉':
        return '#d4b43a';
      case '中吉':
        return '#9a8f7a';
      case '中平':
        return '#6b6b6b';
      case '下下':
        return '#8b1a1a';
      default:
        return '#9a8f7a';
    }
  };

  return (
    <div className="w-full max-w-2xl mx-auto">
      {/* 阶段指示 */}
      <div className="flex items-center justify-center gap-2 mb-6">
        {['praying', 'shaking', 'catching', 'revealing'].map((p, index) => {
          const phases: FortunePhase[] = ['praying', 'shaking', 'catching', 'revealing', 'interpreting'];
          const currentIndex = phases.indexOf(phase);
          const isActive = phases.indexOf(p as FortunePhase) === currentIndex;
          const isPast = phases.indexOf(p as FortunePhase) < currentIndex;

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
        phase={phase === 'praying' ? 'welcome' : phase === 'shaking' ? 'shuffling' : phase === 'catching' ? 'selecting' : 'result'}
      />

      {/* 阶段内容 */}
      <div className="flex-1 flex items-center justify-center py-8">
        {renderPhase()}
      </div>
    </div>
  );
}
