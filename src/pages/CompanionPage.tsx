import React, { useEffect, useRef, useState } from 'react';
import {
  MessageSquare,
  Mic,
  MicOff,
  Pause,
  PhoneOff,
  Play,
  RotateCcw,
  Send,
  Square,
  Trash2,
  Volume2,
} from 'lucide-react';
import { useHerora } from '../context/HeroraContext';
import { useOnlineStatus } from '../hooks/useOnlineStatus';

interface TranscriptMessage {
  id: string;
  role: 'user' | 'assistant';
  text: string;
  source: 'text' | 'voice-live' | 'voice-ptt';
  audioBase64?: string | null;
}

type VoiceStatus = 'idle' | 'connecting' | 'listening' | 'processing' | 'speaking';

function float32ToInt16Base64(float32: Float32Array): string {
  const int16 = new Int16Array(float32.length);
  for (let i = 0; i < float32.length; i++) {
    const clamped = Math.max(-1, Math.min(1, float32[i]));
    int16[i] = clamped < 0 ? clamped * 0x8000 : clamped * 0x7fff;
  }
  const bytes = new Uint8Array(int16.buffer);
  let binary = '';
  for (let i = 0; i < bytes.byteLength; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary);
}

function base64PcmToFloat32(base64: string): Float32Array {
  const binary = atob(base64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  const int16 = new Int16Array(bytes.buffer);
  const float32 = new Float32Array(int16.length);
  for (let i = 0; i < int16.length; i++) {
    float32[i] = int16[i] / 0x8000;
  }
  return float32;
}

function uint8ArrayToBase64(bytes: Uint8Array): string {
  let binary = '';
  const chunkSize = 0x8000;
  for (let i = 0; i < bytes.length; i += chunkSize) {
    const slice = bytes.subarray(i, i + chunkSize);
    binary += String.fromCharCode(...slice);
  }
  return btoa(binary);
}

async function encodeAudioBlobForUpload(
  blob: Blob,
  fallbackMimeType: string
): Promise<{ audioBase64: string; mimeType: string }> {
  try {
    const arrayBuffer = await blob.arrayBuffer();
    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    const ctx = new AudioCtx();
    try {
      const decoded = await ctx.decodeAudioData(arrayBuffer.slice(0));
      const targetRate = 16000;
      const numChannels = decoded.numberOfChannels || 1;
      const srcLen = decoded.length;
      const mono = new Float32Array(srcLen);
      for (let ch = 0; ch < numChannels; ch++) {
        const chData = decoded.getChannelData(ch);
        for (let i = 0; i < srcLen; i++) {
          mono[i] += chData[i] / numChannels;
        }
      }

      const outLen = Math.max(1, Math.floor((srcLen * targetRate) / decoded.sampleRate));
      const wavBytes = new Uint8Array(44 + outLen * 2);
      const view = new DataView(wavBytes.buffer);
      const writeAscii = (offset: number, str: string) => {
        for (let i = 0; i < str.length; i++) wavBytes[offset + i] = str.charCodeAt(i);
      };
      writeAscii(0, 'RIFF');
      view.setUint32(4, 36 + outLen * 2, true);
      writeAscii(8, 'WAVE');
      writeAscii(12, 'fmt ');
      view.setUint32(16, 16, true);
      view.setUint16(20, 1, true);
      view.setUint16(22, 1, true);
      view.setUint32(24, targetRate, true);
      view.setUint32(28, targetRate * 2, true);
      view.setUint16(32, 2, true);
      view.setUint16(34, 16, true);
      writeAscii(36, 'data');
      view.setUint32(40, outLen * 2, true);

      for (let i = 0; i < outLen; i++) {
        const pos = (i * decoded.sampleRate) / targetRate;
        const idx = Math.floor(pos);
        const frac = pos - idx;
        const s0 = mono[Math.min(idx, srcLen - 1)];
        const s1 = mono[Math.min(idx + 1, srcLen - 1)];
        const clamped = Math.max(-1, Math.min(1, s0 + (s1 - s0) * frac));
        view.setInt16(44 + i * 2, clamped < 0 ? Math.round(clamped * 0x8000) : Math.round(clamped * 0x7fff), true);
      }

      return { audioBase64: uint8ArrayToBase64(wavBytes), mimeType: 'audio/wav' };
    } finally {
      void ctx.close().catch(() => undefined);
    }
  } catch {
    const raw = new Uint8Array(await blob.arrayBuffer());
    return { audioBase64: uint8ArrayToBase64(raw), mimeType: fallbackMimeType };
  }
}

export const CompanionPage: React.FC = () => {
  const { language, setLanguage, companionInitialMode, navigate, userLocation } = useHerora();
  const isOnline = useOnlineStatus();
  const isBn = language === 'bn';

  const [mode, setMode] = useState<'voice' | 'text'>(companionInitialMode);
  const [voiceEngine, setVoiceEngine] = useState<'live' | 'ptt'>('live');
  const [voiceStatus, setVoiceStatus] = useState<VoiceStatus>('idle');
  const voiceStatusRef = useRef<VoiceStatus>('idle');
  const [isMuted, setIsMuted] = useState(false);
  const isMutedRef = useRef(false);

  const [messages, setMessages] = useState<TranscriptMessage[]>([]);
  const [liveUserDraft, setLiveUserDraft] = useState('');
  const [liveAssistantDraft, setLiveAssistantDraft] = useState('');
  const [textInput, setTextInput] = useState('');
  const [sendingText, setSendingText] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [waveLevels, setWaveLevels] = useState<number[]>(new Array(16).fill(12));

  // Audio playback controls for TTS WAV messages
  const [playingMessageId, setPlayingMessageId] = useState<string | null>(null);
  const [isPausedAudio, setIsPausedAudio] = useState(false);
  const wavAudioRef = useRef<HTMLAudioElement | null>(null);

  // Refs for Gemini Live WebSocket & WebAudio
  const wsRef = useRef<WebSocket | null>(null);
  const mediaStreamRef = useRef<MediaStream | null>(null);
  const inputAudioCtxRef = useRef<AudioContext | null>(null);
  const outputAudioCtxRef = useRef<AudioContext | null>(null);
  const processorRef = useRef<ScriptProcessorNode | null>(null);
  const nextStartTimeRef = useRef<number>(0);
  const activeSourcesRef = useRef<AudioBufferSourceNode[]>([]);
  const animFrameRef = useRef<number | null>(null);

  // Refs for Push-to-Talk MediaRecorder fallback
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const recordedChunksRef = useRef<Blob[]>([]);
  const [isPttRecording, setIsPttRecording] = useState(false);

  const liveUserAccRef = useRef('');
  const liveAssistantAccRef = useRef('');

  useEffect(() => {
    setMode(companionInitialMode);
  }, [companionInitialMode]);

  useEffect(() => {
    isMutedRef.current = isMuted;
  }, [isMuted]);

  useEffect(() => {
    voiceStatusRef.current = voiceStatus;
  }, [voiceStatus]);

  const stopAllLiveResources = () => {
    if (animFrameRef.current !== null) {
      cancelAnimationFrame(animFrameRef.current);
      animFrameRef.current = null;
    }
    activeSourcesRef.current.forEach((src) => {
      try {
        src.stop();
      } catch {
        // Ignore
      }
    });
    activeSourcesRef.current = [];
    nextStartTimeRef.current = 0;

    if (processorRef.current) {
      try {
        processorRef.current.disconnect();
      } catch {
        // Ignore
      }
      processorRef.current = null;
    }
    if (inputAudioCtxRef.current) {
      void inputAudioCtxRef.current.close().catch(() => undefined);
      inputAudioCtxRef.current = null;
    }
    if (outputAudioCtxRef.current) {
      void outputAudioCtxRef.current.close().catch(() => undefined);
      outputAudioCtxRef.current = null;
    }
    if (mediaStreamRef.current) {
      mediaStreamRef.current.getTracks().forEach((t) => t.stop());
      mediaStreamRef.current = null;
    }
    if (wsRef.current) {
      try {
        wsRef.current.close();
      } catch {
        // Ignore
      }
      wsRef.current = null;
    }
    setWaveLevels(new Array(16).fill(12));
    setVoiceStatus('idle');
  };

  useEffect(() => {
    return () => {
      stopAllLiveResources();
      if (wavAudioRef.current) {
        wavAudioRef.current.pause();
      }
    };
  }, []);

  const schedulePcmChunk = (base64Pcm: string) => {
    const ctx = outputAudioCtxRef.current;
    if (!ctx) return;

    const float32 = base64PcmToFloat32(base64Pcm);
    const buffer = ctx.createBuffer(1, float32.length, 24000);
    buffer.copyToChannel(float32 as unknown as Float32Array<ArrayBuffer>, 0);

    const source = ctx.createBufferSource();
    source.buffer = buffer;
    source.connect(ctx.destination);

    const startAt = Math.max(ctx.currentTime, nextStartTimeRef.current);
    source.start(startAt);
    nextStartTimeRef.current = startAt + buffer.duration;
    activeSourcesRef.current.push(source);

    source.onended = () => {
      activeSourcesRef.current = activeSourcesRef.current.filter((s) => s !== source);
      if (activeSourcesRef.current.length === 0 && wsRef.current?.readyState === WebSocket.OPEN) {
        setVoiceStatus('listening');
      }
    };
  };

  const startLiveVoiceSession = async () => {
    if (!isOnline) {
      setErrorMsg(
        isBn
          ? 'ভয়েস এআই ব্যবহারের জন্য ইন্টারনেট সংযোগ প্রয়োজন।'
          : 'Internet connection is required for Gemini voice conversation.'
      );
      return;
    }

    setErrorMsg(null);
    setVoiceStatus('connecting');

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      mediaStreamRef.current = stream;

      const inputCtx = new AudioContext({ sampleRate: 16000 });
      const outputCtx = new AudioContext({ sampleRate: 24000 });
      inputAudioCtxRef.current = inputCtx;
      outputAudioCtxRef.current = outputCtx;

      const source = inputCtx.createMediaStreamSource(stream);
      const analyser = inputCtx.createAnalyser();
      analyser.fftSize = 64;
      const processor = inputCtx.createScriptProcessor(4096, 1, 1);
      processorRef.current = processor;

      source.connect(analyser);
      analyser.connect(processor);
      processor.connect(inputCtx.destination);

      const dataArray = new Uint8Array(analyser.frequencyBinCount);
      const animateWave = () => {
        analyser.getByteFrequencyData(dataArray);
        const bars = Array.from({ length: 16 }, (_, idx) => {
          const val = dataArray[idx % dataArray.length] ?? 0;
          return isMutedRef.current ? 10 : Math.max(12, Math.min(100, Math.round((val / 255) * 100)));
        });
        setWaveLevels(bars);
        animFrameRef.current = requestAnimationFrame(animateWave);
      };
      animateWave();

      const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
      const ws = new WebSocket(`${protocol}//${window.location.host}/ws/herora-live?lang=${language}`);
      wsRef.current = ws;

      ws.onmessage = (event) => {
        const msg = JSON.parse(event.data as string) as {
          type?: string;
          data?: string;
          text?: string;
          message?: string;
        };

        if (msg.type === 'ready') {
          setVoiceStatus('listening');
        } else if (msg.type === 'inputTranscript' && msg.text) {
          liveUserAccRef.current = `${liveUserAccRef.current} ${msg.text}`.trim();
          setLiveUserDraft(liveUserAccRef.current);
        } else if (msg.type === 'outputTranscript' && msg.text) {
          liveAssistantAccRef.current = `${liveAssistantAccRef.current} ${msg.text}`.trim();
          setLiveAssistantDraft(liveAssistantAccRef.current);
        } else if (msg.type === 'audio' && msg.data) {
          setVoiceStatus('speaking');
          schedulePcmChunk(msg.data);
        } else if (msg.type === 'interrupted') {
          activeSourcesRef.current.forEach((s) => {
            try {
              s.stop();
            } catch {
              // Ignore
            }
          });
          activeSourcesRef.current = [];
          nextStartTimeRef.current = 0;
          setVoiceStatus('listening');
        } else if (msg.type === 'turnComplete') {
          const uText = liveUserAccRef.current.trim();
          const aText = liveAssistantAccRef.current.trim();
          if (uText || aText) {
            setMessages((prev) => [
              ...prev,
              ...(uText
                ? [{ id: `u-${Date.now()}`, role: 'user' as const, text: uText, source: 'voice-live' as const }]
                : []),
              ...(aText
                ? [{ id: `a-${Date.now() + 1}`, role: 'assistant' as const, text: aText, source: 'voice-live' as const }]
                : []),
            ]);
          }
          liveUserAccRef.current = '';
          liveAssistantAccRef.current = '';
          setLiveUserDraft('');
          setLiveAssistantDraft('');
        } else if (msg.type === 'error') {
          setErrorMsg(msg.message || 'Live voice session error. Switched to Push-to-Talk option.');
          stopAllLiveResources();
          setVoiceEngine('ptt');
        } else if (msg.type === 'closed') {
          const reasonMsg = (msg as { reason?: string }).reason;
          if (reasonMsg) {
            setErrorMsg(reasonMsg);
            setVoiceEngine('ptt');
          }
          stopAllLiveResources();
        }
      };

      ws.onerror = () => {
        setErrorMsg(
          isBn
            ? 'রিয়েল-টাইম ভয়েস সংযোগে সমস্যা হয়েছে। পুশ-টু-টক মোড ব্যবহার করতে পারেন।'
            : 'Real-time Live connection failed. You can use Push-to-Talk Voice mode below.'
        );
        stopAllLiveResources();
        setVoiceEngine('ptt');
      };

      ws.onclose = () => {
        if (voiceStatusRef.current !== 'idle') {
          stopAllLiveResources();
        }
      };

      processor.onaudioprocess = (e) => {
        if (isMutedRef.current) return;
        if (ws.readyState !== WebSocket.OPEN) return;
        const channelData = e.inputBuffer.getChannelData(0);
        const base64Audio = float32ToInt16Base64(channelData);
        ws.send(JSON.stringify({ type: 'audio', audio: base64Audio }));
      };
    } catch (err) {
      stopAllLiveResources();
      setErrorMsg(
        err instanceof Error && err.name === 'NotAllowedError'
          ? isBn
            ? 'মাইক্রোফোন অনুমতি দেওয়া হয়নি। অনুগ্রহ করে ব্রাউজার থেকে মাইক্রোফোন অনুমতি দিন।'
            : 'Microphone permission was denied. Please enable microphone access in your browser.'
          : isBn
          ? 'মাইক্রোফোন চালু করা যায়নি।'
          : 'Unable to access microphone.'
      );
    }
  };

  // Push-to-Talk Recording (Gemini multimodal generateContent -> Gemini reasoning -> Gemini TTS WAV)
  const startPttRecording = async () => {
    if (!isOnline) {
      setErrorMsg(isBn ? 'ইন্টারনেট সংযোগ প্রয়োজন।' : 'Internet connection is required.');
      return;
    }
    setErrorMsg(null);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      mediaStreamRef.current = stream;

      const candidateTypes = ['audio/webm;codecs=opus', 'audio/webm', 'audio/mp4', 'audio/ogg'];
      const chosenType = candidateTypes.find(
        (t) => typeof MediaRecorder !== 'undefined' && MediaRecorder.isTypeSupported(t)
      );
      const recorder = chosenType
        ? new MediaRecorder(stream, { mimeType: chosenType })
        : new MediaRecorder(stream);
      const effectiveMimeType = recorder.mimeType || chosenType || 'audio/webm';
      mediaRecorderRef.current = recorder;
      recordedChunksRef.current = [];

      recorder.ondataavailable = (ev) => {
        if (ev.data.size > 0) recordedChunksRef.current.push(ev.data);
      };

      recorder.onstop = async () => {
        stream.getTracks().forEach((t) => t.stop());
        mediaStreamRef.current = null;
        setIsPttRecording(false);

        const blob = new Blob(recordedChunksRef.current, { type: effectiveMimeType });
        if (blob.size < 200) {
          setErrorMsg(
            isBn
              ? 'রেকর্ডিং খুবই ছোট ছিল। অনুগ্রহ করে বাটনে ক্লিক করে অন্তত ১-২ সেকেন্ড কথা বলুন।'
              : 'Recording was too short. Please speak for at least 1–2 seconds before stopping.'
          );
          setVoiceStatus('idle');
          return;
        }

        setVoiceStatus('processing');

        try {
          const { audioBase64: encodedBase64, mimeType: uploadMimeType } =
            await encodeAudioBlobForUpload(blob, effectiveMimeType);
          const res = await fetch('/api/ai/voice-turn', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              audioBase64: encodedBase64,
              mimeType: uploadMimeType,
              language,
              history: messages.map((m) => ({ role: m.role, text: m.text })),
            }),
          });
          const data = (await res.json()) as {
            userTranscript?: string;
            replyText?: string;
            audioBase64?: string | null;
            ttsWarning?: string | null;
            error?: string;
          };
          if (!res.ok) {
            setErrorMsg(data.error || 'Voice processing failed.');
            setVoiceStatus('idle');
            return;
          }
            const assistantMsgId = `a-${Date.now() + 1}`;
            setMessages((prev) => [
              ...prev,
              {
                id: `u-${Date.now()}`,
                role: 'user',
                text: data.userTranscript || '(Voice message)',
                source: 'voice-ptt',
              },
              {
                id: assistantMsgId,
                role: 'assistant',
                text: data.replyText || '',
                source: 'voice-ptt',
                audioBase64: data.audioBase64,
              },
            ]);
            setVoiceStatus('idle');
            if (data.audioBase64) {
              void playWavMessage(assistantMsgId, data.audioBase64);
            } else if (data.ttsWarning) {
              setErrorMsg(
                isBn
                  ? 'উত্তর তৈরি হয়েছে, তবে ভয়েস অডিও সাময়িকভাবে তৈরি করা যায়নি। নিচে "শুনুন" বাটনে আবার চেষ্টা করতে পারেন।'
                  : 'Reply received, though voice audio could not be generated automatically. You can click Play below to retry.'
              );
            }
          } catch (err) {
            setErrorMsg(err instanceof Error ? err.message : 'Network error during voice turn.');
            setVoiceStatus('idle');
          }
      };

      recorder.start();
      setIsPttRecording(true);
      setVoiceStatus('listening');
    } catch (err) {
      setErrorMsg(
        err instanceof Error && err.name === 'NotAllowedError'
          ? isBn
            ? 'মাইক্রোফোন অনুমতি দেওয়া হয়নি। অনুগ্রহ করে ব্রাউজার থেকে মাইক্রোফোন অনুমতি দিন।'
            : 'Microphone permission was denied. Please allow microphone access in your browser.'
          : isBn
          ? 'মাইক্রোফোন অনুমতি প্রয়োজন।'
          : 'Microphone permission is required to record voice input.'
      );
    }
  };

  const stopPttRecording = () => {
    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
      mediaRecorderRef.current.stop();
    }
  };

  const playWavMessage = async (msgId: string, existingBase64?: string | null, textFallback?: string) => {
    if (wavAudioRef.current) {
      wavAudioRef.current.pause();
      wavAudioRef.current = null;
    }

    let audioData = existingBase64;
    if (!audioData && textFallback) {
      try {
        setPlayingMessageId(msgId);
        const res = await fetch('/api/ai/tts', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ text: textFallback }),
        });
        const data = (await res.json()) as { audioBase64?: string; error?: string };
        if (!res.ok || !data.audioBase64) {
          setErrorMsg(data.error || 'Unable to generate spoken audio.');
          setPlayingMessageId(null);
          return;
        }
        audioData = data.audioBase64;
        setMessages((prev) =>
          prev.map((m) => (m.id === msgId ? { ...m, audioBase64: audioData } : m))
        );
      } catch {
        setErrorMsg(isBn ? 'ভয়েস অডিও আনতে নেটওয়ার্ক ত্রুটি হয়েছে।' : 'Network error loading voice audio.');
        setPlayingMessageId(null);
        return;
      }
    }

    if (!audioData) return;

    const audio = new Audio(`data:audio/wav;base64,${audioData}`);
    wavAudioRef.current = audio;
    setPlayingMessageId(msgId);
    setIsPausedAudio(false);
    setVoiceStatus('speaking');

    audio.onended = () => {
      setPlayingMessageId(null);
      setIsPausedAudio(false);
      setVoiceStatus('idle');
    };
    audio.onerror = () => {
      setPlayingMessageId(null);
      setIsPausedAudio(false);
      setVoiceStatus('idle');
    };

    try {
      await audio.play();
    } catch {
      // Browser autoplay blocked — keep audio buffered so user can click Play explicitly
      setPlayingMessageId(null);
      setIsPausedAudio(false);
      setVoiceStatus('idle');
    }
  };

  const pauseOrResumeAudio = () => {
    const audio = wavAudioRef.current;
    if (!audio) return;
    if (audio.paused) {
      void audio.play();
      setIsPausedAudio(false);
    } else {
      audio.pause();
      setIsPausedAudio(true);
    }
  };

  const stopWavAudio = () => {
    if (wavAudioRef.current) {
      wavAudioRef.current.pause();
      wavAudioRef.current.currentTime = 0;
      wavAudioRef.current = null;
    }
    setPlayingMessageId(null);
    setIsPausedAudio(false);
    if (voiceStatus === 'speaking') setVoiceStatus('idle');
  };

  const handleSendText = async (e: React.FormEvent, overridePrompt?: string) => {
    e.preventDefault();
    const prompt = (overridePrompt ?? textInput).trim();
    if (!prompt || sendingText) return;
    if (!isOnline) {
      setErrorMsg(isBn ? 'চ্যাট করতে ইন্টারনেট সংযোগ প্রয়োজন।' : 'Internet connection is required for HERORA AI.');
      return;
    }

    setErrorMsg(null);
    if (!overridePrompt) setTextInput('');
    const userMsg: TranscriptMessage = {
      id: `u-${Date.now()}`,
      role: 'user',
      text: prompt,
      source: 'text',
    };

    const nextHistory = [...messages, userMsg];
    setMessages(nextHistory);
    setSendingText(true);

    try {
      const res = await fetch('/api/ai/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          language,
          contextHint: userLocation.label ? `User area: ${userLocation.label}` : undefined,
          messages: nextHistory.map((m) => ({ role: m.role, text: m.text })),
        }),
      });
      const data = (await res.json()) as { text?: string; error?: string };
      if (!res.ok) {
        setErrorMsg(data.error || 'Unable to get response from Gemini.');
      } else {
        setMessages((prev) => [
          ...prev,
          {
            id: `a-${Date.now() + 1}`,
            role: 'assistant',
            text: data.text || '',
            source: 'text',
          },
        ]);
      }
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Network error calling Gemini.');
    } finally {
      setSendingText(false);
    }
  };

  const quickPrompts = isBn
    ? [
        'সেনোরা ও জয়া প্যাডের মধ্যে পার্থক্য কী?',
        'মেনস্ট্রুয়াল কাপ ব্যবহার ও পরিষ্কার করার নিয়ম বলো',
        'পিরিয়ডের ব্যথা কমানোর নিরাপদ ঘরোয়া উপায় কী?',
      ]
    : [
        'Compare Senora, Joya, and Freedom pads in Bangladesh',
        'How do I sanitize and use a menstrual cup safely?',
        'What are safe ways to relieve menstrual cramps?',
      ];

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8 space-y-6 pb-24">
      {/* Header & Controls */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-[#E8E2EE] pb-5">
        <div>
          <h1 className="font-display text-3xl font-semibold text-[#1F1A24]">
            {isBn ? 'HERORA Companion: বাংলা ও ইংরেজি ভয়েস ও টেক্সট এআই' : 'HERORA Companion: Voice & Text AI'}
          </h1>
          <p className="text-sm text-[#5A5063] mt-1">
            {isBn
              ? 'Google Gemini দ্বারা চালিত · সরাসরি কথা বলুন বা লিখে প্রশ্ন করুন'
              : 'Powered exclusively by Google Gemini · Speak naturally or type in Bangla & English'}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="inline-flex rounded-xl bg-[#F5F2F8] p-1 border border-[#E8E2EE]">
            <button
              type="button"
              onClick={() => setMode('voice')}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-semibold transition-colors ${
                mode === 'voice' ? 'bg-[#6D4C7D] text-white' : 'text-[#4A4252]'
              }`}
            >
              <Mic className="h-3.5 w-3.5" />
              <span>{isBn ? 'ভয়েস মোড' : 'Talk with HERORA'}</span>
            </button>
            <button
              type="button"
              onClick={() => {
                stopAllLiveResources();
                setMode('text');
              }}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-semibold transition-colors ${
                mode === 'text' ? 'bg-[#6D4C7D] text-white' : 'text-[#4A4252]'
              }`}
            >
              <MessageSquare className="h-3.5 w-3.5" />
              <span>{isBn ? 'টেক্সট চ্যাট' : 'Text Chat'}</span>
            </button>
          </div>

          <div className="inline-flex rounded-xl bg-white p-1 border border-[#E8E2EE]">
            <button
              type="button"
              onClick={() => setLanguage('en')}
              className={`rounded-lg px-2.5 py-1.5 text-xs font-medium ${
                language === 'en' ? 'bg-[#3D6B58] text-white' : 'text-[#4A4252]'
              }`}
            >
              EN
            </button>
            <button
              type="button"
              onClick={() => setLanguage('bn')}
              className={`rounded-lg px-2.5 py-1.5 text-xs font-medium ${
                language === 'bn' ? 'bg-[#3D6B58] text-white' : 'text-[#4A4252]'
              }`}
            >
              বাংলা
            </button>
          </div>

          {messages.length > 0 && (
            <button
              type="button"
              onClick={() => {
                stopWavAudio();
                setMessages([]);
              }}
              className="inline-flex items-center gap-1 rounded-xl border border-[#E8E2EE] bg-white px-3 py-2 text-xs font-medium text-[#9E3249] hover:bg-[#FDF2F4]"
            >
              <Trash2 className="h-3.5 w-3.5" />
              <span>{isBn ? 'ইতিহাস মুছুন' : 'Clear History'}</span>
            </button>
          )}
        </div>
      </div>

      {errorMsg && (
        <div className="rounded-2xl bg-[#FDF2F4] border border-[#F3CCD5] px-4 py-3 text-xs text-[#9E3249]">
          {errorMsg}
        </div>
      )}

      <div className="grid gap-6 lg:grid-cols-12">
        {/* Main Interaction Panel */}
        <div className="lg:col-span-7 space-y-5">
          {mode === 'voice' ? (
            <div className="rounded-3xl bg-[#F5F2F8] border border-[#E8E2EE] p-6 sm:p-8 space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="text-xs font-semibold text-[#3E274B]">
                  {voiceStatus === 'idle' && (isBn ? 'কথা বলার জন্য প্রস্তুত' : 'Ready — Mic only turns on when you start')}
                  {voiceStatus === 'connecting' && (isBn ? 'সংযোগ হচ্ছে...' : 'Connecting to Gemini Live Voice...')}
                  {voiceStatus === 'listening' && (isBn ? 'শুনছি... এখন কথা বলুন' : 'Listening — Speak naturally in Bangla or English')}
                  {voiceStatus === 'processing' && (isBn ? 'প্রক্রিয়াকরণ হচ্ছে...' : 'Processing speech with Gemini...')}
                  {voiceStatus === 'speaking' && (isBn ? 'HERORA উত্তর দিচ্ছে...' : 'HERORA is speaking...')}
                </div>

                <div className="inline-flex rounded-lg bg-white p-0.5 border border-[#E8E2EE] text-[11px]">
                  <button
                    type="button"
                    onClick={() => {
                      stopAllLiveResources();
                      setVoiceEngine('live');
                    }}
                    className={`px-2.5 py-1 rounded-md font-medium ${
                      voiceEngine === 'live' ? 'bg-[#6D4C7D] text-white' : 'text-[#5A5063]'
                    }`}
                  >
                    Live Stream
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      stopAllLiveResources();
                      setVoiceEngine('ptt');
                    }}
                    className={`px-2.5 py-1 rounded-md font-medium ${
                      voiceEngine === 'ptt' ? 'bg-[#6D4C7D] text-white' : 'text-[#5A5063]'
                    }`}
                  >
                    Push-to-Talk
                  </button>
                </div>
              </div>

              {/* Animated Audio Waveform */}
              <div
                aria-hidden="true"
                className="h-24 rounded-2xl bg-white border border-[#E8E2EE] flex items-center justify-center gap-1.5 px-6"
              >
                {waveLevels.map((lvl, idx) => (
                  <div
                    key={idx}
                    style={{
                      transform: `scaleY(${Math.max(0.15, (voiceStatus === 'speaking' ? 65 : lvl) / 100)})`,
                    }}
                    className={`w-2 h-16 rounded-full transition-transform duration-150 ${
                      voiceStatus === 'speaking'
                        ? 'bg-[#3D6B58]'
                        : voiceStatus === 'listening'
                        ? 'bg-[#6D4C7D]'
                        : 'bg-[#D8D0E0]'
                    }`}
                  />
                ))}
              </div>

              {/* Large Microphone Control */}
              <div className="flex flex-col items-center gap-4">
                {voiceEngine === 'live' ? (
                  <div className="flex flex-wrap items-center justify-center gap-3">
                    {voiceStatus === 'idle' ? (
                      <button
                        type="button"
                        onClick={startLiveVoiceSession}
                        className="inline-flex items-center gap-3 rounded-2xl bg-[#6D4C7D] px-7 py-4 text-sm font-semibold text-white shadow-sm hover:bg-[#5B3D6A] transition-colors"
                      >
                        <Mic className="h-5 w-5" />
                        <span>{isBn ? 'ভয়েস কথোপকথন শুরু করুন' : 'Start Voice Conversation'}</span>
                      </button>
                    ) : (
                      <>
                        <button
                          type="button"
                          onClick={() => setIsMuted((m) => !m)}
                          className={`inline-flex items-center gap-2 rounded-2xl border px-5 py-3.5 text-sm font-medium ${
                            isMuted
                              ? 'bg-[#FDF2F4] border-[#F3CCD5] text-[#9E3249]'
                              : 'bg-white border-[#D8D0E0] text-[#3E274B]'
                          }`}
                        >
                          {isMuted ? <MicOff className="h-4 w-4" /> : <Mic className="h-4 w-4" />}
                          <span>{isMuted ? (isBn ? 'আনমিউট' : 'Unmute') : isBn ? 'মিউট' : 'Mute'}</span>
                        </button>
                        <button
                          type="button"
                          onClick={stopAllLiveResources}
                          className="inline-flex items-center gap-2 rounded-2xl bg-[#9E3249] px-6 py-3.5 text-sm font-semibold text-white hover:bg-[#7D2437]"
                        >
                          <PhoneOff className="h-4 w-4" />
                          <span>{isBn ? 'কথা শেষ করুন' : 'End Conversation'}</span>
                        </button>
                      </>
                    )}
                  </div>
                ) : (
                  <div className="flex flex-wrap items-center justify-center gap-3">
                    {!isPttRecording ? (
                      <button
                        type="button"
                        disabled={voiceStatus === 'processing'}
                        onClick={startPttRecording}
                        className="inline-flex items-center gap-3 rounded-2xl bg-[#6D4C7D] px-7 py-4 text-sm font-semibold text-white hover:bg-[#5B3D6A] disabled:opacity-60"
                      >
                        <Mic className="h-5 w-5" />
                        <span>
                          {voiceStatus === 'processing'
                            ? isBn
                              ? 'উত্তর তৈরি হচ্ছে...'
                              : 'Generating Voice Reply...'
                            : isBn
                            ? 'রেকর্ডিং শুরু করুন'
                            : 'Start Recording Message'}
                        </span>
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={stopPttRecording}
                        className="inline-flex items-center gap-3 rounded-2xl bg-[#9E3249] px-7 py-4 text-sm font-semibold text-white hover:bg-[#7D2437]"
                      >
                        <Square className="h-4 w-4 fill-current" />
                        <span>{isBn ? 'থামান ও পাঠান' : 'Stop & Send to HERORA'}</span>
                      </button>
                    )}
                  </div>
                )}

                <p className="text-[11px] text-[#6B6175] text-center max-w-md">
                  {isBn
                    ? 'গোপনীয়তা: আপনি বাটনে ক্লিক না করলে কখনোই ব্যাকগ্রাউন্ডে অডিও রেকর্ড করা হয় না।'
                    : 'Privacy: Audio is never recorded in the background. You control when the mic starts and stops.'}
                </p>
              </div>

              {(liveUserDraft || liveAssistantDraft) && (
                <div className="rounded-2xl bg-white border border-[#E8E2EE] p-4 space-y-2 text-xs">
                  {liveUserDraft && (
                    <div>
                      <span className="font-semibold text-[#6D4C7D]">You: </span>
                      <span className="text-[#1F1A24]">{liveUserDraft}</span>
                    </div>
                  )}
                  {liveAssistantDraft && (
                    <div>
                      <span className="font-semibold text-[#3D6B58]">HERORA: </span>
                      <span className="text-[#1F1A24]">{liveAssistantDraft}</span>
                    </div>
                  )}
                </div>
              )}
            </div>
          ) : (
            <div className="rounded-3xl bg-white border border-[#E8E2EE] p-6 space-y-4">
              <h2 className="font-display text-xl font-semibold text-[#1F1A24]">
                {isBn ? 'দ্রুত প্রশ্ন বেছে নিন বা লিখুন' : 'Ask a Question in Bangla or English'}
              </h2>
              <div className="flex flex-wrap gap-2">
                {quickPrompts.map((q) => (
                  <button
                    key={q}
                    type="button"
                    onClick={(e) => handleSendText(e, q)}
                    className="rounded-xl bg-[#F5F2F8] border border-[#E8E2EE] px-3 py-2 text-xs text-[#3E274B] hover:border-[#6D4C7D] text-left"
                  >
                    {q}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Always-available text input bar */}
          <form onSubmit={(e) => handleSendText(e)} className="flex gap-2">
            <input
              type="text"
              value={textInput}
              onChange={(e) => setTextInput(e.target.value)}
              placeholder={
                isBn
                  ? 'হাইজিন, পণ্য বা সাইকেল নিয়ে প্রশ্ন লিখুন...'
                  : 'Type your hygiene, product, or service question...'
              }
              className="flex-1 rounded-2xl border border-[#D8D0E0] bg-white px-4 py-3 text-sm focus:border-[#6D4C7D] focus:outline-none"
            />
            <button
              type="submit"
              disabled={sendingText || !textInput.trim()}
              className="inline-flex items-center gap-2 rounded-2xl bg-[#6D4C7D] px-5 py-3 text-sm font-semibold text-white hover:bg-[#5B3D6A] disabled:opacity-50"
            >
              <Send className="h-4 w-4" />
              <span>{sendingText ? '...' : isBn ? 'পাঠান' : 'Send'}</span>
            </button>
          </form>

          {/* Helpful Ecosystem Jump Links */}
          <div className="flex flex-wrap gap-2 text-xs">
            <button
              type="button"
              onClick={() => navigate('hercare')}
              className="rounded-lg border border-[#E8E2EE] bg-white px-3 py-1.5 text-[#3E274B] hover:bg-[#F5F2F8]"
            >
              {isBn ? 'পণ্য কিনুন (HerCare)' : 'Browse HerCare Products'}
            </button>
            <button
              type="button"
              onClick={() => navigate('herpharmacy')}
              className="rounded-lg border border-[#E8E2EE] bg-white px-3 py-1.5 text-[#3E274B] hover:bg-[#F5F2F8]"
            >
              {isBn ? 'নিকটস্থ ফার্মেসি' : 'Find Nearby Pharmacy'}
            </button>
            <button
              type="button"
              onClick={() => navigate('heremergency')}
              className="rounded-lg border border-[#F3CCD5] bg-[#FDF2F4] px-3 py-1.5 text-[#9E3249]"
            >
              {isBn ? 'জরুরি হেল্পলাইন (৯৯৯ / ১৬২৬৩)' : 'Emergency Helplines (999 / 16263)'}
            </button>
          </div>
        </div>

        {/* Conversation Transcript + Audio Playback Controls */}
        <div className="lg:col-span-5 rounded-3xl bg-white border border-[#E8E2EE] p-5 sm:p-6 flex flex-col h-[520px]">
          <div className="flex items-center justify-between border-b border-[#EFEAF4] pb-3 mb-4">
            <h2 className="font-semibold text-sm text-[#1F1A24]">
              {isBn ? 'কথোপকথনের বিবরণ' : 'Conversation Transcript'}
            </h2>
            <span className="text-[11px] text-[#83788E]">Gemini · No medical diagnosis</span>
          </div>

          <div className="flex-1 overflow-y-auto space-y-3 pr-1">
            {messages.length === 0 ? (
              <div className="h-full flex flex-col items-center justify-center text-center p-4 space-y-2 text-xs text-[#6B6175]">
                <Volume2 className="h-7 w-7 text-[#6D4C7D]" />
                <p>
                  {isBn
                    ? 'আপনার ভয়েস বা টেক্সট কথোপকথন এখানে দেখা যাবে। যেকোনো উত্তর প্লে, পজ বা পুনরায় শুনতে পারবেন।'
                    : 'Your voice and text transcript will appear here. Every HERORA reply supports spoken Play, Pause, Replay, and Stop.'}
                </p>
              </div>
            ) : (
              messages.map((msg) => {
                const isPlayingThis = playingMessageId === msg.id;
                return (
                  <div
                    key={msg.id}
                    className={`rounded-2xl p-3.5 text-sm space-y-2 ${
                      msg.role === 'user'
                        ? 'bg-[#F5F2F8] text-[#1F1A24] ml-6'
                        : 'bg-[#EFF5F1] text-[#1F1A24] mr-4'
                    }`}
                  >
                    <div className="text-[11px] font-semibold text-[#5A5063]">
                      {msg.role === 'user' ? (isBn ? 'আপনি' : 'You') : 'HERORA Companion'}
                    </div>
                    <p className="leading-relaxed whitespace-pre-wrap">{msg.text}</p>

                    {msg.role === 'assistant' && msg.text && (
                      <div className="flex flex-wrap items-center gap-2 pt-1">
                        {!isPlayingThis ? (
                          <button
                            type="button"
                            onClick={() => playWavMessage(msg.id, msg.audioBase64, msg.text)}
                            className="inline-flex items-center gap-1 rounded-lg bg-white border border-[#C6DFD0] px-2.5 py-1 text-[11px] font-medium text-[#2F5B48] hover:bg-[#F7FBF9]"
                          >
                            <Play className="h-3 w-3" />
                            <span>{isBn ? 'শুনুন' : 'Play'}</span>
                          </button>
                        ) : (
                          <>
                            <button
                              type="button"
                              onClick={pauseOrResumeAudio}
                              className="inline-flex items-center gap-1 rounded-lg bg-white border border-[#C6DFD0] px-2.5 py-1 text-[11px] font-medium text-[#2F5B48]"
                            >
                              {isPausedAudio ? <Play className="h-3 w-3" /> : <Pause className="h-3 w-3" />}
                              <span>{isPausedAudio ? 'Resume' : 'Pause'}</span>
                            </button>
                            <button
                              type="button"
                              onClick={() => playWavMessage(msg.id, msg.audioBase64, msg.text)}
                              className="inline-flex items-center gap-1 rounded-lg bg-white border border-[#C6DFD0] px-2.5 py-1 text-[11px] font-medium text-[#2F5B48]"
                            >
                              <RotateCcw className="h-3 w-3" />
                              <span>Replay</span>
                            </button>
                            <button
                              type="button"
                              onClick={stopWavAudio}
                              className="inline-flex items-center gap-1 rounded-lg bg-white border border-[#F3CCD5] px-2.5 py-1 text-[11px] font-medium text-[#9E3249]"
                            >
                              <Square className="h-3 w-3" />
                              <span>Stop</span>
                            </button>
                          </>
                        )}
                      </div>
                    )}
                  </div>
                );
              })
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
