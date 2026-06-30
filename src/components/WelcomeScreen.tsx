import { catFortuneTellerImage } from '@/data/tarotCards';

interface WelcomeScreenProps {
  onStart: () => void;
}

export function WelcomeScreen({ onStart }: WelcomeScreenProps) {
  return (
    <div className="flex flex-col items-center justify-center text-center px-4 animate-in fade-in slide-in-from-bottom-4 duration-700">
      {/* 神秘符号装饰 */}
      <div className="mb-6 text-[#c9a227] opacity-60">
        <svg width="60" height="60" viewBox="0 0 60 60" fill="none" className="mx-auto">
          <circle cx="30" cy="30" r="28" stroke="currentColor" strokeWidth="1" opacity="0.5" />
          <circle cx="30" cy="30" r="20" stroke="currentColor" strokeWidth="1" opacity="0.3" />
          <path d="M30 10 L30 50 M10 30 L50 30" stroke="currentColor" strokeWidth="1" opacity="0.4" />
          <path d="M18 18 L42 42 M42 18 L18 42" stroke="currentColor" strokeWidth="1" opacity="0.4" />
        </svg>
      </div>

      {/* 主标题 */}
      <h2 className="text-4xl md:text-5xl font-serif font-bold tracking-wider text-glow-gold mb-4">
        神秘塔罗
      </h2>
      
      {/* 副标题 */}
      <p className="text-lg md:text-xl text-[#9a8f7a] font-serif italic mb-8 max-w-md">
        "星辰之下，命运之轮转动"<br />
        <span className="text-sm">—— 让猫咪占卜师为你揭示未来的指引</span>
      </p>

      {/* 猫咪占卜师 */}
      <div className="relative mb-8 animate-float">
        <div 
          className="w-48 h-48 md:w-56 md:h-56 rounded-full overflow-hidden border-4 border-[#c9a227]/50 shadow-[0_0_40px_rgba(201,162,39,0.3)]"
        >
          <img 
            src={catFortuneTellerImage}
            alt="猫咪占卜师"
            className="w-full h-full object-cover"
          />
        </div>
        {/* 光晕效果 */}
        <div 
          className="absolute inset-0 rounded-full animate-glow-pulse"
          style={{
            background: 'radial-gradient(circle, rgba(201,162,39,0.2) 0%, transparent 70%)',
            transform: 'scale(1.2)'
          }}
        />
      </div>

      {/* 引导语 */}
      <div className="mb-8 max-w-sm">
        <p className="text-[#c9a227] text-lg font-serif leading-relaxed">
          喵～欢迎来到神秘的塔罗世界<br />
          我是你的占卜师，准备好探索<br />
          命运为你准备的答案了吗？
        </p>
      </div>

      {/* 开始按钮 */}
      <button
        onClick={onStart}
        className="btn-gothic text-lg px-10 py-4 group"
      >
        <span className="relative z-10">开始占卜</span>
        <span className="absolute inset-0 bg-gradient-to-r from-[#c9a227]/0 via-[#c9a227]/10 to-[#c9a227]/0 opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
      </button>

      {/* 底部装饰文字 */}
      <p className="mt-8 text-xs text-[#9a8f7a] opacity-50 tracking-widest">
        ✦ 心诚则灵 · 喵星人指引 ✦
      </p>
    </div>
  );
}
