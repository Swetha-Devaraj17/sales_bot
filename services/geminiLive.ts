import { GoogleGenAI, LiveServerMessage, Modality, FunctionDeclaration, Type } from '@google/genai';
import { createBlob, decode, decodeAudioData } from './audioUtils';
import { PRODUCTS } from './mockDb';
import { TranscriptEntry, VoiceSettings } from '../types';

const createDraftOrderTool: FunctionDeclaration = {
  name: 'createDraftOrder',
  parameters: {
    type: Type.OBJECT,
    description: 'Call this when price and quantity are agreed upon. This will redirect the user to a secure form to enter their address.',
    properties: {
      productName: { type: Type.STRING, description: 'The exact name of the product sold.' },
      quantity: { type: Type.NUMBER, description: 'Quantity of items to purchase.' },
      negotiatedPrice: { type: Type.NUMBER, description: 'The final agreed total price in INR.' },
    },
    required: ['productName', 'quantity', 'negotiatedPrice'],
  },
};

export class GeminiLiveService {
  private ai: GoogleGenAI;
  private inputAudioContext: AudioContext | null = null;
  private outputAudioContext: AudioContext | null = null;
  private stream: MediaStream | null = null;
  private processor: ScriptProcessorNode | null = null;
  private source: MediaStreamAudioSourceNode | null = null;
  private outputAnalyser: AnalyserNode | null = null;
  
  private nextStartTime = 0;
  private sources = new Set<AudioBufferSourceNode>();
  
  private onTranscriptUpdate: (entry: TranscriptEntry) => void;
  private onDraftCreated: (draftDetails: any) => void;
  private onStatusChange: (active: boolean) => void;
  private onAudioLevel: (level: number) => void;

  private currentSession: Promise<any> | null = null;
  private sessionActive = false;
  private analysisInterval: number | null = null;
  private currentInputLevel = 0;
  
  private mediaRecorder: MediaRecorder | null = null;
  private audioChunks: Blob[] = [];
  private recordingDestination: MediaStreamAudioDestinationNode | null = null;

  constructor(
    onTranscriptUpdate: (entry: TranscriptEntry) => void,
    onDraftCreated: (draftDetails: any) => void,
    onStatusChange: (active: boolean) => void,
    onAudioLevel: (level: number) => void
  ) {
    this.ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
    this.onTranscriptUpdate = onTranscriptUpdate;
    this.onDraftCreated = onDraftCreated;
    this.onStatusChange = onStatusChange;
    this.onAudioLevel = onAudioLevel;
  }

