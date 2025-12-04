import { useRef, useEffect, useState } from 'react'
import type { VideoLesson, VideoTimestamp } from '../services/videoTimestampService'
import '../index.css'

interface VideoPlayerProps {
  lesson: VideoLesson
  onBack: () => void
}

type PlayerState = 'playing' | 'paused' | 'prompting' | 'listening' | 'correct' | 'incorrect'

export default function VideoPlayer({ lesson, onBack }: VideoPlayerProps) {
  const videoRef = useRef<HTMLVideoElement>(null)
  const [currentTime, setCurrentTime] = useState(0)
  const [playerState, setPlayerState] = useState<PlayerState>('paused')
  const [currentPrompt, setCurrentPrompt] = useState<VideoTimestamp | null>(null)
  const [userSpeech, setUserSpeech] = useState('')
  const [recognition, setRecognition] = useState<SpeechRecognition | null>(null)
  const [nextPromptIndex, setNextPromptIndex] = useState(0)
  const [score, setScore] = useState({ correct: 0, total: 0 })
  const [isRecording, setIsRecording] = useState(false)

  // Initialize speech recognition
  useEffect(() => {
    if (!('webkitSpeechRecognition' in window) && !('SpeechRecognition' in window)) {
      console.warn('Speech recognition not supported in this browser')
      return
    }

    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition
    const recognitionInstance = new SpeechRecognition()
    recognitionInstance.continuous = false
    recognitionInstance.interimResults = false
    recognitionInstance.lang = 'en-US'

    recognitionInstance.onresult = (event: SpeechRecognitionEvent) => {
      const transcript = event.results[0][0].transcript.toLowerCase().trim()
      setUserSpeech(transcript)

      if (currentPrompt) {
        const isCorrect = transcript.includes(currentPrompt.word.toLowerCase())
        setScore(prev => ({
          correct: prev.correct + (isCorrect ? 1 : 0),
          total: prev.total + 1
        }))
        setPlayerState(isCorrect ? 'correct' : 'incorrect')
        setIsRecording(false)
        
        setTimeout(() => {
          setPlayerState('playing')
          if (videoRef.current) {
            videoRef.current.play()
          }
          setNextPromptIndex(prev => prev + 1)
          setCurrentPrompt(null)
          setUserSpeech('')
        }, 2000)
      }
    }

    recognitionInstance.onerror = (event: any) => {
      console.error('Speech recognition error:', event.error)
      setIsRecording(false)
      if (event.error === 'no-speech') {
        // If no speech detected, just stop recording and continue
        setPlayerState('prompting')
      } else {
        setPlayerState('playing')
        if (videoRef.current) {
          videoRef.current.play()
        }
      }
    }

    recognitionInstance.onend = () => {
      setIsRecording(false)
    }

    setRecognition(recognitionInstance)

    return () => {
      recognitionInstance.stop()
    }
  }, [currentPrompt])

  // Monitor video time and trigger prompts
  useEffect(() => {
    const video = videoRef.current
    if (!video) return

    const handleTimeUpdate = () => {
      const time = video.currentTime
      setCurrentTime(time)

      // Check if we need to show next prompt
      if (nextPromptIndex < lesson.timestamps.length) {
        const nextPrompt = lesson.timestamps[nextPromptIndex]
        // Trigger prompt slightly before the timestamp for better UX
        if (time >= nextPrompt.time - 0.3 && time < nextPrompt.time + 0.5) {
          if (playerState === 'playing' && !currentPrompt) {
            video.pause()
            setCurrentPrompt(nextPrompt)
            setPlayerState('prompting')
          }
        }
      }
    }

    video.addEventListener('timeupdate', handleTimeUpdate)
    return () => video.removeEventListener('timeupdate', handleTimeUpdate)
  }, [lesson.timestamps, nextPromptIndex, playerState])

  // Handle push-to-talk (toggle button)
  const handleToggleRecording = () => {
    if (!recognition || !currentPrompt) return

    if (!isRecording && playerState === 'prompting') {
      // Start recording
      setPlayerState('listening')
      setIsRecording(true)
      setUserSpeech('')
      recognition.start()
    } else if (isRecording && playerState === 'listening') {
      // Stop recording
      recognition.stop()
      setIsRecording(false)
    }
  }

  const handlePlay = () => {
    if (videoRef.current) {
      videoRef.current.play().catch(err => {
        console.error('Error playing video:', err)
      })
      setPlayerState('playing')
    }
  }

  const handlePause = () => {
    if (videoRef.current) {
      videoRef.current.pause()
      setPlayerState('paused')
    }
  }

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60)
    const secs = Math.floor(seconds % 60)
    return `${mins}:${secs.toString().padStart(2, '0')}`
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900">
      {/* Header */}
      <div className="bg-gray-800/50 backdrop-blur-sm border-b border-gray-700 px-4 py-4">
        <div className="max-w-6xl mx-auto flex items-center justify-between">
          <button
            onClick={onBack}
            className="flex items-center gap-2 px-4 py-2 rounded-lg bg-gray-700/50 hover:bg-gray-700 text-gray-300 hover:text-white transition-all border border-gray-600 hover:border-gray-500"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
            </svg>
            <span className="font-medium">Back to Lessons</span>
          </button>
          <h2 className="text-xl font-semibold text-white">{lesson.title}</h2>
          <div className="text-sm text-gray-400">
            {score.correct}/{score.total} correct
          </div>
        </div>
      </div>

      {/* Video Container */}
      <div className="max-w-6xl mx-auto px-4 py-8">
        <div className="relative bg-black rounded-2xl overflow-hidden shadow-2xl">
          <video
            ref={videoRef}
            src={lesson.videoPath}
            className="w-full"
            onLoadedMetadata={() => {
              if (videoRef.current) {
                videoRef.current.currentTime = 0
              }
            }}
          />

          {/* Initial Play Button Overlay - Centered */}
          {playerState === 'paused' && !currentPrompt && (
            <div className="absolute inset-0 bg-black/60 flex items-center justify-center cursor-pointer" onClick={handlePlay} style={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <div className="text-center">
                <div className="w-24 h-24 rounded-full bg-white/20 backdrop-blur-sm flex items-center justify-center mb-6 hover:bg-white/30 transition-all hover:scale-110 mx-auto">
                  <svg className="w-12 h-12 text-white ml-1" fill="currentColor" viewBox="0 0 24 24">
                    <path d="M8 5v14l11-7z" />
                  </svg>
                </div>
                <h3 className="text-2xl font-bold text-white mb-2">Click to Start</h3>
                <p className="text-gray-300">Begin interactive video learning</p>
              </div>
            </div>
          )}

          {/* Overlay States */}
          {playerState === 'prompting' && currentPrompt && (
            <div className="absolute inset-0 bg-black/80 flex items-center justify-center">
              <div className="text-center px-6">
                <div className="text-6xl mb-6">🎤</div>
                <h3 className="text-3xl font-bold text-white mb-4">
                  Say: "{currentPrompt.word}"
                </h3>
                <p className="text-gray-300 mb-6">Click the button to start recording</p>
                
                {/* Push to Talk Button - Toggle */}
                <button
                  onClick={handleToggleRecording}
                  className="w-24 h-24 rounded-full bg-gradient-to-br from-green-500 to-emerald-600 hover:from-green-600 hover:to-emerald-700 active:scale-95 transition-all shadow-2xl shadow-green-500/50 border-4 border-white/20 flex items-center justify-center mx-auto cursor-pointer"
                >
                  <svg className="w-12 h-12 text-white" fill="currentColor" viewBox="0 0 24 24">
                    <path d="M12 14c1.66 0 2.99-1.34 2.99-3L15 5c0-1.66-1.34-3-3-3S9 3.34 9 5v6c0 1.66 1.34 3 3 3zm5.3-3c0 3-2.54 5.1-5.3 5.1S6.7 14 6.7 11H5c0 3.41 2.72 6.23 6 6.72V21h2v-3.28c3.28-.48 6-3.3 6-6.72h-1.7z"/>
                  </svg>
                </button>
                <p className="text-xs text-gray-400 mt-4">Click to start, click again to stop</p>
              </div>
            </div>
          )}

          {playerState === 'listening' && currentPrompt && (
            <div className="absolute inset-0 bg-black/80 flex items-center justify-center">
              <div className="text-center px-6">
                <div className="relative w-24 h-24 mx-auto mb-6">
                  <div className="absolute inset-0 border-4 border-green-500/30 rounded-full animate-ping"></div>
                  <div className="absolute inset-0 border-4 border-green-500/50 rounded-full animate-ping" style={{ animationDelay: '0.2s' }}></div>
                  <div className="absolute inset-4 border-4 border-green-500 rounded-full animate-spin"></div>
                  <div className="absolute inset-0 flex items-center justify-center">
                    <div className="w-12 h-12 bg-green-500 rounded-full flex items-center justify-center">
                      <svg className="w-6 h-6 text-white" fill="currentColor" viewBox="0 0 24 24">
                        <path d="M12 14c1.66 0 2.99-1.34 2.99-3L15 5c0-1.66-1.34-3-3-3S9 3.34 9 5v6c0 1.66 1.34 3 3 3zm5.3-3c0 3-2.54 5.1-5.3 5.1S6.7 14 6.7 11H5c0 3.41 2.72 6.23 6 6.72V21h2v-3.28c3.28-.48 6-3.3 6-6.72h-1.7z"/>
                      </svg>
                    </div>
                  </div>
                </div>
                <h3 className="text-3xl font-bold text-white mb-4">
                  Listening...
                </h3>
                <p className="text-gray-300 mb-4">Say: "{currentPrompt.word}"</p>
                {userSpeech && (
                  <p className="text-green-400 mb-4">You said: "{userSpeech}"</p>
                )}
                
                {/* Stop button */}
                <button
                  onClick={handleToggleRecording}
                  className="w-24 h-24 rounded-full bg-gradient-to-br from-red-500 to-red-600 hover:from-red-600 hover:to-red-700 active:scale-95 transition-all shadow-2xl shadow-red-500/50 border-4 border-white/20 flex items-center justify-center mx-auto cursor-pointer"
                >
                  <svg className="w-12 h-12 text-white" fill="currentColor" viewBox="0 0 24 24">
                    <path d="M12 14c1.66 0 2.99-1.34 2.99-3L15 5c0-1.66-1.34-3-3-3S9 3.34 9 5v6c0 1.66 1.34 3 3 3zm5.3-3c0 3-2.54 5.1-5.3 5.1S6.7 14 6.7 11H5c0 3.41 2.72 6.23 6 6.72V21h2v-3.28c3.28-.48 6-3.3 6-6.72h-1.7z"/>
                  </svg>
                </button>
                <p className="text-xs text-gray-400 mt-4">Click to stop recording</p>
              </div>
            </div>
          )}

          {playerState === 'correct' && (
            <div className="absolute inset-0 bg-green-500/20 flex items-center justify-center">
              <div className="text-center">
                <div className="text-8xl mb-4">✅</div>
                <h3 className="text-4xl font-bold text-green-400">Correct!</h3>
              </div>
            </div>
          )}

          {playerState === 'incorrect' && (
            <div className="absolute inset-0 bg-red-500/20 flex items-center justify-center">
              <div className="text-center">
                <div className="text-8xl mb-4">❌</div>
                <h3 className="text-4xl font-bold text-red-400">Try again!</h3>
                {currentPrompt && (
                  <p className="text-white mt-2">Expected: "{currentPrompt.word}"</p>
                )}
              </div>
            </div>
          )}

          {/* Video Controls */}
          <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/80 to-transparent p-4">
            <div className="flex items-center gap-4">
              <button
                onClick={playerState === 'playing' ? handlePause : handlePlay}
                className="w-12 h-12 rounded-full bg-white/20 backdrop-blur-sm flex items-center justify-center hover:bg-white/30 transition-colors"
              >
                {playerState === 'playing' ? (
                  <svg className="w-6 h-6 text-white" fill="currentColor" viewBox="0 0 24 24">
                    <path d="M6 4h4v16H6V4zm8 0h4v16h-4V4z" />
                  </svg>
                ) : (
                  <svg className="w-6 h-6 text-white" fill="currentColor" viewBox="0 0 24 24">
                    <path d="M8 5v14l11-7z" />
                  </svg>
                )}
              </button>
              <div className="flex-1 text-white text-sm">
                {formatTime(currentTime)} / {formatTime(videoRef.current?.duration || 0)}
              </div>
              <div className="text-white text-sm">
                Prompt {nextPromptIndex + 1} / {lesson.timestamps.length}
              </div>
            </div>
          </div>
        </div>

        {/* Progress Indicator */}
        <div className="mt-6">
          <div className="flex gap-2 justify-center">
            {lesson.timestamps.map((ts, idx) => (
              <div
                key={idx}
                className={`h-2 flex-1 rounded-full transition-all ${
                  idx < nextPromptIndex
                    ? 'bg-green-500'
                    : idx === nextPromptIndex
                    ? 'bg-yellow-500'
                    : 'bg-gray-700'
                }`}
              />
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}

