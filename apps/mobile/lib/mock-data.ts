/* eslint-disable */
export type Emotion = 'joy' | 'nostalgia' | 'melancholy' | 'love' | 'wonder' | 'anticipation'

export interface Scene {
  number: number
  title: string
  description: string
  timestamp: string
  mood: string
  color: string
}

export interface Memory {
  id: string
  title: string
  description: string
  emotion: Emotion
  coverEmoji: string
  coverColor: string // solid color for React Native (no CSS gradients)
  createdAt: string
  hasRender: boolean
  renderStatus?: 'pending' | 'processing' | 'done'
  tags?: string[]
  aiSummary?: string
  scenes?: Scene[]
}

export interface Render {
  id: string
  memoryId: string
  memoryTitle: string
  style: string
  duration: string
  createdAt: string
  thumbnailEmoji: string
  thumbnailColor: string
}

export const EMOTION_LABELS: Record<Emotion, string> = {
  joy: 'Joy',
  nostalgia: 'Nostalgia',
  melancholy: 'Melancholy',
  love: 'Love',
  wonder: 'Wonder',
  anticipation: 'Anticipation',
}

export const EMOTION_COLOR: Record<Emotion, string> = {
  joy: '#FBB724',
  nostalgia: '#F59E0B',
  melancholy: '#818CF8',
  love: '#FB7185',
  wonder: '#2DD4BF',
  anticipation: '#C4B5FD',
}

