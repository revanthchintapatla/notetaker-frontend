'use client'

import { useState, useRef, useEffect } from 'react'
import { Mic, Play, Pause, Check, Clock } from 'lucide-react'
import { PatientInfo } from '@/app/page'

interface RecordingInterfaceProps {
  patientInfo: PatientInfo
  onComplete: (transcript: string) => void
}

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3002'

export default function RecordingInterface({ patientInfo, onComplete }: RecordingInterfaceProps) {
  const [isRecording, setIsRecording] = useState(false)
  const [isPaused, setIsPaused] = useState(false)
  const [transcript, setTranscript] = useState('')
  const [duration, setDuration] = useState(0)
  const [isConnecting, setIsConnecting] = useState(false)

  const mediaRecorderRef = useRef<MediaRecorder | null>(null)
  const websocketRef = useRef<WebSocket | null>(null)
  const intervalRef = useRef<NodeJS.Timeout | null>(null)
  const transcriptEndRef = useRef<HTMLDivElement>(null)
  const isPausedRef = useRef<boolean>(false)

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
    if (transcriptEndRef.current) {
      transcriptEndRef.current.scrollIntoView({ behavior: 'smooth' })
    }
  }, [transcript])

  const startRecording = async () => {
    try {
      setIsConnecting(true)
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
          const speakerLabel = data.speaker ? `[${data.speaker}] ` : ''
          const text = data.isFinal ? speakerLabel + data.transcript : data.transcript
          setTranscript((prev) => {
            // If final, add with speaker label. Otherwise just append
            return data.isFinal ? prev + '\n' + text : prev + ' ' + text
          })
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
    if (isRecording) {
      if (isPaused) {
        // Resume
        isPausedRef.current = false
        if (intervalRef.current) {
          intervalRef.current = setInterval(() => {
            setDuration((prev) => prev + 1)
          }, 1000)
        }
      } else {
        // Pause
        isPausedRef.current = true
        if (intervalRef.current) {
          clearInterval(intervalRef.current)
        }
      }
      setIsPaused(!isPaused)
    }
  }

  const completeRecording = () => {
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
    
    // Pass transcript to parent
    onComplete(transcript.trim())
  }

  const formatDuration = (seconds: number) => {
    const mins = Math.floor(seconds / 60)
    const secs = seconds % 60
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`
  }

  return (
    <div className="max-w-7xl mx-auto">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        
        {/* LEFT COLUMN - Recording Controls */}
        <div className="space-y-6">
          {/* Recording Card */}
          <div className="bg-white rounded border border-gray-200 p-6 h-[500px] flex flex-col">
            <div className="text-center mb-6">
              <h2 className="text-xl font-medium text-gray-900 mb-1">Recording Session</h2>
              <p className="text-gray-600 text-sm">
                Patient: {patientInfo.firstName} {patientInfo.lastName}
              </p>
            </div>

            <div className="flex flex-col items-center space-y-4 flex-1 justify-center">
              {/* Recording Icon */}
              <div
                className={`w-24 h-24 rounded-full flex items-center justify-center ${
                  isRecording && !isPaused
                    ? 'bg-red-600 animate-pulse'
                    : isRecording && isPaused
                    ? 'bg-yellow-500'
                    : 'bg-primary'
                }`}
              >
                <Mic className="w-12 h-12 text-white" />
              </div>

              {/* Duration */}
              <div className="flex items-center space-x-2 text-gray-700">
                <Clock className="w-5 h-5" />
                <span className="text-3xl font-mono font-bold">{formatDuration(duration)}</span>
              </div>

              {/* Status */}
              <div className="text-center">
                {isConnecting && (
                  <p className="text-blue-600 font-medium">Connecting to server...</p>
                )}
                {isRecording && !isPaused && (
                  <p className="text-red-600 font-medium">● Recording in progress</p>
                )}
                {isRecording && isPaused && (
                  <p className="text-yellow-600 font-medium">⏸ Recording paused</p>
                )}
                {!isRecording && (
                  <p className="text-gray-600 font-medium">Ready to start</p>
                )}
              </div>

              {/* Control Buttons */}
              <div className="flex flex-col space-y-3 w-full max-w-xs">
                {!isRecording ? (
                  <button
                    onClick={startRecording}
                    disabled={isConnecting}
                    className="w-full bg-primary text-white px-6 py-3 rounded font-medium hover:bg-primary-dark flex items-center justify-center space-x-2 disabled:opacity-50"
                  >
                    <Play className="w-5 h-5" />
                    <span>{isConnecting ? 'Connecting...' : 'Start Recording'}</span>
                  </button>
                ) : (
                  <>
                    <button
                      onClick={pauseRecording}
                      className="w-full bg-yellow-500 text-white px-6 py-3 rounded font-medium hover:bg-yellow-600 flex items-center justify-center space-x-2"
                    >
                      {isPaused ? (
                        <>
                          <Play className="w-5 h-5" />
                          <span>Resume</span>
                        </>
                      ) : (
                        <>
                          <Pause className="w-5 h-5" />
                          <span>Pause</span>
                        </>
                      )}
                    </button>

                    <button
                      onClick={completeRecording}
                      disabled={!transcript.trim()}
                      className="w-full bg-green-600 text-white px-6 py-3 rounded font-medium hover:bg-green-700 flex items-center justify-center space-x-2 disabled:opacity-50"
                    >
                      <Check className="w-5 h-5" />
                      <span>Complete & Continue</span>
                    </button>
                  </>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* RIGHT COLUMN - Live Transcript */}
        <div className="space-y-6">
          {/* Live Transcript */}
          <div className="bg-white rounded border border-gray-200 p-6 h-[500px] flex flex-col">
                <h3 className="text-xl font-medium text-gray-900 mb-4 flex items-center space-x-2">
                  <Mic className="w-5 h-5 text-primary" />
              <span>Live Transcript</span>
            </h3>
            
            <div className="bg-gray-50 rounded border border-gray-200 p-4 flex-1 overflow-y-auto">
              {transcript ? (
                <>
                  <p className="text-gray-800 whitespace-pre-wrap leading-relaxed font-mono text-sm">
                    {transcript}
                  </p>
                  <div ref={transcriptEndRef} />
                </>
              ) : (
                <div className="flex flex-col items-center justify-center h-full text-gray-400">
                  <Mic className="w-12 h-12 mb-3" />
                  <p className="text-center">
                    {isRecording 
                      ? 'Listening... Start speaking to see transcript here'
                      : 'Start recording to see live transcript'}
                  </p>
                  <p className="text-center text-sm mt-2">
                    Speaker labels will appear automatically
                  </p>
                </div>
              )}
            </div>

            {transcript && (
              <div className="mt-3 text-sm text-gray-600">
                Words: {transcript.trim().split(/\s+/).length} | Characters: {transcript.length}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