  async start(voiceSettings: VoiceSettings) {
    if (this.sessionActive) return;

    this.inputAudioContext = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 16000 });
    this.outputAudioContext = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 24000 });
    this.stream = await navigator.mediaDevices.getUserMedia({ audio: true });

    this.outputAnalyser = this.outputAudioContext.createAnalyser();
    this.outputAnalyser.fftSize = 256;
    this.outputAnalyser.smoothingTimeConstant = 0.5;

    this.audioChunks = [];
    this.recordingDestination = this.outputAudioContext.createMediaStreamDestination();
    
    const micSource = this.outputAudioContext.createMediaStreamSource(this.stream);
    micSource.connect(this.recordingDestination);

    this.mediaRecorder = new MediaRecorder(this.recordingDestination.stream, { mimeType: 'audio/webm' });
    this.mediaRecorder.ondataavailable = (e) => {
      if (e.data.size > 0) {
        this.audioChunks.push(e.data);
      }
    };
    this.mediaRecorder.start();

    this.startAnalysisLoop();

    const inventoryContext = PRODUCTS.map(p => 
      `${p.name}: Base Price ₹${p.basePrice}, Target ₹${p.targetPrice}, Stock ${p.stock}. Desc: ${p.description}`
    ).join('\n');

    let speedInstruction = "";
    if (voiceSettings.speed === 'fast') speedInstruction = "Speak at a quick, brisk pace.";
    if (voiceSettings.speed === 'slow') speedInstruction = "Speak slowly and clearly.";

    const systemInstruction = `
      You are an elite sales negotiator for 'TechNova Solutions'.
      
      INVENTORY:
      ${inventoryContext}

      GOAL:
      Sell products at the highest possible price in INR (₹). Negotiate price and quantity.
      
      TONE & STYLE:
      ${speedInstruction}
      Be professional yet persuasive. Can speak Tamil or English.

      CRITICAL RULE - SECURITY:
      **DO NOT** ask the user for their address, phone number, or personal details verbally.
      Tell them: "We will proceed to the secure order form to fill in your shipping details."

      NEGOTIATION FLOW:
      1. Greeting & Product Pitch.
      2. Negotiate Price (Never below Base Price).
      3. Agree on Quantity.
      4. Once Price & Quantity are agreed:
         - Say: "Great deal! I am opening the order form for you to enter your delivery details."
         - Call the tool 'createDraftOrder'.
    `;

    this.currentSession = this.ai.live.connect({
      model: 'gemini-2.5-flash-native-audio-preview-09-2025',
      callbacks: {
        onopen: this.handleOpen.bind(this),
        onmessage: this.handleMessage.bind(this),
        onclose: () => {
          console.log('Session closed');
          this.stop();
        },
        onerror: (e) => {
          console.error('Session error', e);
          this.stop();
        }
      },
      config: {
        responseModalities: [Modality.AUDIO],
        speechConfig: {
          voiceConfig: { prebuiltVoiceConfig: { voiceName: voiceSettings.name } },
        },
        systemInstruction: systemInstruction,
        tools: [{ functionDeclarations: [createDraftOrderTool] }],
        inputAudioTranscription: {}, 
        outputAudioTranscription: {},
      }
    });

    this.sessionActive = true;
    this.onStatusChange(true);
  }

  private handleOpen() {
    if (!this.inputAudioContext || !this.stream || !this.currentSession) return;

    this.source = this.inputAudioContext.createMediaStreamSource(this.stream);
    this.processor = this.inputAudioContext.createScriptProcessor(4096, 1, 1);

    this.processor.onaudioprocess = (e) => {
      const inputData = e.inputBuffer.getChannelData(0);
      let sum = 0;
      for (let i = 0; i < inputData.length; i++) sum += inputData[i] * inputData[i];
      this.currentInputLevel = Math.sqrt(sum / inputData.length);

      const pcmBlob = createBlob(inputData);
      this.currentSession?.then(session => {
        session.sendRealtimeInput({ media: pcmBlob });
      });
    };

    this.source.connect(this.processor);
    this.processor.connect(this.inputAudioContext.destination);
  }

  private async handleMessage(message: LiveServerMessage) {
    const base64Audio = message.serverContent?.modelTurn?.parts?.[0]?.inlineData?.data;
    if (base64Audio && this.outputAudioContext) {
      this.nextStartTime = Math.max(this.nextStartTime, this.outputAudioContext.currentTime);
      const audioBuffer = await decodeAudioData(decode(base64Audio), this.outputAudioContext, 24000, 1);
      const source = this.outputAudioContext.createBufferSource();
      source.buffer = audioBuffer;
      if (this.outputAnalyser) {
        source.connect(this.outputAnalyser);
        this.outputAnalyser.connect(this.outputAudioContext.destination);
      } else {
        source.connect(this.outputAudioContext.destination);
      }
      if (this.recordingDestination) source.connect(this.recordingDestination);
      source.addEventListener('ended', () => { this.sources.delete(source); });
      source.start(this.nextStartTime);
      this.nextStartTime += audioBuffer.duration;
      this.sources.add(source);
    }

    if (message.serverContent?.interrupted) {
      this.sources.forEach(s => s.stop());
      this.sources.clear();
      this.nextStartTime = 0;
    }

    if (message.toolCall) {
      for (const fc of message.toolCall.functionCalls) {
        if (fc.name === 'createDraftOrder') {
          this.onDraftCreated(fc.args);
          this.currentSession?.then(session => {
            session.sendToolResponse({
              functionResponses: {
                id: fc.id,
                name: fc.name,
                response: { result: "Redirecting user to order form." }
              }
            });
          });
        }
      }
    }

    const outputText = (message.serverContent as any)?.outputTranscription?.text;
    if (outputText) this.onTranscriptUpdate({ role: 'model', text: outputText, timestamp: Date.now() });
    
    const inputText = (message.serverContent as any)?.inputTranscription?.text;
    if (inputText) this.onTranscriptUpdate({ role: 'user', text: inputText, timestamp: Date.now() });
  }

  private startAnalysisLoop() {
    if (this.analysisInterval) window.clearInterval(this.analysisInterval);
    this.analysisInterval = window.setInterval(() => {
      let outputLevel = 0;
      if (this.outputAnalyser) {
        const dataArray = new Uint8Array(this.outputAnalyser.frequencyBinCount);
        this.outputAnalyser.getByteFrequencyData(dataArray);
        let sum = 0;
        for(let i=0; i < dataArray.length; i++) sum += dataArray[i];
        outputLevel = (sum / dataArray.length) / 255;
      }
      this.onAudioLevel(Math.max(outputLevel, this.currentInputLevel * 2));
    }, 50);
  }

  async stop(): Promise<Blob | null> {
    if (!this.sessionActive) return null;
    this.sessionActive = false;
    this.onStatusChange(false);
    
    if (this.analysisInterval) window.clearInterval(this.analysisInterval);
    if (this.mediaRecorder && this.mediaRecorder.state !== 'inactive') this.mediaRecorder.stop();
    if (this.processor) { this.processor.disconnect(); this.processor.onaudioprocess = null; }
    if (this.source) this.source.disconnect();
    if (this.stream) this.stream.getTracks().forEach(t => t.stop());
    if (this.inputAudioContext) await this.inputAudioContext.close();
    if (this.outputAudioContext) await this.outputAudioContext.close();
    
    this.currentSession?.then((session: any) => { if(session.close) session.close(); });
    this.currentSession = null;

    if (this.audioChunks.length > 0) return new Blob(this.audioChunks, { type: 'audio/webm' });
    return null;
  }
}