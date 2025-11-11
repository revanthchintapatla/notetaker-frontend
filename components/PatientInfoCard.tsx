'use client'

import { useState, useMemo } from 'react'
import { User, Bot, Clock, Shield, Lightbulb, Zap, FileText } from 'lucide-react'
import { PatientInfo } from '@/app/page'
import nudgesData from './nudges_mock_data.json'

interface PatientInfoCardProps {
  patientInfo: PatientInfo
  transcriptEntries?: TranscriptEntry[]
  currentPartialText?: string
}

interface TranscriptEntry {
  speaker: string
  text: string
  sentiment: string
  sentimentScore?: number
  timestamp: string
  isFinal: boolean
}

interface NudgeData {
  utterance: string
  category: string
  risk: 'Low' | 'Medium' | 'High'
  generative_nudge: string
  follow_up: string
}

interface GenerativeNudge {
  id: string
  utterance: string
  text: string
  risk: 'Low' | 'Medium' | 'High'
  category: string
  followUp: string
  icon: React.ReactNode
  bgColor: string
  borderColor: string
  iconColor: string
}

interface HistoryEntry {
  id: string
  date: string
  status: 'resolved' | 'open'
  type: string
  description: string
}

export default function PatientInfoCard({ 
  patientInfo, 
  transcriptEntries = [], 
  currentPartialText = '' 
}: PatientInfoCardProps) {
  const [activeTab, setActiveTab] = useState<'ai-agent' | 'user-info' | 'history'>('ai-agent')
  const [notes, setNotes] = useState('')

  // Match utterances from transcript against nudges data
  const matchedNudges = useMemo(() => {
    const nudges: GenerativeNudge[] = []
    const processedUtterances = new Set<string>()

    // Combine all transcript entries and current partial text
    const allTexts = [
      ...transcriptEntries.map(entry => entry.text),
      ...(currentPartialText ? [currentPartialText] : [])
    ]

    // Check each utterance in the nudges data
    nudgesData.forEach((nudge, index) => {
      const nudgeData = nudge as NudgeData
      const risk = nudgeData.risk as 'Low' | 'Medium' | 'High'
      
      // Check if any transcript text matches this utterance
      const matched = allTexts.some(text => {
        const normalizedText = text.toLowerCase().trim()
        const normalizedUtterance = nudgeData.utterance.toLowerCase().trim()
        
        // Exact match or contains match
        return normalizedText === normalizedUtterance || 
               normalizedText.includes(normalizedUtterance) ||
               normalizedUtterance.includes(normalizedText)
      })

      if (matched && !processedUtterances.has(nudgeData.utterance)) {
        processedUtterances.add(nudgeData.utterance)
        
        // Get risk-based colors
        const riskColors = getRiskColors(risk)
        
        nudges.push({
          id: `nudge-${index}`,
          utterance: nudgeData.utterance,
          text: nudgeData.generative_nudge,
          risk: risk,
          category: nudgeData.category,
          followUp: nudgeData.follow_up,
          icon: getRiskIcon(risk),
          bgColor: riskColors.bgColor,
          borderColor: riskColors.borderColor,
          iconColor: riskColors.iconColor
        })
      }
    })

    return nudges
  }, [transcriptEntries, currentPartialText])

  // Get risk-based colors
  function getRiskColors(risk: 'Low' | 'Medium' | 'High') {
    switch (risk) {
      case 'Low':
        return {
          bgColor: 'bg-green-50',
          borderColor: 'border-green-200',
          iconColor: 'text-green-700'
        }
      case 'Medium':
        return {
          bgColor: 'bg-yellow-50',
          borderColor: 'border-yellow-200',
          iconColor: 'text-yellow-700'
        }
      case 'High':
        return {
          bgColor: 'bg-red-50',
          borderColor: 'border-red-200',
          iconColor: 'text-red-700'
        }
      default:
        return {
          bgColor: 'bg-gray-50',
          borderColor: 'border-gray-200',
          iconColor: 'text-gray-700'
        }
    }
  }

  // Get risk-based icon
  function getRiskIcon(risk: 'Low' | 'Medium' | 'High') {
    switch (risk) {
      case 'Low':
        return <Lightbulb className="w-5 h-5" />
      case 'Medium':
        return <Shield className="w-5 h-5" />
      case 'High':
        return <Zap className="w-5 h-5" />
      default:
        return <FileText className="w-5 h-5" />
    }
  }

  // Mock data for History
  const historyEntries: HistoryEntry[] = [
    {
      id: '1',
      date: '2 days ago',
      status: 'resolved',
      type: 'Last call',
      description: 'Resolved'
    },
    {
      id: '2',
      date: '1 week ago',
      status: 'open',
      type: 'Open ticket',
      description: '#83721 (Billing Issue)'
    },
    {
      id: '3',
      date: '2 weeks ago',
      status: 'resolved',
      type: 'Previous session',
      description: 'Follow-up consultation'
    }
  ]


  return (
    <div className="h-full bg-white rounded-lg border border-gray-200 flex flex-col">
      {/* Tab Navigation */}
      <div className="flex border-b border-gray-200">
        <button
          onClick={() => setActiveTab('ai-agent')}
          className={`flex-1 flex items-center justify-center space-x-2 px-4 py-3 text-sm font-medium transition ${
            activeTab === 'ai-agent'
              ? 'bg-white text-gray-900 border-b-2 border-primary shadow-sm'
              : 'bg-gray-50 text-gray-600 hover:bg-gray-100'
          }`}
        >
          <Bot className="w-4 h-4" />
          <span>AI Agent</span>
        </button>
        <button
          onClick={() => setActiveTab('user-info')}
          className={`flex-1 flex items-center justify-center space-x-2 px-4 py-3 text-sm font-medium transition ${
            activeTab === 'user-info'
              ? 'bg-white text-gray-900 border-b-2 border-primary shadow-sm'
              : 'bg-gray-50 text-gray-600 hover:bg-gray-100'
          }`}
        >
          <User className="w-4 h-4" />
          <span>User Info</span>
        </button>
        <button
          onClick={() => setActiveTab('history')}
          className={`flex-1 flex items-center justify-center space-x-2 px-4 py-3 text-sm font-medium transition ${
            activeTab === 'history'
              ? 'bg-white text-gray-900 border-b-2 border-primary shadow-sm'
              : 'bg-gray-50 text-gray-600 hover:bg-gray-100'
          }`}
        >
          <Clock className="w-4 h-4" />
          <span>History</span>
        </button>
      </div>

      {/* Tab Content */}
      <div className="flex-1 overflow-y-auto p-4">
        {/* AI Agent Tab */}
        {activeTab === 'ai-agent' && (
          <div className="space-y-4">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Generative Nudges</h3>
            {matchedNudges.length > 0 ? (
              matchedNudges.map((nudge) => (
                <div
                  key={nudge.id}
                  className={`${nudge.bgColor} rounded-lg p-4 border-2 ${nudge.borderColor} shadow-sm`}
                >
                  <div className="flex items-start space-x-3">
                    <div className={`flex-shrink-0 ${nudge.iconColor}`}>
                      {nudge.icon}
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center space-x-2 mb-2">
                        <span className={`inline-flex items-center px-2 py-1 rounded text-xs font-medium ${
                          nudge.risk === 'Low' ? 'bg-green-100 text-green-800' :
                          nudge.risk === 'Medium' ? 'bg-yellow-100 text-yellow-800' :
                          'bg-red-100 text-red-800'
                        }`}>
                          {nudge.risk} Risk
                        </span>
                        <span className="text-xs text-gray-500">{nudge.category.replace(/_/g, ' ')}</span>
                      </div>
                      <p className="text-sm font-medium text-gray-900 leading-relaxed mb-2">
                        {nudge.text}
                      </p>
                      <p className="text-xs text-gray-600 italic">
                        {nudge.followUp}
                      </p>
                    </div>
                  </div>
                </div>
              ))
            ) : (
              <div className="text-center py-8 text-gray-500">
                <Bot className="w-12 h-12 mx-auto mb-3 text-gray-300" />
                <p className="text-sm">No nudges matched yet.</p>
                <p className="text-xs mt-1">Start speaking to see generative nudges based on your utterances.</p>
              </div>
            )}
          </div>
        )}

        {/* User Info Tab */}
        {activeTab === 'user-info' && (
          <div className="space-y-6">
            {/* User Avatar and Name */}
            <div className="flex items-center space-x-4 mb-6">
              <div className="w-16 h-16 rounded-full bg-blue-100 border-2 border-blue-300 flex items-center justify-center flex-shrink-0">
                <span className="text-xl font-semibold text-gray-900">
                  {patientInfo.firstName?.[0] || ''}{patientInfo.lastName?.[0] || ''}
                </span>
              </div>
              <div>
                <h3 className="text-xl font-semibold text-gray-900">
                  {patientInfo.firstName} {patientInfo.lastName}
                </h3>
                <p className="text-sm text-gray-500">Premium Member</p>
              </div>
            </div>
            
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  First Name
                </label>
                <div className="bg-gray-50 border border-gray-200 rounded-lg px-4 py-2 text-sm text-gray-900">
                  {patientInfo.firstName}
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Last Name
                </label>
                <div className="bg-gray-50 border border-gray-200 rounded-lg px-4 py-2 text-sm text-gray-900">
                  {patientInfo.lastName}
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Date of Birth
                </label>
                <div className="bg-gray-50 border border-gray-200 rounded-lg px-4 py-2 text-sm text-gray-900">
                  {patientInfo.dateOfBirth}
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Patient ID
                </label>
                <div className="bg-gray-50 border border-gray-200 rounded-lg px-4 py-2 text-sm text-gray-900">
                  {patientInfo.patientId}
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Session Date
                </label>
                <div className="bg-gray-50 border border-gray-200 rounded-lg px-4 py-2 text-sm text-gray-900">
                  {patientInfo.sessionDate}
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Notes
                </label>
                <textarea
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Write any notes here..."
                  className="w-full bg-gray-50 border border-gray-200 rounded-lg px-4 py-2 text-sm text-gray-900 min-h-[120px] resize-y focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
                />
              </div>
            </div>
          </div>
        )}

        {/* History Tab */}
        {activeTab === 'history' && (
          <div className="space-y-4">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Call History</h3>
            {historyEntries.map((entry) => (
              <div
                key={entry.id}
                className="bg-white border border-gray-200 rounded-lg p-4"
              >
                <div className="flex items-start space-x-3">
                  <div className={`flex-shrink-0 ${entry.status === 'resolved' ? 'text-green-600' : 'text-red-600'}`}>
                    <FileText className="w-5 h-5" />
                  </div>
                  <div className="flex-1">
                    <p className="text-sm text-gray-900">
                      <span className="font-medium">{entry.type}:</span> {entry.date} 
                      <span className="text-gray-500 ml-1">({entry.description})</span>
                    </p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

