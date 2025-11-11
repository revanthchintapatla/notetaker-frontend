'use client'

import { useState, useRef, useEffect } from 'react'
import { Mic, Play, Pause, Square, Brain, Clock } from 'lucide-react'
import { PatientInfo } from '@/app/page'
import PatientInfoCard from '@/components/PatientInfoCard'

interface RecordingInterfaceProps {
  patientInfo: PatientInfo
  onComplete: (transcript: string) => void
}

interface TranscriptEntry {
  speaker: string
  text: string
  sentiment: string
  sentimentScore?: number
  timestamp: string
  isFinal: boolean
}

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3002'

export default function RecordingInterface({ patientInfo, onComplete }: RecordingInterfaceProps) {
  const [isRecording, setIsRecording] = useState(false)
  const [isPaused, setIsPaused] = useState(false)
  const [transcriptEntries, setTranscriptEntries] = useState<TranscriptEntry[]>([])
  const [currentPartialText, setCurrentPartialText] = useState('')
  const [duration, setDuration] = useState(0)
  const [isConnecting, setIsConnecting] = useState(false)
  const [autoScroll, setAutoScroll] = useState(true)
  const [isStopped, setIsStopped] = useState(false)

  const mediaRecorderRef = useRef<MediaRecorder | null>(null)
  const websocketRef = useRef<WebSocket | null>(null)
  const intervalRef = useRef<NodeJS.Timeout | null>(null)
  const transcriptEndRef = useRef<HTMLDivElement>(null)
  const isPausedRef = useRef<boolean>(false)
  const audioVisualizerRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    return () => {
      if (websocketRef.current) {
        websocketRef.current.close()
      }
      if (intervalRef.current) {
        clearInterval(intervalRef.current)
      }
    }
  }, [])

  // Auto-scroll transcript to bottom
  useEffect(() => {
    if (autoScroll && transcriptEndRef.current) {
      transcriptEndRef.current.scrollIntoView({ behavior: 'smooth' })
    }
  }, [transcriptEntries, currentPartialText, autoScroll])

  // Generate timestamp
  const getCurrentTime = () => {
    const now = new Date()
    const hours = now.getHours().toString().padStart(2, '0')
    const minutes = now.getMinutes().toString().padStart(2, '0')
    return `${hours}:${minutes}`
  }

  // Parse sentiment from text (placeholder - would come from backend)
  const parseSentiment = (text: string): { sentiment: string; score?: number } => {
    // This is a placeholder - in real implementation, sentiment would come from backend
    const lowerText = text.toLowerCase()
    if (lowerText.includes('anxious') || lowerText.includes('worried') || lowerText.includes('didn\'t sleep')) {
      return { sentiment: 'Negative', score: 60 }
    }
    if (lowerText.includes('better') || lowerText.includes('thanks') || lowerText.includes('good')) {
      return { sentiment: 'Positive', score: 35 }
    }
    return { sentiment: 'Neutral' }
  }

  const startRecording = async () => {
    // Don't start if already recording (use pause/resume instead)
    if (isRecording) {
      return
    }
    
    try {
      setIsConnecting(true)
      setIsStopped(false)
      setIsPaused(false)
      isPausedRef.current = false
      
      // Reset for fresh start
      setDuration(0)
      setTranscriptEntries([])
      setCurrentPartialText('')
      
      const stream = await navigator.mediaDevices.getUserMedia({ 
        audio: {
          channelCount: 1,
          sampleRate: 16000,
          echoCancellation: true,
          noiseSuppression: true,
        } 
      })
      
      // Connect to WebSocket for live transcription
      const ws = new WebSocket(`${API_URL.replace('http', 'ws')}/transcribe`)
      websocketRef.current = ws

      ws.onopen = () => {
        console.log('WebSocket connected')
        setIsConnecting(false)
        setIsRecording(true)
        
        // Use AudioContext for better audio processing
        const audioContext = new AudioContext({ sampleRate: 16000 })
        const source = audioContext.createMediaStreamSource(stream)
        const processor = audioContext.createScriptProcessor(4096, 1, 1)
        
        source.connect(processor)
        processor.connect(audioContext.destination)
        
        processor.onaudioprocess = (e) => {
          if (ws.readyState === WebSocket.OPEN && !isPausedRef.current) {
            const inputData = e.inputBuffer.getChannelData(0)
            const pcmData = new Int16Array(inputData.length)
            for (let i = 0; i < inputData.length; i++) {
              pcmData[i] = Math.max(-32768, Math.min(32767, inputData[i] * 32768))
            }
            ws.send(pcmData.buffer)
          }
        }

        // Start duration timer
        intervalRef.current = setInterval(() => {
          setDuration((prev) => prev + 1)
        }, 1000)
        
        // Store for cleanup
        mediaRecorderRef.current = { stream, audioContext, processor } as any
      }

      ws.onmessage = (event) => {
        const data = JSON.parse(event.data)
        if (data.transcript) {
          if (data.isFinal) {
            // Add final transcript entry
            const sentiment = parseSentiment(data.transcript)
            const entry: TranscriptEntry = {
              speaker: data.speaker || 'Unknown',
              text: data.transcript,
              sentiment: sentiment.sentiment,
              sentimentScore: sentiment.score,
              timestamp: getCurrentTime(),
              isFinal: true
            }
            setTranscriptEntries((prev) => [...prev, entry])
            setCurrentPartialText('')
          } else {
            // Update partial text
            setCurrentPartialText(data.transcript)
          }
        }
      }

      ws.onerror = (error) => {
        console.error('WebSocket error:', error)
        setIsConnecting(false)
        alert('Unable to connect to transcription service. Please make sure the backend is running on port 3002.')
      }

      ws.onclose = () => {
        console.log('WebSocket disconnected')
      }

    } catch (error) {
      console.error('Error accessing microphone:', error)
      alert('Error accessing microphone. Please ensure you have granted permission.')
      setIsConnecting(false)
    }
  }

  const pauseRecording = () => {
    if (isRecording && !isStopped) {
      if (isPaused) {
        // Resume
        isPausedRef.current = false
        setIsPaused(false)
        // Resume timer
        if (!intervalRef.current) {
          intervalRef.current = setInterval(() => {
            setDuration((prev) => prev + 1)
          }, 1000)
        }
      } else {
        // Pause
        isPausedRef.current = true
        setIsPaused(true)
        // Pause timer
        if (intervalRef.current) {
          clearInterval(intervalRef.current)
          intervalRef.current = null
        }
      }
    }
  }

  const stopRecording = () => {
    if (mediaRecorderRef.current) {
      const ctx = mediaRecorderRef.current as any
      if (ctx.stream) {
        ctx.stream.getTracks().forEach((track: any) => track.stop())
      }
      if (ctx.audioContext) {
        ctx.audioContext.close()
      }
      if (ctx.processor) {
        ctx.processor.disconnect()
      }
    }
    
    if (websocketRef.current) {
      websocketRef.current.close()
    }
    
    if (intervalRef.current) {
      clearInterval(intervalRef.current)
    }
    
    setIsRecording(false)
    setIsPaused(false)
    setIsStopped(true)
  }

  const handleAnalyze = () => {
    // Combine all transcript entries into a single text
    const fullTranscript = transcriptEntries
      .map(entry => `[${entry.speaker}] ${entry.text}`)
      .join('\n')
      .trim()
    
    // If there's a partial text, add it
    const finalTranscript = currentPartialText 
      ? `${fullTranscript}\n${currentPartialText}`.trim()
      : fullTranscript
    
    // Pass transcript to parent to navigate to analysis step
    onComplete(finalTranscript)
  }

  // Get full transcript text for display/counting
  const getFullTranscriptText = () => {
    const entriesText = transcriptEntries
      .map(entry => entry.text)
      .join(' ')
    return currentPartialText ? `${entriesText} ${currentPartialText}` : entriesText
  }

  const formatDuration = (seconds: number) => {
    const mins = Math.floor(seconds / 60)
    const secs = seconds % 60
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`
  }

  // Get sentiment color class
  const getSentimentColor = (sentiment: string) => {
    if (sentiment === 'Positive') return 'bg-green-100 text-green-800'
    if (sentiment === 'Negative') return 'bg-red-100 text-red-800'
    return 'bg-gray-100 text-gray-800'
  }

  return (
    <div className="w-full">
      {/* Two Column Layout: 70% Transcript, 30% Patient Info Card */}
      <div className="flex gap-4 min-h-[600px]">
        {/* Live Transcript Card - 70% */}
        <div className="w-[70%] bg-white rounded-lg border border-gray-200 p-6 flex flex-col">
          {/* Header Section */}
          <div className="mb-6">
            <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4 mb-2">
              <div>
                <h2 className="text-xl font-semibold text-gray-900 mb-1">Live Transcript</h2>
                <p className="text-sm text-gray-600">Speaker labels will appear automatically</p>
              </div>
              
              <div className="flex flex-wrap items-center gap-3 lg:gap-4">
                {/* Live Indicator */}
                {isRecording && !isPaused && (
                  <div className="flex items-center space-x-2">
                    <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
                    <span className="text-sm font-medium text-green-600">Live</span>
                  </div>
                )}
                
                {/* Audio Visualizer */}
                {isRecording && !isPaused && (
                  <div ref={audioVisualizerRef} className="flex items-end space-x-1 h-6">
                    {[...Array(5)].map((_, i) => (
                      <div
                        key={i}
                        className="w-1 bg-primary rounded-full animate-pulse"
                        style={{
                          height: `${20 + Math.random() * 60}%`,
                          animationDelay: `${i * 0.1}s`,
                        }}
                      />
                    ))}
                  </div>
                )}
                
                {/* Timer */}
                <div className="flex items-center space-x-2">
                  <Clock className="w-4 h-4 text-gray-600" />
                  <span className="text-lg font-mono font-semibold text-gray-900">
                    {formatDuration(duration)}
                  </span>
                </div>
                
                {/* Control Buttons */}
                <div className="flex items-center space-x-2 flex-wrap">
                  <button
                    onClick={startRecording}
                    disabled={isConnecting || isRecording}
                    className={`px-4 py-2 rounded font-medium text-sm flex items-center space-x-2 transition ${
                      isRecording || isConnecting
                        ? 'bg-gray-300 text-gray-500 cursor-not-allowed'
                        : 'bg-blue-600 text-white hover:bg-blue-700'
                    } disabled:opacity-50`}
                  >
                    <Play className="w-4 h-4" />
                    <span>{isConnecting ? 'Connecting...' : 'Start'}</span>
                  </button>
                  
                  <button
                    onClick={pauseRecording}
                    disabled={!isRecording || isStopped}
                    className={`px-4 py-2 rounded font-medium text-sm flex items-center space-x-2 transition ${
                      !isRecording || isStopped
                        ? 'bg-gray-300 text-gray-500 cursor-not-allowed'
                        : 'bg-blue-600 text-white hover:bg-blue-700'
                    } disabled:opacity-50`}
                  >
                    {isPaused ? <Play className="w-4 h-4" /> : <Pause className="w-4 h-4" />}
                    <span>{isPaused ? 'Resume' : 'Pause'}</span>
                  </button>
                  
                  <button
                    onClick={stopRecording}
                    disabled={!isRecording || isStopped}
                    className={`px-4 py-2 rounded font-medium text-sm flex items-center space-x-2 transition ${
                      !isRecording || isStopped
                        ? 'bg-gray-300 text-gray-500 cursor-not-allowed'
                        : 'bg-red-600 text-white hover:bg-red-700'
                    } disabled:opacity-50`}
                  >
                    <Square className="w-4 h-4" />
                    <span>Stop</span>
                  </button>
                  
                  {/* Analyze Button - only visible after stop */}
                  {isStopped && transcriptEntries.length > 0 && (
                    <button
                      onClick={handleAnalyze}
                      className="px-4 py-2 rounded font-medium text-sm flex items-center space-x-2 bg-purple-600 text-white hover:bg-purple-700 transition"
                    >
                      <Brain className="w-4 h-4" />
                      <span>Analyze</span>
                    </button>
                  )}
                </div>
                
                {/* Auto-scroll Checkbox
                <label className="flex items-center space-x-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={autoScroll}
                    onChange={(e) => setAutoScroll(e.target.checked)}
                    className="w-4 h-4 text-primary border-gray-300 rounded focus:ring-primary"
                  />
                  <span className="text-sm text-gray-600">Auto-scroll</span>
                </label> */}
              </div>
            </div>
          </div>

          {/* Transcript Section */}
          <div className="flex-1 bg-gray-50 rounded-lg border border-gray-200 p-4 overflow-y-auto">
            {transcriptEntries.length > 0 || currentPartialText ? (
              <div className="space-y-3">
                {transcriptEntries.map((entry, index) => (
                  <div
                    key={index}
                    className="bg-white rounded-lg p-4 border border-gray-200 shadow-sm"
                  >
                    <div className="flex items-start space-x-3">
                      {/* Speaker Label */}
                      <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-medium bg-blue-100 text-blue-800 whitespace-nowrap">
                        {entry.speaker}
                      </span>
                      
                      {/* Text Content */}
                      <div className="flex-1">
                        <p className="text-gray-800 text-sm leading-relaxed">{entry.text}</p>
                        
                        {/* Sentiment and Timestamp */}
                        <div className="flex items-center space-x-2 mt-2">
                          <span
                            className={`inline-flex items-center px-2 py-1 rounded text-xs font-medium ${getSentimentColor(
                              entry.sentiment
                            )}`}
                          >
                            {entry.sentiment}
                            {entry.sentimentScore && ` ${entry.sentimentScore}%`}
                          </span>
                          <span className="text-xs text-gray-500">{entry.timestamp}</span>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
                
                {/* Current Partial Text */}
                {currentPartialText && isRecording && (
                  <div className="bg-white rounded-lg p-4 border border-gray-200 shadow-sm opacity-70">
                    <div className="flex items-start space-x-3">
                      <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-medium bg-gray-100 text-gray-600 whitespace-nowrap">
                        Speaking...
                      </span>
                      <p className="text-gray-600 text-sm leading-relaxed italic">{currentPartialText}</p>
                    </div>
                  </div>
                )}
                
                <div ref={transcriptEndRef} />
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center h-full text-gray-400 min-h-[400px]">
                <Mic className="w-12 h-12 mb-3" />
                <p className="text-center">
                  {isRecording
                    ? 'Listening... Start speaking to see transcript here'
                    : 'Start recording to see live transcript'}
                </p>
                <p className="text-center text-sm mt-2">Speaker labels will appear automatically</p>
              </div>
            )}
          </div>

          {/* Status/Stats Footer */}
          {transcriptEntries.length > 0 && (
            <div className="mt-4 text-sm text-gray-600 flex items-center justify-between">
              <div>
                Words: {getFullTranscriptText().trim().split(/\s+/).filter(w => w).length} | 
                Characters: {getFullTranscriptText().length}
              </div>
              {isConnecting && (
                <div className="text-blue-600 font-medium">Connecting to server...</div>
              )}
            </div>
          )}
        </div>

        {/* Patient Info Card - 30% */}
        <div className="w-[30%]">
          <PatientInfoCard 
            patientInfo={patientInfo}
            transcriptEntries={transcriptEntries}
            currentPartialText={currentPartialText}
          />
        </div>
      </div>
    </div>
  )
}
