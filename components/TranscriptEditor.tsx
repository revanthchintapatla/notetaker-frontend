'use client'

import { useState, useRef, useEffect } from 'react'
import { motion } from 'framer-motion'
import { Brain, Loader2, ChevronRight } from 'lucide-react'
import { AnalysisResult } from '@/app/page'
import axios from 'axios'

interface TranscriptEditorProps {
  initialTranscript: string
  onAnalysisComplete: (result: AnalysisResult) => void
  onNext: (editedTranscript: string) => void
}

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001'

export default function TranscriptEditor({
  initialTranscript,
  onAnalysisComplete,
  onNext,
}: TranscriptEditorProps) {
  const [transcript, setTranscript] = useState(initialTranscript)
  const [isAnalyzing, setIsAnalyzing] = useState(false)
  const [hasAnalyzed, setHasAnalyzed] = useState(false)
  const analysisScrollRef = useRef<HTMLDivElement>(null)

  // Scroll to analysis results when they appear
  useEffect(() => {
    if (hasAnalyzed && analysisScrollRef.current) {
      setTimeout(() => {
        analysisScrollRef.current?.scrollIntoView({ 
          behavior: 'smooth', 
          block: 'start' 
        })
      }, 300)
    }
  }, [hasAnalyzed])

  const handleAnalyze = async () => {
    setIsAnalyzing(true)
    try {
      const response = await axios.post(`${API_URL}/api/analyze`, {
        transcript,
      })
      onAnalysisComplete(response.data)
      setHasAnalyzed(true)
    } catch (error) {
      console.error('Error analyzing transcript:', error)
      alert('Error analyzing transcript. Please try again.')
    } finally {
      setIsAnalyzing(false)
    }
  }

  return (
    <div className="bg-white rounded-lg border border-gray-200 p-8">

      <div className="mb-6">
        <h2 className="text-2xl font-medium text-gray-900 mb-2">Review & Analyze</h2>
        <p className="text-gray-500">
          Review the transcript and click analyze to identify compliance issues and highlights
        </p>
      </div>

      <div className="space-y-6">
        {/* Transcript Editor */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Session Transcript
          </label>
          <textarea
            value={transcript}
            onChange={(e) => setTranscript(e.target.value)}
                className="w-full h-96 px-4 py-3 border border-gray-300 rounded focus:outline-none focus:border-primary transition resize-none font-mono text-sm"
            placeholder="Transcript will appear here..."
          />
          <div className="mt-2 text-sm text-gray-500">
            {transcript.split(/\s+/).filter(Boolean).length} words
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex items-center space-x-4">
              <button
                onClick={handleAnalyze}
                disabled={isAnalyzing || !transcript.trim()}
                className="flex-1 bg-primary hover:bg-primary-dark text-white py-4 rounded font-medium text-lg transition flex items-center justify-center space-x-2 disabled:opacity-50"
              >
            {isAnalyzing ? (
              <>
                <Loader2 className="w-5 h-5 animate-spin" />
                <span>Analyzing...</span>
              </>
            ) : (
              <>
                <Brain className="w-5 h-5" />
                <span>Analyze with AI</span>
              </>
            )}
          </button>

          {hasAnalyzed && (
            <button
              onClick={() => onNext(transcript)}
              className="flex-1 bg-green-600 hover:bg-green-700 text-white py-4 rounded font-medium text-lg transition flex items-center justify-center space-x-2"
            >
              <span>Continue to Upload</span>
              <ChevronRight className="w-5 h-5" />
            </button>
          )}
        </div>

        {/* Scroll target for analysis results */}
        {hasAnalyzed && <div ref={analysisScrollRef} className="h-1" />}
      </div>
    </div>
  )
}

