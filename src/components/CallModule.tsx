/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef } from 'react';
import {
  Phone, Video, Mic, MicOff, VideoOff, Monitor, LayoutGrid, Users,
  Hand, MessageSquare, AlertCircle, Radio, Disc, Camera, RefreshCw,
  Sparkles, CheckCircle2, ChevronRight, Settings, Maximize2
} from 'lucide-react';
import { CallSession, User } from '../types';
import { motion, AnimatePresence } from 'motion/react';

interface CallModuleProps {
  session: CallSession;
  peer: User;
  onEndCall: (duration: number, recordedUrl?: string) => void;
  currentUser: User;
}

export default function CallModule({ session, peer, onEndCall, currentUser }: CallModuleProps) {
  const [status, setStatus] = useState<CallSession['status']>(session.status);
  const [duration, setDuration] = useState(0);
  const [isMuted, setIsMuted] = useState(session.isMuted);
  const [isCameraOff, setIsCameraOff] = useState(session.isCameraOff);
  const [isScreenSharing, setIsScreenSharing] = useState(session.isScreenSharing);
  const [isBackgroundBlurred, setIsBackgroundBlurred] = useState(session.isBackgroundBlurred);
  const [isRecording, setIsRecording] = useState(session.isRecorded);
  const [recordedSecs, setRecordedSecs] = useState(0);
  const [raisedHand, setRaisedHand] = useState(false);
  const [showCaptions, setShowCaptions] = useState(true);
  const [activeCaption, setActiveCaption] = useState<string>('');
  const [signalingLog, setSignalingLog] = useState<string[]>([]);
  
  const localVideoRef = useRef<HTMLVideoElement | null>(null);
  const localStreamRef = useRef<MediaStream | null>(null);
  const timerRef = useRef<NodeJS.Timeout | null>(null);
  const recordTimerRef = useRef<NodeJS.Timeout | null>(null);

  // Setup Signaling Logs to simulate WebRTC sequence
  useEffect(() => {
    const logs = [
      ' Menginisiasi media lokal...',
      ' Menghubungi Firebase Signaling Server...',
      ` Mengirim pesan panggilan ke ${peer.name}...`,
    ];
    setSignalingLog([logs[0]]);

    const timer1 = setTimeout(() => {
      setSignalingLog(prev => [...prev, logs[1]]);
    }, 800);

    const timer2 = setTimeout(() => {
      setSignalingLog(prev => [...prev, logs[2]]);
      if (status === 'ringing') {
        setSignalingLog(prev => [...prev, ' Menunggu jawaban dari peer...']);
      }
    }, 1800);

    return () => {
      clearTimeout(timer1);
      clearTimeout(timer2);
    };
  }, [peer, status]);

  // Handle incoming / answered calls signaling transition
  useEffect(() => {
    if (status === 'connecting') {
      const logs = [
        ' Mempersiapkan penukaran SDP Offer/Answer...',
        ' SDP Offer dikirim ke remote peer.',
        ' SDP Answer diterima dari remote peer.',
        ' Mengumpulkan ICE Candidates...',
        ' WebRTC Peer-to-Peer Terbentuk!',
      ];

      let delay = 300;
      logs.forEach((log, index) => {
        setTimeout(() => {
          setSignalingLog(prev => [...prev, log]);
          if (index === logs.length - 1) {
            setStatus('connected');
          }
        }, delay);
        delay += 600;
      });
    }
  }, [status]);

  // Duration Timer
  useEffect(() => {
    if (status === 'connected') {
      timerRef.current = setInterval(() => {
        setDuration(prev => prev + 1);
      }, 1000);
    }
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [status]);

  // Recording Timer
  useEffect(() => {
    if (isRecording) {
      recordTimerRef.current = setInterval(() => {
        setRecordedSecs(prev => prev + 1);
      }, 1000);
    } else {
      if (recordTimerRef.current) clearInterval(recordTimerRef.current);
    }
    return () => {
      if (recordTimerRef.current) clearInterval(recordTimerRef.current);
    };
  }, [isRecording]);

  // Handle Web camera and microphone stream
  useEffect(() => {
    if (session.type === 'video' && status === 'connected' && !isCameraOff && !isScreenSharing) {
      navigator.mediaDevices.getUserMedia({ video: true, audio: true })
        .then(stream => {
          localStreamRef.current = stream;
          if (localVideoRef.current) {
            localVideoRef.current.srcObject = stream;
          }
        })
        .catch(err => {
          console.warn('Camera/mic access denied, utilizing video preview simulator:', err);
        });
    } else {
      // Stop stream if camera disabled
      if (localStreamRef.current) {
        localStreamRef.current.getTracks().forEach(track => track.stop());
        localStreamRef.current = null;
      }
    }

    return () => {
      if (localStreamRef.current) {
        localStreamRef.current.getTracks().forEach(track => track.stop());
      }
    };
  }, [isCameraOff, status, isScreenSharing, session.type]);

  // Simulate Live Captions / Subtitles
  useEffect(() => {
    if (status === 'connected' && showCaptions) {
      const captions = [
        `Halo, selamat pagi rekan-rekan. Terima kasih sudah bergabung.`,
        `Terkait progres pengembangan modul TMS, silakan dilaporkan.`,
        `Kami sedang menyelesaikan sinkronisasi WebRTC untuk fitur Voice/Video Call.`,
        `Figma mockup untuk chat interface juga sudah siap divalidasi.`,
        `Luar biasa tim! Mari kita pastikan semua fungsionalitas berjalan sempurna.`
      ];
      
      let index = 0;
      const interval = setInterval(() => {
        const speaker = index % 2 === 0 ? peer.name : currentUser.name;
        setActiveCaption(`[${speaker}]: "${captions[index % captions.length]}"`);
        index++;
      }, 5000);

      return () => clearInterval(interval);
    } else {
      setActiveCaption('');
    }
  }, [status, showCaptions, peer, currentUser]);

  const handleAnswerCall = () => {
    setStatus('connecting');
  };

  const formatDuration = (secs: number) => {
    const mins = Math.floor(secs / 60);
    const remaining = secs % 60;
    return `${mins.toString().padStart(2, '0')}:${remaining.toString().padStart(2, '0')}`;
  };

  const handleToggleMute = () => {
    setIsMuted(!isMuted);
    if (localStreamRef.current) {
      localStreamRef.current.getAudioTracks().forEach(track => {
        track.enabled = !track.enabled;
      });
    }
  };

  const handleToggleCamera = () => {
    setIsCameraOff(!isCameraOff);
  };

  const handleToggleScreenShare = () => {
    setIsScreenSharing(!isScreenSharing);
  };

  const handleToggleRecording = () => {
    if (!isRecording) {
      setIsRecording(true);
      setRecordedSecs(0);
    } else {
      setIsRecording(false);
    }
  };

  return (
    <div id="call-module-container" className="fixed inset-0 z-50 bg-[#09090B] flex flex-col items-center justify-between text-gray-100 font-sans select-none overflow-hidden">
      
      {/* Upper Status Bar */}
      <div className="w-full flex justify-between items-center px-6 py-4 bg-gradient-to-b from-[#121216]/80 to-transparent z-10">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center text-indigo-400">
            {session.type === 'video' ? <Video className="w-5 h-5" /> : <Phone className="w-5 h-5" />}
          </div>
          <div>
            <h1 className="font-display font-semibold tracking-wide text-sm md:text-base text-gray-100 flex items-center gap-2">
              TMS P2P Media Engine
              {isRecording && (
                <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-md bg-red-500/20 text-red-400 text-xs font-mono font-medium animate-pulse">
                  <Disc className="w-3 h-3 text-red-500" /> REC {formatDuration(recordedSecs)}
                </span>
              )}
            </h1>
            <p className="text-xs text-gray-400 font-mono tracking-wider uppercase">
              {status === 'ringing' ? 'Incoming Call Connection' : `Koneksi • ${peer.role}`}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-4">
          {status === 'connected' && (
            <div className="bg-[#121216]/90 border border-white/5 rounded-lg px-3 py-1 font-mono text-sm tracking-widest text-emerald-400 shadow-md">
              {formatDuration(duration)}
            </div>
          )}
          <div className="text-xs text-gray-500 hidden md:block">
            IP: 192.168.1.1 (P2P Mesh)
          </div>
        </div>
      </div>

      {/* Main Connection Workspace */}
      <div className="flex-1 w-full max-w-7xl px-4 md:px-8 flex flex-col lg:flex-row gap-6 items-center justify-center relative">
        
        {/* LEFT / CENTER STAGE: Remote Peer Display */}
        <div className="relative flex-1 w-full aspect-video rounded-3xl bg-[#0F0F12] border border-white/5 overflow-hidden shadow-2xl flex items-center justify-center">
          
          {/* WebRTC Signaling Overlays */}
          {status !== 'connected' ? (
            <div className="absolute inset-0 bg-[#09090B]/95 flex flex-col items-center justify-center p-6 z-20 text-center">
              
              {status === 'ringing' ? (
                <div className="flex flex-col items-center max-w-md animate-fade-in">
                  <div className="relative mb-6">
                    <img
                      src={peer.avatar}
                      alt={peer.name}
                      className="w-24 h-24 rounded-full border-4 border-indigo-500 object-cover shadow-2xl"
                    />
                    <div className="absolute -bottom-1 -right-1 p-2 bg-indigo-500 rounded-full border-2 border-[#09090B] animate-bounce">
                      <Phone className="w-5 h-5 text-white" />
                    </div>
                  </div>
                  <h2 className="font-display text-2xl font-bold mb-1">{peer.name}</h2>
                  <p className="text-gray-400 text-sm mb-8">{peer.role} memanggil Anda...</p>

                  <div className="flex items-center gap-4">
                    <button
                      id="btn-call-decline"
                      onClick={() => onEndCall(0)}
                      className="px-6 py-3 bg-red-600 hover:bg-red-700 text-white rounded-2xl flex items-center gap-2 font-semibold transition-all shadow-lg hover:shadow-red-600/20 hover:-translate-y-0.5 active:translate-y-0"
                    >
                      <Phone className="w-5 h-5 rotate-[135deg]" /> Tolak
                    </button>
                    <button
                      id="btn-call-accept"
                      onClick={handleAnswerCall}
                      className="px-6 py-3 bg-emerald-500 hover:bg-emerald-600 text-white rounded-2xl flex items-center gap-2 font-semibold transition-all shadow-lg hover:shadow-emerald-500/20 hover:-translate-y-0.5 active:translate-y-0"
                    >
                      <Video className="w-5 h-5" /> Terima Panggilan
                    </button>
                  </div>
                </div>
              ) : (
                <div className="flex flex-col items-center max-w-lg w-full px-6">
                  <div className="w-16 h-16 rounded-full border-4 border-t-indigo-500 border-r-indigo-500 border-b-white/5 border-l-white/5 animate-spin mb-6" />
                  <h3 className="font-display font-semibold text-lg text-indigo-400 mb-2">
                    Membangun Peer Connection
                  </h3>
                  <p className="text-xs text-gray-400 mb-6 font-mono">
                    Firebase Signaling & WebRTC handshake active
                  </p>

                  <div className="w-full bg-[#121216] border border-white/5 rounded-2xl p-4 text-left font-mono text-[11px] leading-relaxed text-gray-400 space-y-1 max-h-40 overflow-y-auto scrollbar-none shadow-inner">
                    {signalingLog.map((log, index) => (
                      <div key={index} className="flex items-start gap-1.5">
                        <span className="text-emerald-500 select-none">✓</span>
                        <span>{log}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          ) : null}

          {/* ACTIVE CALL STAGE */}
          {status === 'connected' && (
            <div className="absolute inset-0 w-full h-full">
              {isScreenSharing ? (
                /* Screen Sharing Simulation layout */
                <div className="absolute inset-0 bg-[#121216] flex flex-col p-4 animate-fade-in">
                  <div className="flex justify-between items-center mb-2 bg-white/5 px-4 py-2 rounded-lg border border-white/10">
                    <span className="text-xs font-mono text-emerald-400 flex items-center gap-1.5 font-semibold">
                      <Radio className="w-3.5 h-3.5 animate-pulse" /> Berbagi Layar Aktif
                    </span>
                    <span className="text-xs text-gray-300">Layar Presentasi Desktop Andi.png</span>
                  </div>
                  <div className="flex-1 bg-[#0F0F12] border border-white/5 rounded-xl flex items-center justify-center relative overflow-hidden">
                    <div className="absolute inset-0 opacity-10 bg-[linear-gradient(to_right,#808080_1px,transparent_1px),linear-gradient(to_bottom,#808080_1px,transparent_1px)] bg-[size:24px_24px]" />
                    <div className="text-center p-6 max-w-sm z-10">
                      <Monitor className="w-16 h-16 text-indigo-400 mx-auto mb-4 animate-pulse" />
                      <h4 className="font-semibold mb-1 text-sm text-slate-100">Figma Prototype: TMS v2 Core</h4>
                      <p className="text-xs text-slate-400 leading-relaxed">
                        Andi sedang mendemokan dashboard utama sistem komunikasi.
                      </p>
                    </div>
                  </div>
                </div>
              ) : (
                /* Peer video stream */
                <div className="w-full h-full relative">
                  {session.type === 'video' ? (
                    <div className="w-full h-full bg-slate-950 flex items-center justify-center relative">
                      {/* Stylized high fidelity looping placeholder image */}
                      <img
                        src="https://images.unsplash.com/photo-1531403009284-440f080d1e12?w=1080"
                        alt="Workspace Stream"
                        className={`w-full h-full object-cover transition-all duration-700 ${isBackgroundBlurred ? 'blur-md scale-105' : ''}`}
                      />
                      {/* Name Card */}
                      <div className="absolute bottom-4 left-4 bg-[#121216]/90 border border-white/5 text-gray-100 text-xs px-3 py-1.5 rounded-lg flex items-center gap-2 font-semibold">
                        <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                        {peer.name}
                      </div>
                    </div>
                  ) : (
                    /* Voice call card view */
                    <div className="w-full h-full bg-[#0F0F12] flex flex-col items-center justify-center">
                      <div className="relative mb-6">
                        <div className="absolute inset-0 rounded-full bg-indigo-500/20 blur-xl animate-pulse scale-150" />
                        <img
                          src={peer.avatar}
                          alt={peer.name}
                          className="w-32 h-32 rounded-full object-cover border-4 border-indigo-500/50 relative z-10 shadow-2xl"
                        />
                      </div>
                      <h2 className="font-display text-2xl font-bold text-gray-100 mb-1">{peer.name}</h2>
                      <p className="text-sm text-gray-400 mb-3">{peer.role}</p>
                      <div className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#121216] border border-white/5 text-xs font-mono text-emerald-400">
                        <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-ping" />
                        Audio Call P2P Connected
                      </div>
                    </div>
                  )}

                  {/* Raised hand indicator */}
                  {raisedHand && (
                    <div className="absolute top-4 left-4 bg-yellow-500 border border-yellow-400 text-slate-950 px-3 py-1.5 rounded-lg flex items-center gap-2 text-xs font-bold shadow-lg animate-bounce">
                      <Hand className="w-4 h-4 fill-slate-950" /> {currentUser.name} Mengacungkan Tangan
                    </div>
                  )}
                </div>
              )}

              {/* LIVE CAPTIONS BAR */}
              {showCaptions && activeCaption && (
                <div className="absolute bottom-16 left-1/2 -translate-x-1/2 bg-[#09090B]/85 backdrop-blur-md border border-white/10 px-5 py-2.5 rounded-2xl max-w-xl text-center shadow-2xl z-10 animate-fade-in">
                  <p className="text-xs md:text-sm font-medium leading-relaxed tracking-wide text-indigo-200">
                    {activeCaption}
                  </p>
                </div>
              )}
            </div>
          )}
        </div>

        {/* RIGHT STAGE: User local stream (Picture in Picture) */}
        {status === 'connected' && session.type === 'video' && (
          <div className="w-full lg:w-72 aspect-video lg:aspect-[3/4] bg-[#121216] border border-white/5 rounded-3xl overflow-hidden shadow-2xl relative self-stretch lg:max-h-[400px]">
            {isCameraOff ? (
              <div className="w-full h-full flex flex-col items-center justify-center p-4 text-center">
                <VideoOff className="w-8 h-8 text-gray-500 mb-2" />
                <span className="text-xs text-gray-400 font-semibold">Kamera Dinonaktifkan</span>
              </div>
            ) : (
              <div className="w-full h-full relative bg-slate-950">
                {/* Real webcam stream */}
                <video
                  ref={localVideoRef}
                  autoPlay
                  playsInline
                  muted
                  className={`w-full h-full object-cover transform -scale-x-100 ${isBackgroundBlurred ? 'blur-sm' : ''}`}
                />
                
                {/* Fallback avatar if local video stream fails */}
                <div className="absolute inset-0 flex items-center justify-center bg-slate-950/60 pointer-events-none opacity-0 hover:opacity-100 transition-opacity">
                  <span className="text-xs text-slate-400">Kamera Lokal Aktif</span>
                </div>

                <div className="absolute bottom-3 left-3 bg-[#0F0F12]/85 border border-white/5 text-gray-100 text-[10px] px-2 py-1 rounded-md font-semibold">
                  Hanif (Anda)
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Bottom Floating Control Center */}
      <div className="w-full py-6 px-6 bg-gradient-to-t from-[#09090B] to-[#09090B]/50 backdrop-blur-md z-10 border-t border-white/5">
        <div className="max-w-4xl mx-auto flex flex-col md:flex-row gap-4 items-center justify-between">
          
          {/* Quick toggle options */}
          <div className="flex items-center gap-2">
            <button
              id="btn-call-captions"
              onClick={() => setShowCaptions(!showCaptions)}
              className={`p-2.5 rounded-xl border text-xs font-semibold flex items-center gap-1.5 transition-all ${
                showCaptions
                  ? 'bg-indigo-500/10 border-indigo-500/30 text-indigo-400'
                  : 'border-white/10 text-gray-450 hover:bg-white/5'
              }`}
              title="Toggle Live Captions"
            >
              <MessageSquare className="w-4 h-4" />
              <span className="hidden md:inline">Live Caption</span>
            </button>

            <button
              id="btn-call-rec"
              onClick={handleToggleRecording}
              className={`p-2.5 rounded-xl border text-xs font-semibold flex items-center gap-1.5 transition-all ${
                isRecording
                  ? 'bg-red-500/10 border-red-500/30 text-red-400'
                  : 'border-white/10 text-gray-450 hover:bg-white/5'
              }`}
              title={isRecording ? 'Berhenti Rekam' : 'Rekam Pertemuan'}
            >
              <Disc className={`w-4 h-4 ${isRecording ? 'animate-pulse' : ''}`} />
              <span className="hidden md:inline">Rekam</span>
            </button>
          </div>

          {/* Core Controls */}
          <div className="flex items-center gap-3">
            {/* Mic */}
            <button
              id="btn-call-mic"
              onClick={handleToggleMute}
              className={`p-4 rounded-2xl transition-all shadow-lg ${
                isMuted
                  ? 'bg-red-500/20 text-red-400 border border-red-500/30'
                  : 'bg-[#121216] hover:bg-white/10 text-gray-100 border border-white/10'
              }`}
              title={isMuted ? 'Nyalakan Mic' : 'Bisukan Mic'}
            >
              {isMuted ? <MicOff className="w-6 h-6" /> : <Mic className="w-6 h-6" />}
            </button>

            {/* Video Toggle (only if video call type) */}
            {session.type === 'video' && (
              <button
                id="btn-call-video"
                onClick={handleToggleCamera}
                className={`p-4 rounded-2xl transition-all shadow-lg ${
                  isCameraOff
                    ? 'bg-red-500/20 text-red-400 border border-red-500/30'
                    : 'bg-[#121216] hover:bg-white/10 text-gray-100 border border-white/10'
                }`}
                title={isCameraOff ? 'Nyalakan Kamera' : 'Matikan Kamera'}
              >
                {isCameraOff ? <VideoOff className="w-6 h-6" /> : <Video className="w-6 h-6" />}
              </button>
            )}

            {/* Share Screen */}
            <button
              id="btn-call-share"
              onClick={handleToggleScreenShare}
              disabled={status !== 'connected'}
              className={`p-4 rounded-2xl transition-all shadow-lg ${
                isScreenSharing
                  ? 'bg-indigo-600 text-white border border-indigo-500'
                  : 'bg-[#121216] hover:bg-white/10 text-gray-100 border border-white/10 disabled:opacity-40 disabled:cursor-not-allowed'
              }`}
              title="Berbagi Layar"
            >
              <Monitor className="w-6 h-6" />
            </button>

            {/* Hand Raise */}
            <button
              id="btn-call-hand"
              onClick={() => setRaisedHand(!raisedHand)}
              disabled={status !== 'connected'}
              className={`p-4 rounded-2xl transition-all shadow-lg ${
                raisedHand
                  ? 'bg-yellow-500 text-slate-950 border border-yellow-400'
                  : 'bg-[#121216] hover:bg-white/10 text-gray-100 border border-white/10 disabled:opacity-40 disabled:cursor-not-allowed'
              }`}
              title="Angkat Tangan"
            >
              <Hand className="w-6 h-6" />
            </button>

            {/* END CALL (Red) */}
            <button
              id="btn-call-hangup"
              onClick={() => onEndCall(duration, isRecording ? 'MOCK_RECORDING_URL_apollo' : undefined)}
              className="p-4 bg-red-600 hover:bg-red-700 text-white rounded-2xl transition-all shadow-lg shadow-red-600/20 hover:-translate-y-0.5 active:translate-y-0"
              title="Akhiri Panggilan"
            >
              <Phone className="w-6 h-6 rotate-[135deg] fill-white" />
            </button>
          </div>

          {/* Right Extras */}
          <div className="flex items-center gap-2">
            {session.type === 'video' && status === 'connected' ? (
              <button
                id="btn-call-blur"
                onClick={() => setIsBackgroundBlurred(!isBackgroundBlurred)}
                className={`p-2.5 rounded-xl border text-xs font-semibold flex items-center gap-1.5 transition-all ${
                  isBackgroundBlurred
                    ? 'bg-indigo-500/10 border-indigo-500/30 text-indigo-400'
                    : 'border-white/10 text-gray-450 hover:bg-white/5'
                }`}
                title="Blur Background"
              >
                <Sparkles className="w-4 h-4" />
                <span className="hidden md:inline">Blur BG</span>
              </button>
            ) : null}
            <div className="text-xs text-gray-400 font-mono tracking-wider">
              {session.type.toUpperCase()} • P2P
            </div>
          </div>

        </div>
      </div>

    </div>
  );
}
