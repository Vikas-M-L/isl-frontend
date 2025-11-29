'use client';
import { useEffect, useRef, useState } from 'react';
import dynamic from 'next/dynamic';
const WebcamCaptureDynamic = dynamic(() => import('@/components/WebcamCapture'), { ssr: false });
import NextImage from 'next/image';
import Footer from '@/components/Footer';
import BackButton from '@/components/BackButton';
import Webcam from 'react-webcam';
import { LANGUAGES, translateForMode } from '@/lib/translateHelper';
import { detectAlphabet, detectNumber, detectWord } from '@/lib/backendClient';

type TranslationMode = 'alphabet' | 'words' | 'numbers';

interface SignDisplay {
  name: string;
  imagePath: string;
}

export default function TranslatorPage() {
  const [mode, setMode] = useState<TranslationMode>('alphabet');
  // Legacy text -> sign outputs (kept for future but not used in snapshot modes)
  const [translation, setTranslation] = useState<SignDisplay[]>([]);
  const [loading, setLoading] = useState(false);
  // Webcam mode state
  const [recording, setRecording] = useState(false);
  const [webcamText, setWebcamText] = useState('');
  const [predictionBuffer, setPredictionBuffer] = useState<string[]>([]);
  const [lastCommitted, setLastCommitted] = useState<string>('');

  // Snapshot modes (alphabet/words/numbers)
  const webcamRef = useRef<Webcam>(null);
  const [snapshotUrl, setSnapshotUrl] = useState<string>('');
  const [snapshotResult, setSnapshotResult] = useState<{ label: string; confidence: number } | null>(null);
  const [isPredicting, setIsPredicting] = useState<boolean>(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [targetLang, setTargetLang] = useState<string>(() => {
    if (typeof window !== 'undefined') {
      return window.localStorage.getItem('isl-target-lang') || 'en';
    }
    return 'en';
  });
  useEffect(() => {
    if (typeof window !== 'undefined') {
      window.localStorage.setItem('isl-target-lang', targetLang);
    }
  }, [targetLang]);

  // Simple speech synthesis for reading recognized text
  const speak = (text: string) => {
    if (typeof window === 'undefined') return;
    try {
      const synth = window.speechSynthesis;
      if (!synth) return;
      synth.cancel();
      const utter = new SpeechSynthesisUtterance(text);
      utter.lang = 'en-IN';
      utter.rate = 0.95;
      utter.pitch = 1.0;
      synth.speak(utter);
    } catch (e) {
      console.error('Speech synthesis error', e);
    }
  };

  // Auto speak toggle with persistence
  const [autoSpeak, setAutoSpeak] = useState<boolean>(true);
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const saved = window.localStorage.getItem('isl-auto-speak');
    if (saved === 'true' || saved === 'false') {
      setAutoSpeak(saved === 'true');
    }
  }, []);
  useEffect(() => {
    if (typeof window === 'undefined') return;
    window.localStorage.setItem('isl-auto-speak', autoSpeak ? 'true' : 'false');
  }, [autoSpeak]);

  const handleSnapshotCapture = async () => {
    if (!webcamRef.current?.getScreenshot) return;
    try {
      setIsPredicting(true);
      const shot = webcamRef.current.getScreenshot();
      if (shot) setSnapshotUrl(shot);
        let result: any;
      if (mode === 'alphabet') {
        result = await detectAlphabet(shot!);
      } else if (mode === 'numbers') {
        result = await detectNumber(shot!);
        } else if (mode === 'words') {
          result = await detectWord(shot!);
          if (result && !result.no_hand && result.hand_detected && result.confidence >= 60) {
            setSnapshotResult({ label: result.word, confidence: result.confidence });
            const spacer = webcamText.length === 0 || webcamText.endsWith(' ') ? '' : ' ';
            setWebcamText((t) => t + spacer + result.word);
            if (autoSpeak) speak(result.word);
          } else {
            setSnapshotResult({ label: result?.message || 'No confident prediction', confidence: 0 });
          }
        setIsPredicting(false);
        return;
        } else {
          setSnapshotResult({ label: 'Unknown mode', confidence: 0 });
          setIsPredicting(false);
          return;
      }
      if (result && result.success) {
        setSnapshotResult({ label: result.sign, confidence: result.confidence });
        setWebcamText((t) => t + result.sign);
        if (autoSpeak) speak(result.sign);
      } else {
        setSnapshotResult({ label: result?.message || 'No confident prediction', confidence: 0 });
      }
    } catch (e) {
      console.error('Snapshot prediction error:', e);
      setSnapshotResult({ label: 'Error during prediction', confidence: 0 });
    } finally {
      setIsPredicting(false);
    }
  };

  const resetSnapshot = () => {
    setSnapshotUrl('');
    setSnapshotResult(null);
  };

  // Reset snapshot state when switching modes
  useEffect(() => {
    resetSnapshot();
    setRecording(false);
  }, [mode]);

  const handleImageUpload = async (file: File) => {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = async () => {
      const dataUrl = reader.result as string;
        let result: any;
      if (mode === 'alphabet') {
        result = await detectAlphabet(dataUrl);
          if (result && result.success) {
            setWebcamText((t) => t + result.sign);
            if (autoSpeak) speak(result.sign);
          } else {
            setWebcamText((t) => t + (result?.message || '?'));
          }
      } else if (mode === 'numbers') {
        result = await detectNumber(dataUrl);
          if (result && result.success) {
            setWebcamText((t) => t + result.sign);
            if (autoSpeak) speak(result.sign);
        } else {
            setWebcamText((t) => t + (result?.message || '?'));
        }
        } else if (mode === 'words') {
          result = await detectWord(dataUrl);
          if (result && !result.no_hand && result.hand_detected && result.confidence >= 60) {
            const spacer = webcamText.length === 0 || webcamText.endsWith(' ') ? '' : ' ';
            setWebcamText((t) => t + spacer + result.word);
            if (autoSpeak) speak(result.word);
          } else {
            setWebcamText((t) => t + ' ?');
          }
      } else {
          return;
        }
    };
      reader.readAsDataURL(file);
    };

  // Real-time prediction loop state
  const predictionLoopRef = useRef<NodeJS.Timeout | null>(null);
  const [lastRealtimeCommitted, setLastRealtimeCommitted] = useState<string>('');
  const [realtimeBuffer, setRealtimeBuffer] = useState<string[]>([]);
  const [currentDetection, setCurrentDetection] = useState<string>(''); // Show live detection

  // Real-time backend prediction loop
  useEffect(() => {
      if (!recording) {
      if (predictionLoopRef.current) {
        clearInterval(predictionLoopRef.current);
        predictionLoopRef.current = null;
      }
      setRealtimeBuffer([]);
      setLastRealtimeCommitted('');
      setCurrentDetection('');
      return;
    }
    
    console.log('🎬 Starting real-time prediction loop for mode:', mode);
    if (!webcamRef.current) {
      console.warn('⚠️ Webcam ref not ready yet');
      return;
    }
    
    predictionLoopRef.current = setInterval(async () => {
      if (!webcamRef.current?.getScreenshot) return;
      const shot = webcamRef.current.getScreenshot();
      console.log('📸 Webcam screenshot:', shot ? shot.slice(0, 30) + '...' : 'null');
      if (!shot) return;
      let result;
      if (mode === 'alphabet') {
        result = await detectAlphabet(shot);
      } else if (mode === 'numbers') {
        result = await detectNumber(shot);
        } else if (mode === 'words') {
          result = await detectWord(shot);
      }
      console.log('🔍 Backend result:', result);
      
        // Handle word mode differently (uses different response format)
        if (mode === 'words' && result) {
          if (!result.no_hand && result.hand_detected && result.confidence >= 60) {
            const word = result.word;
            setCurrentDetection(word);
            console.log('✅ Detected word:', word, 'confidence:', result.confidence);
            setRealtimeBuffer((prev) => {
              const next = [...prev, word].slice(-8);
              const stable = next.slice(-3);
              const allSame = stable.length >= 3 && stable.every((l) => l === stable[0]);
              console.log('📊 Buffer:', next, '| Stable:', stable, '| All same?', allSame);
              if (allSame) {
                console.log('🎯 Stable detection:', stable[0]);
                setLastRealtimeCommitted((lastCommit) => {
                  if (stable[0] !== lastCommit) {
                    console.log('✨ Committing NEW word:', stable[0], '(was:', lastCommit, ')');
                    setWebcamText((t) => {
                      const spacer = t.length === 0 || t.endsWith(' ') ? '' : ' ';
                      const newText = t + spacer + stable[0];
                      console.log('📝 Updated text:', newText);
                      return newText;
                    });
                    if (autoSpeak) speak(stable[0]);
                    return stable[0];
                  }
                  return lastCommit;
                });
              }
              return next;
            });
          }
        } else if (result && result.success && result.sign) {
          // Handle alphabet/number mode
          setCurrentDetection(result.sign);
          console.log('✅ Detected sign:', result.sign, 'confidence:', result.confidence);
        setRealtimeBuffer((prev) => {
          const next = [...prev, result.sign].slice(-8);
            const stable = next.slice(-3);
            const allSame = stable.length >= 3 && stable.every((l) => l === stable[0]);
          console.log('📊 Buffer:', next, '| Stable:', stable, '| All same?', allSame);
          if (allSame) {
            console.log('🎯 Stable detection:', stable[0]);
            setLastRealtimeCommitted((lastCommit) => {
              if (stable[0] !== lastCommit) {
                console.log('✨ Committing NEW sign:', stable[0], '(was:', lastCommit, ')');
                setWebcamText((t) => {
                  const newText = t + stable[0];
                  console.log('📝 Updated text:', newText);
                  return newText;
                });
                if (autoSpeak) speak(stable[0]);
                return stable[0];
              }
              return lastCommit;
            });
          }
          return next;
        });
      }
    }, 800); // Changed from 600ms to 800ms - gives more time to hold sign steady
    return () => {
      if (predictionLoopRef.current) {
        clearInterval(predictionLoopRef.current);
        predictionLoopRef.current = null;
      }
    };
  }, [recording, mode, autoSpeak]);

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 dark:from-slate-900 dark:to-slate-800 py-12 px-4">
      <div className="max-w-6xl mx-auto">
  <div className="mt-[3px] mb-4"><BackButton /></div>
        {/* Header */}
        <div className="text-center mb-12">
          <h1 className="text-5xl font-bold text-slate-900 dark:text-white mb-4">
            ISL Translator
          </h1>
          <p className="text-lg text-slate-600 dark:text-slate-300">
            Convert text to Indian Sign Language signs or use webcam to convert signs to text
          </p>
          <div className="mt-6 flex items-center justify-center gap-3">
            <span className="text-slate-700 dark:text-slate-200 font-medium">Auto Speak</span>
            <button
              onClick={() => setAutoSpeak((v) => !v)}
              aria-pressed={autoSpeak}
              className={`relative inline-flex h-8 w-16 items-center rounded-full transition-colors ${autoSpeak ? 'bg-amber-500' : 'bg-slate-400 dark:bg-slate-600'}`}
            >
              <span
                className={`inline-block h-6 w-6 transform rounded-full bg-white transition-transform ${autoSpeak ? 'translate-x-8' : 'translate-x-2'}`}
              />
            </button>
            <span className={`text-sm ${autoSpeak ? 'text-amber-600 dark:text-amber-400' : 'text-slate-500 dark:text-slate-400'}`}>
              {autoSpeak ? 'On' : 'Off'}
            </span>
          </div>
        </div>

        {/* Mode Selection */}
        <div className="flex flex-wrap justify-center gap-4 mb-8">
          <button
            className={`px-8 py-4 rounded-xl font-bold text-lg transition-all transform hover:scale-105 ${
              mode === 'alphabet'
                ? 'bg-blue-600 text-white shadow-lg'
                : 'bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700 border border-slate-200 dark:border-slate-700'
            }`}
            onClick={() => setMode('alphabet')}
          >
            📝 Alphabet Mode
          </button>
          <button
            className={`px-8 py-4 rounded-xl font-bold text-lg transition-all transform hover:scale-105 ${
              mode === 'words'
                ? 'bg-blue-600 text-white shadow-lg'
                : 'bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700 border border-slate-200 dark:border-slate-700'
            }`}
            onClick={() => setMode('words')}
          >
            💬 Word Mode
          </button>
          <button
            className={`px-8 py-4 rounded-xl font-bold text-lg transition-all transform hover:scale-105 ${
              mode === 'numbers'
                ? 'bg-blue-600 text-white shadow-lg'
                : 'bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700 border border-slate-200 dark:border-slate-700'
            }`}
            onClick={() => setMode('numbers')}
          >
            123 Numbers Mode
          </button>
        </div>

        {/* Alphabet Mode: Real-time start/stop within alphabets category */}
        {mode === 'alphabet' && (
          <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-2xl p-8 mb-8 border border-slate-200 dark:border-slate-700">
            <h2 className="text-3xl font-bold text-slate-900 dark:text-white mb-4 flex items-center gap-3">
              <span className="text-4xl">🎥</span>
              Alphabet Recognition (Start/Stop)
            </h2>
            <p className="text-slate-600 dark:text-slate-300 mb-6">
              Real-time alphabet recognition with spoken output. Press Start and show a letter sign; detections are spoken and appended live.
            </p>

            {/* Webcam for real-time backend prediction */}
            {recording ? (
              <div className="relative w-full max-w-2xl mx-auto mb-6">
                <Webcam
                  ref={webcamRef}
                  audio={false}
                  screenshotFormat="image/jpeg"
                  videoConstraints={{
                    width: 640,
                    height: 480,
                    facingMode: 'user',
                  }}
                  className="w-full rounded-xl border-4 border-slate-300 dark:border-slate-600 shadow-lg"
                />
                <div className="absolute top-4 right-4 bg-red-600 text-white px-4 py-2 rounded-lg font-bold shadow-lg animate-pulse">
                  🔴 RECORDING
                </div>
                {currentDetection && (
                  <div className="absolute bottom-4 left-4 bg-blue-600 text-white px-6 py-3 rounded-lg font-bold shadow-lg text-2xl">
                    Detecting: {currentDetection}
                  </div>
                )}
              </div>
            ) : (
              <div className="relative w-full max-w-2xl mx-auto mb-6 bg-slate-200 dark:bg-slate-700 rounded-xl border-4 border-slate-300 dark:border-slate-600 flex items-center justify-center" style={{ aspectRatio: '640/480' }}>
                <div className="text-center">
                  <p className="text-2xl text-slate-500 dark:text-slate-400 mb-2">📹</p>
                  <p className="text-slate-600 dark:text-slate-300">Press Start to enable webcam</p>
                </div>
              </div>
            )}

            <div className="mt-6 flex flex-wrap gap-4">
              <button
                onClick={() => setRecording(true)}
                className={`px-6 py-3 rounded-xl font-bold text-white shadow-lg transition-transform active:scale-95 ${recording ? 'bg-green-700' : 'bg-green-600 hover:bg-green-700'}`}
              >
                ▶️ Start
              </button>
              <button
                onClick={() => setRecording(false)}
                className="px-6 py-3 rounded-xl font-bold text-white shadow-lg transition-transform active:scale-95 bg-red-600 hover:bg-red-700"
              >
                ⏹️ Stop
              </button>
              
              <button
                onClick={() => speak(webcamText)}
                disabled={!webcamText.trim()}
                className="px-6 py-3 rounded-xl font-bold bg-amber-500 hover:bg-amber-600 disabled:opacity-50 text-white transition-colors"
              >
                🔊 Speak
              </button>
              <button onClick={() => fileInputRef.current?.click()} className="px-6 py-3 rounded-xl font-bold bg-emerald-600 hover:bg-emerald-700 text-white shadow-lg transition-transform active:scale-95">🖼️ Upload Image</button>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                className="hidden"
                onChange={async (e) => {
                  const file = e.target.files?.[0];
                  await handleImageUpload(file!);
                }}
              />
            </div>

            <div className="mt-6">
              <label className="block text-lg font-semibold text-slate-700 dark:text-slate-200 mb-3">
                Output Text:
              </label>
              <textarea
                value={webcamText}
                onChange={(e) => setWebcamText(e.target.value)}
                placeholder="Recognized letters will appear here..."
      className="w-full h-40 p-4 border-2 border-slate-300 dark:border-slate-600 rounded-xl 
          focus:border-blue-500 focus:ring-2 focus:ring-blue-200 dark:focus:ring-blue-800
          transition-all resize-none text-lg"
              />
            </div>
          </div>
        )}
        {/* Word Mode: Real-time start/stop within words category, plus optional upload */}
        {mode === 'words' && (
          <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-2xl p-8 mb-8 border border-slate-200 dark:border-slate-700">
            <h2 className="text-3xl font-bold text-slate-900 dark:text-white mb-4 flex items-center gap-3">
              <span className="text-4xl">🎥</span>
              Word Recognition (Start/Stop)
            </h2>
            <p className="text-slate-600 dark:text-slate-300 mb-6">
              Real-time word recognition with spoken output. Press Start and show a word sign; detections are spoken and appended live.
            </p>

            {/* Webcam for real-time backend prediction */}
            {recording ? (
              <div className="relative w-full max-w-2xl mx-auto mb-6">
                <Webcam
                  ref={webcamRef}
                  audio={false}
                  screenshotFormat="image/jpeg"
                  videoConstraints={{
                    width: 640,
                    height: 480,
                    facingMode: 'user',
                  }}
                  className="w-full rounded-xl border-4 border-slate-300 dark:border-slate-600 shadow-lg"
                />
                <div className="absolute top-4 right-4 bg-red-600 text-white px-4 py-2 rounded-lg font-bold shadow-lg animate-pulse">
                  🔴 RECORDING
                </div>
                {currentDetection && (
                  <div className="absolute bottom-4 left-4 bg-blue-600 text-white px-6 py-3 rounded-lg font-bold shadow-lg text-2xl">
                    Detecting: {currentDetection}
                  </div>
                )}
              </div>
            ) : (
              <div className="relative w-full max-w-2xl mx-auto mb-6 bg-slate-200 dark:bg-slate-700 rounded-xl border-4 border-slate-300 dark:border-slate-600 flex items-center justify-center" style={{ aspectRatio: '640/480' }}>
                <div className="text-center">
                  <p className="text-2xl text-slate-500 dark:text-slate-400 mb-2">📹</p>
                  <p className="text-slate-600 dark:text-slate-300">Press Start to enable webcam</p>
                </div>
              </div>
            )}

            <div className="mt-6 flex flex-wrap gap-4">
              <button onClick={() => setRecording(true)} className={`px-6 py-3 rounded-xl font-bold text-white shadow-lg transition-transform active:scale-95 ${recording ? 'bg-green-700' : 'bg-green-600 hover:bg-green-700'}`}>▶️ Start</button>
              <button onClick={() => setRecording(false)} className="px-6 py-3 rounded-xl font-bold text-white shadow-lg transition-transform active:scale-95 bg-red-600 hover:bg-red-700">⏹️ Stop</button>
              
              
              <button onClick={() => speak(webcamText)} disabled={!webcamText.trim()} className="px-6 py-3 rounded-xl font-bold bg-amber-500 hover:bg-amber-600 disabled:opacity-50 text-white transition-colors">🔊 Speak</button>
              <button onClick={() => fileInputRef.current?.click()} className="px-6 py-3 rounded-xl font-bold bg-emerald-600 hover:bg-emerald-700 text-white shadow-lg transition-transform active:scale-95">🖼️ Upload Image</button>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                className="hidden"
                onChange={async (e) => {
                  const file = e.target.files?.[0];
                  await handleImageUpload(file!);
                }}
              />
            </div>

            <div className="mt-6">
              <label className="block text-lg font-semibold text-slate-700 dark:text-slate-200 mb-3">Output Text:</label>
              <textarea value={webcamText} onChange={(e) => setWebcamText(e.target.value)} placeholder="Recognized words will appear here..." className="w-full h-40 p-4 border-2 border-slate-300 dark:border-slate-600 rounded-xl bg-white dark:bg-slate-700 text-slate-900 dark:text-white focus:border-blue-500 focus:ring-2 focus:ring-blue-200 dark:focus:ring-blue-800 transition-all resize-none text-lg" />
              <div className="mt-6">
                <div className="flex items-center gap-3 mb-3">
                  <span className="text-slate-700 dark:text-slate-200 font-semibold">Translate to:</span>
                  <div className="relative">
                    <select
                      value={targetLang}
                      onChange={(e) => setTargetLang(e.target.value)}
                      className="appearance-none bg-white dark:bg-slate-700 border border-slate-300 dark:border-slate-600 rounded-lg py-2 pl-10 pr-8 text-slate-900 dark:text-white"
                    >
                      {LANGUAGES.map((l) => (
                        <option key={l.code} value={l.code}>{l.icon} {l.name}</option>
                      ))}
                    </select>
                    <span className="absolute left-2 top-1/2 -translate-y-1/2">🌐</span>
                  </div>
                </div>
                <textarea
                  value={translateForMode(webcamText, 'words', targetLang)}
                  readOnly
                  placeholder="Translated output"
                  className="w-full h-32 p-4 border-2 border-slate-300 dark:border-slate-600 rounded-lg bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white"
                />
              </div>
            </div>
          </div>
        )}

        {/* Numbers Mode: Real-time start/stop within numbers category, plus optional upload */}
        {mode === 'numbers' && (
          <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-2xl p-8 mb-8 border border-slate-200 dark:border-slate-700">
            <h2 className="text-3xl font-bold text-slate-900 dark:text-white mb-4 flex items-center gap-3">
              <span className="text-4xl">🎥</span>
              Numbers Recognition (Start/Stop)
            </h2>
            <p className="text-slate-600 dark:text-slate-300 mb-6">Start the webcam and show a number sign. Stable detections append digits below.</p>

            {/* Webcam for real-time backend prediction */}
            {recording ? (
              <div className="relative w-full max-w-2xl mx-auto mb-6">
                <Webcam
                  ref={webcamRef}
                  audio={false}
                  screenshotFormat="image/jpeg"
                  videoConstraints={{
                    width: 640,
                    height: 480,
                    facingMode: 'user',
                  }}
                  className="w-full rounded-xl border-4 border-slate-300 dark:border-slate-600 shadow-lg"
                />
                <div className="absolute top-4 right-4 bg-red-600 text-white px-4 py-2 rounded-lg font-bold shadow-lg animate-pulse">
                  🔴 RECORDING
                </div>
                {currentDetection && (
                  <div className="absolute bottom-4 left-4 bg-blue-600 text-white px-6 py-3 rounded-lg font-bold shadow-lg text-2xl">
                    Detecting: {currentDetection}
                  </div>
                )}
              </div>
            ) : (
              <div className="relative w-full max-w-2xl mx-auto mb-6 bg-slate-200 dark:bg-slate-700 rounded-xl border-4 border-slate-300 dark:border-slate-600 flex items-center justify-center" style={{ aspectRatio: '640/480' }}>
                <div className="text-center">
                  <p className="text-2xl text-slate-500 dark:text-slate-400 mb-2">📹</p>
                  <p className="text-slate-600 dark:text-slate-300">Press Start to enable webcam</p>
                </div>
              </div>
            )}

            <div className="mt-6 flex flex-wrap gap-4">
              <button onClick={() => setRecording(true)} className={`px-6 py-3 rounded-xl font-bold text-white shadow-lg transition-transform active:scale-95 ${recording ? 'bg-green-700' : 'bg-green-600 hover:bg-green-700'}`}>▶️ Start</button>
              <button onClick={() => setRecording(false)} className="px-6 py-3 rounded-xl font-bold text-white shadow-lg transition-transform active:scale-95 bg-red-600 hover:bg-red-700">⏹️ Stop</button>
              
              
              <button onClick={() => speak(webcamText)} disabled={!webcamText.trim()} className="px-6 py-3 rounded-xl font-bold bg-amber-500 hover:bg-amber-600 disabled:opacity-50 text-white transition-colors">🔊 Speak</button>
              <button onClick={() => fileInputRef.current?.click()} className="px-6 py-3 rounded-xl font-bold bg-emerald-600 hover:bg-emerald-700 text-white shadow-lg transition-transform active:scale-95">🖼️ Upload Image</button>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                className="hidden"
                onChange={async (e) => {
                  const file = e.target.files?.[0];
                  await handleImageUpload(file!);
                }}
              />
              <div className="self-center text-sm text-slate-600 dark:text-slate-400">{/*modelLoading ? 'Loading model…' : 'Model ready'*/}</div>
            </div>

            <div className="mt-6">
              <label className="block text-lg font-semibold text-slate-700 dark:text-slate-200 mb-3">Output Text:</label>
              <textarea value={webcamText} onChange={(e) => setWebcamText(e.target.value)} placeholder="Recognized digits will appear here..." className="w-full h-40 p-4 border-2 border-slate-300 dark:border-slate-600 rounded-xl bg-white dark:bg-slate-700 text-slate-900 dark:text-white focus:border-blue-500 focus:ring-2 focus:ring-blue-200 dark:focus:ring-blue-800 transition-all resize-none text-lg" />
              <div className="mt-6">
                <div className="flex items-center gap-3 mb-3">
                  <span className="text-slate-700 dark:text-slate-200 font-semibold">Translate to:</span>
                  <div className="relative">
                    <select
                      value={targetLang}
                      onChange={(e) => setTargetLang(e.target.value)}
                      className="appearance-none bg-white dark:bg-slate-700 border border-slate-300 dark:border-slate-600 rounded-lg py-2 pl-10 pr-8 text-slate-900 dark:text-white"
                    >
                      {LANGUAGES.map((l) => (
                        <option key={l.code} value={l.code}>{l.icon} {l.name}</option>
                      ))}
                    </select>
                    <span className="absolute left-2 top-1/2 -translate-y-1/2">🌐</span>
                  </div>
                </div>
                <textarea
                  value={translateForMode(webcamText, 'numbers', targetLang)}
                  readOnly
                  placeholder="Translated output"
                  className="w-full h-32 p-4 border-2 border-slate-300 dark:border-slate-600 rounded-lg bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white"
                />
              </div>
            </div>
          </div>
        )}

        {/* Webcam Section (Sign -> Text) */}

  {/* Translation Result (legacy text->sign) */}
        {translation.length > 0 && (
          <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-2xl p-8">
            <h2 className="text-3xl font-bold text-gray-900 dark:text-white mb-6 flex items-center gap-3">
              <span className="text-4xl">✨</span>
              Translation Result
            </h2>
            
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-6">
              {translation.map((sign, index) => (
                <div
                  key={index}
                  className="group relative bg-gradient-to-br from-gray-50 to-gray-100 dark:from-gray-700 dark:to-gray-600 
                           rounded-xl p-4 shadow-md hover:shadow-xl transition-all transform hover:scale-105"
                >
                  <div className="relative w-full aspect-square mb-3 bg-white dark:bg-gray-800 rounded-lg overflow-hidden">
                    <NextImage
                      src={sign.imagePath}
                      alt={sign.name}
                      fill
                      className="object-contain p-2"
                      unoptimized
                    />
                  </div>
                  <p className="text-center font-bold text-lg text-gray-900 dark:text-white">
                    {sign.name}
                  </p>
                  <div className="absolute -top-2 -right-2 bg-blue-600 text-white text-xs font-bold 
                               rounded-full w-6 h-6 flex items-center justify-center opacity-0 
                               group-hover:opacity-100 transition-opacity">
                    {index + 1}
                  </div>
                </div>
              ))}
            </div>

            {/* Download/Clear buttons */}
            <div className="flex gap-4 mt-8">
              <button
                onClick={() => setTranslation([])}
                className="flex-1 bg-gray-500 hover:bg-gray-600 text-white font-bold py-3 px-6 
                         rounded-xl transition-all transform hover:scale-105 active:scale-95"
              >
                🗑️ Clear Results
              </button>
              <button
                onClick={() => {
                  // Implement download functionality
                  alert('Download feature coming soon!');
                }}
                className="flex-1 bg-green-600 hover:bg-green-700 text-white font-bold py-3 px-6 
                         rounded-xl transition-all transform hover:scale-105 active:scale-95"
              >
                📥 Download as PDF
              </button>
            </div>
          </div>
        )}

        {/* Instructions */}
        {translation.length === 0 && !loading && (
          <div className="bg-blue-50 dark:bg-blue-900/20 rounded-2xl p-8 mt-8">
            <h3 className="text-2xl font-bold text-blue-900 dark:text-blue-100 mb-4">
              How to use:
            </h3>
            <ul className="space-y-3 text-blue-800 dark:text-blue-200">
              <li className="flex items-start gap-3">
                <span className="text-2xl">1️⃣</span>
                <span><strong>Alphabet Mode:</strong> Press Start, show a letter sign, then Stop when done. Letters append live.</span>
              </li>
              <li className="flex items-start gap-3">
                <span className="text-2xl">2️⃣</span>
                <span><strong>Word Mode:</strong> Press Start, show a word sign. Stable detections append as words. You can also upload an image.</span>
              </li>
              <li className="flex items-start gap-3">
                <span className="text-2xl">3️⃣</span>
                <span><strong>Numbers Mode:</strong> Press Start, show number signs to build digits live. You can also upload an image.</span>
              </li>
            </ul>
          </div>
        )}
      </div>
      <Footer />
    </div>
  );
}
