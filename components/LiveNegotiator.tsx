import React, { useEffect, useRef, useState } from 'react';
import { GeminiLiveService } from '../services/geminiLive';
import { TranscriptEntry, Order } from '../types';
import { Mic, MicOff, Download, FileText, Activity } from 'lucide-react';
import { MockDB } from '../services/mockDb';

interface LiveNegotiatorProps {
  onDraftCreated: (draft: any) => void;
}

export const LiveNegotiator: React.FC<LiveNegotiatorProps> = ({ onDraftCreated }) => {
  const [active, setActive] = useState(false);
  const [transcripts, setTranscripts] = useState<TranscriptEntry[]>([]);
  const [audioLevel, setAudioLevel] = useState(0);
  const [audioRecording, setAudioRecording] = useState<Blob | null>(null);
  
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
        // Stop session and redirect to form
        if (serviceRef.current) {
             // We don't fully stop here to allow tool response, but we trigger the UI change
             setTimeout(() => {
                toggleCall(); // Stop recording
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
      serviceRef.current?.start();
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
    <div className="flex flex-col h-screen max-h-screen bg-slate-900 p-6 overflow-hidden relative">
      <div className="flex justify-between items-center mb-6">
        <div>
          <h2 className="text-2xl font-bold text-white flex items-center gap-2">
            <Activity className="text-blue-500" />
            Live Negotiation Channel
          </h2>
          <p className="text-slate-400 text-sm mt-1">Negotiate price & quantity. Order Form will open upon agreement.</p>
        </div>
        <div className="flex gap-2">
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
              className="flex items-center gap-2 px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-lg transition-colors border border-slate-700"
            >
              <FileText className="w-4 h-4" />
              Transcript
            </button>
          )}
        </div>
      </div>

      <div className="flex-1 flex gap-6 overflow-hidden">
        
        <div className="flex-1 bg-slate-800/30 rounded-3xl border border-slate-700 flex flex-col items-center justify-center relative overflow-hidden group">
          <div className="absolute inset-0 bg-gradient-to-b from-blue-500/5 to-transparent pointer-events-none" />
          
          <div className={`absolute top-8 px-4 py-1.5 rounded-full border ${
            active 
              ? 'bg-red-500/20 border-red-500/50 text-red-400 animate-pulse' 
              : 'bg-slate-700/50 border-slate-600 text-slate-400'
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
                    active ? 'bg-gradient-to-t from-blue-600 to-cyan-400 shadow-[0_0_10px_rgba(34,211,238,0.5)]' : 'bg-slate-700'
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
                ? 'bg-red-500 hover:bg-red-600 shadow-red-900/50 ring-4 ring-red-500/30' 
                : 'bg-emerald-500 hover:bg-emerald-600 shadow-emerald-900/50 ring-4 ring-emerald-500/30'
            }`}
          >
            {active ? <MicOff className="w-10 h-10 text-white" /> : <Mic className="w-10 h-10 text-white" />}
          </button>
          
          <div className="mt-8 text-center space-y-2">
            <h3 className="text-xl font-semibold text-white">
              {active ? 'Negotiating Price & Quantity...' : 'Start Negotiation'}
            </h3>
          </div>
        </div>

        <div className="w-1/3 bg-slate-950 rounded-2xl border border-slate-800 flex flex-col shadow-xl">
          <div className="p-4 border-b border-slate-800 bg-slate-900/80 rounded-t-2xl backdrop-blur-sm flex justify-between items-center">
            <h3 className="text-slate-300 font-semibold flex items-center gap-2">
              <FileText className="w-4 h-4 text-blue-400" /> Live Transcript
            </h3>
          </div>
          <div className="flex-1 overflow-y-auto p-4 space-y-6 scroll-smooth">
            {transcripts.map((t, i) => (
              <div key={i} className={`flex flex-col ${t.role === 'model' ? 'items-start' : 'items-end'}`}>
                <div className={`max-w-[90%] rounded-2xl px-5 py-3 shadow-sm ${
                  t.role === 'model' 
                    ? 'bg-slate-800 text-slate-200 rounded-tl-none border border-slate-700' 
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
    </div>
  );
};