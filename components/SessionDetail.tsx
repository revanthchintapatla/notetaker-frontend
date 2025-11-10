'use client'

import { ArrowLeft, User, Calendar, FileText, AlertTriangle, Lightbulb, CheckCircle, Tag, Trash2 } from 'lucide-react'
import { SessionData } from '@/lib/storage'

interface SessionDetailProps {
  session: SessionData
  onBack: () => void
  onDelete: (sessionId: string) => void
}

export default function SessionDetail({ session, onBack, onDelete }: SessionDetailProps) {
  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    })
  }

  const handleDelete = () => {
    if (confirm('Are you sure you want to delete this session? This action cannot be undone.')) {
      onDelete(session.id)
    }
  }

  return (
    <div className="w-full">
      {/* Back Button */}
      <button
        onClick={onBack}
        className="text-gray-600 hover:text-gray-900 mb-4 inline-flex items-center"
      >
        <ArrowLeft className="w-5 h-5 mr-2" />
        Back to Sessions
      </button>
      
      {/* Page Title */}
      <h1 className="text-3xl font-normal text-gray-900 mb-6">Session Details</h1>

      {/* Session Header Card */}
      <div className="bg-white border border-gray-200 rounded-lg p-6 mb-6">
        <div className="flex items-start justify-between">
          <div className="flex items-start space-x-4">
            <div className="w-14 h-14 bg-primary rounded-full flex items-center justify-center text-white font-medium text-lg">
              {session.patientInfo.firstName.charAt(0)}{session.patientInfo.lastName.charAt(0)}
            </div>
            <div>
              <h2 className="text-2xl font-medium text-gray-900">
                {session.patientInfo.firstName} {session.patientInfo.lastName}
              </h2>
              <p className="text-gray-600 mt-1">Patient ID: {session.patientInfo.patientId}</p>
              <div className="flex items-center space-x-4 mt-2 text-sm text-gray-500">
                <div className="flex items-center space-x-1">
                  <Calendar className="w-4 h-4" />
                  <span>{formatDate(session.createdAt)}</span>
                </div>
              </div>
            </div>
          </div>

          <button
            onClick={handleDelete}
            className="bg-red-600 text-white px-4 py-2 rounded hover:bg-red-700 flex items-center space-x-2"
          >
            <Trash2 className="w-4 h-4" />
            <span>Delete</span>
          </button>
        </div>
      </div>

      {/* Patient Information */}
      <div className="bg-white border border-gray-200 rounded-lg p-6 mb-6">
        <h2 className="text-lg font-medium text-gray-900 mb-4 flex items-center space-x-2">
          <User className="w-5 h-5" />
          <span>Patient Information</span>
        </h2>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
          <div>
            <span className="text-gray-500 block mb-1">Date of Birth</span>
            <span className="font-medium text-gray-900">{session.patientInfo.dateOfBirth}</span>
          </div>
          <div>
            <span className="text-gray-500 block mb-1">Session Date</span>
            <span className="font-medium text-gray-900">{session.patientInfo.sessionDate}</span>
          </div>
          <div>
            <span className="text-gray-500 block mb-1">Patient ID</span>
            <span className="font-medium text-gray-900">{session.patientInfo.patientId}</span>
          </div>
          <div>
            <span className="text-gray-500 block mb-1">Session ID</span>
            <span className="font-medium text-gray-900">{session.id.split('-')[1]}</span>
          </div>
        </div>
      </div>

      {/* Transcript */}
      <div className="bg-white border border-gray-200 rounded-lg p-6 mb-6">
        <h2 className="text-lg font-medium text-gray-900 mb-4 flex items-center space-x-2">
          <FileText className="w-5 h-5" />
          <span>Session Transcript</span>
        </h2>
        <div className="bg-gray-50 border border-gray-200 rounded p-4 max-h-96 overflow-y-auto">
          <p className="text-gray-700 whitespace-pre-wrap leading-relaxed">
            {session.transcript || 'No transcript available'}
          </p>
        </div>
        <div className="mt-2 text-sm text-gray-500">
          {session.transcript?.split(/\s+/).filter(Boolean).length || 0} words
        </div>
      </div>

      {/* Analysis Results */}
      {session.analysis && (
        <div className="bg-white border border-gray-200 rounded-lg p-6">
          <h2 className="text-lg font-medium text-gray-900 mb-6">AI Analysis</h2>

          {/* Summary */}
          <div className="mb-6">
            <h3 className="text-base font-medium text-gray-900 mb-2">Summary</h3>
            <p className="text-gray-700 bg-primary-light border border-primary rounded p-4">
              {session.analysis.summary}
            </p>
          </div>

          {/* Sentiment */}
          <div className="mb-6">
            <h3 className="text-base font-medium text-gray-900 mb-2">Sentiment</h3>
            <span className="inline-block bg-gray-100 text-gray-700 px-3 py-1.5 rounded">
              {session.analysis.sentiment}
            </span>
          </div>

          {/* Compliance Issues */}
          {session.analysis.complianceIssues && session.analysis.complianceIssues.length > 0 && (
            <div className="mb-6">
              <h3 className="text-base font-medium text-gray-900 mb-3 flex items-center space-x-2">
                <AlertTriangle className="w-5 h-5 text-red-600" />
                <span>Compliance Issues</span>
              </h3>
              <div className="space-y-2">
                {session.analysis.complianceIssues.map((issue, index) => (
                  <div key={index} className="bg-red-50 border border-red-200 rounded p-3 text-sm text-gray-700">
                    {issue}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Highlights */}
          {session.analysis.highlights && session.analysis.highlights.length > 0 && (
            <div className="mb-6">
              <h3 className="text-base font-medium text-gray-900 mb-3 flex items-center space-x-2">
                <CheckCircle className="w-5 h-5 text-green-600" />
                <span>Key Highlights</span>
              </h3>
              <div className="space-y-2">
                {session.analysis.highlights.map((highlight, index) => (
                  <div key={index} className="bg-green-50 border border-green-200 rounded p-3 text-sm text-gray-700">
                    {highlight}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Key Topics */}
          {session.analysis.keyTopics && session.analysis.keyTopics.length > 0 && (
            <div className="mb-6">
              <h3 className="text-base font-medium text-gray-900 mb-3 flex items-center space-x-2">
                <Tag className="w-5 h-5" />
                <span>Key Topics</span>
              </h3>
              <div className="flex flex-wrap gap-2">
                {session.analysis.keyTopics.map((topic, index) => (
                  <span key={index} className="bg-gray-100 text-gray-700 px-3 py-1.5 rounded text-sm">
                    {topic}
                  </span>
                ))}
              </div>
            </div>
          )}

          {/* Recommendations */}
          {session.analysis.recommendations && session.analysis.recommendations.length > 0 && (
            <div>
              <h3 className="text-base font-medium text-gray-900 mb-3 flex items-center space-x-2">
                <Lightbulb className="w-5 h-5 text-amber-600" />
                <span>Recommendations</span>
              </h3>
              <div className="space-y-2">
                {session.analysis.recommendations.map((recommendation, index) => (
                  <div key={index} className="bg-amber-50 border border-amber-200 rounded p-3 text-sm text-gray-700">
                    {recommendation}
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  )
}
