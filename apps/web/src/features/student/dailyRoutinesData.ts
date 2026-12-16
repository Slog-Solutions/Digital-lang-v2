/**
 * dailyRoutinesData.ts
 * Curriculum data for:
 * 03_Level_A2_Elementary -> Daily_Routines
 */

export interface DailyRoutineActivity {
  id: string;
  title: string;
  sentence: string;
  icon: string;
  imageUrl: string;
  alt: string;
}

export interface TimeExpressionItem {
  expression: string;
  example: string;
}

export interface WordBankCategory {
  category: string;
  icon: string;
  items: string[];
}

export interface DailyRoutinesLessonData {
  header: {
    level: string;
    unitName: string;
    displayName: string;
    badge: string;
  };
  learningObjectives: string;
  video: {
    id: string;
    title: string;
    filename: string;
    description: string;
    primarySrc: string;
    secondarySrc: string;
    fallbackSrc: string;
  };
  section1: {
    id: string;
    title: string;
    subtitle: string;
    activities: DailyRoutineActivity[];
  };
  section2: {
    id: string;
    title: string;
    instruction: string;
    passageTitle: string;
    passageText: string;
    timeExpressionsTitle: string;
    timeExpressions: TimeExpressionItem[];
  };
  section3: {
    id: string;
    title: string;
    subtitle: string;
    activities: DailyRoutineActivity[];
  };
  section4: {
    id: string;
    title: string;
    subtitle: string;
    prompt: string;
    minWords: number;
    maxWords: number;
    recommendedSentences: number;
    wordBank: WordBankCategory[];
    sampleRoutine: string;
  };
}

