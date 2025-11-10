'use client'

import { useState } from 'react'
import PatientForm from '@/components/PatientForm'
import RecordingInterface from '@/components/RecordingInterface'
import TranscriptEditor from '@/components/TranscriptEditor'
import AnalysisResults from '@/components/AnalysisResults'
import EMRUpload from '@/components/EMRUpload'
import Dashboard from '@/components/Dashboard'
import SessionDetail from '@/components/SessionDetail'
import Sidebar from '@/components/Sidebar'
import AdminPanel from '@/components/AdminPanel'
import Header from '@/components/Header'
import { FileText, Activity, Home as HomeIcon } from 'lucide-react'
import { sessionStorage, SessionData, generateSessionId } from '@/lib/storage'
import Image from 'next/image'

export type ViewMode = 'dashboard' | 'session-detail' | 'new-session' | 'admin'
export type SessionStep = 'patient-info' | 'recording' | 'analysis' | 'upload'

export interface PatientInfo {
  firstName: string
  lastName: string
  dateOfBirth: string
  patientId: string
  sessionDate: string
}

export interface AnalysisResult {
  summary: string
  highlights: string[]
  complianceIssues: string[]
  recommendations: string[]
  keyTopics: string[]
  sentiment: string
}

export default function Home() {
  const [viewMode, setViewMode] = useState<ViewMode>('dashboard')
  const [currentStep, setCurrentStep] = useState<SessionStep>('patient-info')
  const [patientInfo, setPatientInfo] = useState<PatientInfo | null>(null)
  const [transcript, setTranscript] = useState<string>('')
  const [analysisResult, setAnalysisResult] = useState<AnalysisResult | null>(null)
  const [selectedSession, setSelectedSession] = useState<SessionData | null>(null)
  const [currentSessionId, setCurrentSessionId] = useState<string>('')

  const handleNewSession = () => {
    // Reset for new session
    setViewMode('new-session')
    setCurrentStep('patient-info')
    setPatientInfo(null)
    setTranscript('')
    setAnalysisResult(null)
    setCurrentSessionId(generateSessionId())
  }

  const handleBackToDashboard = () => {
    setViewMode('dashboard')
    setSelectedSession(null)
  }

  const handleSidebarNavigate = (view: 'dashboard' | 'ingest-session' | 'admin') => {
    if (view === 'dashboard') {
      handleBackToDashboard()
    } else if (view === 'ingest-session') {
      handleNewSession()
    } else if (view === 'admin') {
      setViewMode('admin')
      setSelectedSession(null)
    }
  }

  const getCurrentSidebarView = () => {
    if (viewMode === 'new-session') return 'ingest-session'
    if (viewMode === 'admin') return 'admin'
    return 'dashboard'
  }

  const handleViewSession = (session: SessionData) => {
    setSelectedSession(session)
    setViewMode('session-detail')
  }

  const handleDeleteSession = async (sessionId: string) => {
    await sessionStorage.deleteSession(sessionId)
    setViewMode('dashboard')
    setSelectedSession(null)
  }

  const handlePatientSubmit = (info: PatientInfo) => {
    setPatientInfo(info)
    setCurrentStep('recording')
  }

  const handleRecordingComplete = (transcriptText: string) => {
    setTranscript(transcriptText)
    setCurrentStep('analysis')
  }

  const handleAnalysisComplete = (result: AnalysisResult) => {
    setAnalysisResult(result)
  }

  const handleUploadComplete = async () => {
    // Save the session to backend
    if (patientInfo && transcript && analysisResult) {
      const session: SessionData = {
        id: currentSessionId,
        patientInfo,
        transcript,
        analysis: analysisResult,
        createdAt: new Date().toISOString(),
      }
      const saved = await sessionStorage.saveSession(session)
      console.log('✅ Session saved:', saved)
    }
    // Don't redirect yet - let the EMRUpload component show success message
  }

  return (
    <main className="min-h-screen bg-gray-100">
      {/* Main Header */}
      <Header />

      {/* Sidebar */}
      <Sidebar 
        currentView={getCurrentSidebarView()} 
        onNavigate={handleSidebarNavigate}
      />

      {/* Main Content */}
      <div className="ml-64 mt-16 flex flex-col min-h-[calc(100vh-4rem)] bg-gray-100">
        {/* Main Content Area */}
        <div className="flex-1 overflow-auto">
          <div className="w-full px-6 py-8">
            {/* New Session Page Title and Progress */}
            {viewMode === 'new-session' && (
              <>
                {/* Page Title */}
                <div className="flex items-center justify-between mb-6">
                  <h1 className="text-3xl font-normal text-gray-900">Ingest Session</h1>
                  {patientInfo && (
                    <div className="flex items-center space-x-2 bg-primary-light border border-primary px-4 py-2 rounded">
                      <FileText className="w-4 h-4 text-primary" />
                      <span className="text-sm font-medium text-gray-700">
                        {patientInfo.firstName} {patientInfo.lastName}
                      </span>
                    </div>
                  )}
                </div>
                
                {/* Progress Steps */}
                <div className="bg-white border border-gray-200 rounded-lg p-6 mb-8">
                  <div className="flex items-center justify-center space-x-4">
                    {[
                      { step: 'patient-info', label: 'Patient Info' },
                      { step: 'recording', label: 'Recording' },
                      { step: 'analysis', label: 'AI Analysis' },
                      { step: 'upload', label: 'Upload' },
                    ].map((item, index) => {
                      const stepIndex = ['patient-info', 'recording', 'analysis', 'upload'].indexOf(currentStep)
                      const isActive = currentStep === item.step
                      const isCompleted = index < stepIndex
                      
                      return (
                        <div key={item.step} className="flex items-center">
                          <div
                            className={`w-10 h-10 rounded-full flex items-center justify-center font-medium ${
                              isActive
                                ? 'bg-primary text-white'
                                : isCompleted
                                ? 'bg-green-600 text-white'
                                : 'bg-gray-200 text-gray-600'
                            }`}
                          >
                            {index + 1}
                          </div>
                          <span className="ml-2 text-sm font-medium text-gray-700">{item.label}</span>
                          {index < 3 && <div className="w-12 h-0.5 bg-gray-300 mx-4" />}
                        </div>
                      )
                    })}
                  </div>
                </div>
              </>
            )}
        {/* Dashboard View */}
        {viewMode === 'dashboard' && (
          <Dashboard
            onNewSession={handleNewSession}
            onViewSession={handleViewSession}
          />
        )}

        {/* Session Detail View */}
        {viewMode === 'session-detail' && selectedSession && (
          <SessionDetail
            session={selectedSession}
            onBack={handleBackToDashboard}
            onDelete={handleDeleteSession}
          />
        )}

        {/* New Session Flow */}
        {viewMode === 'new-session' && currentStep === 'patient-info' && (
          <PatientForm onSubmit={handlePatientSubmit} />
        )}

            {viewMode === 'new-session' && currentStep === 'recording' && patientInfo && (
              <RecordingInterface
                patientInfo={patientInfo}
                onComplete={handleRecordingComplete}
              />
            )}

            {viewMode === 'new-session' && currentStep === 'analysis' && (
              <>
                <TranscriptEditor
                  initialTranscript={transcript}
                  onAnalysisComplete={handleAnalysisComplete}
                  onNext={(editedTranscript) => {
                    setTranscript(editedTranscript)
                    setCurrentStep('upload')
                  }}
                />
                {analysisResult && (
                  <div className="mt-6">
                    <AnalysisResults result={analysisResult} />
                  </div>
                )}
              </>
            )}

        {viewMode === 'new-session' && currentStep === 'upload' && analysisResult && patientInfo && (
          <EMRUpload
            patientInfo={patientInfo}
            transcript={transcript}
            analysis={analysisResult}
            onComplete={handleUploadComplete}
          />
        )}

        {/* Admin Panel */}
        {viewMode === 'admin' && (
          <AdminPanel />
        )}
          </div>
        </div>
      </div>
    </main>
  )
}

