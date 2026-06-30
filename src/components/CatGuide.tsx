import { useState, useEffect, useRef, useCallback } from 'react';
import type { DivinationPhase } from '@/types';

interface CatGuideProps {
  phase: DivinationPhase;
}

const phaseDialogues: Record<DivinationPhase, { line1: string; line2: string }> = {
  welcome:       { line1: '正在重组量子牌阵…', line2: '能量波动检测中…' },
  question:      { line1: '神经网络已连接…', line2: '请输入你的问题…' },
  shuffling:     { line1: '正在重组量子牌阵…', line2: '能量波动检测中…' },
  cutting:       { line1: '牌序已重新排列…', line2: '概率云正在坍缩…' },
  selecting:     { line1: '牌阵已就绪', line2: '请选择你的命运之牌' },
  revealing:     { line1: '解密进行中…', line2: '命运的代码即将显现…' },
  interpreting:  { line1: '正在分析塔罗数据流…', line2: '模式识别启动…' },
  result:        { line1: '预测完成', line2: '未来由你编写，喵～' },
};

// Track overall online status
let globalOnline = true;

function CyberCatAvatar({ emotion: _emotion }: { emotion: string }) {
  const [online] = useState(() => globalOnline);
  const [breath, setBreath] = useState(1);

  // Breathing animation: scale 1.0 → 1.05 → 1.0, 3s cycle
  useEffect(() => {
    let start = Date.now();
    const interval = setInterval(() => {
      const elapsed = (Date.now() - start) % 3000;
      const phase = elapsed / 3000;
      const scale = 1 + 0.05 * Math.sin(phase * Math.PI * 2);
      setBreath(scale);
    }, 50);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="relative flex flex-col items-center gap-1.5">
      {/* Outer rotating dashed halo */}
      <div className="absolute -inset-1.5" style={{ zIndex: 0 }}>
        <svg width="76" height="76" viewBox="0 0 76 76" className="animate-spin" style={{ animationDuration: '2s' }}>
          <circle
            cx="38" cy="38" r="34"
            fill="none"
            stroke="#d4af37"
            strokeWidth="1.5"
            strokeDasharray="8 6"
            opacity="0.6"
          />
        </svg>
      </div>

      {/* Inner glow ring */}
      <div
        className="absolute inset-0 rounded-full"
        style={{
          boxShadow: '0 0 15px rgba(212, 175, 55, 0.4), inset 0 0 10px rgba(212, 175, 55, 0.15)',
          zIndex: 1,
        }}
      />

      {/* Cat avatar image — simple emoji fallback */}
      <div
        className="relative rounded-full flex items-center justify-center overflow-hidden"
        style={{
          width: '64px', height: '64px',
          border: '2px solid rgba(212, 175, 55, 0.6)',
          background: 'linear-gradient(135deg, #2a1f4e 0%, #1a1030 100%)',
          boxShadow: '0 0 20px rgba(212, 175, 55, 0.4), inset 0 0 15px rgba(212, 175, 55, 0.1)',
          transform: `scale(${breath})`,
          transition: 'transform 0.15s ease-out',
          zIndex: 2,
        }}
      >
        <span className="text-3xl" role="img" aria-label="cat">🐱</span>

        {/* AI badge */}
        <div
          className="absolute -top-0.5 -right-0.5 flex items-center justify-center rounded-full"
          style={{
            width: '18px', height: '18px',
            background: 'linear-gradient(135deg, #d4af37, #f5c842)',
            boxShadow: '0 0 8px rgba(212, 175, 55, 0.6)',
          }}
        >
          <span className="text-[8px] font-bold text-[#0a0a1a]">AI</span>
        </div>
      </div>

      {/* Status text */}
      <div className="flex items-center gap-1.5" style={{ zIndex: 3 }}>
        <div
          className="w-1.5 h-1.5 rounded-full"
          style={{
            background: online ? '#4ade80' : '#6b7280',
            boxShadow: online ? '0 0 6px rgba(74, 222, 128, 0.6)' : 'none',
          }}
        />
        <span className="text-[10px] tracking-wider whitespace-nowrap" style={{
          fontFamily: "'Rajdhani', sans-serif",
          color: online ? 'rgba(180, 220, 180, 0.9)' : 'rgba(150, 150, 150, 0.6)',
        }}>
          喵星人占卜师 · {online ? '在线' : '离线'}
        </span>
      </div>
    </div>
  );
}

// Status banner with typewriter + progress bar
function StatusBanner({ phase }: { phase: DivinationPhase }) {
  const dialogue = phaseDialogues[phase] || phaseDialogues.welcome;
  const [lineIndex, setLineIndex] = useState(0);
  const [displayText, setDisplayText] = useState('');
  const [progress, setProgress] = useState(0);
  const [bannerReady, setBannerReady] = useState(false);
  const intervalRef = useRef<NodeJS.Timeout | null>(null);
  const progressTimerRef = useRef<NodeJS.Timeout | null>(null);

  const lines = [dialogue.line1, dialogue.line2];

  // Rotate between two lines, 2s each
  useEffect(() => {
    let idx = 0;
    const rotate = () => {
      setLineIndex(idx % 2);
      idx++;
    };
    rotate();
    intervalRef.current = setInterval(rotate, 2000);
    return () => { if (intervalRef.current) clearInterval(intervalRef.current); };
  }, [dialogue.line1, dialogue.line2]);

  // Typewriter effect per line
  useEffect(() => {
    const text = lines[lineIndex];
    setDisplayText('');
    setBannerReady(false);
    let i = 0;
    const timer = setInterval(() => {
      if (i < text.length) {
        setDisplayText(text.slice(0, i + 1));
        i++;
      } else {
        clearInterval(timer);
        // If in selecting phase, mark ready
        if (phase === 'selecting') {
          setBannerReady(true);
        }
      }
    }, 40);
    return () => clearInterval(timer);
  }, [lineIndex, lines[lineIndex], phase]);

  // Progress bar: 0% → 100% over 5s, then reset
  useEffect(() => {
    setProgress(0);
    const start = Date.now();
    progressTimerRef.current = setInterval(() => {
      const elapsed = Date.now() - start;
      const pct = Math.min(100, (elapsed / 5000) * 100);
      setProgress(pct);
      if (pct >= 100 && phase === 'selecting') {
        setBannerReady(true);
      }
      if (pct >= 100) {
        clearInterval(progressTimerRef.current!);
      }
    }, 50);
    return () => { if (progressTimerRef.current) clearInterval(progressTimerRef.current); };
  }, [phase, lineIndex]);

  return (
    <div className="flex items-center gap-3 px-4 py-2" style={{
      background: 'rgba(10, 10, 30, 0.7)',
      backdropFilter: 'blur(8px)',
      WebkitBackdropFilter: 'blur(8px)',
      border: '1px solid rgba(180, 160, 100, 0.15)',
      borderRadius: '8px',
    }}>
      {/* Left: spinning gear icon */}
      <div className="flex-shrink-0" style={{ animation: 'spin 3s linear infinite' }}>
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke={bannerReady ? '#4ade80' : '#d4af37'} strokeWidth="1.5" opacity="0.8">
          <circle cx="12" cy="12" r="3" />
          <path d="M12 1v3M12 20v3M4.22 4.22l2.12 2.12M17.66 17.66l2.12 2.12M1 12h3M20 12h3M4.22 19.78l2.12-2.12M17.66 6.34l2.12-2.12" />
        </svg>
      </div>

      {/* Center: typewriter text */}
      <div className="flex-1 min-w-0">
        <p className="text-xs tracking-wider truncate" style={{
          fontFamily: "'Rajdhani', sans-serif",
          color: bannerReady ? '#4ade80' : '#d4af37',
          textShadow: bannerReady ? '0 0 8px rgba(74, 222, 128, 0.4)' : '0 0 8px rgba(212, 175, 55, 0.3)',
        }}>
          {bannerReady ? (
            <span className="flex items-center gap-1.5">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#4ade80" strokeWidth="2.5"><path d="M5 13l4 4L19 7"/></svg>
              牌阵已就绪 · 请选择你的命运之牌
            </span>
          ) : (
            <>
              {displayText}
              <span className="inline-block w-1.5 h-3.5 bg-[#d4af37]/60 ml-0.5 animate-pulse align-middle" />
            </>
          )}
        </p>
      </div>

      {/* Right: progress bar */}
      <div className="flex-shrink-0 flex items-center gap-1.5">
        <div className="w-16 h-1 rounded-full overflow-hidden" style={{ background: 'rgba(180, 160, 100, 0.15)' }}>
          <div
            className="h-full rounded-full transition-all duration-100"
            style={{
              width: `${progress}%`,
              background: bannerReady
                ? 'linear-gradient(90deg, #4ade80, #22c55e)'
                : 'linear-gradient(90deg, #d4af37, #f5c842)',
              boxShadow: bannerReady ? '0 0 6px rgba(74, 222, 128, 0.5)' : '0 0 6px rgba(212, 175, 55, 0.4)',
            }}
          />
        </div>
        <span className="text-[9px] font-mono w-7 text-right" style={{
          color: bannerReady ? '#4ade80' : 'rgba(180, 160, 100, 0.6)',
        }}>
          {Math.floor(progress)}%
        </span>
      </div>
    </div>
  );
}

export function CatGuide({ phase }: CatGuideProps) {
  const dialogue = phaseDialogues[phase] || phaseDialogues.welcome;

  return (
    <div className="flex items-center justify-between px-6 py-3">
      {/* Left: Cat Avatar */}
      <div className="flex-shrink-0">
        <CyberCatAvatar emotion="mysterious" />
      </div>

      {/* Center: Status Banner */}
      <div className="flex-1 mx-4 max-w-xl">
        <StatusBanner phase={phase} />
      </div>

      {/* Right: placeholder for symmetry */}
      <div className="w-[88px] flex-shrink-0" />
    </div>
  );
}