export const DAILY_ROUTINES_DATA: DailyRoutinesLessonData = {
  header: {
    level: '03_Level_A2_Elementary',
    unitName: 'Daily_Routines',
    displayName: 'Daily Routines',
    badge: 'A2 Elementary • Routine Vocabulary & Sequence'
  },

  learningObjectives: 'By the end of this lesson, students will be able to name common daily activities, understand their sequence, use the simple present tense, and describe their own daily routine in English.',

  video: {
    id: 'dr_video_lesson',
    title: 'Daily Routine Video Masterclass',
    filename: 'Daily Routine final.mp4',
    description: 'Watch the comprehensive video masterclass covering daily routine vocabulary, chronological sequencing, and real-life pronunciation.',
    primarySrc: '/videos/Daily Routine final.mp4',
    secondarySrc: '/videos/daily_routine_final.mp4',
    fallbackSrc: '/data/video/Daily Routine final.mp4'
  },

  section1: {
    id: 'sec1_vocab',
    title: '1. Learn Daily Routine Vocabulary',
    subtitle: 'Essential everyday actions described in simple present tense.',
    activities: [
      {
        id: 'act_wake_up',
        title: 'Wake up',
        sentence: 'I wake up at 6 AM.',
        icon: '⏰',
        imageUrl: 'https://images.openai.com/static-rsc-4/jX0Tw4aefvniwE4hHgt6R2pq_ECnFPHdYNVdbQYDujXEEr7qgoU25ZhDUF34T3hgJRjCqPWb3Z7TtKUtKZCnDGO9yfbgSTnUyqCFGncjJ2aqW6LwL0RoL_7I9kb7P5qtRlx_sPQQwTINSu4fh2KR4zzqlrO2TulRHlBnsyiYOcU?purpose=inline',
        alt: 'Alarm clock on bedside table waking up in the morning'
      },
      {
        id: 'act_brush_teeth',
        title: 'Brush my teeth',
        sentence: 'I brush my teeth.',
        icon: '🪥',
        imageUrl: 'https://images.openai.com/static-rsc-4/4RnnO17s_rYVAyoN9bVSyuoEpAjl00bJfsoP0mOJjYOpK-9FP-fqq8gE_BgAG_xD6lpALvoxbgHHwMJkXj1EGzx9aIpSdJMGjF9Hg9E0do3agtHd45Bp2o1vrEVHpYVsMPQ1j-PeSPMBD416QQP_S7sznEL42tNxr7h-JMc56do?purpose=inline',
        alt: 'Person brushing teeth with toothbrush and toothpaste'
      },
      {
        id: 'act_wash_face',
        title: 'Wash my face',
        sentence: 'I wash my face.',
        icon: '🧼',
        imageUrl: 'https://images.openai.com/static-rsc-4/wiqn1boN0UYSgnq5OO3eoMsK3KIjXnG0KzGhsfy1fr9BQw2VL6pgRJolRSFMg-4FlFnVMjnTxbepeDHNeECUH9u04apW2Ijsx-jISVlb5AfuzvYaGUfN1opA_AwZUGsGzTPqBQNqYVrNTH1qXWVH5Fo2g_-31fYC_-I9V3Cdh4w?purpose=inline',
        alt: 'Washing face with fresh clean water'
      },
      {
        id: 'act_take_shower',
        title: 'Take a shower',
        sentence: 'I take a shower.',
        icon: '🚿',
        imageUrl: 'https://images.openai.com/static-rsc-4/HC2zKsPlShJIgoQZOI3TaKX-lBYX8owKmFitFgdyxzADKwlaHzdNPxKbXicMVf_a1ppG5H8-LyQLJ4LOqAH1l1XKFK6NDBuk_BqYf_OMhJWmEqE3waN3QbLZBGK3z_-VQ4glssIOnEF0v1ko-iSk_eLPvmFYor6j4FO4y27iMXI?purpose=inline',
        alt: 'Modern bathroom shower routine'
      },
      {
        id: 'act_have_breakfast',
        title: 'Have breakfast',
        sentence: 'I have breakfast at 8 AM.',
        icon: '🍳',
        imageUrl: 'https://images.openai.com/static-rsc-4/Y6nk2ztv_a1jpVMeRfh4tKmojzAs4f4LX3Hjamh8cL8-wj5U1-Idl_Dvml6YnkGKxC-wtqtDhD5p_Iy4Noitpwyt6KMIgaP2QKdAk6HxZzMmGFuSJYYJbSbvsjPm_2IfC4G3f1Ak08Nz8KDoAH5LHdg2DqCiSGur33ceAgk8RyD7FNE71sa8ty8CJjSd0CUB?purpose=inline',
        alt: 'Young person sitting at table having healthy breakfast'
      },
      {
        id: 'act_go_school',
        title: 'Go to school',
        sentence: 'I go to school.',
        icon: '🎒',
        imageUrl: 'https://images.openai.com/static-rsc-4/3l3kUF2Kix2yGboyI0h2-8xzfCoa7E-TSewozOPcKm-LHCl49WoSiSno0OrsXNPfgui-DNEMSbgDhRc204WniibMMkVqEVF1zhQojkmf1v6NxlvhyCsHRZH70M6MI3_hOLgKnuu3_O1XUiDhEVFyK2J5XOqqwsK6rL9afW-nBqZ9ELZda7y_pI5WnF9LTtKV?purpose=inline',
        alt: 'Student with backpack heading to school'
      },
      {
        id: 'act_study',
        title: 'Study',
        sentence: 'I study English.',
        icon: '📖',
        imageUrl: 'https://images.openai.com/static-rsc-4/krqXn5FM433BAZNmpZKxG7DeLHZOL0moxdckTmwGjnjl_9worj9cKPTTKqY6ZfZKdPtRjdLaoL2Hsuvbr1iiiO7M_FmZI7d5byoErZT5PwPdoPkkkK3ROvoaD-9ROWF37RQbP9Ea6Vf8Af3ThfQuR_0pJbIXJxb9KV-Exo5W4Sc?purpose=inline',
        alt: 'Student reviewing notes and studying textbook'
      },
      {
        id: 'act_have_lunch',
        title: 'Have lunch',
        sentence: 'I have lunch at 1 PM.',
        icon: '🥪',
        imageUrl: 'https://images.openai.com/static-rsc-4/NQMGSmdRTRWkncW4Ak2a679N0zVS5ln0R4-8QvEJhE82jNro8RrhL_fCZdtgjTwkdLrW2MOslgg2bD2qjMoKkG5UlfTu0xiCnITpmfbIkaohEpVGNVQdmwqZq_UXJmbIXQVMEExAdRqnTeNU8t-XHk5fN2jDcW7G1g1qJKTJUicj-y5DqSlNUbngKPmexD1K?purpose=inline',
        alt: 'Family sitting together enjoying midday lunch'
      },
      {
        id: 'act_play',
        title: 'Play',
        sentence: 'I play in the evening.',
        icon: '🏸',
        imageUrl: 'https://images.openai.com/static-rsc-4/vVFzOqL3dfqIZSQcT6nkz2wEMR8RFqa1uXC_CLvO0QGePk55ZTCzONgPHmtduY3cKRvkVxtcRlySS24ZubK4FXdNmYFUkUI1__d2zHYRW8r4pPeVmB6tJMI55kP6l431tV2nxw0hIeI8s7fPo-R8_PhRCvjQMD1v5SAvn8icELFnz17ahF77N0E-kB2pdBuf?purpose=inline',
        alt: 'People playing badminton outdoors in golden evening light'
      },
      {
        id: 'act_have_dinner',
        title: 'Have dinner',
        sentence: 'I have dinner at 8 PM.',
        icon: '🍽️',
        imageUrl: 'https://images.openai.com/static-rsc-4/ccF6WhTQmWDg7LPZ9hj8pFg6LCzj-Rn8EgfpLAPkUAqg9RUaU2UAdjRSJTuIfZ3OA25FERQKE78XQ0FfAS99Th99_82aMg749SKuVPI6IpSgUAO13_d_JRZO6oy4Rz57VeQ8HjJEtLe3yzDFhK8fm2ZpCk6w7dSnW9lRFgXTxr0?purpose=inline',
        alt: 'Table set for delicious evening dinner'
      },
      {
        id: 'act_read_book',
        title: 'Read a book',
        sentence: 'I read before bed.',
        icon: '📚',
        imageUrl: 'https://images.openai.com/static-rsc-4/_5jLqVQNr5pZcS8UeobS608wYnwXsHkaJJFyieQNWQ0qM2rzOTtj-qb2l-nW1MmgkYr3ZCZzVomsi0ORQUmjIKWUq-uCtFLy45xTkcbT0d0rTA4iGvK7vROuZsOY5MK9tnRia_ewHlF8fTrA1z9Jnkms6TzETk8oT441QLkKimo?purpose=inline',
        alt: 'Person reading a book comfortably before bed'
      },
      {
        id: 'act_go_sleep',
        title: 'Go to sleep',
        sentence: 'I go to sleep at 10 PM.',
        icon: '🛌',
        imageUrl: 'https://images.openai.com/static-rsc-4/0DzrUjyH1aSnW9uyq9guHwdS1fSu7GZlEGAHoWKneGm79ToCg7dfb__j5cdgb5CIXYfPn-v0Og83LsDggSkuw3_1Pap5RiidbaxJugCV7rJDnuGm28u6j8AaH258FsGxY6xW7WHuRZ7qnkb6Bkv0Aom7mvuvfb__3r87pl58WIg?purpose=inline',
        alt: 'Peaceful bedroom setup ready for a good night sleep'
      }
    ]
  },

  section2: {
    id: 'sec2_passage',
    title: '2. A Typical Daily Routine',
    instruction: 'Read the passage and notice how the activities are arranged in order.',
    passageTitle: 'My Daily Routine',
    passageText: "I wake up at 6 o'clock in the morning. First, I brush my teeth and wash my face. Then, I take a shower and get dressed. I have breakfast at 8 o'clock. After breakfast, I go to college and attend my classes. I have lunch in the afternoon. In the evening, I play games or go for a walk. I have dinner with my family. Before going to bed, I read a book. Finally, I go to sleep at 10 o'clock.",
    timeExpressionsTitle: 'Useful time expressions',
    timeExpressions: [
      { expression: 'In the morning', example: 'I exercise in the morning.' },
      { expression: 'At noon', example: 'I have lunch at noon.' },
      { expression: 'In the afternoon', example: 'I study in the afternoon.' },
      { expression: 'In the evening', example: 'I go for a walk in the evening.' },
      { expression: 'At night', example: 'I sleep at night.' },
      { expression: 'First', example: 'First, I wake up.' },
      { expression: 'Then', example: 'Then, I brush my teeth.' },
      { expression: 'After that', example: 'After that, I have breakfast.' },
      { expression: 'Finally', example: 'Finally, I go to bed.' }
    ]
  },

  section3: {
    id: 'sec3_morning_routine',
    title: '3. Morning Routine',
    subtitle: 'Specific step-by-step actions performed right after waking up.',
    activities: [
      {
        id: 'mr_turn_off_alarm',
        title: 'Turn off the alarm',
        sentence: 'I turn off my alarm.',
        icon: '🔕',
        imageUrl: 'https://images.openai.com/static-rsc-4/G0Cgx8A4gc-MuXfNLFnwHCTMe2wMm0JyiTdm8G29KTzzxJFshHhv3ED8u0C57iJtzI1VplqrRY0x-MrnBBdn72ACRUGKIroyPaSOsUSzlOkctOqk8IuZc5tI3hBcqh3-mzSkbhAqUkcYPW44d2UwtcugMzWbr0qsK9WfBWq56MROJNconhgqmUu2sL90HM97?purpose=inline',
        alt: 'Turning off bedside alarm clock in bedroom'
      },
      {
        id: 'mr_stretch',
        title: 'Stretch',
        sentence: 'I stretch my arms.',
        icon: '🙆',
        imageUrl: 'https://images.openai.com/static-rsc-4/qMEFwGLLqYUZz-YKRnv30kYt16HSR97Gu0GWtgq4sT21GLFscnb9_onvTI7C4e21KFdSP9GnYtAzhwH0kOkVOxzGbCNZaCwKyHrJresqX5PLAn3VgRWa474SEhTHmSieHkqC4aipusgY-9UxOsIyDl7Lk-Gg6ekmPa1PIW9hqll_qy5LI0PD8-ciLQjIm3Jt?purpose=inline',
        alt: 'Woman waking stretching in bed'
      },
      {
        id: 'mr_open_curtains',
        title: 'Open the curtains',
        sentence: 'I open the curtains.',
        icon: '🪟',
        imageUrl: 'https://images.openai.com/static-rsc-4/zOeD_YC8z78pduJllQfo18YPGraxgJYKeJ-op_q84lTEz4mOeE_hapAINcc8sUXWryUrGzwOTJJFPR1oGJI5faUpSLRHiuCuhnxIE_JPViV4qRBRD0oByt120pDXUDFvJ7dudIvulwEuh8p9DG1k4-V14IHPwSxamOaEcIZUJ0VUxbtN9VobM4Yxr6b2ug29?purpose=inline',
        alt: 'Opening the bedroom window curtains to let sunlight in'
      },
      {
        id: 'mr_make_bed',
        title: 'Make the bed',
        sentence: 'I make my bed.',
        icon: '🛏️',
        imageUrl: 'https://images.openai.com/static-rsc-4/_DAKX7Stkl1jOUqoXLjPlWjKj_0ACHZ2iHgxUB0nevqMVKZlqY-54MTAcHwo7Gqd3nr9IZiy3aDd_qdJf4rlg-Ht48olGeDujXizTMKsru5HQwkwUoWnX25zeO4Bsp86ZKvziTCZf-NAkd0uTnvC3TbYjHrr6gWbyPJWho0G0NQ?purpose=inline',
        alt: 'Making and neatly tidying the bed sheets'
      },
      {
        id: 'mr_comb_hair',
        title: 'Comb my hair',
        sentence: 'I comb my hair.',
        icon: '🪮',
        imageUrl: 'https://images.openai.com/static-rsc-4/tV9xVB5kRROZRevf8TiZ5BgZ9-xysUdzEEtMgw-KXDjFBEL5h3pZqaDTzN2wAKERIk2sG-2SGGgde0LsOOPBSOEizjSovMX5xpj5q66YpQtxSoV-k7WoMETl-Nhqdpid2Uj_dfgvuSeYvbWLM8NEkyPJFvJr0QqgUfey5Sp5IU0?purpose=inline',
        alt: 'Combing and styling hair in the mirror'
      },
      {
        id: 'mr_get_dressed',
        title: 'Get dressed',
        sentence: 'I get dressed.',
        icon: '👔',
        imageUrl: 'https://images.openai.com/static-rsc-4/RCvvhut-m3LEcQR5hywXZx9gc7zJ_XsaGj8YUV2A7DmJOK6NXJXH7xy8V-uLxCYSvo_Xlxevmny0mYetITT_YS29kCbDyvgC06G434fAgMy0MSj2oFe6e5ikkeKPXnHjrmV4Y7pAG8MxOlNNesShN_CWxbUA2wXMBU00r7KtbYnyWyQ2aJj9kVCh2y4KxNsB?purpose=inline',
        alt: 'Choosing clothes from wardrobe and getting dressed'
      }
    ]
  },

  section4: {
    id: 'sec4_writing_exercise',
    title: '4. Write Your Morning Routine',
    subtitle: 'Practice writing your personal morning routine in English (4–8 sentences). Use Simple Present tense and chronological connectors.',
    prompt: 'Describe what you do every morning from waking up until you leave for work or school. Focus on sequence connectors (First, Then, Next, After that, Finally) and daily habit verbs.',
    minWords: 30,
    maxWords: 150,
    recommendedSentences: 4,
    wordBank: [
      {
        category: 'Sequence Connectors',
        icon: '⏱️',
        items: ['First,', 'Then,', 'Next,', 'After that,', 'Later,', 'Finally,', 'Around 7:00 AM,', 'In the morning,']
      },
      {
        category: 'Morning Actions',
        icon: '⏰',
        items: ['wake up', 'turn off my alarm', 'stretch', 'make my bed', 'brush my teeth', 'wash my face', 'take a shower', 'comb my hair', 'get dressed', 'have breakfast', 'drink tea / coffee', 'pack my bag', 'leave for school / work']
      }
    ],
    sampleRoutine: "Every morning, I wake up at 6:30 AM when my alarm rings. First, I turn off the alarm and make my bed. Then, I brush my teeth and wash my face. Next, I take a warm shower and get dressed. After that, I have breakfast with my family and drink a cup of hot tea. Finally, I pack my bag and leave for college at 8:00 AM."
  }
};

