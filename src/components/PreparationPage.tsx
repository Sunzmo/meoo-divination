import { useState, useEffect, useRef, useCallback } from 'react';
import { Camera, Hand, Info, ChevronRight, ChevronLeft } from 'lucide-react';
import { CameraPreview } from './CameraPreview';
import type { DivinationType } from '@/types';
import type { GestureResult } from '@/utils/gestureDetection';
import type { HandData } from '@/hooks/useHandTracking';
import { detectGesture } from '@/utils/gestureDetection';

interface PreparationPageProps {
  divinationType: DivinationType;
  onComplete: () => void;
  onBack: () => void;
}

const gestureSteps = [
  {
    id: 'shuffling',
    title: '洗牌手势',
    description: '双手交替搓动，像洗牌一样',
    icon: '👐',
    demo: '双手在胸前交替搓动'
  },
  {
    id: 'cutting',
    title: '切牌手势',
    description: '单手从左到右横切划过',
    icon: '✋',
    demo: '手掌水平快速横切'
  },
  {
    id: 'pointing',
    title: '抽牌手势',
    description: '伸出食指指向目标',
    icon: '☝️',
    demo: '食指伸直，其他手指弯曲'
  },
  {
    id: 'pinching',
    title: '翻牌手势',
    description: '拇指和食指捏合',
    icon: '👌',
    demo: '双指捏合，像翻书一样'
  },
  {
    id: 'palm_up',
    title: '接受手势',
    description: '手掌朝上，接受解读',
    icon: '🤲',
    demo: '手掌向上摊开'
  }
];