export const MOCK_MEMORIES: Memory[] = [
  {
    id: '1',
    title: "Summer at Grandma's",
    description:
      'Long afternoons in the garden, the smell of fresh bread, and laughter that echoed through the old house for hours.',
    emotion: 'nostalgia',
    coverEmoji: '🌻',
    coverColor: '#78350F',
    createdAt: '2024-07-15',
    hasRender: true,
    renderStatus: 'done',
    tags: ['Grandma', 'Garden', 'Family', 'Summer', 'Home', 'Childhood'],
    aiSummary:
      'A deeply nostalgic memory marked by warmth and belonging. The AI detected themes of intergenerational connection, sensory richness, and the bittersweet beauty of impermanence.',
    scenes: [
      {
        number: 1,
        title: 'The Sunlit Garden',
        description:
          'Morning light through old oak trees. Sunflowers tall as children, bees moving lazily between blooms.',
        timestamp: '0:00 – 0:45',
        mood: 'Peaceful',
        color: '#F59E0B',
      },
      {
        number: 2,
        title: 'The Kitchen',
        description:
          'Warm bread cooling on the windowsill. Flour dusted across the counter. The sound of humming and a quiet afternoon.',
        timestamp: '0:45 – 1:30',
        mood: 'Warm',
        color: '#EF4444',
      },
      {
        number: 3,
        title: 'Afternoon Play',
        description:
          "Children's voices weaving through the garden. Tag, hide and seek, the endless invention of summer games.",
        timestamp: '1:30 – 2:15',
        mood: 'Joyful',
        color: '#22C55E',
      },
      {
        number: 4,
        title: 'Evening Gathering',
        description:
          'The whole family around the long table. Mismatched chairs, too many people — and somehow perfect.',
        timestamp: '2:15 – 3:10',
        mood: 'Loving',
        color: '#A78BFA',
      },
      {
        number: 5,
        title: 'The Old House',
        description:
          'Last light through old curtains. Quiet now. The house holding all of it — every laugh, every goodbye.',
        timestamp: '3:10 – 4:32',
        mood: 'Nostalgic',
        color: '#818CF8',
      },
    ],
  },
  {
    id: '2',
    title: 'Wedding Day',
    description:
      'The moment everything felt perfect and right. Her eyes, the flowers, the music — the promise of forever.',
    emotion: 'love',
    coverEmoji: '💍',
    coverColor: '#9F1239',
    createdAt: '2024-06-01',
    hasRender: true,
    renderStatus: 'done',
    tags: ['Wedding', 'Love', 'Family', 'Ceremony', 'Flowers', 'Music'],
    aiSummary:
      'The highest-emotion memory in your collection. The AI detected overwhelming joy, deep love, and the profound weight of commitment.',
    scenes: [
      {
        number: 1,
        title: 'Getting Ready',
        description: 'Quiet morning. The dress laid out. Nervous laughter with the bridesmaids.',
        timestamp: '0:00 – 0:40',
        mood: 'Anticipatory',
        color: '#C4B5FD',
      },
      {
        number: 2,
        title: 'The Ceremony',
        description:
          'Walking down the aisle. Every step deliberate. The vows — words that change everything.',
        timestamp: '0:40 – 1:45',
        mood: 'Sacred',
        color: '#FB7185',
      },
      {
        number: 3,
        title: 'First Dance',
        description:
          'Just the two of you in the centre of the room. Three minutes that felt like forever.',
        timestamp: '1:45 – 2:25',
        mood: 'Intimate',
        color: '#F59E0B',
      },
      {
        number: 4,
        title: 'The Celebration',
        description:
          'Tables full, speeches running long, tears that keep coming. Everyone you love in one room.',
        timestamp: '2:25 – 3:50',
        mood: 'Joyful',
        color: '#22C55E',
      },
      {
        number: 5,
        title: 'The Send-Off',
        description: 'Sparklers and cheering. The last look back before beginning something new.',
        timestamp: '3:50 – 4:45',
        mood: 'Bittersweet',
        color: '#818CF8',
      },
    ],
  },
  {
    id: '3',
    title: 'First Day in Tokyo',
    description:
      'Neon signs, ramen at midnight, completely lost in the most beautiful way possible.',
    emotion: 'wonder',
    coverEmoji: '🗼',
    coverColor: '#0D9488',
    createdAt: '2024-03-20',
    hasRender: false,
    tags: ['Tokyo', 'Travel', 'Japan', 'Night', 'Food', 'City'],
    aiSummary:
      'A memory of discovery and sensory overload. The AI identified themes of being joyfully lost — the specific wonder of complete unfamiliarity.',
    scenes: [
      {
        number: 1,
        title: 'Arriving at Narita',
        description:
          'The first rush of unfamiliar language, unfamiliar smells. Excitement that borders on panic.',
        timestamp: '0:00 – 0:30',
        mood: 'Nervous',
        color: '#C4B5FD',
      },
      {
        number: 2,
        title: 'The Shinkansen',
        description:
          'Countryside giving way to city. Mount Fuji glimpsed for two seconds. That two seconds, everything.',
        timestamp: '0:30 – 1:00',
        mood: 'Awestruck',
        color: '#2DD4BF',
      },
      {
        number: 3,
        title: 'Shibuya Crossing',
        description:
          'Standing at the edge of the crossing. Five hundred people in every direction. The signal changes.',
        timestamp: '1:00 – 1:45',
        mood: 'Exhilarated',
        color: '#22C55E',
      },
      {
        number: 4,
        title: 'Ramen at Midnight',
        description:
          'A tiny ramen bar. Eight seats. Steam rising. The broth so good you stop talking.',
        timestamp: '1:45 – 2:30',
        mood: 'Content',
        color: '#F59E0B',
      },
      {
        number: 5,
        title: 'Walking Back Alone',
        description:
          'Getting lost in a quiet neighbourhood. No destination. The city smaller, warmer, entirely yours.',
        timestamp: '2:30 – 3:15',
        mood: 'Peaceful',
        color: '#818CF8',
      },
    ],
  },
  {
    id: '4',
    title: 'Graduation',
    description:
      'Four years of late nights, cold coffee, and self-doubt — all worth it for this single moment.',
    emotion: 'joy',
    coverEmoji: '🎓',
    coverColor: '#6D28D9',
    createdAt: '2024-05-12',
    hasRender: true,
    renderStatus: 'done',
    tags: ['Graduation', 'Achievement', 'University', 'Friends', 'Family', 'Milestone'],
    aiSummary:
      'A landmark achievement memory. The AI detected pride, relief, and deep gratitude — along with a slight undercurrent of grief for a chapter that has now ended.',
    scenes: [
      {
        number: 1,
        title: 'Getting Dressed',
        description: 'The cap, the gown, the mirror. Four years compressed into this outfit.',
        timestamp: '0:00 – 0:35',
        mood: 'Reflective',
        color: '#818CF8',
      },
      {
        number: 2,
        title: 'Waiting in the Hall',
        description:
          'Three hundred graduates in alphabetical order. Nervous energy, final-year jokes.',
        timestamp: '0:35 – 1:15',
        mood: 'Anticipatory',
        color: '#C4B5FD',
      },
      {
        number: 3,
        title: 'Walking Across the Stage',
        description: 'Your name called. Fifteen steps. A handshake. The crowd erupting.',
        timestamp: '1:15 – 1:55',
        mood: 'Triumphant',
        color: '#FBB724',
      },
      {
        number: 4,
        title: 'Photos with Everyone',
        description:
          'One photo, then another. The same smile held for forty minutes. Worth every second.',
        timestamp: '1:55 – 2:30',
        mood: 'Joyful',
        color: '#22C55E',
      },
      {
        number: 5,
        title: 'The Last Evening',
        description:
          'Dinner, then the last night as students. Toasting futures that are suddenly, terrifyingly close.',
        timestamp: '2:30 – 3:20',
        mood: 'Bittersweet',
        color: '#F59E0B',
      },
    ],
  },
  {
    id: '5',
    title: 'Last Road Trip',
    description:
      'Three friends, one car, no plan. Just drive until the music stops and the stars come out.',
    emotion: 'anticipation',
    coverEmoji: '🚗',
    coverColor: '#1D4ED8',
    createdAt: '2024-08-03',
    hasRender: false,
    tags: ['Road Trip', 'Friends', 'Freedom', 'Music', 'Night', 'Adventure'],
    aiSummary:
      'A memory defined by freedom and the particular joy of no destination. Strong friendship bonds and an undercurrent of anticipation.',
    scenes: [
      {
        number: 1,
        title: 'The Starting Point',
        description:
          "An empty tank, a full playlist, and three people who have stopped asking where they're going.",
        timestamp: '0:00 – 0:40',
        mood: 'Free',
        color: '#C4B5FD',
      },
      {
        number: 2,
        title: 'The Long Highway',
        description: 'Windows down. Singing badly. The road arrow-straight for an hour.',
        timestamp: '0:40 – 1:30',
        mood: 'Euphoric',
        color: '#2DD4BF',
      },
      {
        number: 3,
        title: 'The Roadside Diner',
        description: 'Pie at 4pm because why not. The waitress knows every regular except you.',
        timestamp: '1:30 – 2:00',
        mood: 'Easy',
        color: '#22C55E',
      },
      {
        number: 4,
        title: 'Sunset Pull-Over',
        description: 'Someone spots it. The car stops. All three of you, watching it go.',
        timestamp: '2:00 – 2:40',
        mood: 'Awestruck',
        color: '#F59E0B',
      },
      {
        number: 5,
        title: 'Stars Coming Out',
        description: 'Dark now. Lying on the hood. The sky here actually works.',
        timestamp: '2:40 – 3:30',
        mood: 'Peaceful',
        color: '#818CF8',
      },
    ],
  },
  {
    id: '6',
    title: "Dad's Last Birthday",
    description:
      "A quiet celebration. His smile was everything. I didn't know then it would be the last.",
    emotion: 'melancholy',
    coverEmoji: '🎂',
    coverColor: '#334155',
    createdAt: '2024-01-10',
    hasRender: true,
    renderStatus: 'done',
    tags: ['Dad', 'Birthday', 'Family', 'Love', 'Grief', 'Memory'],
    aiSummary:
      'The most emotionally complex memory in your collection. Profound love, grief, and the particular weight of a moment understood only in retrospect.',
    scenes: [
      {
        number: 1,
        title: 'Morning Preparations',
        description: 'Setting up quietly. The usual decorations, the favourite cake.',
        timestamp: '0:00 – 0:40',
        mood: 'Tender',
        color: '#818CF8',
      },
      {
        number: 2,
        title: 'He Arrives',
        description: 'The same laugh. The same way he fills a room.',
        timestamp: '0:40 – 1:20',
        mood: 'Loving',
        color: '#FB7185',
      },
      {
        number: 3,
        title: 'The Cake',
        description:
          'Candles. The song. His face — amused, slightly embarrassed, deeply happy. This image stays.',
        timestamp: '1:20 – 2:00',
        mood: 'Precious',
        color: '#F59E0B',
      },
      {
        number: 4,
        title: 'Just Talking',
        description:
          "Hours at the table. Stories you've heard before. You're paying attention differently.",
        timestamp: '2:00 – 2:45',
        mood: 'Bittersweet',
        color: '#22C55E',
      },
      {
        number: 5,
        title: 'The Goodbye',
        description:
          'A hug at the door. The ordinary kind. The kind you would give anything to have back.',
        timestamp: '2:45 – 3:05',
        mood: 'Mournful',
        color: '#94A3B8',
      },
    ],
  },
]

export const MOCK_RENDERS: Render[] = [
  {
    id: 'r1',
    memoryId: '1',
    memoryTitle: "Summer at Grandma's",
    style: 'Nostalgic Documentary',
    duration: '4:32',
    createdAt: '2024-07-16',
    thumbnailEmoji: '🌻',
    thumbnailColor: '#78350F',
  },
  {
    id: 'r2',
    memoryId: '2',
    memoryTitle: 'Wedding Day',
    style: 'Cinematic Trailer',
    duration: '1:12',
    createdAt: '2024-06-02',
    thumbnailEmoji: '💍',
    thumbnailColor: '#9F1239',
  },
  {
    id: 'r3',
    memoryId: '4',
    memoryTitle: 'Graduation',
    style: 'Epic Montage',
    duration: '2:48',
    createdAt: '2024-05-13',
    thumbnailEmoji: '🎓',
    thumbnailColor: '#6D28D9',
  },
  {
    id: 'r4',
    memoryId: '6',
    memoryTitle: "Dad's Last Birthday",
    style: 'Quiet Memoir',
    duration: '3:05',
    createdAt: '2024-01-11',
    thumbnailEmoji: '🎂',
    thumbnailColor: '#334155',
  },
]
