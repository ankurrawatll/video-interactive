import { useState, useEffect } from 'react'
import { getAvailableLessons, loadLesson, type VideoLesson } from '../services/videoTimestampService'
import '../index.css'

interface LessonSelectorProps {
  onSelectLesson: (lesson: VideoLesson) => void
}

export default function LessonSelector({ onSelectLesson }: LessonSelectorProps) {
  const [lessons, setLessons] = useState<VideoLesson[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function loadLessons() {
      const availableLessons = getAvailableLessons()
      const loadedLessons = await Promise.all(
        availableLessons.map(lesson => loadLesson(lesson.id))
      )
      setLessons(loadedLessons.filter((l): l is VideoLesson => l !== null))
      setLoading(false)
    }
    loadLessons()
  }, [])

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-green-500 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-400">Loading lessons...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900 py-12 px-4">
      <div className="max-w-4xl mx-auto">
        <div className="text-center mb-12">
          <h1 className="text-5xl font-bold text-white mb-4">
            Lola Video Interactive Learning
          </h1>
          <p className="text-xl text-gray-300">
            Practice speaking by repeating words at specific moments in the video
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {lessons.map((lesson) => (
            <button
              key={lesson.id}
              onClick={() => onSelectLesson(lesson)}
              className="group relative bg-gray-800 rounded-2xl overflow-hidden hover:bg-gray-700 transition-all duration-300 hover:scale-105 hover:shadow-2xl hover:shadow-green-500/20"
            >
              <div className="relative w-full h-48 bg-gray-700">
                {lesson.thumbnailPath ? (
                  <img
                    src={lesson.thumbnailPath}
                    alt={lesson.title}
                    className="w-full h-full object-cover"
                    onError={(e) => {
                      (e.target as HTMLImageElement).style.display = 'none'
                    }}
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-green-500/20 to-blue-500/20">
                    <svg
                      className="w-16 h-16 text-green-400"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z"
                      />
                    </svg>
                  </div>
                )}
                <div className="absolute inset-0 bg-black/40 group-hover:bg-black/20 transition-colors flex items-center justify-center">
                  <div className="w-16 h-16 rounded-full bg-white/20 backdrop-blur-sm flex items-center justify-center group-hover:scale-110 transition-transform">
                    <svg
                      className="w-8 h-8 text-white"
                      fill="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path d="M8 5v14l11-7z" />
                    </svg>
                  </div>
                </div>
              </div>
              <div className="p-6">
                <h3 className="text-xl font-semibold text-white mb-2">
                  {lesson.title}
                </h3>
                <p className="text-sm text-gray-400">
                  {lesson.timestamps.length} interactive prompts
                </p>
              </div>
            </button>
          ))}
        </div>

        <div className="mt-12 text-center">
          <p className="text-gray-400 text-sm">
            Select a lesson to start interactive video learning
          </p>
        </div>
      </div>
    </div>
  )
}

