import { useState, useEffect, useRef, useCallback } from 'react';
import { Sparkles, Zap, Hand, MousePointer2 } from 'lucide-react';
import type { DivinationType } from '@/types';

interface TechHomePageProps {
  onSelectType: (type: DivinationType, useGesture: boolean) => void;
}

// 粒子背景组件
function ParticleBackground() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const animationRef = useRef<number | null>(null);
  const particlesRef = useRef<Array<{
    x: number;
    y: number;
    vx: number;
    vy: number;
    size: number;
    color: string;
    alpha: number;
  }>>([]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const resize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };
    resize();
    window.addEventListener('resize', resize);

    // 初始化粒子
    const initParticles = () => {
      particlesRef.current = [];
      const count = Math.floor((canvas.width * canvas.height) / 15000);
      for (let i = 0; i < count; i++) {
        particlesRef.current.push({
          x: Math.random() * canvas.width,
          y: Math.random() * canvas.height,
          vx: (Math.random() - 0.5) * 0.5,
          vy: (Math.random() - 0.5) * 0.5,
          size: Math.random() * 2 + 1,
          color: Math.random() > 0.5 ? '#00d4ff' : '#ff00ff',
          alpha: Math.random() * 0.5 + 0.3
        });
      }
    };
    initParticles();

    // 动画循环
    const animate = () => {
      ctx.fillStyle = 'rgba(10, 10, 30, 0.1)';
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      particlesRef.current.forEach((p, i) => {
        p.x += p.vx;
        p.y += p.vy;

        if (p.x < 0) p.x = canvas.width;
        if (p.x > canvas.width) p.x = 0;
        if (p.y < 0) p.y = canvas.height;
        if (p.y > canvas.height) p.y = 0;

        // 绘制粒子
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fillStyle = p.color;
        ctx.globalAlpha = p.alpha;
        ctx.fill();
        ctx.globalAlpha = 1;

        // 绘制连线
        particlesRef.current.slice(i + 1).forEach((p2) => {
          const dx = p.x - p2.x;
          const dy = p.y - p2.y;
          const dist = Math.sqrt(dx * dx + dy * dy);
          if (dist < 100) {
            ctx.beginPath();
            ctx.moveTo(p.x, p.y);
            ctx.lineTo(p2.x, p2.y);
            ctx.strokeStyle = `rgba(0, 212, 255, ${0.1 * (1 - dist / 100)})`;
            ctx.lineWidth = 0.5;
            ctx.stroke();
          }
        });
      });

      animationRef.current = requestAnimationFrame(animate);
    };
    animate();

    return () => {
      window.removeEventListener('resize', resize);
      if (animationRef.current) cancelAnimationFrame(animationRef.current);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      className="fixed inset-0 z-0"
      style={{ background: 'linear-gradient(180deg, #0a0a1a 0%, #1a1a3a 50%, #0a0a1a 100%)' }}
    />
  );
}

// 扫描线效果
function Scanlines() {
  return (
    <div 
      className="fixed inset-0 z-[1] pointer-events-none opacity-20"
      style={{
        background: 'repeating-linear-gradient(0deg, transparent, transparent 2px, rgba(0,212,255,0.03) 2px, rgba(0,212,255,0.03) 4px)'
      }}
    />
  );
}

// 发光圆环装饰
function GlowingRings() {
  return (
    <div className="fixed inset-0 z-0 pointer-events-none overflow-hidden">
      <div 
        className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] rounded-full animate-spin"
        style={{
          border: '1px solid rgba(0,212,255,0.1)',
          animationDuration: '20s'
        }}
      />
      <div 
        className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] rounded-full animate-spin"
        style={{
          border: '1px solid rgba(255,0,255,0.1)',
          animationDuration: '15s',
          animationDirection: 'reverse'
        }}
      />
      <div 
        className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[400px] h-[400px] rounded-full animate-spin"
        style={{
          border: '1px solid rgba(0,212,255,0.15)',
          animationDuration: '10s'
        }}
      />
    </div>
  );
}

