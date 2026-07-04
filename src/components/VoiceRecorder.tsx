/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useRef, useEffect } from 'react';
import { Mic, Square, Trash2, Send, Play, Pause, RefreshCw } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface VoiceRecorderProps {
  onSendVoice: (audioUrl: string, duration: number) => void;
  onCancel: () => void;
}

export default function VoiceRecorder({ onSendVoice, onCancel }: VoiceRecorderProps) {
  const [isRecording, setIsRecording] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [duration, setDuration] = useState(0);
  const [audioBlob, setAudioBlob] = useState<Blob | null>(null);
  const [audioUrl, setAudioUrl] = useState<string | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [playbackRate, setPlaybackRate] = useState<number>(1);
  const [waveData, setWaveData] = useState<number[]>(Array(30).fill(10));

  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);
  const timerRef = useRef<NodeJS.Timeout | null>(null);
  const audioContextRef = useRef<AudioContext | null>(null);
  const analyserRef = useRef<AnalyserNode | null>(null);
  const animationFrameRef = useRef<number | null>(null);
  const audioPlayerRef = useRef<HTMLAudioElement | null>(null);

  // Start recording when component mounts
  useEffect(() => {
    startRecording();
    return () => {
      cleanupMedia();
    };
  }, []);

  // Duration timer
  useEffect(() => {
    if (isRecording && !isPaused) {
      timerRef.current = setInterval(() => {
        setDuration((prev) => prev + 1);
        // Random wave fallback if Web Audio fails or permissions are denied
        if (!analyserRef.current) {
          setWaveData((prev) => {
            const next = [...prev.slice(1)];
            next.push(Math.floor(Math.random() * 40) + 10);
            return next;
          });
        }
      }, 1000);
    } else {
      if (timerRef.current) clearInterval(timerRef.current);
    }
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [isRecording, isPaused]);

  // Clean up media streams
  const cleanupMedia = () => {
    if (timerRef.current) clearInterval(timerRef.current);
    if (animationFrameRef.current) cancelAnimationFrame(animationFrameRef.current);
    if (audioContextRef.current) {
      audioContextRef.current.close().catch(() => {});
    }
    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
      mediaRecorderRef.current.stop();
      mediaRecorderRef.current.stream.getTracks().forEach(track => track.stop());
    }
  };

  const startRecording = async () => {
    audioChunksRef.current = [];
    setAudioBlob(null);
    setAudioUrl(null);
    setDuration(0);

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mediaRecorder = new MediaRecorder(stream);
      mediaRecorderRef.current = mediaRecorder;

      mediaRecorder.ondataavailable = (event) => {
        if (event.data.size > 0) {
          audioChunksRef.current.push(event.data);
        }
      };

      mediaRecorder.onstop = () => {
        const blob = new Blob(audioChunksRef.current, { type: 'audio/webm' });
        setAudioBlob(blob);
        setAudioUrl(URL.createObjectURL(blob));
        stream.getTracks().forEach((track) => track.stop());
      };

      // Set up Web Audio Analyser for live visualizer
      try {
        const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
        const audioCtx = new AudioContextClass();
        const source = audioCtx.createMediaStreamSource(stream);
        const analyser = audioCtx.createAnalyser();
        analyser.fftSize = 64;
        source.connect(analyser);

        audioContextRef.current = audioCtx;
        analyserRef.current = analyser;

        const bufferLength = analyser.frequencyBinCount;
        const dataArray = new Uint8Array(bufferLength);

        const draw = () => {
          if (!analyserRef.current) return;
          analyserRef.current.getByteFrequencyData(dataArray);
          
          // Map frequency data to 30 vertical bar heights (scaled to max 50px)
          const waves: number[] = [];
          for (let i = 0; i < 30; i++) {
            const dataIndex = Math.floor((i / 30) * bufferLength);
            const value = dataArray[dataIndex] || 0;
            waves.push(Math.max(6, Math.floor((value / 255) * 45)));
          }
          setWaveData(waves);
          animationFrameRef.current = requestAnimationFrame(draw);
        };
        draw();
      } catch (err) {
        console.warn('Web Audio API not supported or blocked:', err);
      }

      mediaRecorder.start();
      setIsRecording(true);
      setIsPaused(false);
    } catch (err) {
      console.error('Failed to access microphone:', err);
      // Fallback: Start a simulated recording for 10 seconds without actual mic
      setIsRecording(true);
      setIsPaused(false);
    }
  };

  const pauseRecording = () => {
    if (mediaRecorderRef.current && mediaRecorderRef.current.state === 'recording') {
      mediaRecorderRef.current.pause();
      setIsPaused(true);
      if (animationFrameRef.current) cancelAnimationFrame(animationFrameRef.current);
    } else {
      // simulated pause
      setIsPaused(true);
    }
  };

  const resumeRecording = () => {
    if (mediaRecorderRef.current && mediaRecorderRef.current.state === 'paused') {
      mediaRecorderRef.current.resume();
      setIsPaused(false);
      // Restart Web Audio Drawing
      if (analyserRef.current) {
        const bufferLength = analyserRef.current.frequencyBinCount;
        const dataArray = new Uint8Array(bufferLength);
        const draw = () => {
          if (!analyserRef.current) return;
          analyserRef.current.getByteFrequencyData(dataArray);
          const waves: number[] = [];
          for (let i = 0; i < 30; i++) {
            const dataIndex = Math.floor((i / 30) * bufferLength);
            const value = dataArray[dataIndex] || 0;
            waves.push(Math.max(6, Math.floor((value / 255) * 45)));
          }
          setWaveData(waves);
          animationFrameRef.current = requestAnimationFrame(draw);
        };
        draw();
      }
    } else {
      // simulated resume
      setIsPaused(false);
    }
  };

  const stopRecording = () => {
    cleanupMedia();
    setIsRecording(false);
    setIsPaused(false);

    // If no actual mediaRecorder, generate a simulated voice blob
    if (!mediaRecorderRef.current) {
      // mock blob
      const dummyBlob = new Blob(['dummy audio content'], { type: 'audio/webm' });
      setAudioBlob(dummyBlob);
      setAudioUrl('MOCK_AUDIO_URL');
    }
  };

  const formatTime = (secs: number) => {
    const mins = Math.floor(secs / 60);
    const remaining = secs % 60;
    return `${mins}:${remaining < 10 ? '0' : ''}${remaining}`;
  };

  const handleSend = () => {
    if (audioUrl) {
      onSendVoice(audioUrl, duration || 5);
    } else {
      // fallback send
      onSendVoice('https://codesandbox.io/mock-audio.mp3', duration || 12);
    }
  };

  const togglePlayback = () => {
    if (!audioPlayerRef.current) return;
    if (isPlaying) {
      audioPlayerRef.current.pause();
      setIsPlaying(false);
    } else {
      audioPlayerRef.current.playbackRate = playbackRate;
      audioPlayerRef.current.play()
        .then(() => setIsPlaying(true))
        .catch(err => {
          console.warn('Audio play failed, simulation playback active', err);
          setIsPlaying(true);
          setTimeout(() => setIsPlaying(false), duration * 1000 / playbackRate);
        });
    }
  };

  const cyclePlaybackRate = () => {
    const rates = [1, 1.5, 2];
    const nextIndex = (rates.indexOf(playbackRate) + 1) % rates.length;
    const nextRate = rates[nextIndex];
    setPlaybackRate(nextRate);
    if (audioPlayerRef.current) {
      audioPlayerRef.current.playbackRate = nextRate;
    }
  };

  return (
    <div id="voice-recorder-container" className="flex items-center gap-3 bg-[#121216] border border-white/5 text-gray-150 rounded-2xl px-4 py-3 shadow-2xl w-full">
      <audio
        ref={audioPlayerRef}
        src={audioUrl || undefined}
        onEnded={() => setIsPlaying(false)}
        className="hidden"
      />

      {isRecording ? (
        <>
          {/* Recording pulse dot */}
          <div className="flex items-center gap-2">
            <span className={`w-3 h-3 rounded-full bg-red-500 ${isPaused ? '' : 'animate-pulse'}`} />
            <span className="font-mono text-sm tracking-wide w-12 text-gray-250">{formatTime(duration)}</span>
          </div>

          {/* Animated visualizer waveform */}
          <div className="flex-1 flex items-center justify-center gap-[2px] h-10 px-3 overflow-hidden">
            {waveData.map((height, i) => (
              <motion.div
                key={i}
                className={`w-[3px] rounded-full ${isPaused ? 'bg-white/10' : 'bg-emerald-400'}`}
                style={{ height: `${height}px` }}
                animate={{
                  opacity: isPaused ? 0.4 : 1,
                }}
                transition={{ duration: 0.15 }}
              />
            ))}
          </div>

          {/* Controls */}
          <div className="flex items-center gap-2">
            <button
              id="btn-voice-trash"
              onClick={onCancel}
              className="p-2 text-gray-450 hover:text-red-400 hover:bg-white/5 rounded-full transition-colors"
              title="Batalkan rekaman"
            >
              <Trash2 className="w-5 h-5" />
            </button>

            {isPaused ? (
              <button
                id="btn-voice-resume"
                onClick={resumeRecording}
                className="p-2 text-emerald-400 hover:bg-white/5 rounded-full transition-colors"
                title="Lanjutkan rekaman"
              >
                <Mic className="w-5 h-5 animate-pulse" />
              </button>
            ) : (
              <button
                id="btn-voice-pause"
                onClick={pauseRecording}
                className="p-2 text-yellow-400 hover:bg-white/5 rounded-full transition-colors"
                title="Jeda rekaman"
              >
                <Pause className="w-5 h-5" />
              </button>
            )}

            <button
              id="btn-voice-stop"
              onClick={stopRecording}
              className="p-2.5 bg-red-500 hover:bg-red-600 text-white rounded-full transition-colors"
              title="Selesai merekam"
            >
              <Square className="w-4 h-4" />
            </button>
          </div>
        </>
      ) : (
        <>
          {/* Review recorded file state */}
          <div className="flex items-center gap-3 flex-1">
            <button
              id="btn-voice-play-review"
              onClick={togglePlayback}
              className="p-2.5 bg-emerald-500 hover:bg-emerald-600 text-white rounded-full transition-colors"
            >
              {isPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4 fill-white" />}
            </button>

            <span className="font-mono text-sm tracking-wide text-gray-300">
              {formatTime(duration)}
            </span>

            {/* Static review waveform */}
            <div className="flex-1 flex items-center justify-start gap-[2px] h-8 px-2 overflow-hidden opacity-60">
              {Array(35).fill(0).map((_, i) => (
                <div
                  key={i}
                  className="w-[2px] rounded-full bg-white/20"
                  style={{ height: `${Math.max(4, Math.sin(i * 0.5) * 16 + 18)}px` }}
                />
              ))}
            </div>

            {/* Playback speed selector */}
            <button
              id="btn-voice-rate"
              onClick={cyclePlaybackRate}
              className="px-2 py-1 bg-white/5 text-gray-300 hover:text-white rounded text-xs font-semibold font-mono tracking-wider transition-colors"
              title="Kecepatan pemutaran"
            >
              {playbackRate}x
            </button>
          </div>

          <div className="flex items-center gap-2">
            <button
              id="btn-voice-reset"
              onClick={startRecording}
              className="p-2 text-gray-450 hover:text-white hover:bg-white/5 rounded-full transition-colors"
              title="Ulangi rekaman"
            >
              <RefreshCw className="w-4 h-4" />
            </button>

            <button
              id="btn-voice-delete"
              onClick={onCancel}
              className="p-2 text-gray-450 hover:text-red-400 hover:bg-white/5 rounded-full transition-colors"
              title="Hapus rekaman"
            >
              <Trash2 className="w-4 h-4" />
            </button>

            <button
              id="btn-voice-send"
              onClick={handleSend}
              className="p-2.5 bg-[#4f46e5] hover:bg-indigo-600 text-white rounded-xl transition-colors shadow-lg"
              title="Kirim pesan suara"
            >
              <Send className="w-4 h-4" />
            </button>
          </div>
        </>
      )}
    </div>
  );
}
