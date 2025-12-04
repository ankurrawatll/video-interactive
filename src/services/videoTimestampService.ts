/**
 * Video Timestamp Service
 * Parses timestamp files for interactive video learning
 */

export interface VideoTimestamp {
  time: number; // Time in seconds
  word: string; // Word or phrase to say
  originalLine: string; // Original line from file
}

export interface VideoLesson {
  id: string;
  title: string;
  videoPath: string;
  thumbnailPath?: string;
  timestamps: VideoTimestamp[];
}

/**
 * Parse timestamp from format: "MM:SS - say "word""
 */
function parseTimestampLine(line: string): VideoTimestamp | null {
  const trimmed = line.trim();
  if (!trimmed) return null;

  // Match format: "MM:SS - say "word""
  const match = trimmed.match(/^(\d{2}):(\d{2})\s*-\s*say\s+"(.+)"$/i);
  if (!match) return null;

  const minutes = parseInt(match[1], 10);
  const seconds = parseInt(match[2], 10);
  const word = match[3].trim();

  if (isNaN(minutes) || isNaN(seconds) || !word) return null;

  const timeInSeconds = minutes * 60 + seconds;

  return {
    time: timeInSeconds,
    word: word.toLowerCase(), // Normalize to lowercase for comparison
    originalLine: trimmed
  };
}

/**
 * Load and parse a timestamp file
 */
export async function loadTimestampFile(filePath: string): Promise<VideoTimestamp[]> {
  try {
    const response = await fetch(filePath);
    if (!response.ok) {
      throw new Error(`Failed to load timestamp file: ${response.statusText}`);
    }

    const text = await response.text();
    const lines = text.split('\n');
    
    const timestamps: VideoTimestamp[] = [];
    for (const line of lines) {
      const timestamp = parseTimestampLine(line);
      if (timestamp) {
        timestamps.push(timestamp);
      }
    }

    // Sort by time
    timestamps.sort((a, b) => a.time - b.time);

    return timestamps;
  } catch (error) {
    console.error('Error loading timestamp file:', error);
    throw error;
  }
}

/**
 * Get available video lessons
 */
export function getAvailableLessons(): Omit<VideoLesson, 'timestamps'>[] {
  return [
    {
      id: 'lesson-1',
      title: 'Basic Everyday Words',
      videoPath: '/lola-video/Lesson 1_ Basic Everyday Words.mp4',
      thumbnailPath: '/lola-video/thumbnails/Lesson 1_ Basic Everyday Words.jpg',
    },
    {
      id: 'lesson-2',
      title: 'Colors & Shapes',
      videoPath: '/lola-video/Lesson 2_ Colors & Shapes.mp4',
      thumbnailPath: '/lola-video/thumbnails/Lesson 2_ Colors & Shapes.jpg',
    },
    {
      id: 'lesson-3',
      title: 'Animals & Sounds',
      videoPath: '/lola-video/Lesson 3_ Animals & Sounds.mp4',
      thumbnailPath: '/lola-video/thumbnails/Lesson 3_ Animals & Sounds.jpg',
    }
  ];
}

/**
 * Load a complete lesson with timestamps
 */
export async function loadLesson(lessonId: string): Promise<VideoLesson | null> {
  const lessons = getAvailableLessons();
  const lesson = lessons.find(l => l.id === lessonId);
  
  if (!lesson) return null;

  // Determine timestamp file path based on lesson
  let timestampPath = '';
  switch (lessonId) {
    case 'lesson-1':
      timestampPath = '/lola-video/Timestamp -Lesson 1_ Basic Everyday Words.txt';
      break;
    case 'lesson-2':
      timestampPath = '/lola-video/Timestamp -Lesson 2_ Colors & Shapes.txt';
      break;
    case 'lesson-3':
      timestampPath = '/lola-video/Timestamp -Lesson 3_ Animals & Sounds.txt';
      break;
    default:
      return null;
  }

  try {
    const timestamps = await loadTimestampFile(timestampPath);
    return {
      ...lesson,
      timestamps
    };
  } catch (error) {
    console.error('Error loading lesson:', error);
    return null;
  }
}

