import type { TarotCard as TarotCardType } from '@/types';

interface TarotCardProps {
  card: TarotCardType;
  reversed?: boolean;
  faceUp?: boolean;
  onClick?: () => void;
  className?: string;
}

export function TarotCard({
  card,
  reversed = false,
  faceUp = false,
  onClick,
  className = ''
}: TarotCardProps) {
  return (
    <div
      className={`card-flip-container cursor-pointer ${className}`}
      onClick={onClick}
    >
      <div className={`card-flip-inner ${faceUp ? 'flipped' : ''}`}>
        {/* 牌背 - 纯CSS设计 */}
        <div className="card-flip-front tarot-card-back w-full h-full flex items-center justify-center relative overflow-hidden rounded-lg"
          style={{
            background: 'radial-gradient(ellipse at center, #1a0f2e 0%, #0d0618 100%)',
          }}
        >
          {/* 牌背装饰图案 */}
          <div className="absolute inset-3 border border-[#c9a227]/30 rounded" />
          <div className="absolute inset-5 border border-[#c9a227]/20 rounded" />
          {/* 中心神秘符号 */}
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="w-16 h-16 rounded-full border-2 border-[#c9a227]/50 flex items-center justify-center">
              <div className="w-10 h-10 rounded-full border border-[#c9a227]/30 flex items-center justify-center">
                <span className="text-[#c9a227] text-2xl opacity-70">✦</span>
              </div>
            </div>
          </div>
          {/* 四角装饰 */}
          <div className="absolute top-3 left-3 w-4 h-4 border-t-2 border-l-2 border-[#c9a227]/50" />
          <div className="absolute top-3 right-3 w-4 h-4 border-t-2 border-r-2 border-[#c9a227]/50" />
          <div className="absolute bottom-3 left-3 w-4 h-4 border-b-2 border-l-2 border-[#c9a227]/50" />
          <div className="absolute bottom-3 right-3 w-4 h-4 border-b-2 border-r-2 border-[#c9a227]/50" />
        </div>

        {/* 牌面 */}
        <div
          className="card-flip-back tarot-card w-full h-full overflow-hidden"
          style={{
            transform: reversed ? 'rotateY(180deg) rotate(180deg)' : 'rotateY(180deg)'
          }}
        >
          <img
            src={card.image}
            alt={card.name}
            className="w-full h-full object-cover"
          />
          
          {/* 牌名标签 */}
          <div className="absolute bottom-0 left-0 right-0 p-2 bg-gradient-to-t from-black/80 to-transparent">
            <p className="text-xs text-center text-[#c9a227] font-serif">
              {card.name}
            </p>
          </div>

          {/* 逆位标记 */}
          {reversed && (
            <div className="absolute top-2 right-2 px-2 py-1 bg-[#8b1a1a]/80 text-[#c9a227] text-xs rounded">
              逆位
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
