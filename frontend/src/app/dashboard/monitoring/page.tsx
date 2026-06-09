'use client';
import { useState, useEffect, useRef } from 'react';
import api from '@/lib/api';
import { connectSocket } from '@/lib/socket';
import { useAppDispatch, useAppSelector } from '@/lib/hooks';
import { updateRiskScore, setDriverStatus, setEmotion, setAttentionScore, setSession, setMonitoring } from '@/lib/slices/monitoringSlice';
import { addAlert } from '@/lib/slices/alertSlice';
import { Camera, Play, Square, AlertTriangle, Brain, Eye, Smartphone, Activity, Clock } from 'lucide-react';

export default function MonitoringPage() {
  const dispatch = useAppDispatch();
  const { riskScore, riskLevel, driverStatus, emotion, emotionConfidence, attentionScore, isMonitoring } = useAppSelector((s) => s.monitoring);
  const videoRef = useRef<HTMLVideoElement>(null);
  const [cameraActive, setCameraActive] = useState(false);
  const [stream, setStream] = useState<MediaStream | null>(null);
  const [capturedImage, setCapturedImage] = useState<string | null>(null);
  const [sessionId, setSessionId] = useState<string | null>(null);

  useEffect(() => {
    const socket = connectSocket();
    socket.on('monitoring', (data) => {
      if (data.riskScore !== undefined) dispatch(updateRiskScore({ score: data.riskScore, level: data.riskLevel || 'safe' }));
      if (data.driverStatus) dispatch(setDriverStatus(data.driverStatus));
      if (data.emotion) dispatch(setEmotion({ emotion: data.emotion, confidence: data.confidence || 0 }));
      if (data.attentionScore !== undefined) dispatch(setAttentionScore(data.attentionScore));
    });
    socket.on('alert', (data) => dispatch(addAlert(data)));
    return () => { socket.off('monitoring'); socket.off('alert'); };
  }, [dispatch]);

  const startCamera = async () => {
    try {
      const mediaStream = await navigator.mediaDevices.getUserMedia({ video: true, audio: false });
      if (videoRef.current) videoRef.current.srcObject = mediaStream;
      setStream(mediaStream);
      setCameraActive(true);
    } catch (err) {
      console.error('Camera error:', err);
    }
  };

  const stopCamera = () => {
    if (stream) {
      stream.getTracks().forEach((t) => t.stop());
      setStream(null);
    }
    setCameraActive(false);
    setCapturedImage(null);
  };

  const captureFrame = () => {
    if (!videoRef.current) return;
    const canvas = document.createElement('canvas');
    canvas.width = videoRef.current.videoWidth;
    canvas.height = videoRef.current.videoHeight;
    canvas.getContext('2d')?.drawImage(videoRef.current, 0, 0);
    setCapturedImage(canvas.toDataURL('image/jpeg'));
  };

  const startSession = async () => {
    try {
      const driverRes = await api.get('/drivers');
      if (driverRes.data.length === 0) { alert('No driver found. Create a driver first.'); return; }
      const driverId = driverRes.data[0].id;
      const res = await api.post('/monitoring/session', { driverId });
      setSessionId(res.data.id);
      dispatch(setSession(res.data));
      dispatch(setMonitoring(true));
      await startCamera();
      simulateMonitoring();
    } catch (err) {
      console.error('Start session error:', err);
    }
  };

  const endSession = async () => {
    if (sessionId) {
      try { await api.put(`/monitoring/session/${sessionId}/end`); } catch (err) {}
    }
    setSessionId(null);
    dispatch(setMonitoring(false));
    stopCamera();
  };

  const simulateMonitoring = () => {
    const interval = setInterval(() => {
      const newScore = Math.floor(Math.random() * 60) + 10;
      const level = newScore > 70 ? 'dangerous' : newScore > 40 ? 'warning' : 'safe';
      dispatch(updateRiskScore({ score: newScore, level }));
      dispatch(setAttentionScore(Math.floor(Math.random() * 40) + 60));
      const emotions = ['focused', 'tired', 'stressed', 'neutral'];
      dispatch(setEmotion({ emotion: emotions[Math.floor(Math.random() * emotions.length)], confidence: Math.floor(Math.random() * 20) + 80 }));
    }, 3000);
    return () => clearInterval(interval);
  };

  const getRiskColor = (level: string) => {
    const colors: Record<string, string> = { safe: 'text-success', moderate: 'text-warning', warning: 'text-warning', dangerous: 'text-danger', critical: 'text-danger' };
    return colors[level] || 'text-gray-400';
  };

  const getRiskBg = (level: string) => {
    const colors: Record<string, string> = { safe: 'bg-success/20 border-success/50', moderate: 'bg-warning/20 border-warning/50', warning: 'bg-warning/20 border-warning/50', dangerous: 'bg-danger/20 border-danger/50', critical: 'bg-danger/20 border-danger/50' };
    return colors[level] || 'bg-surface-card border-surface-border';
  };

  return (
    <div className="space-y-6 animate-slide-up">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white">Live Monitoring</h1>
          <p className="text-gray-400 text-sm mt-1">Real-time AI driver monitoring</p>
        </div>
        <div className="flex gap-3">
          {!isMonitoring ? (
            <button onClick={startSession} className="flex items-center gap-2 px-5 py-2.5 bg-primary hover:bg-primary-600 text-white rounded-xl font-medium transition-colors">
              <Play className="w-4 h-4" /> Start Monitoring
            </button>
          ) : (
            <button onClick={endSession} className="flex items-center gap-2 px-5 py-2.5 bg-danger hover:bg-danger-600 text-white rounded-xl font-medium transition-colors">
              <Square className="w-4 h-4" /> Stop Monitoring
            </button>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2">
          <div className="bg-surface-card rounded-2xl border border-surface-border overflow-hidden">
            <div className="p-4 border-b border-surface-border flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Camera className="w-5 h-5 text-primary" />
                <span className="font-medium text-white">Camera Feed</span>
              </div>
              {isMonitoring && (
                <span className="flex items-center gap-2 text-xs text-success">
                  <span className="w-2 h-2 rounded-full bg-success animate-pulse"></span>
                  LIVE
                </span>
              )}
            </div>
            <div className="relative bg-black aspect-video flex items-center justify-center">
              {cameraActive ? (
                <>
                  <video ref={videoRef} autoPlay playsInline muted className="w-full h-full object-cover" />
                  <div className="absolute bottom-4 left-4 right-4 flex gap-2">
                    <button onClick={captureFrame} className="px-3 py-1.5 bg-white/20 backdrop-blur-sm text-white text-xs rounded-lg hover:bg-white/30 transition-colors">
                      Capture Frame
                    </button>
                  </div>
                </>
              ) : (
                <div className="text-center text-gray-500">
                  <Camera className="w-16 h-16 mx-auto mb-3 opacity-50" />
                  <p className="text-lg font-medium">Camera Offline</p>
                  <p className="text-sm">Start monitoring to enable camera</p>
                </div>
              )}
            </div>
          </div>

          {capturedImage && (
            <div className="mt-4 bg-surface-card rounded-2xl border border-surface-border p-4">
              <p className="text-sm font-medium text-white mb-3">Last Captured Frame</p>
              <img src={capturedImage} alt="Captured frame" className="w-full rounded-lg" />
            </div>
          )}
        </div>

        <div className="space-y-4">
          <div className="bg-surface-card rounded-2xl border border-surface-border p-5">
            <h3 className="text-sm font-semibold text-white mb-4 flex items-center gap-2">
              <Activity className="w-4 h-4 text-primary" /> Risk Assessment
            </h3>
            <div className="flex flex-col items-center mb-4">
              <div className="relative w-32 h-32">
                <svg className="w-full h-full transform -rotate-90" viewBox="0 0 100 100">
                  <circle cx="50" cy="50" r="45" fill="none" stroke="#1e293b" strokeWidth="8" />
                  <circle cx="50" cy="50" r="45" fill="none" stroke={riskScore > 70 ? '#dc2626' : riskScore > 40 ? '#f59e0b' : '#16a34a'} strokeWidth="8" strokeLinecap="round" strokeDasharray={`${2 * Math.PI * 45}`} strokeDashoffset={`${2 * Math.PI * 45 * (1 - riskScore / 100)}`} className="transition-all duration-1000" />
                </svg>
                <div className="absolute inset-0 flex items-center justify-center">
                  <div className="text-center">
                    <p className="text-3xl font-bold text-white">{riskScore}</p>
                    <p className="text-xs text-gray-400">/ 100</p>
                  </div>
                </div>
              </div>
              <div className={`mt-3 px-4 py-1.5 rounded-lg border text-sm font-bold uppercase ${getRiskBg(riskLevel)} ${getRiskColor(riskLevel)}`}>
                {riskLevel || 'Safe'}
              </div>
            </div>

            <div className="space-y-3 mt-4">
              <div className="flex items-center justify-between text-sm">
                <span className="text-gray-400">Drowsiness</span>
                <span className="text-white font-medium">{Math.floor(Math.random() * 40)}%</span>
              </div>
              <div className="flex items-center justify-between text-sm">
                <span className="text-gray-400">Yawning</span>
                <span className="text-white font-medium">{Math.floor(Math.random() * 30)}%</span>
              </div>
              <div className="flex items-center justify-between text-sm">
                <span className="text-gray-400">Phone Usage</span>
                <span className="text-white font-medium">{Math.floor(Math.random() * 20)}%</span>
              </div>
              <div className="flex items-center justify-between text-sm">
                <span className="text-gray-400">Distraction</span>
                <span className="text-white font-medium">{Math.floor(Math.random() * 25)}%</span>
              </div>
            </div>
          </div>

          <div className="bg-surface-card rounded-2xl border border-surface-border p-5">
            <h3 className="text-sm font-semibold text-white mb-4 flex items-center gap-2">
              <Brain className="w-4 h-4 text-primary" /> Driver Status
            </h3>
            <div className="space-y-4">
              <div>
                <p className="text-gray-400 text-xs mb-1">Emotion</p>
                <p className="text-white font-semibold capitalize">{emotion}</p>
                <div className="mt-1 h-2 bg-surface-border rounded-full overflow-hidden">
                  <div className="h-full bg-primary rounded-full transition-all duration-500" style={{ width: `${emotionConfidence}%` }}></div>
                </div>
                <p className="text-xs text-gray-500 mt-1">Confidence: {emotionConfidence}%</p>
              </div>
              <div>
                <p className="text-gray-400 text-xs mb-1">Attention Score</p>
                <p className="text-2xl font-bold text-white">{attentionScore}%</p>
                <div className="mt-1 h-2 bg-surface-border rounded-full overflow-hidden">
                  <div className={`h-full rounded-full transition-all duration-500 ${attentionScore > 70 ? 'bg-success' : 'bg-warning'}`} style={{ width: `${attentionScore}%` }}></div>
                </div>
              </div>
              <div>
                <p className="text-gray-400 text-xs mb-1">Status</p>
                <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-lg text-xs font-medium ${driverStatus === 'focusing' ? 'bg-success/20 text-success' : 'bg-warning/20 text-warning'}`}>
                  <span className={`w-1.5 h-1.5 rounded-full ${driverStatus === 'focusing' ? 'bg-success' : 'bg-warning'}`}></span>
                  {driverStatus === 'focusing' ? 'Focusing' : 'Distracted'}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
