import { useState, useEffect, useCallback } from 'react';
import { ShufflingDeck } from './ShufflingDeck';
import { CuttingDeck } from './CuttingDeck';
import { CardSelection } from './CardSelection';
import { CyberpunkCardSelection } from './CyberpunkCardSelection';
import { CardReveal } from './CardReveal';
import { Interpretation } from './Interpretation';
import { CatGuide } from './CatGuide';
import type { TarotCard, SpreadType, CardPosition, DivinationResult, DivinationPhase } from '@/types';
import { allTarotCards, getShuffledDeck } from '@/data/tarotCards';

interface TarotFlowProps {
  onComplete: (result: DivinationResult) => void;
  onBack: () => void;
  useGesture?: boolean;
}

export function TarotFlow({ onComplete, onBack, useGesture = true }: TarotFlowProps) {
  const [phase, setPhase] = useState<DivinationPhase>('shuffling');
  const [question, setQuestion] = useState('');
  const [spreadType, setSpreadType] = useState<SpreadType>('three');
  const [deck, setDeck] = useState<TarotCard[]>([]);
  const [selectedCards, setSelectedCards] = useState<TarotCard[]>([]);
  const [selectedIndices, setSelectedIndices] = useState<number[]>([]);
  const [positions, setPositions] = useState<CardPosition[]>([]);
  const [currentCardIndex, setCurrentCardIndex] = useState(0);
  const [interpretation, setInterpretation] = useState('');

  // 洗牌完成
  const onShuffleComplete = useCallback(() => {
    setPhase('cutting');
  }, []);

  // 切牌完成
  const onCutComplete = useCallback(() => {
    setPhase('selecting');
    // 初始化78张牌的牌组
    const shuffledDeck = getShuffledDeck();
    setDeck(shuffledDeck);
  }, []);

  // 选择牌完成
  const onSelectComplete = useCallback(() => {
    setPhase('revealing');
    setCurrentCardIndex(0);
  }, []);

  // 翻牌完成
  const onRevealComplete = useCallback(() => {
    setPhase('interpreting');
    // 生成解读
    const interp = generateInterpretation(question, positions);
    setInterpretation(interp);
    setTimeout(() => {
      setPhase('result');
      // 完成占卜，返回结果
      const result: DivinationResult = {
        type: 'tarot',
        question,
        positions,
        interpretation: interp,
        timestamp: Date.now()
      };
      onComplete(result);
    }, 1500);
  }, [question, positions, onComplete]);

  // 获取牌位名称
  function getPositionName(spread: SpreadType, index: number): string {
    if (spread === 'single') return '指引';
    if (spread === 'three') {
      const names = ['过去', '现在', '未来'];
      return names[index] || `位置 ${index + 1}`;
    }
    return `位置 ${index + 1}`;
  }

  // 获取牌位描述
  function getPositionDescription(spread: SpreadType, index: number): string {
    if (spread === 'single') return '当下的指引';
    if (spread === 'three') {
      const descs = [
        '影响当前情况的过去因素',
        '当前的状况和能量',
        '即将出现的可能发展'
      ];
      return descs[index] || '';
    }
    return '';
  }

  // 生成解读
  function generateInterpretation(q: string, pos: CardPosition[]): string {
    if (pos.length === 0) return '';

    let interp = `关于你的问题「${q}」，本喵看到了这样的指引：\n\n`;

    pos.forEach((pos, idx) => {
      const card = pos.card!;
      const position = pos.name;
      const meaning = pos.reversed ? card.meaningReversed : card.meaningUpright;
      const orientation = pos.reversed ? '逆位' : '正位';

      interp += `【${position}】${card.name}（${orientation}）\n`;
      interp += `${meaning}\n\n`;
    });

    interp += '愿星辰指引你的道路，喵～✨';
    return interp;
  }

  // 渲染当前阶段
  const renderPhase = () => {
    switch (phase) {
      case 'shuffling':
        return <ShufflingDeck onComplete={onShuffleComplete} />;
      case 'cutting':
        return <CuttingDeck onComplete={onCutComplete} />;
      case 'selecting':
        return (
          <CyberpunkCardSelection
            cards={deck}
            spreadType={spreadType}
            onComplete={onSelectComplete}
            onCardsSelected={(selected) => {
              setSelectedCards(selected);
              // 初始化牌位
              const initialPositions: CardPosition[] = selected.map((card, index) => ({
                index,
                name: getPositionName(spreadType, index),
                description: getPositionDescription(spreadType, index),
                card,
                reversed: Math.random() > 0.7 // 30%概率逆位
              }));
              setPositions(initialPositions);
            }}
            useGesture={useGesture}
          />
        );
      case 'revealing':
        return (
          <CardReveal
            positions={positions}
            currentIndex={currentCardIndex}
            onComplete={onRevealComplete}
            onNextCard={() => setCurrentCardIndex(prev => prev + 1)}
          />
        );
      case 'interpreting':
      case 'result':
        return (
          <Interpretation
            question={question}
            positions={positions}
            interpretation={interpretation}
            onRestart={() => {}}
          />
        );
      default:
        return <ShufflingDeck onComplete={onShuffleComplete} />;
    }
  };

  return (
    <div className="w-full max-w-4xl mx-auto">
      {/* 阶段指示器 */}
      <div className="flex items-center justify-center gap-2 mb-6">
        {['shuffling', 'cutting', 'selecting', 'revealing', 'result'].map((p, index) => {
          const phaseOrder = ['shuffling', 'cutting', 'selecting', 'revealing', 'interpreting', 'result'];
          const currentIndex = phaseOrder.indexOf(phase);
          const isActive = phaseOrder.indexOf(p) === currentIndex;
          const isPast = phaseOrder.indexOf(p) < currentIndex;

          return (
            <div key={p} className="flex items-center">
              <div
                className={`w-3 h-3 rounded-full transition-colors ${
                  isActive ? 'bg-[#c9a227]' : isPast ? 'bg-[#c9a227]/50' : 'bg-[#9a8f7a]/30'
                }`}
              />
              {index < 4 && (
                <div className="w-8 h-0.5 bg-[#9a8f7a]/20 mx-1" />
              )}
            </div>
          );
        })}
      </div>

      {/* 猫咪引导 */}
      <CatGuide phase={phase} />

      {/* 阶段内容 */}
      <div className="flex-1 flex items-center justify-center">
        {renderPhase()}
      </div>
    </div>
  );
}
