import { useState, useEffect, useCallback, useRef } from 'react';
import { cardBackImage } from '@/data/tarotCards';
import { CameraPreview } from './CameraPreview';
import type { GestureResult } from '@/utils/gestureDetection';
import type { HandData } from '@/hooks/useHandTracking';

interface ShufflingDeckProps {
  onComplete: () => void;
}

// 宇宙漩涡背景组件
function CosmicVortex({ intensity }: { intensity: number }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const animationRef = useRef<number | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const resize = () => {
      canvas.width = canvas.offsetWidth * window.devicePixelRatio;
      canvas.height = canvas.offsetHeight * window.devicePixelRatio;
      ctx.scale(window.devicePixelRatio, window.devicePixelRatio);
    };
    resize();
    window.addEventListener('resize', resize);

    let time = 0;
    const particles: Array<{
      angle: number;
      radius: number;
      speed: number;
      size: number;
      color: string;
      alpha: number;
    }> = [];

    // 初始化漩涡粒子
    for (let i = 0; i < 80; i++) {
      particles.push({
        angle: (Math.PI * 2 * i) / 80 + Math.random() * 0.5,
        radius: 50 + Math.random() * 150,
        speed: 0.02 + Math.random() * 0.03,
        size: 1 + Math.random() * 3,
        color: Math.random() > 0.5 ? '#00d4ff' : '#ff00ff',
        alpha: 0.3 + Math.random() * 0.5,
      });
    }

    const animate = () => {
      const width = canvas.offsetWidth;
      const height = canvas.offsetHeight;
      const centerX = width / 2;
      const centerY = height / 2;

      ctx.fillStyle = 'rgba(10, 10, 30, 0.15)';
      ctx.fillRect(0, 0, width, height);

      time += 0.016;

      // 绘制漩涡
      particles.forEach((p, i) => {
        p.angle += p.speed * (1 + intensity * 2);
        p.radius = Math.max(30, p.radius - 0.3);
        if (p.radius < 40) p.radius = 200 + Math.random() * 50;

        const x = centerX + Math.cos(p.angle) * p.radius;
        const y = centerY + Math.sin(p.angle) * p.radius * 0.6;

        // 绘制粒子
        ctx.beginPath();
        ctx.arc(x, y, p.size * (1 + intensity), 0, Math.PI * 2);
        ctx.fillStyle = p.color;
        ctx.globalAlpha = p.alpha * (0.5 + intensity * 0.5);
        ctx.fill();

        // 绘制拖尾
        const tailX = centerX + Math.cos(p.angle - 0.2) * (p.radius - 10);
        const tailY = centerY + Math.sin(p.angle - 0.2) * (p.radius - 10) * 0.6;
        ctx.beginPath();
        ctx.moveTo(x, y);
        ctx.lineTo(tailX, tailY);
        ctx.strokeStyle = p.color;
        ctx.globalAlpha = p.alpha * 0.3 * (1 + intensity);
        ctx.lineWidth = p.size * 0.5;
        ctx.stroke();
      });

      // 绘制中心发光
      const gradient = ctx.createRadialGradient(centerX, centerY, 0, centerX, centerY, 100);
      gradient.addColorStop(0, `rgba(0, 212, 255, ${0.3 + intensity * 0.4})`);
      gradient.addColorStop(0.5, `rgba(255, 0, 255, ${0.2 + intensity * 0.3})`);
      gradient.addColorStop(1, 'transparent');
      ctx.fillStyle = gradient;
      ctx.globalAlpha = 1;
      ctx.fillRect(0, 0, width, height);

      // 星云扭曲效果
      if (intensity > 0.3) {
        ctx.save();
        ctx.translate(centerX, centerY);
        ctx.rotate(time * 0.5);
        for (let i = 0; i < 6; i++) {
          ctx.rotate(Math.PI / 3);
          ctx.beginPath();
          ctx.moveTo(0, 0);
          ctx.quadraticCurveTo(50, -30, 100, 0);
          ctx.quadraticCurveTo(50, 30, 0, 0);
          ctx.fillStyle = `rgba(0, 212, 255, ${0.05 * intensity})`;
          ctx.fill();
        }
        ctx.restore();
      }

      ctx.globalAlpha = 1;
      animationRef.current = requestAnimationFrame(animate);
    };

    animate();

    return () => {
      window.removeEventListener('resize', resize);
      if (animationRef.current) cancelAnimationFrame(animationRef.current);
    };
  }, [intensity]);

  return (
    <canvas
      ref={canvasRef}
      className="absolute inset-0 w-full h-full pointer-events-none"
      style={{ opacity: 0.6 + intensity * 0.4 }}
    />
  );
}

