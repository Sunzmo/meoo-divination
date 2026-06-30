import { useState, useRef, useEffect } from 'react';
import { Download, Share2, RotateCcw, Home, Sparkles } from 'lucide-react';
import type { DivinationResult, DivinationType } from '@/types';

interface ResultPageProps {
  result: DivinationResult;
  onRestart: () => void;
  onBackToHome: () => void;
}

const typeNames: Record<DivinationType, string> = {
  tarot: '塔罗占卜',
  fortune: '观音灵签',
  shengbei: '掷圣杯'
};

const typeIcons: Record<DivinationType, string> = {
  tarot: '🃏',
  fortune: '🔮',
  shengbei: '🌙'
};

export function ResultPage({ result, onRestart, onBackToHome }: ResultPageProps) {
  const [isSharing, setIsSharing] = useState(false);
  const [shareMessage, setShareMessage] = useState('');
  const resultRef = useRef<HTMLDivElement>(null);

  // 生成分享图片
  const generateShareImage = async () => {
    if (!resultRef.current) return;

    setIsSharing(true);
    setShareMessage('正在生成分享图片...');

    try {
      // 使用 canvas 绘制分享图
      const canvas = document.createElement('canvas');
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      // 设置画布尺寸
      canvas.width = 800;
      canvas.height = 1200;

      // 背景
      const gradient = ctx.createLinearGradient(0, 0, 0, canvas.height);
      gradient.addColorStop(0, '#0a0a0a');
      gradient.addColorStop(1, '#1a1a1a');
      ctx.fillStyle = gradient;
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      // 装饰边框
      ctx.strokeStyle = '#c9a227';
      ctx.lineWidth = 4;
      ctx.strokeRect(20, 20, canvas.width - 40, canvas.height - 40);

      // 标题
      ctx.fillStyle = '#c9a227';
      ctx.font = 'bold 48px serif';
      ctx.textAlign = 'center';
      ctx.fillText('猫咪占卜屋', canvas.width / 2, 100);

      // 类型
      ctx.font = '32px sans-serif';
      ctx.fillStyle = '#f5f0e1';
      ctx.fillText(`${typeIcons[result.type]} ${typeNames[result.type]}`, canvas.width / 2, 160);

      // 问题
      ctx.font = '24px sans-serif';
      ctx.fillStyle = '#9a8f7a';
      ctx.fillText('你的问题', canvas.width / 2, 220);

      ctx.font = '28px sans-serif';
      ctx.fillStyle = '#f5f0e1';
      const question = result.question.length > 20
        ? result.question.slice(0, 20) + '...'
        : result.question;
      ctx.fillText(`「${question}」`, canvas.width / 2, 260);

      // 结果内容
      ctx.font = '24px sans-serif';
      ctx.fillStyle = '#c9a227';
      ctx.fillText('占卜结果', canvas.width / 2, 340);

      // 解读文字（简化版）
      ctx.font = '20px sans-serif';
      ctx.fillStyle = '#f5f0e1';
      const interpretation = result.interpretation.slice(0, 200) + '...';
      const lines = interpretation.split('\n');
      let y = 400;
      lines.forEach((line) => {
        if (y < 1000) {
          ctx.fillText(line, canvas.width / 2, y);
          y += 35;
        }
      });

      // 底部
      ctx.font = '20px sans-serif';
      ctx.fillStyle = '#9a8f7a';
      ctx.fillText('扫码体验猫咪占卜屋', canvas.width / 2, 1100);
      ctx.fillText('心诚则灵 · 喵星人指引', canvas.width / 2, 1140);

      // 下载图片
      const link = document.createElement('a');
      link.download = `猫咪占卜-${Date.now()}.png`;
      link.href = canvas.toDataURL('image/png');
      link.click();

      setShareMessage('图片已保存！');
    } catch (error) {
      setShareMessage('生成失败，请重试');
    } finally {
      setTimeout(() => {
        setIsSharing(false);
        setShareMessage('');
      }, 2000);
    }
  };

  // 复制分享文本
  const copyShareText = () => {
    const text = `【猫咪占卜屋】${typeNames[result.type]}\n\n问题：${result.question}\n\n${result.interpretation.slice(0, 100)}...\n\n来体验神秘的猫咪占卜吧！`;

    navigator.clipboard.writeText(text).then(() => {
      setShareMessage('已复制到剪贴板！');
      setTimeout(() => setShareMessage(''), 2000);
    });
  };

  // 保存到本地存储
  useEffect(() => {
    const saved = localStorage.getItem('divination-history');
    const history = saved ? JSON.parse(saved) : [];
    const newResult = {
      ...result,
      id: Date.now().toString()
    };
    history.unshift(newResult);
    // 只保留最近20条
    if (history.length > 20) {
      history.pop();
    }
    localStorage.setItem('divination-history', JSON.stringify(history));
  }, [result]);

  return (
    <div className="w-full max-w-2xl mx-auto px-4">
      {/* 结果卡片 */}
      <div
        ref={resultRef}
        className="relative bg-gradient-to-b from-[#1a1a1a] to-[#0a0a0a] rounded-2xl border-2 border-[#c9a227]/30 p-6 mb-6"
      >
        {/* 装饰角 */}
        <div className="absolute top-0 left-0 w-8 h-8 border-t-2 border-l-2 border-[#c9a227] rounded-tl-lg" />
        <div className="absolute top-0 right-0 w-8 h-8 border-t-2 border-r-2 border-[#c9a227] rounded-tr-lg" />
        <div className="absolute bottom-0 left-0 w-8 h-8 border-b-2 border-l-2 border-[#c9a227] rounded-bl-lg" />
        <div className="absolute bottom-0 right-0 w-8 h-8 border-b-2 border-r-2 border-[#c9a227] rounded-br-lg" />

        {/* 标题 */}
        <div className="text-center mb-6">
          <div className="text-4xl mb-2">{typeIcons[result.type]}</div>
          <h2 className="text-2xl font-serif text-glow-gold">{typeNames[result.type]}</h2>
          <p className="text-xs text-[#9a8f7a] mt-1">
            {new Date(result.timestamp).toLocaleString('zh-CN')}
          </p>
        </div>

        {/* 问题 */}
        <div className="mb-6 p-4 rounded-xl bg-[#0a0a0a]/50 border border-[#c9a227]/20">
          <p className="text-xs text-[#9a8f7a] mb-1">你的问题</p>
          <p className="text-[#f5f0e1] font-medium">「{result.question}」</p>
        </div>

        {/* 塔罗牌展示 - 显示牌面 */}
        {result.type === 'tarot' && result.positions && (
          <div className="mb-6">
            <div className="flex justify-center gap-4 md:gap-8">
              {result.positions.map((pos, index) => (
                <div key={index} className="text-center">
                  {pos.card ? (
                    <div className="w-20 h-28 md:w-24 md:h-36 rounded-lg overflow-hidden border-2 border-[#c9a227]/60 mb-2 relative shadow-lg shadow-[#c9a227]/20">
                      {/* 牌面图片 - 单独旋转 */}
                      <div
                        className="absolute inset-0"
                        style={{ transform: pos.reversed ? 'rotate(180deg)' : 'none' }}
                      >
                        <img
                          src={pos.card.image}
                          alt={pos.card.name}
                          className="w-full h-full object-cover"
                        />
                      </div>
                      {/* 牌名文字叠加 - 不旋转，保持正向 */}
                      <div className="absolute inset-0 flex flex-col justify-between p-1 pointer-events-none">
                        {/* 顶部英文牌名 */}
                        <div className="text-center">
                          <span className="text-[7px] font-medium text-white/90 bg-black/60 px-1.5 py-0.5 rounded backdrop-blur-sm uppercase tracking-wider">
                            {pos.card.nameEn}
                          </span>
                        </div>
                        {/* 底部中文牌名 */}
                        <div className="text-center">
                          <span className="text-[9px] font-bold text-white/90 bg-black/60 px-2 py-0.5 rounded backdrop-blur-sm">
                            {pos.card.name}
                          </span>
                        </div>
                      </div>
                      {/* 逆位标记 - 不旋转 */}
                      {pos.reversed && (
                        <div className="absolute top-1 right-1 px-1.5 py-0.5 bg-[#8b1a1a]/80 text-[#c9a227] text-[10px] rounded">
                          逆
                        </div>
                      )}
                    </div>
                  ) : (
                    <div className="w-20 h-28 md:w-24 md:h-36 rounded-lg overflow-hidden border-2 border-[#c9a227]/60 mb-2 relative shadow-lg shadow-[#c9a227]/20 bg-gradient-to-br from-[#1a0f2e] to-[#0d0618] flex items-center justify-center">
                      <span className="text-[#c9a227] text-2xl opacity-50">✦</span>
                    </div>
                  )}
                  <p className="text-xs text-[#c9a227] font-medium">{pos.name}</p>
                  <p className="text-xs text-[#9a8f7a]">{pos.card?.name || '未知'}</p>
                  <p className="text-[10px] text-[#9a8f7a]/70">{pos.reversed ? '逆位' : '正位'}</p>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* 解读 */}
        <div className="mb-4">
          <h3 className="text-lg font-serif text-[#c9a227] mb-3 flex items-center gap-2">
            <Sparkles className="w-4 h-4" />
            猫咪占卜师解读
          </h3>
          <div className="text-[#f5f0e1] text-sm leading-relaxed whitespace-pre-wrap max-h-60 overflow-y-auto">
            {result.interpretation}
          </div>
        </div>

        {/* 猫咪签名 */}
        <div className="text-center mt-6 pt-4 border-t border-[#c9a227]/20">
          <p className="text-[#9a8f7a] text-sm">—— 猫咪占卜师 ——</p>
        </div>
      </div>

      {/* 操作按钮 */}
      <div className="grid grid-cols-2 gap-4 mb-4">
        <button
          onClick={generateShareImage}
          disabled={isSharing}
          className="flex items-center justify-center gap-2 py-3 px-4 rounded-xl bg-[#c9a227] text-[#0a0a0a] font-medium hover:bg-[#d4b43a] transition-colors disabled:opacity-50"
        >
          <Download className="w-4 h-4" />
          保存图片
        </button>
        <button
          onClick={copyShareText}
          className="flex items-center justify-center gap-2 py-3 px-4 rounded-xl border border-[#c9a227]/40 text-[#c9a227] hover:bg-[#c9a227]/10 transition-colors"
        >
          <Share2 className="w-4 h-4" />
          分享
        </button>
      </div>

      {/* 其他操作 */}
      <div className="flex gap-4">
        <button
          onClick={onRestart}
          className="flex-1 flex items-center justify-center gap-2 py-3 px-4 rounded-xl border border-[#9a8f7a]/40 text-[#9a8f7a] hover:border-[#c9a227]/60 hover:text-[#c9a227] transition-colors"
        >
          <RotateCcw className="w-4 h-4" />
          再占一次
        </button>
        <button
          onClick={onBackToHome}
          className="flex-1 flex items-center justify-center gap-2 py-3 px-4 rounded-xl border border-[#9a8f7a]/40 text-[#9a8f7a] hover:border-[#c9a227]/60 hover:text-[#c9a227] transition-colors"
        >
          <Home className="w-4 h-4" />
          返回首页
        </button>
      </div>

      {/* 提示消息 */}
      {shareMessage && (
        <div className="fixed bottom-20 left-1/2 -translate-x-1/2 bg-[#0a0a0a] border border-[#c9a227] px-6 py-3 rounded-xl animate-in fade-in slide-in-from-bottom-2">
          <p className="text-[#c9a227] text-sm">{shareMessage}</p>
        </div>
      )}
    </div>
  );
}
