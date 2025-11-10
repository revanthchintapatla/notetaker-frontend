'use client'

import { motion } from 'framer-motion'
import { AlertTriangle, Lightbulb, TrendingUp, Tag, Heart } from 'lucide-react'
import { AnalysisResult } from '@/app/page'

interface AnalysisResultsProps {
  result: AnalysisResult
}

export default function AnalysisResults({ result }: AnalysisResultsProps) {
  return (
    <div className="space-y-6">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-white rounded-2xl shadow-xl p-8 border border-gray-100"
      >
        <h2 className="text-3xl font-bold text-gray-900 mb-6">Analysis Results</h2>

        {/* Summary */}
        <div className="mb-8">
          <div className="flex items-center space-x-2 mb-3">
            <div className="w-2 h-2 rounded-full bg-primary"></div>
            <h3 className="text-xl font-semibold text-gray-900">Summary</h3>
          </div>
          <p className="text-gray-700 leading-relaxed bg-primary-light p-4 rounded-lg">
            {result.summary}
          </p>
        </div>

        {/* Sentiment */}
        <div className="mb-8">
          <div className="flex items-center space-x-2 mb-3">
            <Heart className="w-5 h-5 text-pink-500" />
            <h3 className="text-xl font-semibold text-gray-900">Sentiment</h3>
          </div>
          <div className="inline-flex items-center bg-pink-50 text-pink-700 px-4 py-2 rounded-full font-medium">
            {result.sentiment}
          </div>
        </div>

        {/* Compliance Issues */}
        {result.complianceIssues.length > 0 && (
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.1 }}
            className="mb-8"
          >
            <div className="flex items-center space-x-2 mb-3">
              <AlertTriangle className="w-5 h-5 text-red-500" />
              <h3 className="text-xl font-semibold text-gray-900">Compliance Issues</h3>
            </div>
            <div className="space-y-3">
              {result.complianceIssues.map((issue, index) => (
                <motion.div
                  key={index}
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.1 * index }}
                  className="flex items-start space-x-3 bg-red-50 p-4 rounded-lg border-l-4 border-red-500"
                >
                  <div className="w-2 h-2 rounded-full bg-red-500 mt-2"></div>
                  <p className="text-gray-700 flex-1">{issue}</p>
                </motion.div>
              ))}
            </div>
          </motion.div>
        )}

        {/* Highlights */}
        {result.highlights.length > 0 && (
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.2 }}
            className="mb-8"
          >
            <div className="flex items-center space-x-2 mb-3">
              <TrendingUp className="w-5 h-5 text-green-500" />
              <h3 className="text-xl font-semibold text-gray-900">Key Highlights</h3>
            </div>
            <div className="space-y-3">
              {result.highlights.map((highlight, index) => (
                <motion.div
                  key={index}
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.1 * index }}
                  className="flex items-start space-x-3 bg-green-50 p-4 rounded-lg border-l-4 border-green-500"
                >
                  <div className="w-2 h-2 rounded-full bg-green-500 mt-2"></div>
                  <p className="text-gray-700 flex-1">{highlight}</p>
                </motion.div>
              ))}
            </div>
          </motion.div>
        )}

        {/* Key Topics */}
        {result.keyTopics.length > 0 && (
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.3 }}
            className="mb-8"
          >
            <div className="flex items-center space-x-2 mb-3">
              <Tag className="w-5 h-5 text-purple-500" />
              <h3 className="text-xl font-semibold text-gray-900">Key Topics</h3>
            </div>
            <div className="flex flex-wrap gap-2">
              {result.keyTopics.map((topic, index) => (
                <motion.span
                  key={index}
                  initial={{ opacity: 0, scale: 0.8 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: 0.1 * index }}
                  className="bg-purple-100 text-purple-700 px-4 py-2 rounded-full font-medium"
                >
                  {topic}
                </motion.span>
              ))}
            </div>
          </motion.div>
        )}

        {/* Recommendations */}
        {result.recommendations.length > 0 && (
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.4 }}
          >
            <div className="flex items-center space-x-2 mb-3">
              <Lightbulb className="w-5 h-5 text-yellow-500" />
              <h3 className="text-xl font-semibold text-gray-900">Recommendations</h3>
            </div>
            <div className="space-y-3">
              {result.recommendations.map((recommendation, index) => (
                <motion.div
                  key={index}
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.1 * index }}
                  className="flex items-start space-x-3 bg-yellow-50 p-4 rounded-lg border-l-4 border-yellow-500"
                >
                  <div className="w-2 h-2 rounded-full bg-yellow-500 mt-2"></div>
                  <p className="text-gray-700 flex-1">{recommendation}</p>
                </motion.div>
              ))}
            </div>
          </motion.div>
        )}
      </motion.div>
    </div>
  )
}