export type RoutineTimePeriod = 'morning' | 'afternoon' | 'evening' | 'night';

export interface RoutinePresetData {
  id: RoutineTimePeriod;
  label: string;
  emoji: string;
  title: string;
  subtitle: string;
  prompt: string;
  placeholder: string;
  sampleRoutine: string;
  wordBank: {
    category: string;
    icon: string;
    items: string[];
  }[];
}

export const ROUTINE_PRESETS: Record<RoutineTimePeriod, RoutinePresetData> = {
  morning: {
    id: 'morning',
    label: 'Morning',
    emoji: '🌅',
    title: '4. Write Your Morning Routine',
    subtitle: 'Practice writing your personal morning routine in English (4–8 sentences). Use Simple Present tense and chronological connectors.',
    prompt: 'Describe what you do every morning from waking up until you leave for work or school. Focus on sequence connectors (First, Then, Next, After that, Finally) and daily habit verbs.',
    placeholder: 'Every morning, I wake up at 6:30 AM... First, I... Then, I... After that, I... Finally, I...',
    sampleRoutine: 'Every morning, I wake up at 6:30 AM when my alarm rings. First, I turn off the alarm and make my bed. Then, I brush my teeth and wash my face. Next, I take a warm shower and get dressed. After that, I have breakfast with my family and drink a cup of hot tea. Finally, I pack my bag and leave for college at 8:00 AM.',
    wordBank: [
      {
        category: 'Sequence Connectors',
        icon: '⏱️',
        items: ['First,', 'Then,', 'Next,', 'After that,', 'Later,', 'Finally,', 'Around 7:00 AM,', 'In the morning,']
      },
      {
        category: 'Morning Actions',
        icon: '⏰',
        items: ['wake up', 'turn off my alarm', 'stretch', 'make my bed', 'brush my teeth', 'wash my face', 'take a shower', 'comb my hair', 'get dressed', 'have breakfast', 'drink tea / coffee', 'pack my bag', 'leave for school / work']
      }
    ]
  },
  afternoon: {
    id: 'afternoon',
    label: 'Afternoon',
    emoji: '☀️',
    title: '4. Write Your Afternoon Routine',
    subtitle: 'Practice writing your typical afternoon routine in English (4–8 sentences). Describe lunchtime, studies, work, and afternoon habits.',
    prompt: 'Describe what you usually do in the afternoon from lunchtime until late afternoon. Mention where you eat, what you work on or study, and how you spend afternoon breaks.',
    placeholder: 'In the afternoon, I take a lunch break around 1:00 PM... First, I... After lunch, I... Then, I... Around 4:30 PM, I...',
    sampleRoutine: 'In the afternoon, I take a break for lunch around 1:00 PM. First, I wash my hands and eat a nutritious meal with rice, vegetables, and curd. After lunch, I drink fresh water and chat with my friends for fifteen minutes. Then, I attend my afternoon classes and review my notes. Around 4:30 PM, I finish my laboratory work, pack my books, and start heading home.',
    wordBank: [
      {
        category: 'Sequence Connectors',
        icon: '⏱️',
        items: ['At 1:00 PM,', 'After lunch,', 'Then,', 'Next,', 'Around 3:30 PM,', 'In the afternoon,', 'Later,', 'Finally,']
      },
      {
        category: 'Afternoon Actions',
        icon: '🥪',
        items: ['eat lunch', 'drink water', 'chat with friends', 'attend afternoon classes', 'work on projects', 'take a short break', 'review lecture notes', 'drink afternoon tea', 'complete practicals', 'pack my books', 'leave for home']
      }
    ]
  },
  evening: {
    id: 'evening',
    label: 'Evening',
    emoji: '🌇',
    title: '4. Write Your Evening Routine',
    subtitle: 'Practice writing your evening routine in English (4–8 sentences). Describe arriving home, exercising, family time, and evening hobbies.',
    prompt: 'Describe what you do in the evening after returning from work or school. Focus on how you freshen up, exercise, spend time with family, or do homework.',
    placeholder: 'In the evening, I return home around 5:30 PM... First, I... Then, I... After evening tea, I... Later, I...',
    sampleRoutine: 'In the evening, I reach home around 5:30 PM. First, I change into comfortable clothes and wash my face. Then, I enjoy a cup of hot tea and snacks with my family while discussing our day. Next, I go to the park for a 30-minute jog or play badminton with my friends. Later, I study English and complete my college homework before dinner time.',
    wordBank: [
      {
        category: 'Sequence Connectors',
        icon: '⏱️',
        items: ['Around 5:30 PM,', 'First,', 'Then,', 'After returning home,', 'Later in the evening,', 'Next,', 'Before dinner,', 'Finally,']
      },
      {
        category: 'Evening Actions',
        icon: '🌆',
        items: ['reach home', 'change into casual clothes', 'wash hands and face', 'have evening tea and snacks', 'go for a jog / walk', 'play sports', 'help parents', 'finish homework', 'study English', 'talk with family', 'listen to music']
      }
    ]
  },
  night: {
    id: 'night',
    label: 'Night',
    emoji: '🌙',
    title: '4. Write Your Night Routine',
    subtitle: 'Practice writing your night / bedtime routine in English (4–8 sentences). Describe dinner, winding down, and preparing for sleep.',
    prompt: 'Describe your nighttime routine before going to sleep. Include dinner with family, relaxing activities, setting alarms, and bedtime.',
    placeholder: 'At night, my family and I have dinner around 8:30 PM... First, we... After dinner, I... Then, before sleeping, I... Finally, at 10:30 PM, I...',
    sampleRoutine: 'At night, my family gathers to have dinner together at 8:30 PM. First, we enjoy a warm meal and discuss the highlights of our day. After dinner, I help clean the table and wash the dishes. Then, I set my alarm for 6:30 AM and brush my teeth. Finally, I read an interesting book for twenty minutes in bed and turn off the lights to sleep around 10:30 PM.',
    wordBank: [
      {
        category: 'Sequence Connectors',
        icon: '⏱️',
        items: ['Around 8:30 PM,', 'After dinner,', 'Then,', 'Before going to bed,', 'Around 10:00 PM,', 'Later at night,', 'Finally,', 'At bedtime,']
      },
      {
        category: 'Night Actions',
        icon: '🛏️',
        items: ['have dinner', 'eat with family', 'clean the table', 'wash dishes', 'pack bag for tomorrow', 'set the alarm', 'brush teeth', 'charge phone', 'read a book', 'turn off the lights', 'go to sleep']
      }
    ]
  }
};

