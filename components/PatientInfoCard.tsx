'use client'

import { useState } from 'react'
import { User, Bot, Clock, Shield, Lightbulb, Zap, FileText } from 'lucide-react'
import { PatientInfo } from '@/app/page'

interface PatientInfoCardProps {
  patientInfo: PatientInfo
}

interface GenerativeNudge {
  id: string
  type: 'warning' | 'suggestion' | 'action'
  text: string
  icon: React.ReactNode
  bgColor: string
}

interface HistoryEntry {
  id: string
  date: string
  status: 'resolved' | 'open'
  type: string
  description: string
}

export default function PatientInfoCard({ patientInfo }: PatientInfoCardProps) {
  const [activeTab, setActiveTab] = useState<'ai-agent' | 'user-info' | 'history'>('ai-agent')
  const [notes, setNotes] = useState('')

  // Mock data for Generative Nudges
  const generativeNudges: GenerativeNudge[] = [
    {
      id: '1',
      type: 'warning',
      text: 'Customer is a churn risk. Generate a retention offer or final value statement. Suggestion: "Before you go, can I confirm that you are aware of the upcoming appeals review? We truly don\'t want to lose you as a customer."',
      icon: <Shield className="w-5 h-5" />,
      bgColor: 'bg-yellow-50'
    },
    {
      id: '2',
      type: 'warning',
      text: 'Verification failed. Follow recovery protocol.',
      icon: <Shield className="w-5 h-5" />,
      bgColor: 'bg-yellow-50'
    },
    {
      id: '3',
      type: 'suggestion',
      text: 'Acknowledge customer frustration. Apologize for the inconvenience.',
      icon: <Lightbulb className="w-5 h-5" />,
      bgColor: 'bg-blue-50'
    },
    {
      id: '4',
      type: 'action',
      text: 'Next Best Action: Offer a discount to retain the customer.',
      icon: <Zap className="w-5 h-5" />,
      bgColor: 'bg-purple-50'
    }
  ]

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

  const getIconColor = (type: string) => {
    if (type === 'warning') return 'text-amber-800'
    if (type === 'suggestion') return 'text-blue-700'
    return 'text-purple-700'
  }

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
            {generativeNudges.map((nudge) => (
              <div
                key={nudge.id}
                className={`${nudge.bgColor} rounded-lg p-4 border border-gray-200`}
              >
                <div className="flex items-start space-x-3">
                  <div className={`flex-shrink-0 ${getIconColor(nudge.type)}`}>
                    {nudge.icon}
                  </div>
                  <p className="text-sm text-gray-800 leading-relaxed flex-1">
                    {nudge.text}
                  </p>
                </div>
              </div>
            ))}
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