// 主组件
export function TechHomePage({ onSelectType }: TechHomePageProps) {
  const [selectedMode, setSelectedMode] = useState<'gesture' | 'mouse' | null>(null);
  const [glitchText, setGlitchText] = useState(false);

  useEffect(() => {
    const interval = setInterval(() => {
      setGlitchText(true);
      setTimeout(() => setGlitchText(false), 200);
    }, 5000);
    return () => clearInterval(interval);
  }, []);

  const handleStart = useCallback((mode: 'gesture' | 'mouse') => {
    setSelectedMode(mode);
    setTimeout(() => {
      onSelectType('tarot', mode === 'gesture');
    }, 800);
  }, [onSelectType]);

  return (
    <div className="relative min-h-screen flex items-center justify-center overflow-hidden">
      <ParticleBackground />
      <Scanlines />
      <GlowingRings />

      {/* 主内容 */}
      <div className="relative z-10 w-full max-w-4xl mx-auto px-6 py-12">
        {/* 标题区域 */}
        <div className="text-center mb-16">
          {/* 顶部装饰 */}
          <div className="flex items-center justify-center gap-4 mb-6">
            <div className="h-px w-20 bg-gradient-to-r from-transparent to-cyan-400" />
            <div className="w-2 h-2 rounded-full bg-cyan-400 animate-pulse" />
            <div className="h-px w-20 bg-gradient-to-l from-transparent to-cyan-400" />
          </div>

          {/* 主标题 */}
          <h1 
            className={`text-5xl md:text-7xl font-bold mb-4 tracking-wider ${glitchText ? 'animate-pulse' : ''}`}
            style={{
              fontFamily: "'Orbitron', monospace",
              background: 'linear-gradient(135deg, #00d4ff 0%, #ff00ff 50%, #00d4ff 100%)',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
              backgroundClip: 'text',
              textShadow: glitchText ? '2px 0 #ff00ff, -2px 0 #00d4ff' : '0 0 40px rgba(0,212,255,0.5)'
            }}
          >
            CYBER TAROT
          </h1>

          {/* 副标题 */}
          <p 
            className="text-lg md:text-xl mb-2 tracking-[0.3em] uppercase"
            style={{ 
              fontFamily: "'Rajdhani', sans-serif",
              color: '#00d4ff',
              textShadow: '0 0 20px rgba(0,212,255,0.5)'
            }}
          >
            赛博塔罗占卜系统
          </p>

          {/* 描述 */}
          <p className="text-sm text-cyan-300/60 max-w-md mx-auto">
            通过AI手势识别技术，体验未来感十足的塔罗占卜
          </p>

          {/* 底部装饰 */}
          <div className="flex items-center justify-center gap-4 mt-6">
            <div className="h-px w-16 bg-gradient-to-r from-transparent to-fuchsia-400" />
            <Sparkles className="w-4 h-4 text-fuchsia-400" />
            <div className="h-px w-16 bg-gradient-to-l from-transparent to-fuchsia-400" />
          </div>
        </div>

        {/* 模式选择卡片 */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 max-w-2xl mx-auto">
          {/* 手势占卜 */}
          <button
            onClick={() => handleStart('gesture')}
            disabled={selectedMode !== null}
            className={`group relative p-8 rounded-2xl border transition-all duration-500 ${
              selectedMode === 'gesture' ? 'scale-95 opacity-50' : 'hover:scale-105'
            }`}
            style={{
              borderColor: 'rgba(0,212,255,0.3)',
              background: 'rgba(10,20,40,0.6)',
              boxShadow: '0 0 30px rgba(0,212,255,0.1), inset 0 0 30px rgba(0,212,255,0.05)'
            }}
          >
            {/* 发光边框 */}
            <div 
              className="absolute inset-0 rounded-2xl opacity-0 group-hover:opacity-100 transition-opacity duration-500"
              style={{
                boxShadow: 'inset 0 0 20px rgba(0,212,255,0.3), 0 0 40px rgba(0,212,255,0.2)'
              }}
            />

            {/* 图标 */}
            <div className="relative mb-6">
              <div 
                className="w-20 h-20 mx-auto rounded-2xl flex items-center justify-center text-4xl transition-transform duration-300 group-hover:scale-110"
                style={{
                  background: 'linear-gradient(135deg, rgba(0,212,255,0.2), rgba(0,212,255,0.05))',
                  border: '1px solid rgba(0,212,255,0.3)',
                  boxShadow: '0 0 30px rgba(0,212,255,0.2)'
                }}
              >
                <Hand className="w-10 h-10 text-cyan-400" />
              </div>
              {/* 脉冲动画 */}
              <div 
                className="absolute inset-0 rounded-2xl animate-ping opacity-20"
                style={{
                  background: 'rgba(0,212,255,0.3)'
                }}
              />
            </div>

            {/* 文字 */}
            <h3 
              className="text-xl font-bold mb-2"
              style={{ 
                fontFamily: "'Orbitron', monospace",
                color: '#00d4ff'
              }}
            >
              手势占卜
            </h3>
            <p className="text-sm text-cyan-300/60">
              通过摄像头识别手势进行交互
            </p>

            {/* 特性标签 */}
            <div className="flex flex-wrap justify-center gap-2 mt-4">
              {['AI识别', '沉浸式', '未来感'].map((tag) => (
                <span 
                  key={tag}
                  className="px-3 py-1 text-xs rounded-full border border-cyan-400/30 text-cyan-400"
                >
                  {tag}
                </span>
              ))}
            </div>
          </button>

          {/* 鼠标占卜 */}
          <button
            onClick={() => handleStart('mouse')}
            disabled={selectedMode !== null}
            className={`group relative p-8 rounded-2xl border transition-all duration-500 ${
              selectedMode === 'mouse' ? 'scale-95 opacity-50' : 'hover:scale-105'
            }`}
            style={{
              borderColor: 'rgba(255,0,255,0.3)',
              background: 'rgba(40,10,40,0.6)',
              boxShadow: '0 0 30px rgba(255,0,255,0.1), inset 0 0 30px rgba(255,0,255,0.05)'
            }}
          >
            {/* 发光边框 */}
            <div 
              className="absolute inset-0 rounded-2xl opacity-0 group-hover:opacity-100 transition-opacity duration-500"
              style={{
                boxShadow: 'inset 0 0 20px rgba(255,0,255,0.3), 0 0 40px rgba(255,0,255,0.2)'
              }}
            />

            {/* 图标 */}
            <div className="relative mb-6">
              <div 
                className="w-20 h-20 mx-auto rounded-2xl flex items-center justify-center text-4xl transition-transform duration-300 group-hover:scale-110"
                style={{
                  background: 'linear-gradient(135deg, rgba(255,0,255,0.2), rgba(255,0,255,0.05))',
                  border: '1px solid rgba(255,0,255,0.3)',
                  boxShadow: '0 0 30px rgba(255,0,255,0.2)'
                }}
              >
                <MousePointer2 className="w-10 h-10 text-fuchsia-400" />
              </div>
            </div>

            {/* 文字 */}
            <h3 
              className="text-xl font-bold mb-2"
              style={{ 
                fontFamily: "'Orbitron', monospace",
                color: '#ff00ff'
              }}
            >
              鼠标占卜
            </h3>
            <p className="text-sm text-fuchsia-300/60">
              使用鼠标点击进行传统占卜
            </p>

            {/* 特性标签 */}
            <div className="flex flex-wrap justify-center gap-2 mt-4">
              {['经典', '便捷', '快速'].map((tag) => (
                <span 
                  key={tag}
                  className="px-3 py-1 text-xs rounded-full border border-fuchsia-400/30 text-fuchsia-400"
                >
                  {tag}
                </span>
              ))}
            </div>
          </button>
        </div>

        {/* 底部信息 */}
        <div className="text-center mt-12">
          <div className="flex items-center justify-center gap-2 text-xs text-cyan-400/40">
            <Zap className="w-3 h-3" />
            <span>Powered by AI Gesture Recognition</span>
            <Zap className="w-3 h-3" />
          </div>
        </div>
      </div>

      {/* 角落装饰 */}
      <div className="fixed top-4 left-4 z-20 text-xs text-cyan-400/30" style={{ fontFamily: "'Share Tech Mono', monospace" }}>
        <div>SYS.VER.2.0.78</div>
        <div>CARDS.LOADED</div>
      </div>
      <div className="fixed top-4 right-4 z-20 text-xs text-cyan-400/30" style={{ fontFamily: "'Share Tech Mono', monospace" }}>
        <div>STATUS: ONLINE</div>
        <div>CAM: READY</div>
      </div>
      <div className="fixed bottom-4 left-4 z-20 text-xs text-fuchsia-400/30" style={{ fontFamily: "'Share Tech Mono', monospace" }}>
        <div>LAT: 23.5°N</div>
        <div>ENERGY: 100%</div>
      </div>
      <div className="fixed bottom-4 right-4 z-20 text-xs text-fuchsia-400/30" style={{ fontFamily: "'Share Tech Mono', monospace" }}>
        <div>TEMP: 23°C</div>
        <div>HUM: 45%</div>
      </div>
    </div>
  );
}