export interface MorningRoutineCheckResult {
  isRoutine: boolean;
  verdict: string;
  confidenceScore: number;
  detectedActivities: string[];
  detectedTimeExpressions: string[];
  reason: string;
}

const ROUTINE_ACTIVITY_MATCHERS: { label: string; pattern: RegExp }[] = [
  { label: 'wake up / get up', pattern: /\b(wake|wakes|woke|get|gets|got)\s+up\b/i },
  { label: 'turn off alarm / alarm', pattern: /\b(alarm|turn off the alarm|turn off my alarm)\b/i },
  { label: 'stretch', pattern: /\bstretch(?:es)?\b/i },
  { label: 'make my bed', pattern: /\bmake(?:s)?\s+(?:my|the)\s+bed\b/i },
  { label: 'brush teeth', pattern: /\b(brush(?:es)?|teeth|tooth)\b/i },
  { label: 'wash face', pattern: /\b(wash(?:es)?|face|freshen\s+up|fresh\s+up)\b/i },
  { label: 'take a bath / shower', pattern: /\b(bath|bathe|bathes|shower(?:s)?)\b/i },
  { label: 'comb hair', pattern: /\b(comb(?:s)?|hair)\b/i },
  { label: 'get dressed / ready', pattern: /\b(dress(?:ed|es)?|get\s+ready|gets\s+ready|uniform|clothes)\b/i },
  { label: 'prayer / meditation / yoga', pattern: /\b(pray(?:s)?|prayer|meditat(?:e|es|ion)|yoga)\b/i },
  { label: 'exercise / walk / jog', pattern: /\b(exercis(?:e|es)|workout|jog(?:s|ging)?|morning\s+walk|walk(?:s)?|sports|badminton)\b/i },
  { label: 'eat meal / breakfast / lunch / dinner', pattern: /\b(breakfast|lunch|dinner|eat(?:s)?|meal|toast|bread|paratha|cereal|eggs?|rice|snacks?|food)\b/i },
  { label: 'drink tea / coffee / milk / water', pattern: /\b(drink(?:s)?|tea|coffee|milk|water|juice)\b/i },
  { label: 'pack bag / prepare notes', pattern: /\b(pack(?:s)?|bag|notebook|books|notes)\b/i },
  { label: 'go to / return from school / college / work', pattern: /\b(school|college|office|work|class(?:es)?|stud(?:y|ies)|homework|commute|bus|home|heading\s+home|reach\s+home|return\s+home)\b/i },
  { label: 'read book / newspaper', pattern: /\b(newspaper|read(?:s)?|book)\b/i },
  { label: 'family time / chat / friends', pattern: /\b(family|parents|friends?|chat(?:s)?|discuss(?:es)?|talk(?:s)?)\b/i },
  { label: 'clean / wash dishes', pattern: /\b(clean(?:s)?|wash\s+dishes|dishes|table)\b/i },
  { label: 'go to sleep / bed', pattern: /\b(sleep(?:s)?|bedtime|go(?:es)?\s+to\s+bed|turn\s+off\s+the\s+lights?)\b/i },
];

