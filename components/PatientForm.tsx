'use client'

import { useState } from 'react'
import { motion } from 'framer-motion'
import { User, Calendar, Hash, ArrowRight } from 'lucide-react'
import { PatientInfo } from '@/app/page'

interface PatientFormProps {
  onSubmit: (info: PatientInfo) => void
}

export default function PatientForm({ onSubmit }: PatientFormProps) {
  const [formData, setFormData] = useState<PatientInfo>({
    firstName: '',
    lastName: '',
    dateOfBirth: '',
    patientId: '',
    sessionDate: new Date().toISOString().split('T')[0],
  })

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    onSubmit(formData)
  }

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    })
  }

  return (
    <div className="max-w-2xl mx-auto">
      <div className="bg-white rounded-lg border border-gray-200 p-8">
        <div className="text-center mb-8">
              <div className="inline-flex items-center justify-center w-16 h-16 bg-primary rounded-full mb-4">
                <User className="w-8 h-8 text-white" />
              </div>
          <h2 className="text-2xl font-medium text-gray-900 mb-2">Patient Information</h2>
          <p className="text-gray-500">Enter the patient details to begin the session</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                First Name
              </label>
              <div className="relative">
                <User className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
                <input
                  type="text"
                  name="firstName"
                  value={formData.firstName}
                  onChange={handleChange}
                  required
                      className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded focus:outline-none focus:border-primary"
                  placeholder="John"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Last Name
              </label>
              <div className="relative">
                <User className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
                <input
                  type="text"
                  name="lastName"
                  value={formData.lastName}
                  onChange={handleChange}
                  required
                      className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded focus:outline-none focus:border-primary"
                  placeholder="Doe"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Date of Birth <span className="text-gray-400 text-xs">(Optional)</span>
              </label>
              <div className="relative">
                <Calendar className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
                <input
                  type="date"
                  name="dateOfBirth"
                  value={formData.dateOfBirth}
                  onChange={handleChange}
                      className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded focus:outline-none focus:border-primary"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Patient ID <span className="text-gray-400 text-xs">(Optional)</span>
              </label>
              <div className="relative">
                <Hash className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
                <input
                  type="text"
                  name="patientId"
                  value={formData.patientId}
                  onChange={handleChange}
                      className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded focus:outline-none focus:border-primary"
                  placeholder="P-12345"
                />
              </div>
            </div>

            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Session Date <span className="text-gray-400 text-xs">(Optional)</span>
              </label>
              <div className="relative">
                <Calendar className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
                <input
                  type="date"
                  name="sessionDate"
                  value={formData.sessionDate}
                  onChange={handleChange}
                      className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded focus:outline-none focus:border-primary"
                />
              </div>
            </div>
          </div>

              <button
                type="submit"
                className="w-full bg-primary hover:bg-primary-dark text-white py-4 rounded font-medium text-lg transition flex items-center justify-center space-x-2"
              >
            <span>Start Session</span>
            <ArrowRight className="w-5 h-5" />
          </button>
        </form>
      </div>
    </div>
  )
}

