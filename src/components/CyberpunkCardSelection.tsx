import { useState, useCallback, useRef, useEffect } from 'react';
import type { TarotCard, SpreadType } from '@/types';
import { majorArcana, getShuffledDeck } from '@/data/tarotCards';
import { CameraPreview } from './CameraPreview';
import type { GestureResult } from '@/utils/gestureDetection';
import type { HandData } from '@/hooks/useHandTracking';

interface CyberpunkCardSelectionProps {
  cards: TarotCard[];
  spreadType: SpreadType;
  onComplete: () => void;
  onCardsSelected: (selectedCards: TarotCard[]) => void;
  useGesture?: boolean;
}

// Floating golden particles
function MysticParticles() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const animRef = useRef<number | null>(null);
  const particlesRef = useRef<Array<{
    x: number; y: number; size: number; vx: number; vy: number;
    opacity: number; life: number; maxLife: number;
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

    const spawnParticle = () => {
      if (particlesRef.current.length < 80) {
        particlesRef.current.push({
          x: Math.random() * canvas.width,
          y: Math.random() * canvas.height * 0.7 + canvas.height * 0.15,
          size: Math.random() * 1.5 + 0.5,
          vx: (Math.random() - 0.5) * 0.3,
          vy: -(Math.random() * 0.5 + 0.1),
          opacity: Math.random() * 0.6 + 0.2,
          life: 0,
          maxLife: Math.random() * 200 + 100,
        });
      }
    };

    const animate = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      // Spawn new particles
      if (Math.random() < 0.3) spawnParticle();

      particlesRef.current = particlesRef.current.filter(p => {
        p.x += p.vx;
        p.y += p.vy;
        p.life++;
        const progress = p.life / p.maxLife;
        const alpha = p.opacity * (1 - progress);
        if (p.life >= p.maxLife || alpha <= 0) return false;

        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(255, 215, 0, ${alpha})`;
        ctx.shadowColor = 'rgba(255, 215, 0, 0.5)';
        ctx.shadowBlur = 4;
        ctx.fill();
        ctx.shadowBlur = 0;
        return true;
      });

      animRef.current = requestAnimationFrame(animate);
    };
    animate();

    return () => {
      window.removeEventListener('resize', resize);
      if (animRef.current) cancelAnimationFrame(animRef.current);
    };
  }, []);

  return <canvas ref={canvasRef} className="fixed inset-0 z-0 pointer-events-none" />;
}

// Typewriter effect hook
function useTypewriter(text: string, speed: number = 80, resetTrigger?: number) {
  const [displayedText, setDisplayedText] = useState('');
  const [isTyping, setIsTyping] = useState(false);

  useEffect(() => {
    setIsTyping(true);
    setDisplayedText('');
    let i = 0;
    const interval = setInterval(() => {
      setDisplayedText(text.slice(0, i + 1));
      i++;
      if (i >= text.length) {
        clearInterval(interval);
        setIsTyping(false);
      }
    }, speed);
    return () => clearInterval(interval);
  }, [text, speed, resetTrigger]);

  return { displayedText, isTyping };
}

// Main Component
export function CyberpunkCardSelection({
  cards: _cards, // ignored — we use Major Arcana only
  spreadType,
  onComplete,
  onCardsSelected,
  useGesture = true
}: CyberpunkCardSelectionProps) {
  // Use exactly 22 Major Arcana cards, shuffled
  const [cards] = useState<TarotCard[]>(() => getShuffledDeck().filter(c => c.arcana === 'major').slice(0, 22));
  const [selectedIndices, setSelectedIndices] = useState<number[]>([]);
  const [gestureHint, setGestureHint] = useState("张开手掌旋转牌轮，握拳停止，食指指向选择");
  const [hintTrigger, setHintTrigger] = useState(0);
  const { displayedText: typewriterHint } = useTypewriter(gestureHint, 50, hintTrigger);
  const [rotation, setRotation] = useState(0);
  const [isRotating, setIsRotating] = useState(false);
  const [pointedCardIndex, setPointedCardIndex] = useState<number | null>(null);
  const [currentGesture, setCurrentGesture] = useState(0);
  const [showIntro, setShowIntro] = useState(true);

  const containerRef = useRef<HTMLDivElement>(null);
  const rotationSpeedRef = useRef(0);
  const animationFrameRef = useRef<number | null>(null);
  const lastSelectTimeRef = useRef<number>(0);
  const hasAutoAdvancedRef = useRef(false);
  // Stable refs to avoid effect re-runs from callback identity changes
  const onCardsSelectedRef = useRef(onCardsSelected);
  const onCompleteRef = useRef(onComplete);
  onCardsSelectedRef.current = onCardsSelected;
  onCompleteRef.current = onComplete;

  const targetCount = spreadType === 'single' ? 1 : spreadType === 'three' ? 3 : 1;

  // Auto rotation with inertia — locked to 30fps feel
  useEffect(() => {
    let lastTime = 0;
    const targetFps = 30;
    const frameInterval = 1000 / targetFps;

    const animate = (time: number) => {
      const deltaTime = time - lastTime;
      if (deltaTime < frameInterval) {
        animationFrameRef.current = requestAnimationFrame(animate);
        return;
      }
      lastTime = time;

      if (isRotating) {
        rotationSpeedRef.current = Math.min(rotationSpeedRef.current + 0.4, 8);
      } else {
        rotationSpeedRef.current = Math.max(rotationSpeedRef.current - 0.12, 0);
      }

      if (rotationSpeedRef.current > 0.05) {
        setRotation(prev => prev + rotationSpeedRef.current);
      }

      animationFrameRef.current = requestAnimationFrame(animate);
    };

    animationFrameRef.current = requestAnimationFrame(animate);
    return () => {
      if (animationFrameRef.current) cancelAnimationFrame(animationFrameRef.current);
    };
  }, [isRotating]);

  // Gesture hint cycle
  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentGesture(prev => (prev + 1) % 3);
    }, 3000);
    return () => clearInterval(interval);
  }, []);

  // Elliptical arc parameters
  const arcRadiusX = 340; // Horizontal radius
  const arcRadiusY = 100; // Vertical radius — creates the elliptical/flat arc
  const cardWidth = 85;
  const cardHeight = 136;

  // Calculate position on an elliptical arc
  const getCardPosition = (index: number, total: number) => {
    const angleStep = 360 / total;
    const angle = index * angleStep + rotation;
    const radian = (angle * Math.PI) / 180;
    const x = Math.sin(radian) * arcRadiusX;
    const y = -Math.cos(radian) * arcRadiusY;
    return { x, y, rotation: angle, angle };
  };

  // Detect pointing card via hand data
  const detectPointingCard = useCallback((hand: HandData): number | null => {
    const indexTip = hand.landmarks[8];
    const total = cards.length;
    const angleStep = 360 / total;

    const centerX = 0.5;
    const centerY = 0.5;
    const dx = (1 - indexTip.x) - centerX;
    const dy = indexTip.y - centerY;
    let fingerAngle = Math.atan2(dx, -dy) * (180 / Math.PI);
    if (fingerAngle < 0) fingerAngle += 360;

    const normalizedRotation = ((rotation % 360) + 360) % 360;
    const targetAngle = (fingerAngle - normalizedRotation + 360) % 360;
    const index = Math.round(targetAngle / angleStep) % total;

    const distanceFromCenter = Math.sqrt(dx * dx + dy * dy);
    if (distanceFromCenter < 0.1 || distanceFromCenter > 0.7) return null;

    return index;
  }, [cards.length, rotation]);

  // Gesture handler
  const handleGestureDetected = useCallback((gesture: GestureResult, hands: HandData[]) => {
    if (!useGesture || hands.length === 0) return;
    const hand = hands[gesture.handIndex] || hands[0];

    // Open palm / palm up → rotate
    if (gesture.type === 'open_palm' || gesture.type === 'palm_up') {
      setIsRotating(true);
      setGestureHint('牌轮旋转中...');
      setHintTrigger(prev => prev + 1);
      setPointedCardIndex(null);
    }

    // Fist → stop rotation
    if (gesture.type === 'fist') {
      setIsRotating(false);
      setGestureHint('已停止旋转，请指向一张牌');
      setHintTrigger(prev => prev + 1);
      setPointedCardIndex(null);
    }

    // Pointing → select
    if (gesture.type === 'pointing') {
      const pointedIndex = detectPointingCard(hand);
      setPointedCardIndex(pointedIndex);

      const now = Date.now();
      if (pointedIndex !== null &&
          !selectedIndices.includes(pointedIndex) &&
          now - lastSelectTimeRef.current > 1200) {
        if (selectedIndices.length < targetCount) {
          setSelectedIndices(prev => [...prev, pointedIndex]);
          lastSelectTimeRef.current = now;
          const count = selectedIndices.length + 1;
          setGestureHint(`已选择第 ${count} 张牌 ✦ ${count === targetCount ? '准备揭示命运！' : ''}`);
          setHintTrigger(prev => prev + 1);
        }
      }
    }
  }, [useGesture, detectPointingCard, selectedIndices, targetCount]);

  const handleReshuffle = () => {
    setRotation(0);
    setSelectedIndices([]);
    setIsRotating(false);
    setPointedCardIndex(null);
    lastSelectTimeRef.current = 0;
    hasAutoAdvancedRef.current = false;
    setAutoAdvancing(false);
    setGestureHint('张开手掌旋转牌轮，握拳停止，食指指向选择');
    setHintTrigger(prev => prev + 1);
  };

  const isComplete = selectedIndices.length === targetCount;
  const [autoAdvancing, setAutoAdvancing] = useState(false);

  // Auto-advance when all cards selected — uses refs to avoid re-triggering
  useEffect(() => {
    if (isComplete && selectedIndices.length > 0 && !hasAutoAdvancedRef.current) {
      hasAutoAdvancedRef.current = true;
      const selected = selectedIndices.map(index => cards[index]);
      onCardsSelectedRef.current(selected);
      setAutoAdvancing(true);
      const timer = setTimeout(() => {
        onCompleteRef.current();
      }, 2000);
      return () => clearTimeout(timer);
    }
  }, [isComplete]);

  // Intro screen
  if (showIntro) {
    return (
      <div className="fixed inset-0 z-[1000] flex flex-col items-center justify-center" style={{ background: 'radial-gradient(ellipse at center, #0d0d2b 0%, #050510 70%)' }}>
        <MysticParticles />
        {/* Decorative ring */}
        <div className="absolute w-[500px] h-[500px] rounded-full"
          style={{ border: '1px solid rgba(255, 215, 0, 0.08)', animation: 'spin 30s linear infinite' }} />
        <div className="absolute w-[400px] h-[400px] rounded-full"
          style={{ border: '1px solid rgba(255, 215, 0, 0.12)', animation: 'spin 20s linear infinite reverse' }} />

        <h1
          className="text-[56px] font-light tracking-[0.25em] uppercase mb-3"
          style={{
            fontFamily: "'Cinzel', serif",
            color: '#d4af37',
            textShadow: '0 0 60px rgba(212, 175, 55, 0.5), 0 0 120px rgba(212, 175, 55, 0.2)',
            letterSpacing: '0.3em',
          }}
        >
          THE FATE RING
        </h1>
        <div
          className="text-sm tracking-[0.35em] uppercase mb-16"
          style={{
            fontFamily: "'Cormorant Garamond', serif",
            color: '#b8a060',
            letterSpacing: '0.4em',
          }}
        >
          选择三张属于你的命运之牌
        </div>

        <button
          onClick={() => setShowIntro(false)}
          className="relative px-10 py-4 text-[#0a0a1a] font-medium text-sm uppercase tracking-[0.3em] overflow-hidden group transition-all duration-500"
          style={{
            fontFamily: "'Cinzel', serif",
            background: 'linear-gradient(135deg, #d4af37 0%, #f0c860 50%, #d4af37 100%)',
            borderRadius: '4px',
            boxShadow: '0 0 40px rgba(212, 175, 55, 0.4)',
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.transform = 'translateY(-2px)';
            e.currentTarget.style.boxShadow = '0 0 60px rgba(212, 175, 55, 0.6), 0 8px 25px rgba(0,0,0,0.4)';
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.transform = 'translateY(0)';
            e.currentTarget.style.boxShadow = '0 0 40px rgba(212, 175, 55, 0.4)';
          }}
        >
          开始占卜
        </button>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 flex" style={{ background: 'linear-gradient(180deg, #0a0a2e 0%, #120a28 50%, #1a0a2e 100%)' }}>
      <MysticParticles />

      {/* Main Content */}
      <div className="flex-1 flex flex-col relative">
        {/* Title — larger, more spaced */}
        <div className="fixed top-8 left-1/2 -translate-x-1/2 text-center z-50">
          <div
            className="text-[36px] font-light tracking-[0.2em] uppercase"
            style={{
              fontFamily: "'Cinzel', serif",
              color: '#d4af37',
              textShadow: '0 0 40px rgba(212, 175, 55, 0.4)',
              letterSpacing: '0.25em',
            }}
          >
            THE FATE RING
          </div>
          <div
            className="text-xs tracking-[0.35em] uppercase mt-1.5"
            style={{
              fontFamily: "'Cormorant Garamond', serif",
              color: '#b8a060',
              letterSpacing: '0.4em',
            }}
          >
            选择三张属于你的命运之牌
          </div>
        </div>

        {/* Selected Preview — Three Card Slots (Past/Present/Future) */}
        <div className="fixed bottom-32 left-1/2 -translate-x-1/2 flex gap-8 z-50">
          {[0, 1, 2].map((i) => {
            const cardIndex = selectedIndices[i];
            const card = cardIndex !== undefined ? cards[cardIndex] : null;
            const positionNames = ['过去', '未来', '现在'];
            const positionKeys = ['PAST', 'FUTURE', 'PRESENT'];
            const hasCard = !!card;

            return (
              <div key={i} className="relative flex flex-col items-center group">
                {/* Position label */}
                <div
                  className="mb-3 px-3 py-1 text-xs tracking-[0.2em] uppercase"
                  style={{
                    fontFamily: "'Rajdhani', sans-serif",
                    color: hasCard ? '#d4af37' : 'rgba(180, 160, 100, 0.5)',
                    textShadow: hasCard ? '0 0 12px rgba(212, 175, 55, 0.5)' : 'none',
                    transition: 'all 0.5s ease',
                  }}
                >
                  {positionNames[i]}
                  <span className="ml-2 text-[10px] opacity-50">{positionKeys[i]}</span>
                </div>

                {/* Card slot */}
                <div
                  className="relative overflow-hidden"
                  style={{
                    width: '76px',
                    height: '114px',
                    perspective: '800px',
                  }}
                >
                  {/* Slot outline when empty */}
                  <div
                    className="absolute inset-0 rounded-lg flex items-center justify-center"
                    style={{
                      border: `2px solid ${hasCard ? 'rgba(245, 215, 66, 0.7)' : 'rgba(245, 215, 66, 0.25)'}`,
                      background: hasCard ? 'transparent' : 'rgba(245, 215, 66, 0.04)',
                      boxShadow: hasCard
                        ? '0 0 25px rgba(245, 215, 66, 0.4), 0 0 50px rgba(212, 175, 55, 0.15), inset 0 0 20px rgba(245, 215, 66, 0.08)'
                        : 'inset 0 0 15px rgba(0,0,0,0.3)',
                      transition: 'all 0.6s cubic-bezier(0.4, 0, 0.2, 1)',
                    }}
                  >
                    {!hasCard && (
                      <>
                        <div className="absolute inset-3 border border-dashed border-[#f5d742]/20 rounded" />
                        <span className="text-2xl font-light" style={{ color: 'rgba(245, 215, 66, 0.25)' }}>
                          {i + 1}
                        </span>
                      </>
                    )}
                  </div>

                  {/* Filled card with flip animation */}
                  {hasCard && (
                    <div
                      className="absolute inset-0 rounded-lg"
                      style={{
                        animation: 'cardFlipIn 0.7s cubic-bezier(0.4, 0, 0.2, 1) forwards',
                        transformStyle: 'preserve-3d',
                      }}
                    >
                      <div
                        className="absolute inset-0 rounded-lg flex items-center justify-center"
                        style={{
                          background: 'linear-gradient(135deg, #2a2040 0%, #1a1030 100%)',
                          border: '2px solid rgba(245, 215, 66, 0.6)',
                          boxShadow: '0 0 30px rgba(245, 215, 66, 0.5), 0 0 60px rgba(212, 175, 55, 0.2), inset 0 0 30px rgba(245, 215, 66, 0.1)',
                        }}
                      >
                        {/* Card back pattern — prominent gold */}
                        <div className="absolute inset-2 border border-[#f5d742]/30 rounded" />
                        <div className="absolute inset-4 border border-[#f5d742]/15 rounded" />
                        {/* Center symbol */}
                        <div className="relative w-14 h-14">
                          <div className="absolute inset-0 rounded-full border-2 border-[#f5d742] opacity-35" />
                          <div className="absolute inset-3 rounded-full border border-[#f5d742] opacity-25" />
                          <div className="absolute inset-0 flex items-center justify-center">
                            <span className="text-[#f5d742] text-lg opacity-60" style={{ fontFamily: 'serif', textShadow: '0 0 10px rgba(245, 215, 66, 0.5)' }}>✦</span>
                          </div>
                        </div>
                        {/* Corner ornaments */}
                        <div className="absolute top-1.5 left-1.5 w-2 h-2 border-t-2 border-l-2 border-[#f5d742]/50" />
                        <div className="absolute top-1.5 right-1.5 w-2 h-2 border-t-2 border-r-2 border-[#f5d742]/50" />
                        <div className="absolute bottom-1.5 left-1.5 w-2 h-2 border-b-2 border-l-2 border-[#f5d742]/50" />
                        <div className="absolute bottom-1.5 right-1.5 w-2 h-2 border-b-2 border-r-2 border-[#f5d742]/50" />
                      </div>
                    </div>
                  )}

                  {/* Scanline shimmer when filled */}
                  {hasCard && (
                    <div
                      className="absolute inset-0 pointer-events-none rounded-lg overflow-hidden"
                      style={{
                        background: 'linear-gradient(180deg, transparent 0%, rgba(212, 175, 55, 0.08) 50%, transparent 100%)',
                        backgroundSize: '100% 200%',
                        animation: 'scanShimmer 2s linear infinite',
                      }}
                    />
                  )}
                </div>

                {/* Glow indicator when filled */}
                {hasCard && (
                  <div
                    className="absolute -top-1 left-1/2 -translate-x-1/2"
                    style={{
                      animation: 'indicatorPulse 2s ease-in-out infinite',
                    }}
                  >
                    <div
                      style={{
                        width: 0,
                        height: 0,
                        borderLeft: '6px solid transparent',
                        borderRight: '6px solid transparent',
                        borderBottom: '8px solid #d4af37',
                        filter: 'drop-shadow(0 0 6px rgba(212, 175, 55, 0.8))',
                      }}
                    />
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {/* Camera + Gesture Hints — Bottom Left */}
        {useGesture && (
          <>
            <div className="fixed bottom-4 left-4 z-40">
              <CameraPreview
                onGestureDetected={handleGestureDetected}
                enabled={true}
                showPreview={true}
                gestureHint={gestureHint}
              />
            </div>
            {/* Typewriter hint — 200px above camera */}
            <p
              className="fixed left-4 z-40 text-xs tracking-wider max-w-[160px]"
              style={{
                bottom: '216px',
                fontFamily: "'Cormorant Garamond', serif",
                color: 'rgba(180, 160, 100, 0.6)',
                minHeight: '16px',
                lineHeight: '1.4',
              }}
            >
              {typewriterHint}
              <span className="inline-block w-1 h-3 bg-[#b8a060]/40 ml-0.5 animate-pulse align-middle" />
            </p>
          </>
        )}

        {/* Card Wheel — Elliptical Arc */}
        <div
          ref={containerRef}
          className="flex-1 flex items-center justify-center relative overflow-hidden"
        >
          {/* Energy rings when rotating */}
          {isRotating && (
            <>
              <div
                className="absolute rounded-full animate-spin"
                style={{
                  width: '720px', height: '200px',
                  border: '1.5px solid rgba(212, 175, 55, 0.2)',
                  borderRadius: '50%',
                  boxShadow: '0 0 80px rgba(212, 175, 55, 0.15)',
                  animation: 'spin 3s linear infinite',
                  transform: 'rotateX(70deg)',
                }}
              />
              <div
                className="absolute rounded-full animate-spin"
                style={{
                  width: '650px', height: '180px',
                  border: '1px solid rgba(212, 175, 55, 0.15)',
                  borderRadius: '50%',
                  animation: 'spin 2.5s linear infinite reverse',
                  transform: 'rotateX(70deg)',
                }}
              />
            </>
          )}

          {/* Center glow — radial vignette effect */}
          <div
            className="absolute transition-all duration-700"
            style={{
              width: '300px', height: '300px',
              borderRadius: '50%',
              background: isRotating
                ? 'radial-gradient(circle, rgba(212, 175, 55, 0.15) 0%, transparent 60%)'
                : 'radial-gradient(circle, rgba(212, 175, 55, 0.06) 0%, transparent 60%)',
              filter: 'blur(30px)',
              transform: isRotating ? 'scale(1.3)' : 'scale(1)',
            }}
          />

          {/* Cards in elliptical arc */}
          <div className="relative" style={{ width: '900px', height: '500px' }}>
            {cards.map((card, index) => {
              const isSelected = selectedIndices.includes(index);
              const isPointed = pointedCardIndex === index;

              // Hide selected cards from the wheel
              if (isSelected) return null;

              const total = cards.length;
              const angleStep = 360 / total;
              const cardAngle = index * angleStep + rotation;
              const normalizedAngle = ((cardAngle % 360) + 360) % 360;

              // Only show front-facing cards (70° to 290° range)
              const isVisible = normalizedAngle >= 70 && normalizedAngle <= 290;
              if (!isVisible) return null;

              // Position in arc: 0→center, ±1→edges
              const centerOffset = normalizedAngle - 180;
              const position = centerOffset / 18; // normalized position in arc

              // Calculate position on elliptical arc
              const pos = getCardPosition(index, total);
              const absPos = Math.abs(position);

              // Opacity: center=1, edges decreasing (1→0.9→0.7→0.5)
              const opacity = absPos < 1 ? 1 : absPos < 2 ? 0.9 : absPos < 3.5 ? 0.7 : 0.5;

              // Scale: center=1.15, slightly smaller at edges
              const scale = absPos < 0.8 ? 1.15 : absPos < 2 ? 1.05 : absPos < 3 ? 0.95 : 0.85;

              // Z-depth
              const translateZ = -Math.abs(position) * 40 - Math.pow(absPos, 2) * 15;
              const translateY = Math.abs(position) * 20;
              const rotateX = -Math.abs(position) * 4;

              const isCenter = absPos < 0.8;

              return (
                <div
                  key={card.id}
                  className="absolute transition-all duration-300 ease-out"
                  style={{
                    width: `${cardWidth}px`,
                    height: `${cardHeight}px`,
                    left: '50%',
                    top: '50%',
                    marginLeft: `-${cardWidth / 2}px`,
                    marginTop: `-${cardHeight / 2}px`,
                    transform: `
                      translateX(${pos.x}px)
                      translateY(${pos.y + translateY}px)
                      translateZ(${translateZ}px)
                      rotateX(${rotateX}deg)
                      scale(${scale})
                    `,
                    transformStyle: 'preserve-3d',
                    zIndex: Math.round(100 - absPos * 10),
                    opacity: isPointed ? 1 : opacity,
                    filter: isPointed ? 'brightness(1.2) saturate(1.1)' : 'brightness(1)',
                  }}
                >
                  {/* Card Back — Vibrant Gold Pattern */}
                  <div
                    className="absolute inset-0 rounded-lg overflow-hidden"
                    style={{
                      border: `2px solid ${isCenter || isPointed ? '#f5d742' : 'rgba(245, 215, 66, 0.55)'}`,
                      boxShadow: isPointed
                        ? '0 0 60px rgba(255, 225, 0, 0.9), 0 0 100px rgba(255, 215, 0, 0.5), inset 0 0 30px rgba(255, 225, 0, 0.2)'
                        : isCenter
                        ? '0 0 40px rgba(245, 215, 66, 0.6), 0 0 70px rgba(212, 175, 55, 0.3), inset 0 0 25px rgba(245, 215, 66, 0.1)'
                        : '0 0 12px rgba(0,0,0,0.3)',
                      background: 'linear-gradient(145deg, #2a2040 0%, #1a1030 40%, #2a2040 100%)',
                      transition: 'all 0.3s ease',
                    }}
                  >
                    {/* Mystical card back pattern — much more prominent */}
                    <div className="absolute inset-1.5 border border-[#f5d742]/40 rounded" />
                    <div className="absolute inset-3 border border-[#f5d742]/25 rounded" />
                    <div className="absolute inset-5 border border-[#f5d742]/15 rounded" />

                    {/* Central symbol — larger and brighter */}
                    <div className="absolute inset-0 flex items-center justify-center">
                      <div className="relative w-20 h-20">
                        <div className="absolute inset-0 rounded-full border-2 border-[#f5d742] opacity-40" />
                        <div className="absolute inset-3 rounded-full border border-[#f5d742] opacity-30" />
                        <div className="absolute inset-6 rounded-full border border-[#f5d742] opacity-20" />
                        <div className="absolute inset-0 flex items-center justify-center">
                          <span className="text-[#f5d742] text-2xl opacity-70" style={{ fontFamily: 'serif', textShadow: '0 0 15px rgba(245, 215, 66, 0.6)' }}>✦</span>
                        </div>
                      </div>
                    </div>

                    {/* Diagonal gold line accents */}
                    <div className="absolute top-3 left-1/2 w-px h-6 bg-gradient-to-b from-transparent via-[#f5d742]/30 to-transparent -translate-x-1/2" />
                    <div className="absolute bottom-3 left-1/2 w-px h-6 bg-gradient-to-b from-transparent via-[#f5d742]/30 to-transparent -translate-x-1/2" />
                    <div className="absolute left-3 top-1/2 h-px w-6 bg-gradient-to-r from-transparent via-[#f5d742]/30 to-transparent -translate-y-1/2" />
                    <div className="absolute right-3 top-1/2 h-px w-6 bg-gradient-to-r from-transparent via-[#f5d742]/30 to-transparent -translate-y-1/2" />

                    {/* Four corners — larger and brighter */}
                    <div className="absolute top-2 left-2 w-3 h-3 border-t-2 border-l-2 border-[#f5d742]/60" />
                    <div className="absolute top-2 right-2 w-3 h-3 border-t-2 border-r-2 border-[#f5d742]/60" />
                    <div className="absolute bottom-2 left-2 w-3 h-3 border-b-2 border-l-2 border-[#f5d742]/60" />
                    <div className="absolute bottom-2 right-2 w-3 h-3 border-b-2 border-r-2 border-[#f5d742]/60" />

                    {/* Mini corner dots */}
                    <div className="absolute top-2.5 left-2.5 w-1 h-1 rounded-full bg-[#f5d742]/50" />
                    <div className="absolute top-2.5 right-2.5 w-1 h-1 rounded-full bg-[#f5d742]/50" />
                    <div className="absolute bottom-2.5 left-2.5 w-1 h-1 rounded-full bg-[#f5d742]/50" />
                    <div className="absolute bottom-2.5 right-2.5 w-1 h-1 rounded-full bg-[#f5d742]/50" />
                  </div>

                  {/* Selection indicator — golden triangle + glow for pointed card */}
                  {isPointed && !isSelected && isCenter && (
                    <div className="absolute -top-3 left-1/2 -translate-x-1/2" style={{ animation: 'indicatorPulse 1.5s ease-in-out infinite' }}>
                      <div style={{
                        width: 0, height: 0,
                        borderLeft: '8px solid transparent',
                        borderRight: '8px solid transparent',
                        borderBottom: '12px solid #d4af37',
                        filter: 'drop-shadow(0 0 10px rgba(212, 175, 55, 0.9))',
                      }} />
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* Gesture Control Bar — Bottom left, compact frosted glass */}
        {useGesture && (
        <div
          className="fixed bottom-4 left-[180px] z-[100] px-4 py-2"
          style={{
            background: 'rgba(10, 10, 30, 0.6)',
            backdropFilter: 'blur(12px) saturate(140%)',
            WebkitBackdropFilter: 'blur(12px) saturate(140%)',
            border: '1px solid rgba(180, 160, 100, 0.15)',
            borderRadius: '12px',
            boxShadow: '0 4px 20px rgba(0, 0, 0, 0.35)',
          }}
        >
          <div className="flex items-center gap-3">
            {[
              { icon: '✋', text: 'ROTATE', color: '#d4af37' },
              { icon: '✊', text: 'STOP', color: '#d4af37' },
              { icon: '☝️', text: 'SELECT', color: '#d4af37' },
            ].map((gesture, index) => {
              const isActive = currentGesture === index;
              return (
                <div
                  key={index}
                  className="flex flex-col items-center gap-0.5 px-2 py-1 transition-all duration-500 relative"
                >
                  <span
                    className="transition-all duration-300"
                    style={{
                      fontSize: isActive ? '28px' : '22px',
                      filter: isActive ? 'drop-shadow(0 0 10px rgba(212, 175, 55, 0.7))' : 'grayscale(0.3)',
                      transform: isActive ? 'scale(1.1)' : 'scale(1)',
                      opacity: isActive ? 1 : 0.55,
                    }}
                  >
                    {gesture.icon}
                  </span>
                  <span
                    className="text-[9px] font-medium tracking-widest transition-all duration-300"
                    style={{
                      fontFamily: "'Rajdhani', sans-serif",
                      color: isActive ? '#d4af37' : 'rgba(180, 160, 100, 0.4)',
                      textShadow: isActive ? '0 0 6px rgba(212, 175, 55, 0.5)' : 'none',
                    }}
                  >
                    {gesture.text}
                  </span>
                  {/* Active underline dot */}
                  <div
                    className="absolute -bottom-0.5 w-1 h-1 rounded-full transition-all duration-500"
                    style={{
                      background: isActive ? '#d4af37' : 'transparent',
                      boxShadow: isActive ? '0 0 6px rgba(212, 175, 55, 0.6)' : 'none',
                    }}
                  />
                </div>
              );
            })}
          </div>
        </div>
        )}

        {/* Auto-advance transition */}
        {autoAdvancing && (
          <div className="fixed bottom-40 left-1/2 -translate-x-1/2 z-50" style={{ animation: 'fadeInUp 0.6s ease' }}>
            <div
              className="absolute inset-0 rounded-full"
              style={{
                background: 'conic-gradient(from 0deg, transparent, rgba(255, 215, 0, 0.4), transparent, rgba(255, 200, 50, 0.3), transparent)',
                animation: 'spin 2s linear infinite',
                filter: 'blur(15px)',
                transform: 'scale(2)',
              }}
            />
            <div className="relative text-center">
              <p
                className="text-lg tracking-[0.25em] uppercase animate-pulse"
                style={{
                  fontFamily: "'Cinzel', serif",
                  color: '#d4af37',
                  textShadow: '0 0 30px rgba(212, 175, 55, 0.8), 0 0 60px rgba(255, 215, 0, 0.4)',
                }}
              >
                命运正在编织
              </p>
              <p
                className="text-xs tracking-[0.2em] mt-2"
                style={{ color: '#b8a060', opacity: 0.7 }}
              >
                即将为你揭示...
              </p>
            </div>
          </div>
        )}

        {/* Selection counter */}
        <div className="fixed top-32 left-1/2 -translate-x-1/2 z-50">
          <div className="flex items-center gap-3">
            {[0, 1, 2].map(i => (
              <div
                key={i}
                className="transition-all duration-500"
                style={{
                  width: '10px', height: '10px',
                  borderRadius: '50%',
                  background: selectedIndices.length > i ? '#d4af37' : 'rgba(180, 160, 100, 0.2)',
                  boxShadow: selectedIndices.length > i ? '0 0 12px rgba(212, 175, 55, 0.6)' : 'none',
                  transform: selectedIndices.length > i ? 'scale(1.2)' : 'scale(1)',
                }}
              />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
