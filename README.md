# Lola Video Interactive Learning - Demo

A standalone responsive web app showcasing the interactive video learning feature where users practice speaking by repeating words at specific timestamps in educational videos.

## Features

- **Interactive Video Player**: Videos pause at specific timestamps
- **Speech Recognition**: Browser-based speech recognition to check pronunciation
- **Real-time Feedback**: Visual feedback (correct/incorrect) after each prompt
- **Progress Tracking**: Shows completion status and score
- **Responsive Design**: Works on desktop, tablet, and mobile devices

## Setup

1. **Install dependencies:**
   ```bash
   cd lola-video-demo
   npm install
   ```

2. **Copy video assets:**
   Copy the `public/lola-video/` folder from the main SpeakGenie project to this demo's `public/` folder:
   ```
   lola-video-demo/
   └── public/
       └── lola-video/
           ├── Lesson 1_ Basic Everyday Words.mp4
           ├── Lesson 2_ Colors & Shapes.mp4
           ├── Lesson 3_ Animals & Sounds.mp4
           ├── thumbnails/
           │   ├── Lesson 1_ Basic Everyday Words.jpg
           │   ├── Lesson 2_ Colors & Shapes.jpg
           │   └── Lesson 3_ Animals & Sounds.jpg
           ├── Timestamp -Lesson 1_ Basic Everyday Words.txt
           ├── Timestamp -Lesson 2_ Colors & Shapes.txt
           └── Timestamp -Lesson 3_ Animals & Sounds.txt
   ```

3. **Run development server:**
   ```bash
   npm run dev
   ```

4. **Build for production:**
   ```bash
   npm run build
   npm run preview
   ```

## Usage

1. Select a lesson from the home screen
2. The video will play automatically
3. At specific timestamps, the video pauses and prompts you to say a word/phrase
4. Speak the word when prompted
5. Get instant feedback (correct/incorrect)
6. The video continues after feedback

## Browser Requirements

- Chrome/Edge (recommended for best speech recognition support)
- Firefox (speech recognition support may vary)
- Safari (limited speech recognition support)

## Notes

- This is a **standalone demo** for presentation purposes
- Speech recognition requires microphone permissions
- Works best in Chrome/Edge browsers
- Video files should be placed in `public/lola-video/` directory

