'use client';
import { useState, useEffect, useRef } from 'react';
import api from '@/lib/api';
import { connectSocket } from '@/lib/socket';
import { useAppDispatch, useAppSelector } from '@/lib/hooks';
import { updateRiskScore, setDriverStatus, setEmotion, setAttentionScore, setSession, setMonitoring } from '@/lib/slices/monitoringSlice';
import { addAlert } from '@/lib/slices/alertSlice';
import { Camera, Play, Square, AlertTriangle, Brain, Eye, Activity, Shield, Gauge, Zap, Circle } from 'lucide-react';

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
    try { const ms = await navigator.mediaDevices.getUserMedia({ video: true, audio: false }); if (videoRef.current) videoRef.current.srcObject = ms; setStream(ms); setCameraActive(true); } catch (err) { console.error(err); }
  };
  const stopCamera = () => { if (stream) { stream.getTracks().forEach(t => t.stop()); setStream(null); } setCameraActive(false); setCapturedImage(null); };
  const captureFrame = () => {
    if (!videoRef.current) return;
    const c = document.createElement('canvas');
    c.width = videoRef.current.videoWidth; c.height = videoRef.current.videoHeight;
    c.getContext('2d')?.drawImage(videoRef.current, 0, 0);
    setCapturedImage(c.toDataURL('image/jpeg'));
  };

  const startSession = async () => {
    try {
      const dRes = await api.get('/drivers');
      if (dRes.data.length === 0) { alert('No driver found'); return; }
      const res = await api.post('/monitoring/session', { driverId: dRes.data[0].id });
      setSessionId(res.data.id); dispatch(setSession(res.data)); dispatch(setMonitoring(true));
      await startCamera();
      const interval = setInterval(() => {
        const ns = Math.floor(Math.random() * 60) + 10;
        dispatch(updateRiskScore({ score: ns, level: ns > 70 ? 'dangerous' : ns > 40 ? 'warning' : 'safe' }));
        dispatch(setAttentionScore(Math.floor(Math.random() * 40) + 60));
        dispatch(setEmotion({ emotion: ['focused', 'tired', 'stressed', 'neutral'][Math.floor(Math.random() * 4)], confidence: Math.floor(Math.random() * 20) + 80 }));
      }, 3000);
      (window as any).__mi = interval;
    } catch (err) { console.error(err); }
  };

  const endSession = async () => {
    if (sessionId) try { await api.put(`/monitoring/session/${sessionId}/end`); } catch (e) {}
    if ((window as any).__mi) clearInterval((window as any).__mi);
    setSessionId(null); dispatch(setMonitoring(false)); stopCamera();
  };

  const getGradient = (lvl: string) => {
    const m: Record<string, string> = { safe: 'from-emerald-500 to-green-600', moderate: 'from-amber-500 to-yellow-600', warning: 'from-orange-500 to-amber-600', dangerous: 'from-red-500 to-rose-600', critical: 'from-rose-500 to-pink-600' };
    return m[lvl] || 'from-primary-500 to-purple-600';
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-4xl font-bold text-white tracking-tight">
            <span className="gradient-text">Live Monitoring</span>
          </h1>
          <p className="text-gray-500 mt-1">Real-time AI-powered driver monitoring</p>
        </div>
        <div className="flex gap-3">
          {!isMonitoring ? (
            <button onClick={startSession} className="btn-primary flex items-center gap-2 text-sm">
              <Play className="w-4 h-4" /> Start Monitoring
            </button>
          ) : (
            <button onClick={endSession} className="flex items-center gap-2 px-5 py-2.5 bg-gradient-to-r from-red-500 to-rose-600 text-white font-semibold rounded-xl hover:from-red-600 hover:to-rose-700 transition-all shadow-lg shadow-red-500/25 text-sm">
              <Square className="w-4 h-4" /> Stop
            </button>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2">
          <div className="card overflow-hidden">
            <div className="px-5 py-4 border-b border-white/5 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-primary-400 to-purple-600 flex items-center justify-center">
                  <Camera className="w-5 h-5 text-white" />
                </div>
                <div>
                  <span className="font-medium text-white">Camera Feed</span>
                  <p className="text-[11px] text-gray-600">Driver facing camera</p>
                </div>
              </div>
              {isMonitoring && (
                <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-emerald-500/10 border border-emerald-500/20">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
                  <span className="text-[11px] font-medium text-emerald-400">LIVE</span>
                </div>
              )}
            </div>
            <div className="relative bg-black aspect-video flex items-center justify-center bg-gradient-to-br from-gray-900 via-black to-gray-900">
              {cameraActive ? (
                <>
                  <video ref={videoRef} autoPlay playsInline muted className="w-full h-full object-cover" />
                  <div className="absolute bottom-4 left-4 right-4 flex gap-2">
                    <button onClick={captureFrame} className="px-4 py-2 bg-black/40 backdrop-blur-md text-white text-xs rounded-xl hover:bg-black/60 transition-all border border-white/10">
                      Capture Frame
                    </button>
                    <div className="flex gap-1.5 ml-auto">
                      {['Focusing', 'Tracking', 'Analyzing'].map((s, i) => (
                        <span key={i} className="px-2.5 py-1 bg-black/30 rounded-lg text-[11px] text-gray-400 border border-white/5">{s}</span>
                      ))}
                    </div>
                  </div>
                  <div className="absolute top-4 left-4">
                    <div className="px-3 py-1.5 rounded-full bg-black/50 backdrop-blur-md text-xs text-emerald-400 border border-emerald-500/20 flex items-center gap-1.5">
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></span> Camera Active
                    </div>
                  </div>
                </>
              ) : (
                <div className="text-center">
                  <div className="w-20 h-20 rounded-2xl bg-white/[0.03] mx-auto mb-4 flex items-center justify-center border border-white/5">
                    <Camera className="w-10 h-10 text-gray-700" />
                  </div>
                  <p className="text-lg font-medium text-gray-500">Camera Offline</p>
                  <p className="text-sm text-gray-700 mt-1">Start monitoring to enable camera</p>
                </div>
              )}
            </div>
          </div>

          {capturedImage && (
            <div className="card mt-4 p-4">
              <div className="flex items-center gap-2 mb-3">
                <Zap className="w-4 h-4 text-primary-400" />
                <p className="text-sm font-medium text-white">Last Captured Frame</p>
              </div>
              <img src={capturedImage} alt="Frame" className="w-full rounded-xl" />
            </div>
          )}
        </div>

        <div className="space-y-4">
          <div className="card p-5">
            <h3 className="text-sm font-semibold text-white mb-5 flex items-center gap-2">
              <Shield className="w-4 h-4 text-primary-400" /> Risk Assessment
            </h3>
            <div className="flex flex-col items-center mb-5">
              <div className="relative w-36 h-36">
                <svg className="w-full h-full -rotate-90" viewBox="0 0 100 100">
                  <circle cx="50" cy="50" r="44" fill="none" stroke="rgba(255,255,255,0.04)" strokeWidth="5" />
                  <circle cx="50" cy="50" r="44" fill="none" stroke={riskScore > 70 ? '#ef4444' : riskScore > 40 ? '#f59e0b' : '#10b981'} strokeWidth="5" strokeLinecap="round" strokeDasharray={`${2 * Math.PI * 44}`} strokeDashoffset={`${2 * Math.PI * 44 * (1 - riskScore / 100)}`} className="risk-ring" />
                </svg>
                <div className="absolute inset-0 flex items-center justify-center">
                  <div className="text-center">
                    <p className="text-4xl font-bold text-white">{riskScore}</p>
                    <p className="text-[10px] text-gray-600">/ 100</p>
                  </div>
                </div>
              </div>
              <div className={`mt-4 h-7 px-5 rounded-full bg-gradient-to-r ${getGradient(riskLevel)} shadow-lg flex items-center`}>
                <span className="text-[11px] font-bold text-white uppercase tracking-wider">{riskLevel || 'Safe'}</span>
              </div>
            </div>

            <div className="space-y-3">
              {[
                { label: 'Drowsiness', value: Math.floor(Math.random() * 40), color: 'bg-red-500' },
                { label: 'Yawning', value: Math.floor(Math.random() * 30), color: 'bg-amber-500' },
                { label: 'Phone Usage', value: Math.floor(Math.random() * 20), color: 'bg-primary-500' },
                { label: 'Distraction', value: Math.floor(Math.random() * 25), color: 'bg-purple-500' },
              ].map((item, i) => (
                <div key={i}>
                  <div className="flex justify-between text-xs mb-1.5">
                    <span className="text-gray-500">{item.label}</span>
                    <span className="text-white font-medium">{item.value}%</span>
                  </div>
                  <div className="h-1.5 bg-white/[0.04] rounded-full overflow-hidden">
                    <div className={`h-full rounded-full ${item.color}`} style={{ width: `${item.value}%` }}></div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="card p-5">
            <h3 className="text-sm font-semibold text-white mb-5 flex items-center gap-2">
              <Brain className="w-4 h-4 text-primary-400" /> Driver Status
            </h3>
            <div className="space-y-5">
              <div>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-gray-500 text-xs">Emotion</span>
                  <span className="text-white font-semibold text-sm capitalize">{emotion}</span>
                </div>
                <div className="h-2 bg-white/[0.04] rounded-full overflow-hidden">
                  <div className="h-full rounded-full bg-gradient-to-r from-primary-400 to-purple-600 transition-all duration-500" style={{ width: `${emotionConfidence}%` }}></div>
                </div>
                <p className="text-[11px] text-gray-600 mt-1">{emotionConfidence}% confidence</p>
              </div>
              <div>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-gray-500 text-xs">Attention Score</span>
                  <span className="text-2xl font-bold text-white">{attentionScore}%</span>
                </div>
                <div className="h-2.5 bg-white/[0.04] rounded-full overflow-hidden">
                  <div className={`h-full rounded-full bg-gradient-to-r ${attentionScore > 70 ? 'from-emerald-500 to-green-600' : 'from-amber-500 to-yellow-600'} transition-all duration-500`} style={{ width: `${attentionScore}%` }}></div>
                </div>
              </div>
              <div className="bg-white/[0.03] rounded-xl p-3 flex items-center justify-between border border-white/5">
                <span className="text-gray-500 text-xs">Status</span>
                <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-lg text-xs font-medium ${
                  driverStatus === 'focusing' ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' : 'bg-amber-500/10 text-amber-400 border border-amber-500/20'
                }`}>
                  <span className={`w-1.5 h-1.5 rounded-full ${driverStatus === 'focusing' ? 'bg-emerald-500' : 'bg-amber-500'}`}></span>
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
