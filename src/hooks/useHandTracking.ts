import { useEffect, useRef, useState, useCallback } from 'react';
import { Hands, Results } from '@mediapipe/hands';
import { Camera } from '@mediapipe/camera_utils';

export interface HandLandmark {
  x: number;
  y: number;
  z: number;
}

export interface HandData {
  landmarks: HandLandmark[];
  handedness: 'Left' | 'Right';
  score: number;
}

export interface UseHandTrackingOptions {
  onResults?: (results: Results) => void;
  enabled?: boolean;
  videoElement?: HTMLVideoElement | null;
}

export function useHandTracking(options: UseHandTrackingOptions = {}) {
  const { onResults, enabled = true, videoElement } = options;
  const [isInitialized, setIsInitialized] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const handsRef = useRef<Hands | null>(null);
  const cameraRef = useRef<Camera | null>(null);
  const initAttemptedRef = useRef(false);
  const resultsCallbackRef = useRef(onResults);

  // 保持回调引用最新
  useEffect(() => {
    resultsCallbackRef.current = onResults;
  }, [onResults]);

  // 初始化 MediaPipe Hands
  useEffect(() => {
    if (!enabled || initAttemptedRef.current) return;
    initAttemptedRef.current = true;

    const initHands = async () => {
      try {
        console.log('Initializing MediaPipe Hands...');

        // 确保全局 Module 对象存在
        // @ts-ignore
        const win = window as any;
        if (!win.Module) {
          win.Module = {};
        }
        
        // 添加必要的 FS 存根函数
        const fsStubs = [
          'FS_createPath', 'FS_createDataFile', 'FS_createLazyFile', 
          'FS_createDevice', 'FS_unlink', 'FS_mkdir', 'FS_chmod',
          'FS_writeFile', 'FS_readFile', 'FS_stat', 'FS_isDir',
          'FS_isFile', 'FS_isLink', 'FS_lookupPath', 'FS_getMode',
          'FS_joinPath', 'FS_normalizePath', 'FS_getPath', 'FS_hashName',
          'FS_hashRemoveNode', 'FS_hashAddNode', 'FS_hashMoveNode',
          'FS_readdir', 'FS_rmdir', 'FS_rename', 'FS_syncfs',
          'FS_mount', 'FS_unmount', 'FS_msync', 'FS_truncate',
          'FS_ftruncate', 'FS_utime', 'FS_open', 'FS_close',
          'FS_llseek', 'FS_read', 'FS_write', 'FS_allocate',
          'FS_mmap', 'FS_munmap', 'FS_ioctl', 'FS_poll',
          'FS_createStream', 'FS_getStream', 'FS_closeStream'
        ];
        
        fsStubs.forEach(stub => {
          if (!win.Module[stub]) {
            win.Module[stub] = stub === 'FS_stat' 
              ? () => ({ mode: 0 }) 
              : stub.startsWith('FS_is') 
                ? () => false 
                : stub === 'FS_open' || stub === 'FS_createStream'
                  ? () => ({ fd: 1 })
                  : stub === 'FS_llseek' || stub === 'FS_read' || stub === 'FS_write'
                    ? () => 0
                    : () => {};
          }
        });

        console.log('FS stubs initialized');

        const hands = new Hands({
          locateFile: (file) => {
            console.log('Loading MediaPipe file:', file);
            return `https://cdn.jsdelivr.net/npm/@mediapipe/hands/${file}`;
          }
        });

        hands.setOptions({
          maxNumHands: 2,
          modelComplexity: 1,
          minDetectionConfidence: 0.3,
          minTrackingConfidence: 0.3
        });

        // 设置结果回调
        hands.onResults((results) => {
          console.log('MediaPipe onResults called, hands:', results.multiHandLandmarks?.length || 0);
          resultsCallbackRef.current?.(results);
        });

        // 等待 WASM 加载
        console.log('Waiting for WASM to load...');
        let wasmCheckCount = 0;
        const maxWASMChecks = 100; // 最多等待10秒
        
        await new Promise<void>((resolve, reject) => {
          const checkWASM = () => {
            wasmCheckCount++;
            // @ts-ignore
            const win = window as any;
            
            // 检查 WASM 是否加载完成
            if (win.Module && (win.Module.asm || win.Module.wasmBinary || win.Module.ready)) {
              console.log('WASM loaded successfully after', wasmCheckCount, 'checks');
              resolve();
            } else if (wasmCheckCount >= maxWASMChecks) {
              console.warn('WASM load timeout, proceeding anyway...');
              resolve(); // 超时也继续，因为有时 WASM 已经加载但检测不到
            } else {
              setTimeout(checkWASM, 100);
            }
          };
          checkWASM();
        });

        // 额外等待一小段时间确保初始化完成
        await new Promise(resolve => setTimeout(resolve, 500));

        handsRef.current = hands;
        console.log('MediaPipe Hands initialized successfully');
        setIsInitialized(true);
        setError(null);
      } catch (err) {
        console.error('Hands initialization error:', err);
        setError(err instanceof Error ? err.message : 'Failed to initialize hands');
        initAttemptedRef.current = false;
      }
    };

    initHands();

    return () => {
      if (handsRef.current) {
        handsRef.current.close();
        handsRef.current = null;
      }
      initAttemptedRef.current = false;
    };
  }, [enabled]);

  // 启动摄像头
  const startCamera = useCallback(async (video: HTMLVideoElement) => {
    if (!handsRef.current) {
      setError('Hands not initialized');
      return;
    }

    try {
      console.log('Starting camera with MediaPipe...');
      
      // 确保视频元素已准备好
      if (video.paused || video.ended) {
        console.log('Video not playing, waiting...');
        await new Promise<void>((resolve, reject) => {
          const checkVideo = () => {
            if (!video.paused && !video.ended && video.videoWidth > 0) {
              resolve();
            } else {
              setTimeout(checkVideo, 100);
            }
          };
          // 超时处理
          setTimeout(() => reject(new Error('Video play timeout')), 5000);
          checkVideo();
        });
      }

      console.log('Video ready, dimensions:', video.videoWidth, 'x', video.videoHeight);

      let frameCount = 0;
      let lastLogTime = Date.now();
      
      const camera = new Camera(video, {
        onFrame: async () => {
          frameCount++;
          const now = Date.now();
          
          // 每秒记录一次帧数
          if (now - lastLogTime >= 1000) {
            console.log('FPS:', frameCount, 'frames in last second');
            frameCount = 0;
            lastLogTime = now;
          }
          
          try {
            if (handsRef.current && video.readyState >= 2) {
              await handsRef.current.send({ image: video });
            }
          } catch (e) {
            console.error('Send error:', e);
          }
        },
        width: 640,
        height: 480
      });

      await camera.start();
      cameraRef.current = camera;
      console.log('Camera started successfully');
      setError(null);
    } catch (err) {
      console.error('Camera error:', err);
      setError(err instanceof Error ? err.message : 'Failed to start camera');
    }
  }, []);

  // 停止摄像头
  const stopCamera = useCallback(() => {
    if (cameraRef.current) {
      cameraRef.current.stop();
      cameraRef.current = null;
    }
  }, []);

  return {
    isInitialized,
    error,
    startCamera,
    stopCamera,
    hands: handsRef.current
  };
}

// 获取手部关键点
export function getHandLandmarks(results: Results): HandData[] {
  if (!results.multiHandLandmarks || !results.multiHandedness) {
    return [];
  }

  return results.multiHandLandmarks.map((landmarks, index) => ({
    landmarks: landmarks.map(l => ({ x: l.x, y: l.y, z: l.z })),
    handedness: results.multiHandedness![index].label as 'Left' | 'Right',
    score: results.multiHandedness![index].score
  }));
}
