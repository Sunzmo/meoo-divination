import { useState } from 'react';
import { Sparkles } from 'lucide-react';
import type { SpreadType } from '@/types';

interface QuestionInputProps {
  onSubmit: (question: string, spreadType: SpreadType) => void;
}

export function QuestionInput({ onSubmit }: QuestionInputProps) {
  const [question, setQuestion] = useState('');
  const [spreadType, setSpreadType] = useState<SpreadType>('three');

  const handleSubmit = () => {
    if (question.trim()) {
      onSubmit(question.trim(), spreadType);
    }
  };

  return (
    <div className="w-full max-w-lg mx-auto">
      {/* 猫咪提示 */}
      <div className="cat-dialogue mb-8 animate-float">
        <p className="text-lg leading-relaxed">
          "喵～在心中默念你的问题，让星辰听见你的声音。"
        </p>
        <p className="text-sm text-[#9a8f7a] mt-2">
          选择适合你的牌阵，本喵会为你揭示答案...
        </p>
      </div>

      {/* 问题输入 */}
      <div className="card-gothic p-6 mb-6">
        <label className="block text-sm uppercase tracking-widest mb-3 text-[#c9a227]">
          你的问题
        </label>
        <textarea
          value={question}
          onChange={(e) => setQuestion(e.target.value)}
          placeholder="例如：我最近的运势如何？或者关于感情/事业的问题..."
          className="w-full h-32 p-4 bg-[#0a0a0a] border-2 border-[#c9a227]/30 rounded text-[#c9a227] placeholder:text-[#9a8f7a]/50 focus:border-[#c9a227] focus:outline-none transition-all resize-none"
        />
      </div>

      {/* 牌阵选择 */}
      <div className="card-gothic p-6 mb-6">
        <label className="block text-sm uppercase tracking-widest mb-4 text-[#c9a227]">
          选择牌阵
        </label>
        <div className="grid grid-cols-2 gap-4">
          <button
            onClick={() => setSpreadType('single')}
            className={`p-4 border-2 transition-all duration-300 ${
              spreadType === 'single'
                ? 'border-[#c9a227] bg-[#2d1b4e]/50'
                : 'border-[#c9a227]/30 hover:border-[#c9a227]/60'
            }`}
          >
            <Sparkles className="w-6 h-6 mx-auto mb-2 text-[#c9a227]" />
            <div className="text-sm font-serif">单牌指引</div>
            <div className="text-xs text-[#9a8f7a] mt-1">快速简洁</div>
          </button>
          <button
            onClick={() => setSpreadType('three')}
            className={`p-4 border-2 transition-all duration-300 ${
              spreadType === 'three'
                ? 'border-[#c9a227] bg-[#2d1b4e]/50'
                : 'border-[#c9a227]/30 hover:border-[#c9a227]/60'
            }`}
          >
            <div className="flex justify-center gap-1 mb-2">
              <div className="w-2 h-4 bg-[#c9a227] rounded-sm" />
              <div className="w-2 h-4 bg-[#c9a227] rounded-sm" />
              <div className="w-2 h-4 bg-[#c9a227] rounded-sm" />
            </div>
            <div className="text-sm font-serif">三牌阵</div>
            <div className="text-xs text-[#9a8f7a] mt-1">过去·现在·未来</div>
          </button>
        </div>
      </div>

      {/* 提交按钮 */}
      <button
        onClick={handleSubmit}
        disabled={!question.trim()}
        className="w-full btn-gothic disabled:opacity-50 disabled:cursor-not-allowed"
      >
        开始占卜
      </button>
    </div>
  );
}
