'use client'

import { useState } from 'react'
import { motion } from 'framer-motion'
import { Upload, CheckCircle, Database, Home } from 'lucide-react'
import { PatientInfo, AnalysisResult } from '@/app/page'

interface EMRUploadProps {
  patientInfo: PatientInfo
  transcript: string
  analysis: AnalysisResult
  onComplete: () => void
}

export default function EMRUpload({
  patientInfo,
  transcript,
  analysis,
  onComplete,
}: EMRUploadProps) {
  const [isUploading, setIsUploading] = useState(false)
  const [uploadComplete, setUploadComplete] = useState(false)

  const handleUpload = async () => {
    setIsUploading(true)
    
    // Save to backend first
    await onComplete()
    
    // Simulate upload to EMR/EHR
    await new Promise((resolve) => setTimeout(resolve, 1000))
    
    // In a real implementation, you would send this to your EMR/EHR system
    const emrData = {
      patient: patientInfo,
      transcript,
      analysis,
      uploadedAt: new Date().toISOString(),
    }
    
    console.log('EMR Data to upload:', emrData)
    console.log('✅ Session saved to backend!')
    
    setIsUploading(false)
    setUploadComplete(true)
  }

  const handleNewSession = () => {
    // Navigate back to dashboard
    window.location.href = '/'
  }

  return (
    <div className="max-w-4xl mx-auto">
      <div className="bg-white rounded-lg border border-gray-200 p-8">
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-green-600 rounded-full mb-4">
            <Database className="w-8 h-8 text-white" />
          </div>
          <h2 className="text-2xl font-medium text-gray-900 mb-2">
            {uploadComplete ? 'Upload Complete!' : 'Upload to EMR/EHR'}
          </h2>
          <p className="text-gray-500">
            {uploadComplete
              ? 'Session notes have been successfully uploaded'
              : 'Review and upload the session notes to the Electronic Medical Record system'}
          </p>
        </div>

        {!uploadComplete ? (
          <div className="space-y-6">
                {/* Summary Card */}
                <div className="bg-primary-light border border-primary rounded p-6">
              <h3 className="text-lg font-medium text-gray-900 mb-4">Session Summary</h3>
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div>
                  <span className="text-gray-500">Patient:</span>
                  <p className="font-medium text-gray-900">
                    {patientInfo.firstName} {patientInfo.lastName}
                  </p>
                </div>
                <div>
                  <span className="text-gray-500">Patient ID:</span>
                  <p className="font-medium text-gray-900">{patientInfo.patientId}</p>
                </div>
                <div>
                  <span className="text-gray-500">Session Date:</span>
                  <p className="font-medium text-gray-900">{patientInfo.sessionDate}</p>
                </div>
                <div>
                  <span className="text-gray-500">Word Count:</span>
                  <p className="font-medium text-gray-900">
                    {transcript.split(/\s+/).filter(Boolean).length} words
                  </p>
                </div>
              </div>
            </div>

            {/* Upload Stats */}
            <div className="grid grid-cols-3 gap-4">
              <div className="bg-green-50 border border-green-200 rounded p-4 text-center">
                <div className="text-2xl font-bold text-green-600">
                  {analysis.highlights.length}
                </div>
                <div className="text-sm text-gray-600">Highlights</div>
              </div>
              <div className="bg-red-50 border border-red-200 rounded p-4 text-center">
                <div className="text-2xl font-bold text-red-600">
                  {analysis.complianceIssues.length}
                </div>
                <div className="text-sm text-gray-600">Compliance Issues</div>
              </div>
              <div className="bg-gray-100 border border-gray-200 rounded p-4 text-center">
                <div className="text-2xl font-bold text-gray-900">
                  {analysis.keyTopics.length}
                </div>
                <div className="text-sm text-gray-600">Key Topics</div>
              </div>
            </div>

            {/* Upload Button */}
            <button
              onClick={handleUpload}
              disabled={isUploading}
              className="w-full bg-green-600 hover:bg-green-700 text-white py-4 rounded font-medium text-lg transition flex items-center justify-center space-x-2 disabled:opacity-50"
            >
              {isUploading ? (
                <>
                  <Upload className="w-5 h-5 animate-spin" />
                  <span>Uploading to EMR...</span>
                </>
              ) : (
                <>
                  <Upload className="w-5 h-5" />
                  <span>Upload to EMR/EHR</span>
                </>
              )}
            </button>
          </div>
        ) : (
          <div className="text-center space-y-6">
            <div>
              <CheckCircle className="w-24 h-24 text-green-500 mx-auto" />
            </div>

            <div className="bg-green-50 border border-green-200 rounded p-6">
              <p className="text-gray-700 leading-relaxed">
                The session notes for <strong>{patientInfo.firstName} {patientInfo.lastName}</strong> have
                been successfully uploaded to the EMR/EHR system. You can now start a new session.
              </p>
            </div>

                <button
                  onClick={handleNewSession}
                  className="bg-primary hover:bg-primary-dark text-white px-8 py-4 rounded font-medium text-lg transition flex items-center justify-center space-x-2 mx-auto"
                >
              <Home className="w-5 h-5" />
              <span>Start New Session</span>
            </button>
          </div>
        )}
      </div>
    </div>
  )
}