// 震动漂浮的牌堆组件
function FloatingDeck({ intensity }: { intensity: number }) {
  const [shakeOffset, setShakeOffset] = useState({ x: 0, y: 0, rotate: 0 });
  const [floatingCards, setFloatingCards] = useState<Array<{
    id: number;
    x: number;
    y: number;
    rotate: number;
    scale: number;
    opacity: number;
    vx: number;
    vy: number;
    vr: number;
  }>>([]);

  // 震动效果
  useEffect(() => {
    if (intensity < 0.1) {
      setShakeOffset({ x: 0, y: 0, rotate: 0 });
      return;
    }

    const interval = setInterval(() => {
      setShakeOffset({
        x: (Math.random() - 0.5) * 8 * intensity,
        y: (Math.random() - 0.5) * 6 * intensity,
        rotate: (Math.random() - 0.5) * 4 * intensity,
      });
    }, 50);

    return () => clearInterval(interval);
  }, [intensity]);

  // 生成飘散的卡牌
  useEffect(() => {
    if (intensity < 0.3) {
      setFloatingCards([]);
      return;
    }

    const interval = setInterval(() => {
      if (floatingCards.length < 12) {
        const angle = Math.random() * Math.PI * 2;
        const speed = 3 + Math.random() * 4;
        setFloatingCards(prev => [...prev, {
          id: Date.now() + Math.random(),
          x: 0,
          y: 0,
          rotate: Math.random() * 360,
          scale: 0.6 + Math.random() * 0.4,
          opacity: 1,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - 2,
          vr: (Math.random() - 0.5) * 15,
        }]);
      }
    }, 150);

    return () => clearInterval(interval);
  }, [intensity, floatingCards.length]);

  // 更新飘散卡牌位置
  useEffect(() => {
    if (floatingCards.length === 0) return;

    const interval = setInterval(() => {
      setFloatingCards(prev => prev
        .map(card => ({
          ...card,
          x: card.x + card.vx,
          y: card.y + card.vy,
          rotate: card.rotate + card.vr,
          opacity: card.opacity - 0.02,
          vy: card.vy + 0.15,
        }))
        .filter(card => card.opacity > 0)
      );
    }, 16);

    return () => clearInterval(interval);
  }, [floatingCards.length]);

  return (
    <div className="relative w-64 h-80 flex items-center justify-center">
      {/* 主牌堆 - 震动漂浮 */}
      <div
        className="relative transition-transform duration-75"
        style={{
          transform: `translate(${shakeOffset.x}px, ${shakeOffset.y}px) rotate(${shakeOffset.rotate}deg)`,
        }}
      >
        {/* 牌堆层叠 */}
        {[...Array(8)].map((_, i) => (
          <div
            key={i}
            className="absolute rounded-xl overflow-hidden shadow-2xl"
            style={{
              width: '140px',
              height: '220px',
              left: `${(i - 4) * 1.5 + (intensity > 0.2 ? (Math.random() - 0.5) * 6 : 0)}px`,
              top: `${(i - 4) * 1 + (intensity > 0.2 ? (Math.random() - 0.5) * 4 : 0)}px`,
              zIndex: 8 - i,
              transform: `rotate(${(i - 4) * 0.5 + (intensity > 0.2 ? (Math.random() - 0.5) * 3 : 0)}deg)`,
              transition: 'all 0.08s ease-out',
            }}
          >
            <img
              src={cardBackImage}
              alt="塔罗牌"
              className="w-full h-full object-cover"
            />
          </div>
        ))}

        {/* 顶层牌 */}
        <div
          className="relative rounded-xl overflow-hidden shadow-2xl"
          style={{
            width: '140px',
            height: '220px',
            boxShadow: intensity > 0.2
              ? '0 0 30px rgba(0, 212, 255, 0.6), 0 0 60px rgba(255, 0, 255, 0.4)'
              : '0 10px 40px rgba(0, 0, 0, 0.5)',
            transition: 'box-shadow 0.1s ease-out',
          }}
        >
          <img
            src={cardBackImage}
            alt="塔罗牌"
            className="w-full h-full object-cover"
          />
          {/* 能量光效 */}
          {intensity > 0.1 && (
            <div
              className="absolute inset-0"
              style={{
                background: `linear-gradient(135deg, rgba(0, 212, 255, ${0.2 * intensity}) 0%, transparent 50%, rgba(255, 0, 255, ${0.2 * intensity}) 100%)`,
                animation: 'shimmer 0.5s ease-in-out infinite alternate',
              }}
            />
          )}
        </div>
      </div>

      {/* 旋转散开的卡牌 */}
      {floatingCards.map(card => (
        <div
          key={card.id}
          className="absolute rounded-lg overflow-hidden pointer-events-none"
          style={{
            width: `${100 * card.scale}px`,
            height: `${157 * card.scale}px`,
            left: '50%',
            top: '50%',
            marginLeft: `${-50 * card.scale}px`,
            marginTop: `${-78 * card.scale}px`,
            transform: `translate(${card.x}px, ${card.y}px) rotate(${card.rotate}deg)`,
            opacity: card.opacity,
            zIndex: 20,
            boxShadow: '0 4px 20px rgba(0, 212, 255, 0.4)',
          }}
        >
          <img
            src={cardBackImage}
            alt=""
            className="w-full h-full object-cover"
          />
        </div>
      ))}
    </div>
  );
}

