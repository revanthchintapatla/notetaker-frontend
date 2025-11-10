/**
 * Backend API storage utilities for session management
 */

import axios from 'axios'

export interface SessionData {
  id: string
  patientInfo: {
    firstName: string
    lastName: string
    dateOfBirth: string
    patientId: string
    sessionDate: string
  }
  transcript: string
  analysis: {
    summary: string
    highlights: string[]
    complianceIssues: string[]
    recommendations: string[]
    keyTopics: string[]
    sentiment: string
  }
  createdAt: string
  duration?: number
}

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001'

export const sessionStorage = {
  // Get all sessions
  async getSessions(): Promise<SessionData[]> {
    try {
      const response = await axios.get(`${API_URL}/api/sessions`)
      return response.data
    } catch (error) {
      console.error('Error fetching sessions:', error)
      return []
    }
  },

  // Get a single session by ID
  async getSession(id: string): Promise<SessionData | null> {
    try {
      const response = await axios.get(`${API_URL}/api/sessions/${id}`)
      return response.data
    } catch (error) {
      console.error('Error fetching session:', error)
      return null
    }
  },

  // Save a new session
  async saveSession(session: SessionData): Promise<SessionData | null> {
    try {
      const response = await axios.post(`${API_URL}/api/sessions`, session)
      return response.data
    } catch (error) {
      console.error('Error saving session:', error)
      return null
    }
  },

  // Update an existing session
  async updateSession(id: string, updates: Partial<SessionData>): Promise<SessionData | null> {
    try {
      const response = await axios.put(`${API_URL}/api/sessions/${id}`, updates)
      return response.data
    } catch (error) {
      console.error('Error updating session:', error)
      return null
    }
  },

  // Delete a session
  async deleteSession(id: string): Promise<boolean> {
    try {
      await axios.delete(`${API_URL}/api/sessions/${id}`)
      return true
    } catch (error) {
      console.error('Error deleting session:', error)
      return false
    }
  },

  // Search sessions by patient name or ID
  async searchSessions(query: string): Promise<SessionData[]> {
    try {
      const response = await axios.get(`${API_URL}/api/sessions/search`, {
        params: { q: query }
      })
      return response.data
    } catch (error) {
      console.error('Error searching sessions:', error)
      return []
    }
  },

  // Get sessions by patient ID
  async getSessionsByPatientId(patientId: string): Promise<SessionData[]> {
    try {
      const sessions = await this.getSessions()
      return sessions.filter(s => s.patientInfo.patientId === patientId)
    } catch (error) {
      console.error('Error fetching patient sessions:', error)
      return []
    }
  },

  // Clear all sessions (for testing)
  async clearAll(): Promise<void> {
    // Not implemented for safety - requires backend endpoint
    console.warn('clearAll not implemented')
  }
}

// Generate a unique session ID
export function generateSessionId(): string {
  return `session-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`
}