const ROUTINE_TIME_MATCHERS: { label: string; pattern: RegExp }[] = [
  { label: 'morning', pattern: /\bmorning\b/i },
  { label: 'daily / every day', pattern: /\b(daily|every\s*day|everyday|each\s+day|every\s+morning|routine|schedule)\b/i },
  { label: 'specific clock time', pattern: /\b([1-9]|1[0-2])(:[0-5]\d)?\s*(?:am|pm|a\.m\.|p\.m\.|o'?clock)\b|\bat\s+([1-9]|1[0-2])\b/i },
  { label: 'frequency word', pattern: /\b(always|usually|often|normally|regularly|early)\b/i },
  { label: 'afternoon / evening / night', pattern: /\b(noon|afternoon|evening|night|bedtime)\b/i },
];

/**
 * Validates whether a student's written text actually describes a daily routine (morning, afternoon, evening, or night)
 * rather than unrelated text or gibberish.
 */
export function evaluateMorningRoutineSubmission(
  rawText: string,
  correctedText?: string,
  routinePeriod: RoutineTimePeriod = 'morning'
): MorningRoutineCheckResult {
  const periodLabel = ROUTINE_PRESETS[routinePeriod]?.label || 'Daily';
  const combinedText = `${rawText}\n${correctedText ?? ''}`.toLowerCase();
  const tokens = rawText
    .toLowerCase()
    .replace(/[^a-z\s']/g, ' ')
    .split(/\s+/)
    .filter(Boolean);

  if (tokens.length < 4) {
    return {
      isRoutine: false,
      verdict: 'Not a Routine',
      confidenceScore: 0,
      detectedActivities: [],
      detectedTimeExpressions: [],
      reason: `Submission is too short to describe a ${periodLabel.toLowerCase()} routine (write at least 4+ sentences).`,
    };
  }

  // Detect gibberish (lack of vowels in words or excessive repeated tokens)
  const vowelWords = tokens.filter((t) => /[aeiouy]/.test(t)).length;
  const uniqueRatio = new Set(tokens).size / tokens.length;
  const looksLikeGibberish =
    vowelWords / tokens.length < 0.65 || (tokens.length >= 8 && uniqueRatio < 0.25);

  if (looksLikeGibberish) {
    return {
      isRoutine: false,
      verdict: 'Not a Routine',
      confidenceScore: 0,
      detectedActivities: [],
      detectedTimeExpressions: [],
      reason: 'Submitted text contains invalid/repetitive gibberish instead of meaningful English routine sentences.',
    };
  }

  const detectedActivities = ROUTINE_ACTIVITY_MATCHERS
    .filter((m) => m.pattern.test(combinedText))
    .map((m) => m.label);

  const detectedTimeExpressions = ROUTINE_TIME_MATCHERS
    .filter((m) => m.pattern.test(combinedText))
    .map((m) => m.label);

  // Core routine anchor check across morning, afternoon, evening, and night actions
  const hasCoreAnchor = /\b(wake|wakes|woke|get\s+up|alarm|brush|teeth|bath|bathe|shower|breakfast|lunch|dinner|evening|afternoon|night|bed|sleep|morning|routine|daily|every\s*day|everyday|food|meal|home|college|school|work|exercise|book|table|tea|snack)\b/i.test(
    combinedText
  );

  const isRoutine =
    (detectedActivities.length >= 2 && hasCoreAnchor) ||
    (detectedActivities.length >= 3) ||
    (detectedActivities.length >= 1 && detectedTimeExpressions.length >= 2 && hasCoreAnchor);

  const confidenceScore = isRoutine
    ? Math.min(100, 45 + detectedActivities.length * 10 + detectedTimeExpressions.length * 8)
    : Math.min(35, detectedActivities.length * 10 + detectedTimeExpressions.length * 5);

  const reason = isRoutine
    ? `Verified ${periodLabel.toLowerCase()} routine containing ${detectedActivities.length} routine activity group(s) and ${detectedTimeExpressions.length} time/frequency cue(s).`
    : `Off-topic or missing routine details: could not find clear ${periodLabel.toLowerCase()} routine actions and time expressions.`;

  return {
    isRoutine,
    verdict: isRoutine ? `Verified ${periodLabel} Routine` : 'Not a Routine',
    confidenceScore,
    detectedActivities,
    detectedTimeExpressions,
    reason,
  };
}

