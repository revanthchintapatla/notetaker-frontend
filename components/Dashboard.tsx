'use client'

import { useState, useEffect, useMemo, memo } from 'react'
import { Search, User, Calendar, FileText, AlertCircle, Lightbulb, Plus } from 'lucide-react'
import { sessionStorage, SessionData } from '@/lib/storage'
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip, BarChart, Bar, CartesianGrid, XAxis, YAxis, LabelList, LineChart, Line } from 'recharts'

interface DashboardProps {
  onNewSession: () => void
  onViewSession: (session: SessionData) => void
}

export default function Dashboard({ onNewSession, onViewSession }: DashboardProps) {
  const [sessions, setSessions] = useState<SessionData[]>([])
  const [searchQuery, setSearchQuery] = useState('')
  const [filteredSessions, setFilteredSessions] = useState<SessionData[]>([])
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    loadSessions()
  }, [])

  const loadSessions = async () => {
    setIsLoading(true)
    const allSessions = await sessionStorage.getSessions()
    setSessions(allSessions)
    setFilteredSessions(allSessions)
    setIsLoading(false)
  }

  const handleSearch = async () => {
    const results = await sessionStorage.searchSessions(searchQuery)
    setFilteredSessions(results)
  }

  useEffect(() => {
    if (searchQuery.trim()) {
      handleSearch()
    } else {
      setFilteredSessions(sessions)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchQuery, sessions])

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

  // Calculate sentiments separately to prevent unnecessary re-renders
  // Only recalculate when sessions change, not when isLoading changes
  const sentimentsData = useMemo(() => {
    if (sessions.length === 0) {
      return [
        { label: 'Neutral', value: 124 },
        { label: 'Positive', value: 88 },
        { label: 'Anxious', value: 31 },
        { label: 'Sad', value: 22 },
        { label: 'Angry', value: 16 },
        { label: 'Hate', value: 4 }
      ]
    }

    const sentimentCounts: Record<string, number> = {
      Neutral: 0,
      Positive: 0,
      Angry: 0,
      Sad: 0,
      Anxious: 0,
      Hate: 0
    }

    sessions.forEach(session => {
      const sentiment = session.analysis?.sentiment || 'Neutral'
      if (sentimentCounts.hasOwnProperty(sentiment)) {
        sentimentCounts[sentiment]++
      } else {
        sentimentCounts.Neutral++
      }
    })

    const sentiments = Object.entries(sentimentCounts)
      .map(([label, value]) => ({ label, value }))
      .filter(s => s.value > 0)
      .sort((a, b) => b.value - a.value)

    return sentiments.length > 0 ? sentiments : [
      { label: 'Neutral', value: 124 },
      { label: 'Positive', value: 88 },
      { label: 'Anxious', value: 31 },
      { label: 'Sad', value: 22 },
      { label: 'Angry', value: 16 },
      { label: 'Hate', value: 4 }
    ]
  }, [sessions])

  // Calculate topics separately to prevent unnecessary re-renders
  // Only recalculate when sessions change, not when isLoading changes
  const topicsData = useMemo(() => {
    if (sessions.length === 0) {
      return [
        { label: 'Emotional well-being', value: 62 },
        { label: 'Trust in therapeutic relationship', value: 41 },
        { label: 'Medication adherence', value: 38 },
        { label: 'Sleep quality', value: 29 },
        { label: 'Cravings', value: 21 },
        { label: 'Boundary setting', value: 15 }
      ]
    }

    const topicCounts: Record<string, number> = {}
    const sevenDaysAgo = new Date()
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7)

    sessions
      .filter(s => new Date(s.createdAt) >= sevenDaysAgo)
      .forEach(session => {
        session.analysis?.keyTopics?.forEach(topic => {
          topicCounts[topic] = (topicCounts[topic] || 0) + 1
        })
      })

    const topics = Object.entries(topicCounts)
      .map(([label, value]) => ({ label, value }))
      .sort((a, b) => b.value - a.value)
      .slice(0, 6)

    return topics.length > 0 ? topics : [
      { label: 'Emotional well-being', value: 62 },
      { label: 'Trust in therapeutic relationship', value: 41 },
      { label: 'Medication adherence', value: 38 },
      { label: 'Sleep quality', value: 29 },
      { label: 'Cravings', value: 21 },
      { label: 'Boundary setting', value: 15 }
    ]
  }, [sessions])

  // KPI Data Calculations
  const kpiData = useMemo(() => {
    const today = new Date()
    today.setHours(0, 0, 0, 0)
    
    // Get today's sessions
    const todaySessions = sessions.filter(s => {
      const sessionDate = new Date(s.createdAt)
      sessionDate.setHours(0, 0, 0, 0)
      return sessionDate.getTime() === today.getTime()
    })

    // High-risk sessions (sessions with compliance issues)
    const highRiskSessions = todaySessions.filter(s => 
      s.analysis?.complianceIssues && s.analysis.complianceIssues.length > 0
    ).length

    // Mock trend data (last 6 months) - in real app, this would come from historical data
    const highRiskTrendData = [
      { month: 'Jun', value: 3 },
      { month: 'Jul', value: 4 },
      { month: 'Aug', value: 6 },
      { month: 'Sep', value: 5 },
      { month: 'Oct', value: 8 },
      { month: 'Nov', value: 7 },
      
    ]

    // Nudge data (mock - in real app, this would come from nudge tracking)
    const nudgeShown = 238
    const nudgeActed = 112

    // Use mock data if no real data available
    const hasRealData = sessions.length > 0

    return {
      sessionsToday: hasRealData && todaySessions.length > 0 ? todaySessions.length : 46,
      highRiskSessions: hasRealData ? highRiskSessions : 7,
      highRiskTrendData,
      nudgeShown: nudgeShown || 238,
      nudgeActed: nudgeActed || 112,
      sentiments: sentimentsData,
      topics: topicsData
    }
  }, [sessions, sentimentsData, topicsData])

  // Donut chart component using Recharts
  const DonutChart = memo(({ data }: { data: Array<{ label: string, value: number }> }) => {
    const total = data.reduce((sum, d) => sum + d.value, 0) || 1
    const colors = ['#2563eb', '#06b6d4', '#3b82f6', '#0891b2', '#60a5fa', '#0ea5e9']
    
    // Transform data for Recharts
    const chartData = data.map((item, i) => ({
      name: item.label,
      value: item.value,
      fill: colors[i % colors.length]
    }))

    // Custom tooltip
    const CustomTooltip = ({ active, payload }: any) => {
      if (active && payload && payload.length) {
        const data = payload[0]
        const percentage = Math.round((data.value / total) * 100)
        return (
          <div className="bg-white border border-gray-200 rounded-lg p-2 shadow-lg">
            <p className="text-sm font-medium text-gray-900">{data.name}</p>
            <p className="text-xs text-gray-600">
              {data.value} ({percentage}%)
            </p>
          </div>
        )
      }
      return null
    }

    return (
      <div className="flex flex-col items-center gap-4">
        {/* Chart */}
        <div className="w-full max-w-xs h-64 relative flex items-center justify-center">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Tooltip content={<CustomTooltip />} />
              <Pie
                data={chartData}
                cx="50%"
                cy="50%"
                innerRadius={60}
                outerRadius={80}
                paddingAngle={2}
                dataKey="value"
                stroke="white"
                strokeWidth={2}
              >
                {chartData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.fill} />
                ))}
              </Pie>
            </PieChart>
          </ResponsiveContainer>
          {/* Center label */}
          <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
            <span className="text-2xl font-bold text-gray-900">{total.toLocaleString()}</span>
            <span className="text-xs text-gray-500">utterances</span>
          </div>
        </div>
        {/* Labels - Horizontal layout */}
        <div className="flex flex-wrap items-center justify-center gap-3 sm:gap-4">
          {data.map((item, i) => {
            const percentage = Math.round((item.value / total) * 100)
            return (
              <div key={i} className="flex items-center gap-1.5 text-sm">
                <div
                  className="w-3 h-3 rounded flex-shrink-0"
                  style={{ backgroundColor: colors[i % colors.length] }}
                />
                <span className="text-gray-600">{item.label}</span>
                <span className="text-gray-900 font-medium">— {percentage}%</span>
                <span className="text-gray-500">({item.value})</span>
              </div>
            )
          })}
        </div>
      </div>
    )
  })

  DonutChart.displayName = 'DonutChart'

  // Horizontal bar chart component using Recharts
  const HorizontalBarChart = memo(({ data }: { data: Array<{ label: string, value: number }> }) => {
    // Transform data for Recharts - reverse for display (top to bottom)
    const chartData = [...data].reverse().map(item => ({
      topic: item.label,
      value: item.value
    }))

    // Custom tooltip
    const CustomTooltip = ({ active, payload }: any) => {
      if (active && payload && payload.length) {
        const data = payload[0]
        return (
          <div className="bg-white border border-gray-200 rounded-lg p-2 shadow-lg">
            <p className="text-sm font-medium text-gray-900">{data.payload.topic}</p>
            <p className="text-xs text-gray-600">
              Frequency: <span className="font-medium">{data.value}</span>
            </p>
          </div>
        )
      }
      return null
    }

    // Custom label component for topic names (left side)
    const TopicLabel = (props: any) => {
      const { x, y, payload, value } = props
      const topicName = payload?.topic || value || ''
      if (!topicName) return null
      return (
        <text
          x={x - 8}
          y={y}
          fill="#4b5563"
          fontSize={12}
          textAnchor="end"
          dominantBaseline="middle"
        >
          {topicName}
        </text>
      )
    }

    // Custom label component for values (right side)
    const ValueLabel = (props: any) => {
      const { x, y, width, value, payload } = props
      const displayValue = value || payload?.value || 0
      return (
        <text
          x={x + width + 8}
          y={y}
          fill="#111827"
          fontSize={12}
          textAnchor="start"
          dominantBaseline="middle"
          fontWeight={500}
        >
          {displayValue}
        </text>
      )
    }

    return (
      <div className="w-full h-[320px]">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart
            data={chartData}
            layout="vertical"
            margin={{ top: 5, right: 80, left: 140, bottom: 5 }}
          >
            <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#e5e7eb" />
            <XAxis type="number" hide />
            <YAxis 
              dataKey="topic" 
              type="category" 
              axisLine={false}
              tickLine={false}
              tick={false}
              width={0}
            />
            <Tooltip content={<CustomTooltip />} cursor={false} />
            <Bar
              dataKey="value"
              radius={[0, 4, 4, 0]}
              fill="url(#topicsBarGradient)"
            >
              <LabelList dataKey="topic" content={<TopicLabel />} position="insideLeft" offset={8} />
              <LabelList dataKey="value" content={<ValueLabel />} position="right" offset={8} />
            </Bar>
            <defs>
              <linearGradient id="topicsBarGradient" x1="0" y1="0" x2="1" y2="0">
                <stop offset="0%" stopColor="#1e40af" />
                <stop offset="50%" stopColor="#2563eb" />
                <stop offset="100%" stopColor="#06b6d4" />
              </linearGradient>
            </defs>
          </BarChart>
        </ResponsiveContainer>
      </div>
    )
  })

  HorizontalBarChart.displayName = 'HorizontalBarChart'

  return (
    <div className="w-full">
      {/* Page Title */}
      <h1 className="text-3xl font-normal text-gray-900 mb-6">Dashboard</h1>
      
      {/* Stats */}
      <div className="mb-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div className="bg-white border border-gray-200 rounded-lg p-5">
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

          <div className="bg-white border border-gray-200 rounded-lg p-5">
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

          <div className="bg-white border border-gray-200 rounded-lg p-5">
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

          <div className="bg-white border border-gray-200 rounded-lg p-5">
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

      {/* KPI & Insights Section */}
      <div className="mb-8">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* High-Risk Sessions Today */}
          <div className="bg-white border border-gray-200 rounded-lg p-5">
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-sm font-semibold text-gray-900">High-Risk Sessions Today</h3>
              {/* <span className="text-xs px-2 py-1 bg-gray-100 text-gray-600 rounded-full">Safety</span> */}
            </div>
            <div className="flex flex-col sm:flex-row sm:items-baseline gap-2 mb-2">
              <span className="text-3xl font-bold text-gray-900">{kpiData.highRiskSessions}</span>
              <span className="text-sm text-gray-500">of <b>{kpiData.sessionsToday}</b> sessions</span>
            </div>
            <div className="mb-3">
              <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-blue-700 via-blue-600 to-cyan-500 rounded-full transition-all duration-500"
                  style={{ width: `${Math.min(kpiData.sessionsToday > 0 ? (kpiData.highRiskSessions / kpiData.sessionsToday) * 100 : 0, 100)}%` }}
                />
              </div>
            </div>
            {/* <div className="flex items-center justify-between mb-2">
              <span className="text-xs text-gray-500">Rate</span>
              <span className="text-xs px-2 py-1 bg-gray-100 text-gray-700 rounded">
                {kpiData.sessionsToday > 0 ? Math.round((kpiData.highRiskSessions / kpiData.sessionsToday) * 100) : 0}%
              </span>
            </div> */}
            <div className="h-16 mt-2">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={kpiData.highRiskTrendData} margin={{ top: 5, right: 5, left: 5, bottom: 5 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e5e7eb" />
                  <XAxis 
                    dataKey="month" 
                    tickLine={false}
                    axisLine={false}
                    tick={{ fontSize: 10, fill: '#6b7280' }}
                    tickMargin={4}
                  />
                  <YAxis hide />
                  <Tooltip 
                    contentStyle={{ 
                      backgroundColor: 'white', 
                      border: '1px solid #e5e7eb', 
                      borderRadius: '6px',
                      padding: '4px 8px',
                      fontSize: '12px'
                    }}
                    labelStyle={{ fontSize: '10px', color: '#6b7280' }}
                  />
                  <Line 
                    type="natural" 
                    dataKey="value" 
                    stroke="#0ea5e9" 
                    strokeWidth={2}
                    dot={false}
                    activeDot={{ r: 4, fill: '#06b6d4' }}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Nudge Adoption Rate */}
          <div className="bg-white border border-gray-200 rounded-lg p-5">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-sm font-semibold text-gray-900">Nudge Adoption Rate</h3>
              {/* <span className="text-xs px-2 py-1 bg-gray-100 text-gray-600 rounded-full">Engagement</span> */}
            </div>
            <div className="mb-6">
              <span className="text-4xl font-bold text-gray-900">
                {kpiData.nudgeShown > 0 ? Math.round((kpiData.nudgeActed / kpiData.nudgeShown) * 100) : 0}%
              </span>
            </div>
            <div className="mb-5">
              <div className="h-2.5 bg-gray-100 rounded-full overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-indigo-600 via-blue-500 to-cyan-400 rounded-full transition-all duration-500"
                  style={{ width: `${Math.min(kpiData.nudgeShown > 0 ? (kpiData.nudgeActed / kpiData.nudgeShown) * 100 : 0, 100)}%` }}
                />
              </div>
            </div>
            <div className="pt-2 border-t border-gray-100">
              <span className="text-xs text-gray-500">
                Acted <span className="font-semibold text-gray-700">{kpiData.nudgeActed}</span> / Shown <span className="font-semibold text-gray-700">{kpiData.nudgeShown}</span>
              </span>
            </div>
          </div>

          {/* Sentiment Analysis */}
          <div className="bg-white border border-gray-200 rounded-lg p-5">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-sm font-semibold text-gray-900">Sentiment Analysis - Top Sentiments</h3>
              {/* <span className="text-xs px-2 py-1 bg-gray-100 text-gray-600 rounded-full">Live transcript</span> */}
            </div>
            {!isLoading && <DonutChart data={sentimentsData} />}
            <div className="mt-3 text-xs text-gray-500 text-center">
              Includes: Neutral, Positive, Angry, Sad, Anxious, Hate
            </div>
          </div>

          {/* Key Topics */}
          <div className="bg-white border border-gray-200 rounded-lg p-5">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-sm font-semibold text-gray-900">Key Topics - Last 7 Days</h3>
              {/* <span className="text-xs px-2 py-1 bg-gray-100 text-gray-600 rounded-full">Themes</span> */}
            </div>
            {!isLoading && <HorizontalBarChart data={topicsData} />}
          </div>
        </div>
      </div>

      {/* Sessions Section */}
      <div className="mb-6">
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
            <div className="bg-white border border-gray-200 rounded-lg p-12 text-center">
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
                  className="bg-white border border-gray-200 rounded-lg p-3 cursor-pointer hover:border-primary transition"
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