export function PreparationPage({ divinationType, onComplete, onBack }: PreparationPageProps) {
  const [step, setStep] = useState<'intro' | 'tutorial' | 'practice' | 'ready'>('intro');
  const [currentGestureIndex, setCurrentGestureIndex] = useState(0);
  const [detectedGesture, setDetectedGesture] = useState<string | null>(null);
  const [cameraPermission, setCameraPermission] = useState<boolean | null>(null);
  const [showPermissionRequest, setShowPermissionRequest] = useState(false);

  const currentGesture = gestureSteps[currentGestureIndex];

  // 请求摄像头权限
  const requestCameraPermission = useCallback(async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: true });
      stream.getTracks().forEach(track => track.stop());
      setCameraPermission(true);
      return true;
    } catch (err) {
      setCameraPermission(false);
      return false;
    }
  }, []);

  // 手势检测回调
  const handleGestureDetected = useCallback((gesture: GestureResult, hands: HandData[]) => {
    if (gesture.type !== 'none' && gesture.confidence > 0.5) {
      setDetectedGesture(gesture.type);

      // 如果检测到当前教学的手势，自动进入下一个
      if (step === 'tutorial' && gesture.type === currentGesture.id) {
        setTimeout(() => {
          if (currentGestureIndex < gestureSteps.length - 1) {
            setCurrentGestureIndex(prev => prev + 1);
            setDetectedGesture(null);
          } else {
            setStep('ready');
          }
        }, 1500);
      }
    }
  }, [step, currentGestureIndex, currentGesture]);

  // 开始占卜（跳过教程）
  const startTutorial = async () => {
    const hasPermission = await requestCameraPermission();
    if (hasPermission) {
      setStep('ready');
    } else {
      setShowPermissionRequest(true);
    }
  };

  // 渲染介绍页
  const renderIntro = () => (
    <div className="text-center max-w-md mx-auto">
      {/* 猫咪引导 */}
      <div className="mb-8">
        <div className="relative w-20 h-20 mx-auto mb-4">
          <img
            src="https://api.dicebear.com/7.x/avataaars/svg?seed=cat-mystic&backgroundColor=2d1b4e&clothing=blazerAndShirt&eyes=default&mouth=smile"
            alt="猫咪占卜师"
            className="w-full h-full rounded-full border-2 border-[#c9a227]/50"
          />
        </div>
        <div className="cat-dialogue">
          <p className="text-lg leading-relaxed">
            <span className="text-glow-gold">「</span>
            喵~ 欢迎来到塔罗占卜<br />
            请先在心中默念你的问题...<br />
            然后跟随我学习手势操作
            <span className="text-glow-gold">」</span>
          </p>
        </div>
      </div>

      {/* 按钮 */}
      <div className="flex gap-4">
        <button
          onClick={onBack}
          className="flex-1 py-3 px-6 rounded-xl border border-[#9a8f7a]/40 text-[#9a8f7a] hover:border-[#c9a227]/60 hover:text-[#c9a227] transition-colors"
        >
          返回
        </button>
        <button
          onClick={startTutorial}
          className="flex-1 py-3 px-6 rounded-xl bg-[#c9a227] text-[#0a0a0a] font-medium hover:bg-[#d4b43a] transition-colors flex items-center justify-center gap-2"
        >
          开始占卜
          <ChevronRight className="w-4 h-4" />
        </button>
      </div>
    </div>
  );

  // 渲染教程页
  const renderTutorial = () => (
    <div className="w-full max-w-2xl mx-auto">
      {/* 进度指示 */}
      <div className="flex items-center justify-center gap-2 mb-6">
        {gestureSteps.map((_, index) => (
          <div
            key={index}
            className={`w-2 h-2 rounded-full transition-colors ${
              index === currentGestureIndex ? 'bg-[#c9a227]' : 'bg-[#9a8f7a]/30'
            }`}
          />
        ))}
      </div>

      {/* 当前手势教学 */}
      <div className="text-center mb-6">
        <div className="text-6xl mb-4">{currentGesture.icon}</div>
        <h3 className="text-2xl font-serif text-glow-gold mb-2">{currentGesture.title}</h3>
        <p className="text-[#9a8f7a]">{currentGesture.description}</p>
      </div>

      {/* 演示区域 */}
      <div className="relative aspect-video rounded-2xl overflow-hidden border-2 border-[#c9a227]/30 bg-[#1a1a1a]/80 mb-6">
        <CameraPreview
          onGestureDetected={handleGestureDetected}
          enabled={true}
          showPreview={true}
          gestureHint={`尝试做出：${currentGesture.title}`}
        />

        {/* 检测反馈 */}
        {detectedGesture === currentGesture.id && (
          <div className="absolute inset-0 flex items-center justify-center bg-[#c9a227]/20 animate-pulse">
            <div className="bg-[#0a0a0a]/90 px-6 py-3 rounded-xl border border-[#c9a227]">
              <p className="text-[#c9a227] font-medium">✓ 检测成功！</p>
            </div>
          </div>
        )}
      </div>

      {/* 操作按钮 */}
      <div className="flex items-center justify-between">
        <button
          onClick={() => setCurrentGestureIndex(prev => Math.max(0, prev - 1))}
          disabled={currentGestureIndex === 0}
          className="p-3 rounded-xl border border-[#9a8f7a]/40 text-[#9a8f7a] disabled:opacity-30 hover:border-[#c9a227]/60 hover:text-[#c9a227] transition-colors"
        >
          <ChevronLeft className="w-5 h-5" />
        </button>

        <div className="text-center">
          <p className="text-sm text-[#9a8f7a]">
            {currentGestureIndex + 1} / {gestureSteps.length}
          </p>
          <p className="text-xs text-[#9a8f7a]/60 mt-1">{currentGesture.demo}</p>
        </div>

        <button
          onClick={() => {
            if (currentGestureIndex < gestureSteps.length - 1) {
              setCurrentGestureIndex(prev => prev + 1);
              setDetectedGesture(null);
            } else {
              setStep('ready');
            }
          }}
          className="p-3 rounded-xl border border-[#c9a227]/40 text-[#c9a227] hover:bg-[#c9a227]/10 transition-colors"
        >
          <ChevronRight className="w-5 h-5" />
        </button>
      </div>

      {/* 跳过按钮 */}
      <button
        onClick={() => setStep('ready')}
        className="w-full mt-6 py-2 text-sm text-[#9a8f7a]/60 hover:text-[#9a8f7a] transition-colors"
      >
        跳过教程，直接开始
      </button>
    </div>
  );

  // 渲染准备完成页
  const renderReady = () => (
    <div className="text-center max-w-md mx-auto">
      {/* 猫咪 */}
      <div className="mb-8">
        <div className="relative w-24 h-24 mx-auto mb-4">
          <img
            src="https://api.dicebear.com/7.x/avataaars/svg?seed=cat-mystic&backgroundColor=2d1b4e&clothing=blazerAndShirt&eyes=default&mouth=smile"
            alt="猫咪占卜师"
            className="w-full h-full rounded-full border-2 border-[#c9a227]"
          />
          <div className="absolute -inset-2 border-2 border-[#c9a227]/30 rounded-full animate-pulse" />
        </div>
        <div className="cat-dialogue">
          <p className="text-xl leading-relaxed">
            <span className="text-glow-gold">「</span>
            准备就绪！<br />
            让我们开始占卜吧<br />
            记住在心中默念你的问题
            <span className="text-glow-gold">」</span>
          </p>
        </div>
      </div>

      {/* 手势速查 */}
      <div className="grid grid-cols-5 gap-2 mb-8">
        {gestureSteps.map((g) => (
          <div key={g.id} className="text-center p-2 rounded-lg bg-[#1a1a1a]/60">
            <div className="text-2xl mb-1">{g.icon}</div>
            <p className="text-xs text-[#9a8f7a]">{g.title.slice(0, 2)}</p>
          </div>
        ))}
      </div>

      {/* 开始按钮 */}
      <button
        onClick={onComplete}
        className="w-full py-4 px-8 rounded-xl bg-gradient-to-r from-[#c9a227] to-[#d4b43a] text-[#0a0a0a] font-medium text-lg hover:shadow-lg hover:shadow-[#c9a227]/30 transition-all"
      >
        开始占卜
      </button>
    </div>
  );

  // 渲染权限请求
  if (showPermissionRequest) {
    return (
      <div className="text-center max-w-md mx-auto p-8">
        <Camera className="w-16 h-16 mx-auto mb-4 text-[#c9a227]" />
        <h3 className="text-xl font-serif text-glow-gold mb-4">需要摄像头权限</h3>
        <p className="text-[#9a8f7a] mb-6">
          占卜需要通过摄像头识别你的手势动作。<br />
          请允许浏览器访问摄像头。
        </p>
        <div className="flex gap-4">
          <button
            onClick={onBack}
            className="flex-1 py-3 px-6 rounded-xl border border-[#9a8f7a]/40 text-[#9a8f7a]"
          >
            返回
          </button>
          <button
            onClick={() => {
              setShowPermissionRequest(false);
              requestCameraPermission().then(hasPermission => {
                if (hasPermission) {
                  setStep('tutorial');
                }
              });
            }}
            className="flex-1 py-3 px-6 rounded-xl bg-[#c9a227] text-[#0a0a0a]"
          >
            允许访问
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full">
      {step === 'intro' && renderIntro()}
      {step === 'tutorial' && renderTutorial()}
      {step === 'ready' && renderReady()}
    </div>
  );
}
