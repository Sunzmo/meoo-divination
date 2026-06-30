import { useRef, useEffect, useState, useCallback } from 'react';
import { useHandTracking, getHandLandmarks, type HandData } from '@/hooks/useHandTracking';
import { detectGesture, type GestureResult } from '@/utils/gestureDetection';
import { Camera, CameraOff } from 'lucide-react';
import type { Results } from '@mediapipe/hands';

interface CameraPreviewProps {
  onGestureDetected?: (gesture: GestureResult, hands: HandData[]) => void;
  enabled?: boolean;
  showPreview?: boolean;
  gestureHint?: string;
  minConfidence?: number;
}

export function CameraPreview({
  onGestureDetected,
  enabled = true,
  showPreview = true,
  gestureHint,
  minConfidence = 0.3
}: CameraPreviewProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [hasPermission, setHasPermission] = useState<boolean | null>(null);
  const [currentGesture, setCurrentGesture] = useState<GestureResult | null>(null);
  const [handCount, setHandCount] = useState(0);
  const [debugInfo, setDebugInfo] = useState<string>('');
  const [frameCount, setFrameCount] = useState(0);
  const gestureTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const lastGestureTimeRef = useRef<number>(0);
  const localFrameCountRef = useRef(0);

  const handleResults = useCallback((results: Results) => {
    localFrameCountRef.current++;
    
    // 每30帧更新一次显示
    if (localFrameCountRef.current % 30 === 0) {
      setFrameCount(localFrameCountRef.current);
    }
    
    const hands = getHandLandmarks(results);
    setHandCount(hands.length);

    const gesture = detectGesture(hands);
    setCurrentGesture(gesture);

    // 绘制手部关键点
    drawHandLandmarks(results);

    // 触发手势检测回调
    if (gesture.type !== 'none') {
      if (gesture.type === 'shuffling' || gesture.confidence > minConfidence) {
        onGestureDetected?.(gesture, hands);
      }
    }
  }, [onGestureDetected, minConfidence]);

  const { isInitialized, error, startCamera, stopCamera } = useHandTracking({
    enabled,
    onResults: handleResults
  });

  // 绘制手部关键点
  const drawHandLandmarks = (results: Results) => {
    const canvas = canvasRef.current;
    const video = videoRef.current;
    if (!canvas || !video) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // 设置画布尺寸
    canvas.width = video.videoWidth || 640;
    canvas.height = video.videoHeight || 480;

    // 清空画布
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // 绘制手部连线
    if (results.multiHandLandmarks) {
      results.multiHandLandmarks.forEach((landmarks) => {
        // 绘制连线
        ctx.strokeStyle = '#c9a227';
        ctx.lineWidth = 2;
        
        // 手指连线
        const fingers = [
          [0, 1, 2, 3, 4],      // 拇指
          [0, 5, 6, 7, 8],      // 食指
          [0, 9, 10, 11, 12],   // 中指
          [0, 13, 14, 15, 16],  // 无名指
          [0, 17, 18, 19, 20]   // 小指
        ];
        
        fingers.forEach(finger => {
          ctx.beginPath();
          ctx.moveTo(landmarks[finger[0]].x * canvas.width, landmarks[finger[0]].y * canvas.height);
          for (let i = 1; i < finger.length; i++) {
            ctx.lineTo(landmarks[finger[i]].x * canvas.width, landmarks[finger[i]].y * canvas.height);
          }
          ctx.stroke();
        });

        // 绘制关键点
        landmarks.forEach((landmark, index) => {
          ctx.beginPath();
          ctx.arc(landmark.x * canvas.width, landmark.y * canvas.height, 4, 0, 2 * Math.PI);
          ctx.fillStyle = index === 8 ? '#8b1a1a' : '#c9a227';
          ctx.fill();
        });
      });
    }
  };

  // 启动摄像头
  useEffect(() => {
    if (!enabled || !videoRef.current || !isInitialized) return;

    const initCamera = async () => {
      try {
        console.log('Requesting camera permission...');
        setDebugInfo('请求摄像头权限...');
        
        const stream = await navigator.mediaDevices.getUserMedia({
          video: { 
            width: { ideal: 640 }, 
            height: { ideal: 480 }, 
            facingMode: 'user' 
          }
        });

        console.log('Camera stream obtained');
        setDebugInfo('摄像头流已获取');

        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          
          // 等待视频元数据加载
          await new Promise<void>((resolve) => {
            const onLoadedMetadata = () => {
              console.log('Video metadata loaded');
              videoRef.current?.removeEventListener('loadedmetadata', onLoadedMetadata);
              resolve();
            };
            videoRef.current!.addEventListener('loadedmetadata', onLoadedMetadata);
          });
          
          // 等待视频可以播放
          await new Promise<void>((resolve) => {
            const onCanPlay = () => {
              console.log('Video can play');
              videoRef.current?.removeEventListener('canplay', onCanPlay);
              resolve();
            };
            videoRef.current!.addEventListener('canplay', onCanPlay);
          });
          
          // 确保视频正在播放
          if (videoRef.current.paused) {
            await videoRef.current.play();
          }
          
          console.log('Video ready state:', videoRef.current.readyState);
          console.log('Video playing:', !videoRef.current.paused);
          console.log('Video size:', videoRef.current.videoWidth, 'x', videoRef.current.videoHeight);
          
          setDebugInfo(`视频就绪: ${videoRef.current.videoWidth}x${videoRef.current.videoHeight}`);
          
          // 启动 MediaPipe
          await startCamera(videoRef.current);
          console.log('MediaPipe camera started');
          setDebugInfo('MediaPipe 已启动');
          setHasPermission(true);
        }
      } catch (err) {
        console.error('Camera error:', err);
        setDebugInfo(`错误: ${err instanceof Error ? err.message : '未知错误'}`);
        setHasPermission(false);
      }
    };

    initCamera();

    return () => {
      stopCamera();
      if (videoRef.current?.srcObject) {
        const tracks = (videoRef.current.srcObject as MediaStream).getTracks();
        tracks.forEach(track => track.stop());
      }
    };
  }, [enabled, isInitialized, startCamera, stopCamera]);

  // 手势名称映射
  const gestureNames: Record<string, string> = {
    none: '等待手势...',
    shuffling: '检测到：洗牌动作',
    cutting: '检测到：切牌动作',
    pointing: '检测到：指向',
    pinching: '检测到：捏合',
    palm_up: '检测到：手掌朝上',
    fist: '检测到：握拳',
    open_palm: '检测到：张开手掌',
    ok: '检测到：OK手势'
  };

  if (!enabled) return null;

  const handDetected = handCount > 0;

  return (
    <div className="relative">
      {/* 摄像头预览 — 160×120px with HUD styling */}
      {showPreview && (
        <div
          className="relative overflow-hidden bg-black/70"
          style={{
            width: '160px',
            height: '120px',
            borderRadius: '10px',
            border: '1px solid rgba(212, 175, 55, 0.25)',
            boxShadow: '0 4px 24px rgba(0, 0, 0, 0.6), 0 0 20px rgba(212, 175, 55, 0.08)',
          }}
        >
          {/* HUD corner brackets */}
          <div className="absolute top-0 left-0 w-4 h-4 border-t border-l border-[#d4af37]/60 rounded-tl-md" style={{ zIndex: 5 }} />
          <div className="absolute top-0 right-0 w-4 h-4 border-t border-r border-[#d4af37]/60 rounded-tr-md" style={{ zIndex: 5 }} />
          <div className="absolute bottom-0 left-0 w-4 h-4 border-b border-l border-[#d4af37]/60 rounded-bl-md" style={{ zIndex: 5 }} />
          <div className="absolute bottom-0 right-0 w-4 h-4 border-b border-r border-[#d4af37]/60 rounded-br-md" style={{ zIndex: 5 }} />

          {hasPermission === false ? (
            <div className="absolute inset-0 flex flex-col items-center justify-center text-[#9a8f7a] p-2">
              <CameraOff className="w-4 h-4 mb-1" />
              <p className="text-[9px] text-center">无法访问摄像头</p>
            </div>
          ) : (
            <>
              {/* Dark overlay for contrast */}
              <div className="absolute inset-0 bg-black/25" style={{ zIndex: 1 }} />

              <video
                ref={videoRef}
                className="absolute inset-0 w-full h-full object-cover transform scale-x-[-1]"
                playsInline
                muted
                autoPlay
              />
              <canvas
                ref={canvasRef}
                className="absolute inset-0 w-full h-full transform scale-x-[-1]"
                style={{ zIndex: 2 }}
              />

              {/* Scanline animation */}
              <div
                className="absolute inset-0 pointer-events-none"
                style={{
                  zIndex: 3,
                  background: 'repeating-linear-gradient(0deg, transparent, transparent 2px, rgba(0,0,0,0.03) 2px, rgba(0,0,0,0.03) 4px)',
                }}
              />
              <div
                className="absolute left-0 right-0 h-px pointer-events-none"
                style={{
                  zIndex: 3,
                  background: 'linear-gradient(90deg, transparent, rgba(212, 175, 55, 0.5), transparent)',
                  animation: 'scanlineMove 3s linear infinite',
                }}
              />

              {/* Top-left: gesture recognition label with pulse dot */}
              <div className="absolute top-2 left-2 flex items-center gap-1.5" style={{ zIndex: 4 }}>
                <div
                  className="w-1.5 h-1.5 rounded-full animate-pulse"
                  style={{
                    background: currentGesture && currentGesture.type !== 'none' ? '#4ade80' : '#d4af37',
                    boxShadow: currentGesture && currentGesture.type !== 'none'
                      ? '0 0 6px rgba(74, 222, 128, 0.8)'
                      : '0 0 6px rgba(212, 175, 55, 0.6)',
                  }}
                />
                <span className="text-[9px] text-[#d4af37]/80 tracking-wider" style={{ fontFamily: "'Rajdhani', sans-serif" }}>
                  手势识别中
                </span>
              </div>

              {/* Bottom: simplified status bar */}
              <div className="absolute bottom-1.5 left-2 right-2 flex items-center gap-2" style={{ zIndex: 4 }}>
                <div
                  className="w-1.5 h-1.5 rounded-full"
                  style={{ background: hasPermission ? '#4ade80' : '#ef4444' }}
                />
                <span className="text-[8px] text-[#9a8f7a]/80">已连接</span>
                <span className="text-[8px] text-[#9a8f7a]/30">|</span>
                <span className="text-[8px]" style={{ color: handDetected ? '#4ade80' : '#6b7280' }}>
                  手部: {handDetected ? '已锁定' : '未检测'}
                </span>
              </div>

              {/* Loading */}
              {!isInitialized && (
                <div className="absolute inset-0 flex items-center justify-center bg-black/80" style={{ zIndex: 5 }}>
                  <div className="text-[#d4af37] text-[10px]">初始化中...</div>
                </div>
              )}
            </>
          )}
        </div>
      )}
    </div>
  );
}
