import { useState } from 'react'
import LessonSelector from './components/LessonSelector'
import VideoPlayer from './components/VideoPlayer'
import type { VideoLesson } from './services/videoTimestampService'

function App() {
  const [selectedLesson, setSelectedLesson] = useState<VideoLesson | null>(null)

  if (selectedLesson) {
    return (
      <VideoPlayer
        lesson={selectedLesson}
        onBack={() => setSelectedLesson(null)}
      />
    )
  }

  return <LessonSelector onSelectLesson={setSelectedLesson} />
}

export default App

