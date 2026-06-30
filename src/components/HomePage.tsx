import { useState } from 'react';
import { Sparkles, Moon, Scroll } from 'lucide-react';
import type { DivinationType } from '@/types';

interface HomePageProps {
  onSelectType: (type: DivinationType, useGesture: boolean) => void;
}

const divinationOptions = [
  {
    type: 'tarot' as DivinationType,
    icon: '🃏',
    title: '塔罗牌',
    subtitle: '洗牌抽牌解读',
    description: '通过78张塔罗牌，探索命运的指引',
    color: '#c9a227',
    features: ['洗牌', '切牌', '抽牌', '解读'],
    enabled: true
  },
  {
    type: 'fortune' as DivinationType,
    icon: '🔮',
    title: '求签',
    subtitle: '观音灵签',
    description: '诚心求签，获得观音菩萨的指引',
    color: '#8b1a1a',
    features: ['摇签', '解签', '签诗'],
    enabled: false
  },
  {
    type: 'shengbei' as DivinationType,
    icon: '🌙',
    title: '掷圣杯',
    subtitle: '问事决断',
    description: '传统圣杯占卜，寻求神明指示',
    color: '#4a7c59',
    features: ['掷杯', '看卦', '决断'],
    enabled: false
  }
];

export function HomePage({ onSelectType }: HomePageProps) {
  const [hoveredType, setHoveredType] = useState<DivinationType | null>(null);
  const [selectedType, setSelectedType] = useState<DivinationType | null>(null);

  // 选择占卜类型
  const handleSelectType = (type: DivinationType) => {
    if (!divinationOptions.find(o => o.type === type)?.enabled) return;
    setSelectedType(type);
  };

  // 选择占卜方式
  const handleSelectMode = (useGesture: boolean) => {
    if (selectedType) {
      onSelectType(selectedType, useGesture);
    }
  };

  // 返回类型选择
  const handleBack = () => {
    setSelectedType(null);
  };

  // 显示模式选择界面
  if (selectedType) {
    const option = divinationOptions.find(o => o.type === selectedType);
    if (!option) return null;

    return (
      <div className="w-full max-w-md mx-auto px-4">
        {/* 标题 */}
        <div className="text-center mb-10">
          <div className="text-5xl mb-4">{option.icon}</div>
          <h2 className="text-2xl font-serif text-glow-gold mb-2">{option.title}</h2>
          <p className="text-[#9a8f7a] text-sm">选择占卜方式</p>
        </div>

        {/* 方式选择 */}
        <div className="space-y-4">
          {/* 手势占卜 */}
          <button
            onClick={() => handleSelectMode(true)}
            className="w-full p-6 rounded-2xl border-2 border-[#c9a227]/40 bg-[#1a1a1a]/80 hover:border-[#c9a227] hover:bg-[#c9a227]/10 transition-all group"
          >
            <div className="flex items-center gap-4">
              <div className="text-3xl">👆</div>
              <div className="flex-1 text-left">
                <h3 className="text-lg font-medium text-[#c9a227] mb-1">手势占卜</h3>
                <p className="text-xs text-[#9a8f7a]">通过摄像头识别手势进行占卜</p>
              </div>
              <Sparkles className="w-5 h-5 text-[#c9a227] opacity-0 group-hover:opacity-100 transition-opacity" />
            </div>
          </button>

          {/* 鼠标点击占卜 */}
          <button
            onClick={() => handleSelectMode(false)}
            className="w-full p-6 rounded-2xl border-2 border-[#9a8f7a]/40 bg-[#1a1a1a]/80 hover:border-[#9a8f7a] hover:bg-[#9a8f7a]/10 transition-all group"
          >
            <div className="flex items-center gap-4">
              <div className="text-3xl">🖱️</div>
              <div className="flex-1 text-left">
                <h3 className="text-lg font-medium text-[#f5f0e1] mb-1">鼠标点击占卜</h3>
                <p className="text-xs text-[#9a8f7a]">使用鼠标点击进行传统占卜</p>
              </div>
              <Sparkles className="w-5 h-5 text-[#9a8f7a] opacity-0 group-hover:opacity-100 transition-opacity" />
            </div>
          </button>
        </div>

        {/* 返回按钮 */}
        <button
          onClick={handleBack}
          className="w-full mt-6 py-3 text-[#9a8f7a] hover:text-[#c9a227] transition-colors text-sm"
        >
          ← 返回选择其他占卜方式
        </button>
      </div>
    );
  }

  return (
    <div className="w-full max-w-4xl mx-auto px-4">
      {/* 标题区域 */}
      <div className="text-center mb-12">
        {/* 猫咪头像 */}
        <div className="relative w-24 h-24 mx-auto mb-6">
          <div className="absolute inset-0 rounded-full bg-gradient-to-br from-[#c9a227]/30 to-[#8b1a1a]/30 animate-pulse" />
          <img
            src="https://api.dicebear.com/7.x/avataaars/svg?seed=cat-mystic&backgroundColor=2d1b4e&clothing=blazerAndShirt&eyes=default&mouth=smile"
            alt="猫咪占卜师"
            className="w-full h-full rounded-full border-2 border-[#c9a227]/50"
          />
          {/* 光环 */}
          <div className="absolute -inset-2 border border-[#c9a227]/20 rounded-full animate-spin" style={{ animationDuration: '8s' }} />
        </div>

        <h1 className="text-3xl md:text-4xl font-serif text-glow-gold mb-3">
          猫咪占卜屋
        </h1>
        <p className="text-[#9a8f7a] text-sm md:text-base max-w-md mx-auto">
          喵~ 欢迎来到神秘的占卜世界<br />
          选择一种方式，让我为你揭示命运的指引
        </p>
      </div>

      {/* 选择卡片 */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 md:gap-6">
        {divinationOptions.map((option) => (
          <button
            key={option.type}
            onClick={() => handleSelectType(option.type)}
            onMouseEnter={() => setHoveredType(option.type)}
            onMouseLeave={() => setHoveredType(null)}
            disabled={!option.enabled}
            className="group relative p-6 rounded-2xl border-2 transition-all duration-300 text-left disabled:opacity-50 disabled:cursor-not-allowed"
            style={{
              borderColor: hoveredType === option.type && option.enabled ? option.color : 'rgba(201,162,39,0.2)',
              background: hoveredType === option.type && option.enabled
                ? `linear-gradient(135deg, ${option.color}10, transparent)`
                : 'rgba(26,26,26,0.6)'
            }}
          >
            {/* 图标 */}
            <div className="text-4xl mb-4">{option.icon}</div>

            {/* 标题 */}
            <h3 className="text-xl font-serif mb-1" style={{ color: option.color }}>
              {option.title}
            </h3>
            <p className="text-xs text-[#9a8f7a] mb-3">{option.subtitle}</p>

            {/* 描述 */}
            <p className="text-sm text-[#f5f0e1]/80 mb-4">
              {option.description}
            </p>

            {/* 功能标签 */}
            <div className="flex flex-wrap gap-2">
              {option.features.map((feature) => (
                <span
                  key={feature}
                  className="px-2 py-1 text-xs rounded-full border"
                  style={{
                    borderColor: `${option.color}40`,
                    color: option.color,
                    opacity: option.enabled ? 1 : 0.5
                  }}
                >
                  {feature}
                </span>
              ))}
            </div>

            {/* 待开发标记 */}
            {!option.enabled && (
              <div className="absolute top-4 right-4 px-2 py-1 rounded-full bg-[#9a8f7a]/20 text-[#9a8f7a] text-xs">
                待开发
              </div>
            )}

            {/* 悬停效果 */}
            <div
              className="absolute inset-0 rounded-2xl opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none"
              style={{
                boxShadow: `inset 0 0 30px ${option.color}20`
              }}
            />

            {/* 选中标记 */}
            {hoveredType === option.type && (
              <div className="absolute top-4 right-4">
                <Sparkles className="w-5 h-5" style={{ color: option.color }} />
              </div>
            )}
          </button>
        ))}
      </div>

      {/* 底部提示 */}
      <div className="text-center mt-12">
        <p className="text-xs text-[#9a8f7a] opacity-60">
          心诚则灵 · 请选择与你最有感应的占卜方式
        </p>
      </div>

      {/* 装饰元素 */}
      <div className="flex justify-center gap-8 mt-8 text-[#c9a227] opacity-30">
        <Scroll className="w-6 h-6" />
        <Moon className="w-6 h-6" />
        <Sparkles className="w-6 h-6" />
      </div>
    </div>
  );
}
