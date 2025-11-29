"use client";

import { useEffect, useRef, useState } from "react";
import Footer from "@/components/Footer";
import BackButton from "@/components/BackButton";
import {
  predictFromBackend,
  generateSentence,
  translateSentence,
} from "@/lib/backendClient";

// Types for browser speech recognition in TS
declare global {
  interface Window {
    webkitSpeechRecognition?: any;
    SpeechRecognition?: any;
  }
}

type ConversationMsg = { sender: "deaf" | "hearing"; message: string; timestamp: string };
type SignInstruction =
  | { has_sign: true; word: string }
  | { has_sign: false; word: string; letters?: string[] };

export default function InterpreterPage() {
  // Video/Audio refs
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  // Runtime refs
  const recognitionRef = useRef<any>(null);
  const recRestartTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const requestInFlightRef = useRef(false);
  const cameraActiveRef = useRef(false);

  // UI states
  const [isActive, setIsActive] = useState(false);
  const [cameraActive, setCameraActive] = useState(false);
  const [micActive, setMicActive] = useState(false);

  // ISL recognition states
  const [collectedWords, setCollectedWords] = useState<string[]>([]);
  const [lastRecognizedWord, setLastRecognizedWord] = useState("");
  const [lastRecognizedTime, setLastRecognizedTime] = useState(0);

  // Translation states
  const [englishSentence, setEnglishSentence] = useState("");
  const [translatedText, setTranslatedText] = useState("");
  const [isTranslating, setIsTranslating] = useState(false);

  // Hearing person (speech -> text)
  const [hearingPersonText, setHearingPersonText] = useState("");

  // Conversation history
  const [conversation, setConversation] = useState<ConversationMsg[]>([]);
  const [signInstructions, setSignInstructions] = useState<SignInstruction[]>([]);

  // Settings
  const [autoSpeak, setAutoSpeak] = useState(true);
  const [autoTranslate, setAutoTranslate] = useState(true);
  const [outputLanguage, setOutputLanguage] = useState("hi");
  const [speechLanguage, setSpeechLanguage] = useState("en-US");

  const outputLanguages = [
    { code: "hi", name: "Hindi", native: "हिंदी", speechCode: "hi-IN" },
    { code: "kn", name: "Kannada", native: "ಕನ್ನಡ", speechCode: "kn-IN" },
    { code: "ta", name: "Tamil", native: "தமிழ்", speechCode: "ta-IN" },
    { code: "te", name: "Telugu", native: "తెలుగు", speechCode: "te-IN" },
    { code: "ml", name: "Malayalam", native: "മലയാളം", speechCode: "ml-IN" },
    { code: "bn", name: "Bengali", native: "বাংলা", speechCode: "bn-IN" },
    { code: "mr", name: "Marathi", native: "मराठी", speechCode: "mr-IN" },
    { code: "gu", name: "Gujarati", native: "ગુજરાતી", speechCode: "gu-IN" },
    { code: "pa", name: "Punjabi", native: "ਪੰਜਾਬੀ", speechCode: "pa-IN" },
  ];

  // ==================== CAMERA ====================

  const startCamera = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { width: 640, height: 480 },
      });
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        await videoRef.current.play();
        setCameraActive(true);
        cameraActiveRef.current = true;
        startISLRecognition();
      }
    } catch (err) {
      console.error("Camera error:", err);
      alert("Failed to access camera. Please grant camera permissions.");
    }
  };

  const stopCamera = () => {
    if (videoRef.current?.srcObject) {
      const tracks = (videoRef.current.srcObject as MediaStream).getTracks();
      tracks.forEach((t) => t.stop());
      videoRef.current.srcObject = null;
    }
    setCameraActive(false);
    cameraActiveRef.current = false;

    if (intervalRef.current) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
  };

  // ==================== ISL RECOGNITION LOOP ====================

  const startISLRecognition = () => {
    if (intervalRef.current) return;

    intervalRef.current = setInterval(async () => {
      if (!videoRef.current || !canvasRef.current || !cameraActiveRef.current) return;
      if (requestInFlightRef.current) return;

      try {
        requestInFlightRef.current = true;

        const ctx = canvasRef.current.getContext("2d");
        if (!ctx) return;

        const W = 224;
        const H = 224;
        ctx.clearRect(0, 0, W, H);
        ctx.drawImage(videoRef.current, 0, 0, W, H);

        const imageData = canvasRef.current.toDataURL("image/jpeg");

        // Backend prediction
        const result = await predictFromBackend(imageData);
        // result: { hand_detected?: boolean; no_hand?: boolean; confidence?: number; word?: string; ... }

        if (result?.no_hand || result?.hand_detected === false) {
          // Nothing detected, ignore
        } else if (result?.hand_detected && (result?.confidence ?? 0) >= 60 && result?.word) {
          const currentTime = Date.now();
          if (
            result.word !== lastRecognizedWord ||
            currentTime - lastRecognizedTime > 2000
          ) {
            setCollectedWords((prev) => {
              const newWords = [...prev, result.word as string];
              if (autoTranslate) translateWords(newWords);
              return newWords;
            });
            setLastRecognizedWord(result.word);
            setLastRecognizedTime(currentTime);
            addToConversation("deaf", result.word);
          }
        }
      } catch (err) {
        console.error("Recognition loop error:", err);
      } finally {
        requestInFlightRef.current = false;
      }
    }, 150);
  };

  // ==================== TRANSLATION ====================

  const translateWords = async (words: string[]) => {
    if (!words.length) return;

    setIsTranslating(true);
    try {
      // Step 1: Generate sentence (fallback: join)
      let generatedSentence = words.join(" ");

      try {
        const sentenceResult = await generateSentence(words);
        if (sentenceResult?.success && sentenceResult?.corrected_sentence) {
          generatedSentence = sentenceResult.corrected_sentence;
        }
      } catch (e) {
        console.warn("Sentence generation unavailable:", (e as Error)?.message);
      }

      setEnglishSentence(generatedSentence);

      // Step 2: Translate to selected language
      let translated = generatedSentence;
      try {
        const translateResult = await translateSentence(generatedSentence, [outputLanguage]);
        if (translateResult?.success && translateResult?.translations?.[outputLanguage]) {
          translated = translateResult.translations[outputLanguage];
        } else {
          console.warn("Translation failed, using English");
        }
      } catch (e) {
        console.warn("Translation unavailable:", (e as Error)?.message);
      }

      setTranslatedText(translated);

      // Step 3: Auto-speak
      if (autoSpeak) {
        const selectedLang = outputLanguages.find((l) => l.code === outputLanguage);
        speakText(translated, selectedLang?.speechCode || "hi-IN");
      }
    } catch (err: any) {
      console.error("Translation pipeline error:", err);
      alert(`Translation error: ${err.message}`);
    } finally {
      setIsTranslating(false);
    }
  };

  const handleManualTranslate = () => {
    if (!collectedWords.length) {
      alert("No words to translate!");
      return;
    }
    translateWords(collectedWords);
  };

  // ==================== SPEECH RECOGNITION ====================

  const startSpeechRecognition = () => {
    if (!("webkitSpeechRecognition" in window) && !("SpeechRecognition" in window)) {
      alert("Speech recognition not supported in this browser. Please use Chrome.");
      return;
    }
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    const recognition = new SR();
    recognition.continuous = true;
    recognition.interimResults = true;
    recognition.lang = speechLanguage;

    recognition.onresult = (event: any) => {
      let finalTranscript = "";

      for (let i = event.resultIndex; i < event.results.length; i++) {
        const transcript = event.results[i][0].transcript;
        if (event.results[i].isFinal) {
          finalTranscript += transcript + " ";
          addToConversation("hearing", transcript);
        }
      }

      if (finalTranscript) {
        setHearingPersonText((prev) => (prev + " " + finalTranscript).trim());
      }
    };

    const scheduleRestart = (reason: string) => {
      if (!micActive || !isActive) return;
      if (recRestartTimerRef.current) return;
      recRestartTimerRef.current = setTimeout(() => {
        recRestartTimerRef.current = null;
        try {
          recognition.start();
          console.log("Restarted speech recognition after:", reason);
        } catch (e) {
          console.warn("Failed to restart recognition:", e);
        }
      }, 600);
    };

    recognition.onerror = (event: any) => {
      if (event.error === "no-speech" || event.error === "aborted") {
        scheduleRestart(event.error);
        return;
      }
      console.error("Speech recognition error:", event.error);
      if (event.error === "not-allowed") {
        alert("Microphone access denied. Please grant microphone permissions.");
      } else if (event.error === "audio-capture") {
        alert("No microphone found. Connect or allow access in browser settings.");
      } else if (event.error === "network") {
        console.warn("Speech recognition network error");
      }
      scheduleRestart(event.error);
    };

    recognition.onstart = () => {
      console.log("Speech recognition started (lang:", speechLanguage, ")");
    };
    recognition.onspeechend = () => scheduleRestart("speechend");
    recognition.onend = () => scheduleRestart("end");

    try {
      recognition.start();
      recognitionRef.current = recognition;
      setMicActive(true);
      console.log("Microphone started");
    } catch (e) {
      console.error("Recognition start failed:", e);
    }
  };

  const stopSpeechRecognition = () => {
    try {
      recognitionRef.current?.stop?.();
    } catch {}
    recognitionRef.current = null;
    setMicActive(false);

    if (recRestartTimerRef.current) {
      clearTimeout(recRestartTimerRef.current);
      recRestartTimerRef.current = null;
    }
  };

  // Convenience wrappers
  const startMic = () => startSpeechRecognition();
  const stopMic = () => stopSpeechRecognition();

  // ==================== TEXT-TO-SPEECH ====================

  const ensureVoices = (): Promise<SpeechSynthesisVoice[]> =>
    new Promise((resolve) => {
      const existing = window.speechSynthesis.getVoices();
      if (existing && existing.length) return resolve(existing);

      const onChange = () => {
        const v = window.speechSynthesis.getVoices();
        if (v && v.length) {
          window.speechSynthesis.removeEventListener("voiceschanged", onChange);
          resolve(v);
        }
      };
      window.speechSynthesis.addEventListener("voiceschanged", onChange);

      setTimeout(() => {
        const v = window.speechSynthesis.getVoices();
        if (v && v.length) {
          window.speechSynthesis.removeEventListener("voiceschanged", onChange);
          resolve(v);
        }
      }, 250);
    });

  const pickVoiceForLang = (voices: SpeechSynthesisVoice[], lang: string) => {
    if (!voices?.length) return undefined;
    // Exact match first
    let voice = voices.find((v) => v.lang?.toLowerCase() === lang.toLowerCase());
    if (voice) return voice;
    // Match language base
    const base = lang.split("-")[0];
    voice = voices.find((v) => v.lang?.toLowerCase().startsWith(base.toLowerCase()));
    if (voice) return voice;
    // Prefer Google voices if available
    voice = voices.find(
      (v) => /Google/.test(v.name) && v.lang?.toLowerCase().startsWith(base.toLowerCase())
    );
    if (voice) return voice;
    // Fallback English
    return voices.find((v) => v.lang?.toLowerCase().startsWith("en"));
  };

  const lastSpeakRef = useRef<{ text: string; lang: string; at: number }>({
    text: "",
    lang: "",
    at: 0,
  });

  const sleep = (ms: number) => new Promise((res) => setTimeout(res, ms));

  const speakText = async (text: string, lang: string) => {
    if (!text) return;
    if (typeof window === "undefined" || !("speechSynthesis" in window)) {
      console.warn("SpeechSynthesis not supported");
      return;
    }

    try {
      // Debounce duplicates
      const now = Date.now();
      if (
        lastSpeakRef.current.text === text &&
        lastSpeakRef.current.lang === lang &&
        now - lastSpeakRef.current.at < 1200
      ) {
        return;
      }

      // Stop any current speech to avoid "interrupted"
      if (window.speechSynthesis.speaking) {
        window.speechSynthesis.cancel();
        await sleep(100);
      }

      const voices = await ensureVoices();
      const voice = pickVoiceForLang(voices, lang);

      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = lang;
      if (voice) utterance.voice = voice;
      utterance.rate = 0.95;
      utterance.pitch = 1;
      utterance.volume = 1;

      utterance.onstart = () => {};
      utterance.onend = () => {};
      utterance.onerror = (e: SpeechSynthesisErrorEvent) => {
        const err = (e as any)?.error || e.type;
        if (err === "interrupted" || err === "canceled") return;
        console.error("Speech error:", err, e);
      };

      window.speechSynthesis.speak(utterance);
      lastSpeakRef.current = { text, lang, at: now };
    } catch (err) {
      console.error("Speech synthesis failed:", err);
    }
  };

  // Optional: server TTS + auto (re)enable mic after playback
  const speakAndListen = async (text: string) => {
    try {
      const response = await fetch("http://localhost:5000/speak", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text, lang: "en" }),
      });
      if (!response.ok) return;

      const audioBlob = await response.blob();
      const audioUrl = URL.createObjectURL(audioBlob);
      const audio = new Audio(audioUrl);

      audio.onended = () => {
        URL.revokeObjectURL(audioUrl);
        setTimeout(() => {
          if (!micActive) startMic();
        }, 2000);
      };

      audio.play().catch(() => URL.revokeObjectURL(audioUrl));
    } catch (error) {
      console.error("Speak error:", error);
    }
  };

  // ==================== HEARING -> SIGNS ====================

  const convertTextToSigns = async (text: string) => {
    if (!text?.trim()) return;
    try {
      const res = await fetch("http://localhost:5000/text-to-signs", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text }),
      });
      const data = await res.json();
      if (data?.success) {
        setSignInstructions(data.sign_sequence as SignInstruction[]);
      }
    } catch (e) {
      console.error("Error converting to signs:", e);
    }
  };

  // ==================== CONVERSATION ====================

  const addToConversation = (sender: "deaf" | "hearing", message: string) => {
    setConversation((prev) => [
      ...prev,
      { sender, message, timestamp: new Date().toLocaleTimeString() },
    ]);
  };

  // ==================== SESSION CONTROL ====================

  const startSession = () => {
    setIsActive(true);
    setCollectedWords([]);
    setEnglishSentence("");
    setTranslatedText("");
    setHearingPersonText("");
    startCamera();
    startMic();
  };

  const stopSession = () => {
    setIsActive(false);
    stopCamera();
    stopMic();
  };

  const clearConversation = () => {
    setConversation([]);
    setCollectedWords([]);
    setEnglishSentence("");
    setTranslatedText("");
    setHearingPersonText("");
  };

  // ==================== CLEANUP ====================

  useEffect(() => {
    return () => {
      stopSession();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // ==================== COMPUTED ====================

  const deafPersonDisplayText =
    collectedWords.length > 0 ? collectedWords.join(" → ") : "Waiting for signs...";

  const selectedOutputLang = outputLanguages.find((l) => l.code === outputLanguage);

  // ==================== RENDER ====================

  return (
    <div className="min-h-screen pt-20 py-12 px-4 bg-gradient-to-br from-blue-50 via-purple-50 to-pink-50 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900">
      <div className="mt-[3px] mb-4">
        <BackButton />
      </div>

      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="text-center mb-12">
          <div className="inline-block mb-4">
            <div className="text-6xl bg-gradient-to-r from-blue-600 to-purple-600 p-4 rounded-3xl shadow-xl animate-pulse">
              🗣️
            </div>
          </div>
          <h1 className="text-5xl md:text-6xl font-black mb-4">
            <span className="bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
              Live Interpreter
            </span>
          </h1>
          <p className="text-xl text-gray-600 dark:text-gray-400 max-w-2xl mx-auto">
            ISL → English → Translation → Speech (Real-time AI Pipeline)
          </p>
        </div>

        {/* Control Panel */}
        <div className="bg-white dark:bg-gray-800 rounded-3xl p-8 shadow-2xl mb-8">
          <div className="flex flex-col gap-6">
            {/* Top Controls */}
            <div className="flex flex-col md:flex-row items-center justify-between gap-6">
              <div className="flex gap-4 flex-wrap">
                {!isActive ? (
                  <button
                    onClick={startSession}
                    className="px-8 py-4 bg-gradient-to-r from-green-500 to-emerald-600 text-white rounded-2xl font-bold text-lg shadow-xl hover:shadow-2xl transition-all hover:scale-105"
                  >
                    <span className="mr-2">▶️</span>
                    Start Session
                  </button>
                ) : (
                  <button
                    onClick={stopSession}
                    className="px-8 py-4 bg-gradient-to-r from-red-500 to-pink-600 text-white rounded-2xl font-bold text-lg shadow-xl hover:shadow-2xl transition-all hover:scale-105"
                  >
                    <span className="mr-2">⏹️</span>
                    Stop Session
                  </button>
                )}

                <button
                  onClick={clearConversation}
                  className="px-6 py-4 bg-gray-200 dark:bg-gray-700 text-gray-900 dark:text-white rounded-2xl font-semibold hover:bg-gray-300 dark:hover:bg-gray-600 transition"
                >
                  🗑️ Clear
                </button>

                {collectedWords.length > 0 && (
                  <button
                    onClick={handleManualTranslate}
                    disabled={isTranslating}
                    className="px-6 py-4 bg-gradient-to-r from-purple-500 to-pink-500 text-white rounded-2xl font-bold hover:scale-105 transition disabled:opacity-50"
                  >
                    {isTranslating ? "⏳ Translating..." : "🌐 Translate Now"}
                  </button>
                )}
              </div>

              <div className="flex items-center gap-4">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={autoTranslate}
                    onChange={(e) => setAutoTranslate(e.target.checked)}
                    className="w-5 h-5"
                  />
                  <span className="text-sm font-semibold text-gray-700 dark:text-gray-300">
                    Auto-translate
                  </span>
                </label>

                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={autoSpeak}
                    onChange={(e) => setAutoSpeak(e.target.checked)}
                    className="w-5 h-5"
                  />
                  <span className="text-sm font-semibold text-gray-700 dark:text-gray-300">
                    Auto-speak
                  </span>
                </label>
              </div>
            </div>

            {/* Language Selectors */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-6 border-t border-gray-200 dark:border-gray-700">
              <div className="bg-gradient-to-br from-purple-50 to-pink-50 dark:from-purple-900/20 dark:to-pink-900/20 p-4 rounded-2xl border-2 border-purple-300 dark:border-purple-700">
                <label className="block text-sm font-bold text-purple-900 dark:text-purple-300 mb-2">
                  🌐 Translation Output Language
                </label>
                <select
                  value={outputLanguage}
                  onChange={(e) => setOutputLanguage(e.target.value)}
                  disabled={isActive}
                  className="w-full px-4 py-3 rounded-xl bg-white dark:bg-gray-800 border-2 border-purple-300 dark:border-purple-600 font-semibold text-lg disabled:opacity-50 cursor-pointer"
                >
                  {outputLanguages.map((lang) => (
                    <option key={lang.code} value={lang.code}>
                      {lang.native} ({lang.name})
                    </option>
                  ))}
                </select>
                <p className="text-xs text-purple-700 dark:text-purple-300 mt-2">
                  ISL signs will be translated to this language
                </p>
              </div>

              <div className="bg-gradient-to-br from-blue-50 to-cyan-50 dark:from-blue-900/20 dark:to-cyan-900/20 p-4 rounded-2xl border-2 border-blue-300 dark:border-blue-700">
                <label className="block text-sm font-bold text-blue-900 dark:text-blue-300 mb-2">
                  🎤 Speech Recognition Language
                </label>
                <select
                  value={speechLanguage}
                  onChange={(e) => setSpeechLanguage(e.target.value)}
                  disabled={isActive}
                  className="w-full px-4 py-3 rounded-xl bg-white dark:bg-gray-800 border-2 border-blue-300 dark:border-blue-600 font-semibold text-lg disabled:opacity-50 cursor-pointer"
                >
                  {outputLanguages.map((lang) => (
                    <option key={lang.speechCode} value={lang.speechCode}>
                      {lang.native} ({lang.name})
                    </option>
                  ))}
                  <option value="en-US">English (English)</option>
                </select>
                <p className="text-xs text-blue-700 dark:text-blue-300 mt-2">
                  Language for microphone input
                </p>
              </div>
            </div>

            {/* Status Indicators */}
            {isActive && (
              <div className="flex flex-wrap items-center justify-center gap-6 pt-6 border-t border-gray-200 dark:border-gray-700">
                <div
                  className={`flex items-center gap-2 ${
                    cameraActive ? "text-green-600" : "text-gray-400"
                  }`}
                >
                  <div
                    className={`w-3 h-3 rounded-full ${
                      cameraActive ? "bg-green-500 animate-pulse" : "bg-gray-400"
                    }`}
                  />
                  <span className="font-semibold">Camera</span>
                </div>
                <div
                  className={`flex items-center gap-2 ${
                    micActive ? "text-green-600" : "text-gray-400"
                  }`}
                >
                  <div
                    className={`w-3 h-3 rounded-full ${
                      micActive ? "bg-green-500 animate-pulse" : "bg-gray-400"
                    }`}
                  />
                  <span className="font-semibold">Microphone</span>
                </div>
                <div className="text-gray-700 dark:text-gray-300 font-semibold">
                  Words: {collectedWords.length}
                </div>
                <div className="text-purple-700 dark:text-purple-300 font-semibold">
                  Output: {selectedOutputLang?.native}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Main Communication Area */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
          {/* Deaf Person Side */}
          <div className="bg-gradient-to-br from-blue-50 to-cyan-50 dark:from-blue-900/20 dark:to-cyan-900/20 rounded-3xl p-8 shadow-xl border-2 border-blue-300 dark:border-blue-700">
            <h2 className="text-2xl font-black text-blue-900 dark:text-blue-300 mb-6 flex items-center gap-2">
              <span>👤</span> Deaf Person (Signs ISL)
            </h2>

            {/* Camera Feed */}
            <div className="relative mb-6 rounded-2xl overflow-hidden bg-black shadow-2xl">
              <video ref={videoRef} className="w-full h-64 object-cover" playsInline muted />
              <canvas ref={canvasRef} width={224} height={224} className="hidden" />

              {!cameraActive && (
                <div className="absolute inset-0 flex items-center justify-center bg-gray-900/80">
                  <div className="text-center text-white">
                    <div className="text-6xl mb-4">📹</div>
                    <p className="font-semibold">Camera Off</p>
                  </div>
                </div>
              )}

              {cameraActive && (
                <div className="absolute top-4 right-4 px-3 py-1 bg-red-500 text-white rounded-full text-sm font-bold flex items-center gap-2">
                  <div className="w-2 h-2 bg-white rounded-full animate-pulse" />
                  LIVE
                </div>
              )}
            </div>

            {/* Step 1: Recognized Words */}
            <div className="bg-white dark:bg-gray-800 rounded-2xl p-6 mb-4 shadow-lg">
              <div className="flex items-center justify-between mb-2">
                <p className="text-sm font-bold text-gray-600 dark:text-gray-400">
                  ① Recognized Words ({collectedWords.length}):
                </p>
                <span className="text-xs bg-blue-100 dark:bg-blue-900 text-blue-800 dark:text-blue-200 px-2 py-1 rounded">
                  Array
                </span>
              </div>
              <p className="text-lg font-bold text-blue-600 dark:text-blue-400 break-words">
                {deafPersonDisplayText}
              </p>
            </div>

            {/* Step 2: English Sentence */}
            {englishSentence && (
              <div className="bg-gradient-to-br from-green-50 to-emerald-50 dark:from-green-900/20 dark:to-emerald-900/20 rounded-2xl p-6 mb-4 shadow-lg border-2 border-green-300 dark:border-green-700">
                <div className="flex items-center justify-between mb-2">
                  <p className="text-sm font-bold text-green-900 dark:text-green-300">
                    ② English (AI):
                  </p>
                  <span className="text-xs bg-green-100 dark:bg-green-900 text-green-800 dark:text-green-200 px-2 py-1 rounded">
                    Grammar
                  </span>
                </div>
                <p className="text-lg font-bold text-green-700 dark:text-green-400 break-words">
                  {englishSentence}
                </p>

                {/* Deaf person Speak & Mic control */}
                <div className="mt-4 bg-white dark:bg-gray-800 rounded-2xl p-6 shadow-lg">
                  <div className="flex gap-3 mb-3">
                    {/* Button 1: Speak English via server TTS */}
                    <button
                      onClick={() => speakAndListen(englishSentence)}
                      className="flex-1 px-6 py-3 bg-gradient-to-r from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700 text-white rounded-xl font-bold hover:scale-105 transition shadow-lg"
                    >
                      🔊 Speak English
                    </button>

                    {/* Button 2: Toggle Microphone */}
                    <button
                      onClick={() => {
                        if (micActive) {
                          stopMic();
                        } else {
                          startMic();
                        }
                      }}
                      className={`flex-1 px-6 py-3 rounded-xl font-bold hover:scale-105 transition shadow-lg ${
                        micActive
                          ? "bg-gradient-to-r from-red-500 to-red-600 hover:from-red-600 hover:to-red-700 text-white"
                          : "bg-gradient-to-r from-green-500 to-green-600 hover:from-green-600 hover:to-green-700 text-white"
                      }`}
                    >
                      {micActive ? <>🛑 Stop Mic</> : <>🎤 Start Mic</>}
                    </button>
                  </div>

                  {/* Mic Status */}
                  {micActive && (
                    <div className="bg-green-100 dark:bg-green-900/30 border-2 border-green-400 dark:border-green-600 rounded-xl p-4 text-center animate-pulse">
                      <p className="text-base font-bold text-green-900 dark:text-green-300">
                        🎤 Microphone Active - Speak Now!
                      </p>
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* Step 3: Translated Output */}
            <div className="bg-gradient-to-br from-purple-100 to-pink-100 dark:from-purple-900/30 dark:to-pink-900/30 rounded-2xl p-6 shadow-lg border-2 border-purple-300 dark:border-purple-700">
              <div className="flex items-center justify-between mb-2">
                <p className="text-sm font-bold text-purple-900 dark:text-purple-300">
                  ③ {selectedOutputLang?.native} (Translated):
                </p>
              </div>

              {isTranslating ? (
                <div className="flex items-center gap-2 text-purple-600 dark:text-purple-400">
                  <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-purple-600" />
                  <span className="font-semibold">Translating...</span>
                </div>
              ) : (
                <>
                  <p className="text-2xl font-bold text-purple-900 dark:text-purple-300 break-words">
                    {translatedText || "Translation will appear here..."}
                  </p>
                </>
              )}
            </div>

            {/* Visual Flow Indicator */}
            <div className="relative py-8">
              <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t-2 border-dashed border-gray-300" />
              </div>
              <div className="relative flex justify-center text-sm">
                <span className="px-4 bg-gray-100 text-gray-600 rounded-full text-xl font-bold">
                  {micActive ? "⬆️ Response" : "⬇️ Question"} Conversation Flow
                </span>
              </div>
            </div>
          </div>

          {/* Hearing Person Side */}
          <div className="bg-gradient-to-br from-green-50 to-emerald-50 dark:from-green-900/20 dark:to-emerald-900/20 rounded-3xl p-8 shadow-xl border-2 border-green-300 dark:border-green-700">
            <h2 className="text-2xl font-black text-green-900 dark:text-green-300 mb-6 flex items-center gap-2">
              <span>👥</span> Hearing Person (Speaks)
            </h2>

            {/* Microphone Indicator */}
            <div className="relative mb-6 rounded-2xl overflow-hidden bg-gradient-to-br from-green-200 to-emerald-200 dark:from-green-800 dark:to-emerald-800 h-64 flex items-center justify-center shadow-2xl">
              {micActive ? (
                <div className="text-center">
                  <div className="text-8xl mb-4 animate-pulse">🎤</div>
                  <p className="text-2xl font-bold text-green-900 dark:text-white">Listening...</p>
                </div>
              ) : (
                <div className="text-center">
                  <div className="text-8xl mb-4 opacity-50">🎤</div>
                  <p className="text-xl font-semibold text-green-700 dark:text-green-300">
                    Microphone Off
                  </p>
                </div>
              )}
            </div>

            {/* Transcribed Text */}
            <div className="bg-white dark:bg-gray-800 rounded-2xl p-6 mb-4 shadow-lg">
              <p className="text-sm font-semibold text-gray-600 dark:text-gray-400 mb-2">
                Speech → Text:
              </p>
              <p className="text-2xl font-bold text-green-600 dark:text-green-400 break-words">
                {hearingPersonText || "Waiting for speech..."}
              </p>

              {hearingPersonText && (
                <button
                  onClick={() => convertTextToSigns(hearingPersonText)}
                  className="mt-4 px-6 py-3 bg-gradient-to-r from-orange-500 to-red-500 text-white rounded-xl font-bold hover:scale-105 transition"
                >
                  🤟 Convert to Signs
                </button>
              )}
            </div>

            {/* NEW CODE - Signs to Perform WITH AVATAR */}
            {signInstructions.length > 0 && (
              <div className="mt-6">
                <div className="flex flex-col md:flex-row gap-6">
                  {/* LEFT: Avatar Display */}
                  <div className="w-full md:w-1/2">
                    <div className="relative aspect-square bg-gradient-to-br from-blue-100 to-purple-100 rounded-2xl overflow-hidden shadow-2xl">
                      {/* 3D Avatar from DiceBear API */}
                      <img
                        src="https://api.dicebear.com/7.x/personas/svg?seed=sign-interpreter&mood[]=happy&backgroundColor=ffffff"
                        alt="Sign Language Interpreter"
                        className="w-full h-full object-contain p-8"
                      />

                      {/* Animated hands overlay */}
                      <div className="absolute bottom-6 left-1/2 -translate-x-1/2 flex gap-4">
                        <span className="text-6xl animate-bounce">🤟</span>
                        <span
                          className="text-6xl animate-bounce"
                          style={{ animationDelay: "0.2s" }}
                        >
                          👋
                        </span>
                      </div>

                      {/* Current sign label */}
                      <div className="absolute top-4 inset-x-4 bg-blue-500 text-white px-4 py-2 rounded-full text-center font-bold shadow-lg">
                        Now Signing: "{(signInstructions as any)[0]?.word}"
                      </div>
                    </div>
                  </div>

                  {/* RIGHT: Sign Instructions List */}
                  <div className="w-full md:w-1/2">
                    <p className="text-xl font-bold text-orange-900 dark:text-orange-300 mb-4">
                      🤟 Signs to Perform:
                    </p>

                    <div className="space-y-3 max-h-96 overflow-y-auto">
                      {signInstructions.map((instruction, index) => (
                        <div
                          key={index}
                          className={`p-4 rounded-xl border-2 transition-all hover:scale-105 ${
                            instruction.has_sign
                              ? "bg-green-200 dark:bg-green-800 border-green-400"
                              : "bg-yellow-200 dark:bg-yellow-800 border-yellow-400"
                          }`}
                        >
                          {instruction.has_sign ? (
                            <>
                              <p className="font-bold text-lg text-green-900 dark:text-green-100">
                                ✅ Sign: "{instruction.word}"
                              </p>
                              <p className="text-sm text-green-700 dark:text-green-300">
                                Perform ISL gesture for {instruction.word}
                              </p>
                            </>
                          ) : (
                            <>
                              <p className="font-bold text-lg text-yellow-900 dark:text-yellow-100">
                                📝 Spell: "{instruction.word}"
                              </p>
                              <p className="text-sm text-yellow-700 dark:text-yellow-300">
                                Fingerspell: {instruction.letters?.join(" - ")}
                              </p>
                            </>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            )}
            {/* END NEW CODE */}
          </div>
        </div>

        {/* Conversation History */}
        <div className="bg-white dark:bg-gray-800 rounded-3xl p-8 shadow-2xl">
          <h2 className="text-2xl font-black text-gray-900 dark:text-white mb-6 flex items-center gap-2">
            <span>💬</span> Conversation History
          </h2>

          <div className="space-y-4 max-h-96 overflow-y-auto">
            {conversation.length === 0 ? (
              <div className="text-center py-12 text-gray-400">
                <div className="text-6xl mb-4">💭</div>
                <p>No conversation yet. Start the session to begin!</p>
              </div>
            ) : (
              conversation.map((msg, index) => (
                <div
                  key={index}
                  className={`flex items-start gap-4 ${
                    msg.sender === "deaf" ? "flex-row" : "flex-row-reverse"
                  }`}
                >
                  <div
                    className={`flex-shrink-0 w-12 h-12 rounded-full flex items-center justify-center text-2xl ${
                      msg.sender === "deaf"
                        ? "bg-blue-100 dark:bg-blue-900"
                        : "bg-green-100 dark:bg-green-900"
                    }`}
                  >
                    {msg.sender === "deaf" ? "👤" : "👥"}
                  </div>

                  <div className={`flex-1 ${msg.sender === "deaf" ? "text-left" : "text-right"}`}>
                    <div
                      className={`inline-block max-w-md px-6 py-4 rounded-2xl shadow-lg ${
                        msg.sender === "deaf"
                          ? "bg-blue-100 dark:bg-blue-900/30 text-blue-900 dark:text-blue-300"
                          : "bg-green-100 dark:bg-green-900/30 text-green-900 dark:text-green-300"
                      }`}
                    >
                      <p className="font-semibold text-lg break-words">{msg.message}</p>
                      <p className="text-xs opacity-70 mt-2">{msg.timestamp}</p>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        <Footer />
      </div>
    </div>
  );
}