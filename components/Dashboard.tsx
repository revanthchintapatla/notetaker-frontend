'use client'

import { useState, useEffect } from 'react'
import { Search, User, Calendar, FileText, AlertCircle, Lightbulb, Plus } from 'lucide-react'
import { sessionStorage, SessionData } from '@/lib/storage'

interface DashboardProps {
  onNewSession: () => void
  onViewSession: (session: SessionData) => void
}

export default function Dashboard({ onNewSession, onViewSession }: DashboardProps) {
  const [sessions, setSessions] = useState<SessionData[]>([])
  const [searchQuery, setSearchQuery] = useState('')
  const [filteredSessions, setFilteredSessions] = useState<SessionData[]>([])

  useEffect(() => {
    loadSessions()
  }, [])

  useEffect(() => {
    if (searchQuery.trim()) {
      handleSearch()
    } else {
      setFilteredSessions(sessions)
    }
  }, [searchQuery, sessions])

  const loadSessions = async () => {
    const allSessions = await sessionStorage.getSessions()
    setSessions(allSessions)
    setFilteredSessions(allSessions)
  }

  const handleSearch = async () => {
    const results = await sessionStorage.searchSessions(searchQuery)
    setFilteredSessions(results)
  }

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    })
  }

  const getInitials = (firstName: string, lastName: string) => {
    return `${firstName.charAt(0)}${lastName.charAt(0)}`.toUpperCase()
  }

  const getTotalPatients = () => {
    const uniquePatients = new Set(sessions.map(s => s.patientInfo.patientId))
    return uniquePatients.size
  }

  const getTotalSessions = () => sessions.length

  const getRecentComplianceIssues = () => {
    return sessions.reduce((sum, s) => sum + (s.analysis?.complianceIssues?.length || 0), 0)
  }

  const getTotalHighlights = () => {
    return sessions.reduce((sum, s) => sum + (s.analysis?.highlights?.length || 0), 0)
  }

  return (
    <div className="max-w-6xl mx-auto">
          {/* Header */}
          <div className="mb-8">
            <div className="mb-6">
              <h1 className="text-3xl font-normal text-gray-900 mb-1">Dashboard</h1>
            </div>

        {/* Stats */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div className="bg-white border border-gray-200 rounded p-5">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600 mb-1">Total Patients</p>
                <p className="text-2xl font-medium text-gray-900">{getTotalPatients()}</p>
              </div>
              <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center">
                <User className="w-6 h-6 text-blue-600" />
              </div>
            </div>
          </div>

          <div className="bg-white border border-gray-200 rounded p-5">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600 mb-1">Total Sessions</p>
                <p className="text-2xl font-medium text-gray-900">{getTotalSessions()}</p>
              </div>
              <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center">
                <FileText className="w-6 h-6 text-green-600" />
              </div>
            </div>
          </div>

          <div className="bg-white border border-gray-200 rounded p-5">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600 mb-1">Compliance Issues</p>
                <p className="text-2xl font-medium text-gray-900">{getRecentComplianceIssues()}</p>
              </div>
              <div className="w-12 h-12 bg-red-100 rounded-full flex items-center justify-center">
                <AlertCircle className="w-6 h-6 text-red-600" />
              </div>
            </div>
          </div>

          <div className="bg-white border border-gray-200 rounded p-5">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600 mb-1">Total Highlights</p>
                <p className="text-2xl font-medium text-gray-900">{getTotalHighlights()}</p>
              </div>
              <div className="w-12 h-12 bg-amber-100 rounded-full flex items-center justify-center">
                <Lightbulb className="w-6 h-6 text-amber-600" />
              </div>
            </div>
          </div>
          </div>
        </div>

        {/* Sessions Section */}
        <div className="mb-4">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-medium text-gray-900">Sessions</h2>
            <button
              onClick={onNewSession}
              className="bg-primary hover:bg-primary-dark text-white px-4 py-2 rounded font-medium flex items-center space-x-2 transition"
            >
              <Plus className="w-4 h-4" />
              <span>New Session</span>
            </button>
          </div>
        </div>

        {/* Search */}
        <div className="mb-6">
          <div className="relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search by patient name or ID..."
                className="w-full pl-10 pr-4 py-2.5 border border-gray-300 rounded focus:outline-none focus:border-primary"
          />
        </div>
      </div>

      {/* Sessions List */}
          {filteredSessions.length === 0 ? (
            <div className="bg-white border border-gray-200 rounded p-12 text-center">
              <FileText className="w-12 h-12 text-gray-400 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-gray-900 mb-2">
                {searchQuery ? 'No sessions found' : 'No sessions yet'}
              </h3>
              <p className="text-gray-600">
                {searchQuery 
                  ? 'Try a different search term' 
                  : 'Start by creating a new patient session from the sidebar'}
              </p>
            </div>
      ) : (
        <div className="space-y-2">
          {filteredSessions.map((session) => (
            <div
              key={session.id}
              onClick={() => onViewSession(session)}
                  className="bg-white border border-gray-200 rounded p-3 cursor-pointer hover:border-primary"
            >
              <div className="flex items-center space-x-3">
                {/* Avatar */}
                <div className="flex-shrink-0">
                      <div className="w-10 h-10 bg-primary rounded-full flex items-center justify-center text-white font-medium text-sm">
                    {getInitials(session.patientInfo.firstName, session.patientInfo.lastName)}
                  </div>
                </div>

                {/* Content */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between mb-1">
                    <div>
                      <h3 className="text-sm font-medium text-gray-900">
                        {session.patientInfo.firstName} {session.patientInfo.lastName}
                      </h3>
                      <p className="text-xs text-gray-500">ID: {session.patientInfo.patientId}</p>
                    </div>
                    <div className="text-xs text-gray-500 flex items-center space-x-1">
                      <Calendar className="w-3 h-3" />
                      <span>{formatDate(session.createdAt)}</span>
                    </div>
                  </div>

                  {/* Summary */}
                  <p className="text-gray-700 text-xs mb-1.5 line-clamp-1">
                    {session.analysis?.summary || 'No summary available'}
                  </p>

                  {/* Tags */}
                  <div className="flex flex-wrap gap-1.5">
                    {session.analysis?.sentiment && (
                      <span className="bg-gray-100 text-gray-700 px-2 py-0.5 rounded text-xs">
                        {session.analysis.sentiment}
                      </span>
                    )}
                    {session.analysis?.keyTopics?.slice(0, 3).map((topic, i) => (
                      <span key={i} className="bg-gray-100 text-gray-700 px-2 py-0.5 rounded text-xs">
                        {topic}
                      </span>
                    ))}
                    {session.analysis?.complianceIssues && session.analysis.complianceIssues.length > 0 && (
                      <span className="bg-red-100 text-red-700 px-2 py-0.5 rounded text-xs">
                        {session.analysis.complianceIssues.length} Issue{session.analysis.complianceIssues.length !== 1 ? 's' : ''}
                      </span>
                    )}
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