export function ShufflingDeck({ onComplete }: ShufflingDeckProps) {
  const [progress, setProgress] = useState(0);
  const [isComplete, setIsComplete] = useState(false);
  const [gestureIntensity, setGestureIntensity] = useState(0);
  const [lastGestureTime, setLastGestureTime] = useState(0);
  const [burstPhase, setBurstPhase] = useState<'none' | 'flash' | 'scatter'>('none');
  const progressRef = useRef(0);

  // 手势检测回调
  const handleGestureDetected = useCallback((gesture: GestureResult, hands: HandData[]) => {
    const now = Date.now();

    if (gesture.type === 'shuffling' && gesture.confidence > 0.3) {
      setLastGestureTime(now);
      setGestureIntensity(Math.min(1, gesture.confidence));

      // 增加进度
      const increment = Math.max(12, gesture.confidence * 25);
      const newProgress = Math.min(progressRef.current + increment, 100);
      progressRef.current = newProgress;
      setProgress(newProgress);

      if (newProgress >= 100 && !isComplete) {
        setIsComplete(true);
        // Burst: flash (0.3s) → scatter (0.5s) → transition
        setBurstPhase('flash');
        setTimeout(() => setBurstPhase('scatter'), 300);
        setTimeout(() => onComplete(), 800);
      }
    }
  }, [isComplete, onComplete]);

  // 手势强度衰减
  useEffect(() => {
    const interval = setInterval(() => {
      const now = Date.now();
      if (now - lastGestureTime > 200) {
        setGestureIntensity(prev => Math.max(0, prev - 0.15));
      }
    }, 50);

    return () => clearInterval(interval);
  }, [lastGestureTime]);

  return (
    <div className="flex flex-col items-center justify-center gap-6 relative">
      {/* 宇宙漩涡背景 */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none" style={{ zIndex: 0 }}>
        <CosmicVortex intensity={gestureIntensity} />
      </div>

      {/* Burst flash overlay */}
      {burstPhase !== 'none' && (
        <div className="absolute inset-0 z-50 pointer-events-none flex items-center justify-center">
          <div
            className="rounded-full"
            style={{
              width: '300px', height: '300px',
              background: 'radial-gradient(circle, rgba(255, 255, 255, 0.9) 0%, rgba(255, 215, 0, 0.4) 40%, transparent 70%)',
              animation: burstPhase === 'flash' ? 'flashBurst 0.3s ease-out forwards' : 'none',
            }}
          />
          {/* Scattered card trails */}
          {burstPhase === 'scatter' && (
            <>
              {[...Array(12)].map((_, i) => {
                const angle = (i / 12) * Math.PI * 2;
                const dist = 120 + Math.random() * 180;
                return (
                  <div
                    key={i}
                    className="absolute rounded-lg"
                    style={{
                      width: '60px', height: '94px',
                      background: 'linear-gradient(135deg, #d4af37, #f5c842)',
                      opacity: 0,
                      animation: 'cardScatterOut 0.5s ease-out forwards',
                      animationDelay: `${i * 0.03}s`,
                      '--sx': `${Math.cos(angle) * dist}px`,
                      '--sy': `${Math.sin(angle) * dist - 50}px`,
                      '--sr': `${(Math.random() - 0.5) * 180}deg`,
                    } as React.CSSProperties}
                  />
                );
              })}
            </>
          )}
        </div>
      )}

      {/* 摄像头预览 */}
      <div className="z-10">
        <CameraPreview
          onGestureDetected={handleGestureDetected}
          enabled={true}
          showPreview={true}
          gestureHint="双手交替搓动洗牌"
        />
      </div>

      {/* 洗牌动画区域 */}
      <div className="relative z-10 w-80 h-96 flex items-center justify-center">
        <FloatingDeck intensity={gestureIntensity} />
      </div>

      {/* 猫咪引导语 */}
      <div className="cat-dialogue max-w-md text-center z-10">
        <p className="text-lg leading-relaxed">
          {!isComplete ? (
            <>
              <span className="text-glow-gold">「</span>
              喵~ 用双手交替搓动牌堆，让能量流动起来...
              <span className="text-glow-gold">」</span>
            </>
          ) : (
            <>
              <span className="text-glow-gold">「</span>
              牌已洗好，准备切牌吧！
              <span className="text-glow-gold">」</span>
            </>
          )}
        </p>
        <p className="text-sm text-[#9a8f7a] mt-2">
          手势提示：双手像洗牌一样交替搓动
        </p>
      </div>

      {/* 进度指示 */}
      <div className="w-64 z-10">
        <div className="flex justify-between text-sm mb-2 text-[#9a8f7a]">
          <span>洗牌进度</span>
          <span className="font-mono">{Math.floor(progress)}%</span>
        </div>
        <div className="h-2 bg-[#1a1a1a] rounded-full overflow-hidden">
          <div
            className="h-full transition-all duration-100"
            style={{
              width: `${progress}%`,
              background: 'linear-gradient(90deg, #00d4ff, #ff00ff, #00d4ff)',
              boxShadow: '0 0 10px rgba(0, 212, 255, 0.5)',
            }}
          />
        </div>
      </div>

      {/* 能量指示器 */}
      <div className="flex items-center gap-2 z-10">
        <div
          className="w-3 h-3 rounded-full transition-all duration-100"
          style={{
            background: gestureIntensity > 0.3 ? '#00d4ff' : '#9a8f7a',
            transform: `scale(${1 + gestureIntensity * 0.5})`,
            boxShadow: gestureIntensity > 0.3
              ? `0 0 ${10 + gestureIntensity * 20}px rgba(0, 212, 255, ${0.5 + gestureIntensity * 0.5})`
              : 'none',
          }}
        />
        <span className="text-xs text-[#9a8f7a] font-mono">
          {gestureIntensity > 0.3 ? 'ENERGY FLOWING' : 'WAITING...'}
        </span>
      </div>

      {/* 手动测试按钮 */}
      <button
        className="z-10 px-4 py-2 bg-cyan-500/20 border border-cyan-500 text-cyan-400 rounded hover:bg-cyan-500/30"
        onClick={() => {
          // 模拟洗牌手势
          const mockGesture = { type: 'shuffling' as const, confidence: 0.8, handIndex: -1 };
          const mockHands: HandData[] = [];
          handleGestureDetected(mockGesture, mockHands);
        }}
      >
        手动测试洗牌
      </button>
    </div>
  );
}
