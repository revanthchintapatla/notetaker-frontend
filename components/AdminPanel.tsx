'use client'

import { useState } from 'react'
import { Zap, Database, Shield, Check, Save, BookOpen } from 'lucide-react'

export default function AdminPanel() {
  const [confidenceThreshold, setConfidenceThreshold] = useState(70)
  const [autoRoute, setAutoRoute] = useState(true)
  const [fhirEndpoint, setFhirEndpoint] = useState('https://fhir-sandbox.example.com/api')
  const [authToken, setAuthToken] = useState('')
  const [webhookNotifications, setWebhookNotifications] = useState(false)
  const [retentionPeriod, setRetentionPeriod] = useState(90)
  const [saveSuccess, setSaveSuccess] = useState(false)

  const handleSave = () => {
    // Mock save - just show success message
    setSaveSuccess(true)
    setTimeout(() => setSaveSuccess(false), 3000)
    console.log('Configuration saved:', {
      confidenceThreshold,
      autoRoute,
      fhirEndpoint,
      authToken,
      webhookNotifications,
      retentionPeriod
    })
  }

  return (
    <div className="max-w-5xl mx-auto">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-normal text-gray-900 mb-2">Admin Panel</h1>
        <p className="text-gray-600">Configure system settings and integrations</p>
      </div>

      {/* AI & Processing Section */}
      <div className="bg-white rounded border border-gray-200 p-6 mb-6">
        <div className="flex items-center space-x-3 mb-6">
          <div className="w-10 h-10 bg-primary rounded flex items-center justify-center">
            <Zap className="w-5 h-5 text-white" />
          </div>
          <h2 className="text-xl font-medium text-gray-900">AI & Processing</h2>
        </div>

        {/* Confidence Threshold Slider */}
        <div className="mb-6">
          <div className="flex items-center justify-between mb-2">
            <label className="text-sm font-medium text-gray-700">
              Confidence Threshold for Auto-Approval
            </label>
            <span className="text-primary font-medium">{confidenceThreshold}%</span>
          </div>
          <input
            type="range"
            min="0"
            max="100"
            value={confidenceThreshold}
            onChange={(e) => setConfidenceThreshold(parseInt(e.target.value))}
            className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-primary"
          />
          <p className="text-xs text-gray-500 mt-2">
            Sessions below this threshold will be routed for manual review
          </p>
        </div>

        {/* Auto-Route Toggle */}
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm font-medium text-gray-900">Auto-Route Low Confidence Sessions</p>
            <p className="text-xs text-gray-500">Automatically flag sessions requiring human review</p>
          </div>
          <button
            onClick={() => setAutoRoute(!autoRoute)}
            className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
              autoRoute ? 'bg-primary' : 'bg-gray-300'
            }`}
          >
            <span
              className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                autoRoute ? 'translate-x-6' : 'translate-x-1'
              }`}
            />
          </button>
        </div>
      </div>

      {/* EMR Integration Section */}
      <div className="bg-white rounded border border-gray-200 p-6 mb-6">
        <div className="flex items-center space-x-3 mb-6">
          <div className="w-10 h-10 bg-green-600 rounded flex items-center justify-center">
            <Database className="w-5 h-5 text-white" />
          </div>
          <h2 className="text-xl font-medium text-gray-900">EMR Integration</h2>
        </div>

        {/* FHIR Endpoint */}
        <div className="mb-4">
          <label className="block text-sm font-medium text-gray-700 mb-2">
            FHIR Endpoint URL
          </label>
          <input
            type="text"
            value={fhirEndpoint}
            onChange={(e) => setFhirEndpoint(e.target.value)}
            className="w-full px-4 py-2.5 border border-gray-300 rounded focus:outline-none focus:border-primary"
            placeholder="https://fhir-sandbox.example.com/api"
          />
        </div>

        {/* Authentication Token */}
        <div className="mb-4">
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Authentication Token
          </label>
          <input
            type="password"
            value={authToken}
            onChange={(e) => setAuthToken(e.target.value)}
            className="w-full px-4 py-2.5 border border-gray-300 rounded focus:outline-none focus:border-primary"
            placeholder="Enter API token"
          />
        </div>

        {/* Webhook Notifications */}
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm font-medium text-gray-900">Enable Webhook Notifications</p>
            <p className="text-xs text-gray-500">Send notifications on session approval</p>
          </div>
          <button
            onClick={() => setWebhookNotifications(!webhookNotifications)}
            className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
              webhookNotifications ? 'bg-primary' : 'bg-gray-300'
            }`}
          >
            <span
              className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                webhookNotifications ? 'translate-x-6' : 'translate-x-1'
              }`}
            />
          </button>
        </div>
      </div>

      {/* Security & Compliance Section */}
      <div className="bg-white rounded border border-gray-200 p-6 mb-6">
        <div className="flex items-center space-x-3 mb-6">
          <div className="w-10 h-10 bg-red-600 rounded flex items-center justify-center">
            <Shield className="w-5 h-5 text-white" />
          </div>
          <h2 className="text-xl font-medium text-gray-900">Security & Compliance</h2>
        </div>

        {/* Data Retention Period */}
        <div className="mb-4">
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Data Retention Period (Days)
          </label>
          <input
            type="number"
            value={retentionPeriod}
            onChange={(e) => setRetentionPeriod(parseInt(e.target.value))}
            className="w-full px-4 py-2.5 border border-gray-300 rounded focus:outline-none focus:border-primary"
            placeholder="90"
          />
          <p className="text-xs text-gray-500 mt-2">
            Audio and transcripts will be automatically deleted after this period
          </p>
        </div>

        {/* PHI Security Status */}
        <div className="bg-blue-50 border border-blue-200 rounded p-4">
          <div className="flex items-center space-x-2 mb-3">
            <Shield className="w-5 h-5 text-blue-600" />
            <h3 className="text-sm font-medium text-gray-900">PHI Security Status</h3>
          </div>
          <div className="space-y-2">
            <div className="flex items-center space-x-2 text-sm text-gray-700">
              <Check className="w-4 h-4 text-green-600" />
              <span>TLS 1.2+ encryption enabled</span>
            </div>
            <div className="flex items-center space-x-2 text-sm text-gray-700">
              <Check className="w-4 h-4 text-green-600" />
              <span>Data encrypted at rest (AES-256)</span>
            </div>
            <div className="flex items-center space-x-2 text-sm text-gray-700">
              <Check className="w-4 h-4 text-green-600" />
              <span>RBAC access controls active</span>
            </div>
            <div className="flex items-center space-x-2 text-sm text-gray-700">
              <Check className="w-4 h-4 text-green-600" />
              <span>Audit logging enabled</span>
            </div>
          </div>
        </div>
      </div>

      {/* Action Buttons */}
      <div className="flex items-center justify-between">
        <button
          onClick={handleSave}
          className="bg-primary hover:bg-primary-dark text-white px-6 py-3 rounded font-medium flex items-center space-x-2 transition"
        >
          <Save className="w-5 h-5" />
          <span>Save Configuration</span>
        </button>

        <button
          className="text-primary hover:text-primary-dark px-4 py-2 rounded font-medium flex items-center space-x-2 transition"
        >
          <BookOpen className="w-5 h-5" />
          <span>Demo Guide</span>
        </button>
      </div>

      {/* Success Message */}
      {saveSuccess && (
        <div className="fixed bottom-4 right-4 bg-green-600 text-white px-6 py-3 rounded shadow-lg flex items-center space-x-2">
          <Check className="w-5 h-5" />
          <span>Configuration saved successfully!</span>
        </div>
      )}
    </div>
  )
}

