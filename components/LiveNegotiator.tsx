import React, { useEffect, useRef, useState } from 'react';
import { GeminiLiveService } from '../services/geminiLive';
import { TranscriptEntry, VoiceSettings, VoiceName, SpeechSpeed } from '../types';
import { Mic, MicOff, Download, FileText, Activity, Settings, X, Volume2, Gauge } from 'lucide-react';
import { MockDB } from '../services/mockDb';

interface LiveNegotiatorProps {
  onDraftCreated: (draft: any) => void;
  initialVoiceSettings: VoiceSettings;
}

export const LiveNegotiator: React.FC<LiveNegotiatorProps> = ({ onDraftCreated, initialVoiceSettings }) => {
  const [active, setActive] = useState(false);
  const [transcripts, setTranscripts] = useState<TranscriptEntry[]>([]);
  const [audioLevel, setAudioLevel] = useState(0);
  const [audioRecording, setAudioRecording] = useState<Blob | null>(null);
  
  // Settings State
  const [showSettings, setShowSettings] = useState(false);
  const [voiceSettings, setVoiceSettings] = useState<VoiceSettings>(initialVoiceSettings);

  const serviceRef = useRef<GeminiLiveService | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    serviceRef.current = new GeminiLiveService(
      (entry) => {
        setTranscripts(prev => {
          if (prev.length > 0) {
            const last = prev[prev.length - 1];
            if (last.role === entry.role) {
              const updatedLast = { ...last, text: last.text + entry.text };
              return [...prev.slice(0, -1), updatedLast];
            }
          }
          return [...prev, entry];
        });
      },
      (draft) => {
        if (serviceRef.current) {
             setTimeout(() => {
                toggleCall(); 
                onDraftCreated(draft);
             }, 2000);
        }
      },
      (status) => setActive(status),
      (level) => setAudioLevel(level)
    );

    return () => {
      serviceRef.current?.stop();
    };
  }, [onDraftCreated]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [transcripts]);

  const toggleCall = async () => {
    if (active) {
      const recordingBlob = await serviceRef.current?.stop();
      if (recordingBlob) {
        setAudioRecording(recordingBlob);
        MockDB.saveRecording({
          id: Date.now().toString(),
          date: new Date().toISOString(),
          audioBlob: recordingBlob,
          transcript: transcripts
        });
      }
    } else {
      setTranscripts([]);
      setAudioRecording(null);
      serviceRef.current?.start(voiceSettings);
    }
  };

  const downloadTranscript = () => {
    const text = transcripts.map(t => `[${new Date(t.timestamp).toLocaleTimeString()}] ${t.role.toUpperCase()}: ${t.text}`).join('\n\n');
    const blob = new Blob([text], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `negotiation-transcript-${new Date().toISOString()}.docx`; 
    a.click();
    URL.revokeObjectURL(url);
  };

  const downloadAudio = () => {
    if (!audioRecording) return;
    const url = URL.createObjectURL(audioRecording);
    const a = document.createElement('a');
    a.href = url;
    a.download = `negotiation-recording-${new Date().toISOString()}.webm`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const bars = Array.from({ length: 24 });

  return (
    <div className="flex flex-col h-screen max-h-screen bg-white dark:bg-slate-900 p-6 overflow-hidden relative text-slate-900 dark:text-white transition-colors">
      
      {/* Header */}
      <div className="flex justify-between items-center mb-6">
        <div>
          <h2 className="text-2xl font-bold flex items-center gap-2">
            <Activity className="text-blue-500" />
            Live Negotiation Channel
          </h2>
          <p className="text-slate-500 dark:text-slate-400 text-sm mt-1">Negotiate price & quantity. Order Form will open upon agreement.</p>
        </div>
        <div className="flex gap-2">
          {!active && (
            <button 
              onClick={() => setShowSettings(true)}
              className="flex items-center gap-2 px-4 py-2 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 rounded-lg transition-colors"
            >
              <Settings className="w-4 h-4" />
              Settings
            </button>
          )}
          {!active && audioRecording && (
            <button 
              onClick={downloadAudio}
              className="flex items-center gap-2 px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white rounded-lg transition-colors shadow-lg shadow-emerald-900/20"
            >
              <Download className="w-4 h-4" />
              Audio
            </button>
          )}
          {transcripts.length > 0 && (
            <button 
              onClick={downloadTranscript}
              className="flex items-center gap-2 px-4 py-2 bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 rounded-lg transition-colors border border-slate-200 dark:border-slate-700"
            >
              <FileText className="w-4 h-4" />
              Transcript
            </button>
          )}
        </div>
      </div>

      <div className="flex-1 flex gap-6 overflow-hidden">
        
        {/* Main Visualizer Panel */}
        <div className="flex-1 bg-slate-50 dark:bg-slate-800/30 rounded-3xl border border-slate-200 dark:border-slate-700 flex flex-col items-center justify-center relative overflow-hidden group shadow-inner">
          <div className="absolute inset-0 bg-gradient-to-b from-blue-500/5 to-transparent pointer-events-none" />
          
          <div className={`absolute top-8 px-4 py-1.5 rounded-full border ${
            active 
              ? 'bg-red-500/10 border-red-500/50 text-red-500 animate-pulse' 
              : 'bg-slate-200 dark:bg-slate-700/50 border-slate-300 dark:border-slate-600 text-slate-500 dark:text-slate-400'
          } text-sm font-medium flex items-center gap-2`}>
            <div className={`w-2 h-2 rounded-full ${active ? 'bg-red-500' : 'bg-slate-500'}`} />
            {active ? 'LIVE' : 'OFFLINE'}
          </div>

          <div className="h-32 flex items-center justify-center gap-1 mb-12 w-full max-w-lg">
            {bars.map((_, i) => {
              const baseHeight = 15;
              const variableHeight = active ? (audioLevel * 120) : 0;
              const jitter = active ? Math.random() * 30 : 0;
              const h = Math.max(10, Math.min(100, baseHeight + variableHeight + jitter));

              return (
                <div
                  key={i}
                  className={`w-2 md:w-3 rounded-full transition-all duration-75 ease-in-out ${
                    active 
                      ? 'bg-gradient-to-t from-blue-600 to-cyan-400 shadow-[0_0_10px_rgba(34,211,238,0.5)]' 
                      : 'bg-slate-300 dark:bg-slate-700'
                  }`}
                  style={{
                    height: `${h}%`,
                    opacity: active ? 1 : 0.3
                  }}
                />
              );
            })}
          </div>

          <button
            onClick={toggleCall}
            className={`w-24 h-24 rounded-full flex items-center justify-center shadow-2xl transition-all duration-300 transform hover:scale-110 ${
              active 
                ? 'bg-red-500 hover:bg-red-600 shadow-red-500/30 ring-4 ring-red-500/20' 
                : 'bg-emerald-500 hover:bg-emerald-600 shadow-emerald-500/30 ring-4 ring-emerald-500/20'
            }`}
          >
            {active ? <MicOff className="w-10 h-10 text-white" /> : <Mic className="w-10 h-10 text-white" />}
          </button>
          
          <div className="mt-8 text-center space-y-2">
            <h3 className="text-xl font-semibold">
              {active ? 'Negotiating Price & Quantity...' : 'Start Negotiation'}
            </h3>
            <p className="text-slate-500 text-sm">Voice: {voiceSettings.name} | Speed: {voiceSettings.speed}</p>
          </div>
        </div>

        {/* Live Transcript Panel */}
        <div className="w-1/3 bg-white dark:bg-slate-950 rounded-2xl border border-slate-200 dark:border-slate-800 flex flex-col shadow-xl">
          <div className="p-4 border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/80 rounded-t-2xl backdrop-blur-sm flex justify-between items-center">
            <h3 className="text-slate-700 dark:text-slate-300 font-semibold flex items-center gap-2">
              <FileText className="w-4 h-4 text-blue-500" /> Live Transcript
            </h3>
          </div>
          <div className="flex-1 overflow-y-auto p-4 space-y-6 scroll-smooth bg-slate-50 dark:bg-transparent">
            {transcripts.map((t, i) => (
              <div key={i} className={`flex flex-col ${t.role === 'model' ? 'items-start' : 'items-end'}`}>
                <div className={`max-w-[90%] rounded-2xl px-5 py-3 shadow-sm ${
                  t.role === 'model' 
                    ? 'bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 rounded-tl-none border border-slate-200 dark:border-slate-700' 
                    : 'bg-blue-600 text-white rounded-tr-none'
                }`}>
                  <p className="text-sm leading-relaxed whitespace-pre-wrap">{t.text}</p>
                </div>
              </div>
            ))}
            <div ref={messagesEndRef} className="h-2" />
          </div>
        </div>
      </div>

      {/* Settings Modal */}
      {showSettings && (
        <div className="absolute inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-2xl w-full max-w-md p-6 border border-slate-200 dark:border-slate-700 animate-in fade-in zoom-in duration-200">
            <div className="flex justify-between items-center mb-6">
              <h3 className="text-xl font-bold flex items-center gap-2">
                <Settings className="w-5 h-5 text-blue-500" /> Voice Preferences
              </h3>
              <button onClick={() => setShowSettings(false)} className="p-2 hover:bg-slate-100 dark:hover:bg-slate-700 rounded-full">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-6">
              <div>
                <label className="block text-sm font-medium text-slate-500 dark:text-slate-400 mb-3 flex items-center gap-2">
                  <Volume2 className="w-4 h-4" /> AI Voice
                </label>
                <div className="grid grid-cols-3 gap-3">
                  {(['Puck', 'Kore', 'Fenrir', 'Charon', 'Aoede'] as VoiceName[]).map(voice => (
                    <button
                      key={voice}
                      onClick={() => setVoiceSettings(p => ({ ...p, name: voice }))}
                      className={`py-3 rounded-xl text-sm font-medium border-2 transition-all ${
                        voiceSettings.name === voice
                          ? 'border-blue-500 bg-blue-50 dark:bg-blue-900/20 text-blue-600 dark:text-blue-400'
                          : 'border-transparent bg-slate-100 dark:bg-slate-700 hover:bg-slate-200 dark:hover:bg-slate-600'
                      }`}
                    >
                      {voice}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-500 dark:text-slate-400 mb-3 flex items-center gap-2">
                  <Gauge className="w-4 h-4" /> Speaking Pace
                </label>
                <div className="grid grid-cols-3 gap-3">
                  {(['slow', 'normal', 'fast'] as SpeechSpeed[]).map(speed => (
                    <button
                      key={speed}
                      onClick={() => setVoiceSettings(p => ({ ...p, speed }))}
                      className={`py-3 rounded-xl text-sm font-medium border-2 transition-all capitalize ${
                        voiceSettings.speed === speed
                          ? 'border-emerald-500 bg-emerald-50 dark:bg-emerald-900/20 text-emerald-600 dark:text-emerald-400'
                          : 'border-transparent bg-slate-100 dark:bg-slate-700 hover:bg-slate-200 dark:hover:bg-slate-600'
                      }`}
                    >
                      {speed}
                    </button>
                  ))}
                </div>
              </div>

              <div className="pt-4 border-t border-slate-200 dark:border-slate-700">
                <button 
                  onClick={() => setShowSettings(false)}
                  className="w-full bg-blue-600 hover:bg-blue-500 text-white font-bold py-3 rounded-xl transition-colors"
                >
                  Save Preferences
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};