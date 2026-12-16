export interface VocabQuestion {
  id: number;
  type: 'antonym' | 'synonym' | 'definition' | string;
  word: string;
  instruction: string;
  options: string[];
  correctAnswer: string;
  difficulty: 'Easy' | 'Medium' | 'Harder' | string;
  points: number;
  relationText?: string;
}

export const VOCABULARY_QUESTION_BANK: VocabQuestion[] = [
  {
    "id": 1,
    "type": "antonym",
    "word": "ancient",
    "instruction": "Click the best antonym (opposite) for",
    "options": [
      "antique",
      "modern",
      "historic",
      "elderly"
    ],
    "correctAnswer": "modern",
    "difficulty": "Easy",
    "points": 100
  },
  {
    "id": 2,
    "type": "antonym",
    "word": "bright",
    "instruction": "Click the best antonym (opposite) for",
    "options": [
      "vivid",
      "shining",
      "radiant",
      "dim"
    ],
    "correctAnswer": "dim",
    "difficulty": "Easy",
    "points": 100
  },
  {
    "id": 3,
    "type": "antonym",
    "word": "bold",
    "instruction": "Click the best antonym (opposite) for",
    "options": [
      "daring",
      "timid",
      "fearless",
      "brave"
    ],
    "correctAnswer": "timid",
    "difficulty": "Easy",
    "points": 100
  },
  {
    "id": 4,
    "type": "antonym",
    "word": "calm",
    "instruction": "Click the best antonym (opposite) for",
    "options": [
      "serene",
      "quiet",
      "stormy",
      "peaceful"
    ],
    "correctAnswer": "stormy",
    "difficulty": "Easy",
    "points": 100
  },
  {
    "id": 5,
    "type": "antonym",
    "word": "cheap",
    "instruction": "Click the best antonym (opposite) for",
    "options": [
      "expensive",
      "low",
      "economical",
      "modest"
    ],
    "correctAnswer": "expensive",
    "difficulty": "Easy",
    "points": 100
  },
  {
    "id": 6,
    "type": "antonym",
    "word": "cruel",
    "instruction": "Click the best antonym (opposite) for",
    "options": [
      "harsh",
      "brutal",
      "mean",
      "kind"
    ],
    "correctAnswer": "kind",
    "difficulty": "Easy",
    "points": 100
  },
  {
    "id": 7,
    "type": "antonym",
    "word": "danger",
    "instruction": "Click the best antonym (opposite) for",
    "options": [
      "hazard",
      "peril",
      "risk",
      "safety"
    ],
    "correctAnswer": "safety",
    "difficulty": "Easy",
    "points": 100
  },
  {
    "id": 8,
    "type": "antonym",
    "word": "dry",
    "instruction": "Click the best antonym (opposite) for",
    "options": [
      "dehydrated",
      "arid",
      "parched",
      "wet"
    ],
    "correctAnswer": "wet",
    "difficulty": "Easy",
    "points": 100
  },
  {
    "id": 9,
    "type": "antonym",
    "word": "early",
    "instruction": "Click the best antonym (opposite) for",
    "options": [
      "initial",
      "soon",
      "prompt",
      "late"
    ],
    "correctAnswer": "late",
    "difficulty": "Easy",
    "points": 100
  },
  {
    "id": 10,
    "type": "antonym",
    "word": "empty",
    "instruction": "Click the best antonym (opposite) for",
    "options": [
      "blank",
      "vacant",
      "full",
      "hollow"
    ],
    "correctAnswer": "full",
    "difficulty": "Easy",
    "points": 100
  },
  {
    "id": 11,
    "type": "antonym",
    "word": "fresh",
    "instruction": "Click the best antonym (opposite) for",
    "options": [
      "crisp",
      "stale",
      "pure",
      "new"
    ],
    "correctAnswer": "stale",
    "difficulty": "Easy",
    "points": 100
  },
  {
    "id": 12,
    "type": "antonym",
    "word": "gentle",
    "instruction": "Click the best antonym (opposite) for",
    "options": [
      "soft",
      "peaceful",
      "rough",
      "mild"
    ],
    "correctAnswer": "rough",
    "difficulty": "Easy",
    "points": 100
  },
  {
    "id": 13,
    "type": "antonym",
    "word": "heavy",
    "instruction": "Click the best antonym (opposite) for",
    "options": [
      "weighty",
      "light",
      "bulky",
      "dense"
    ],
    "correctAnswer": "light",
    "difficulty": "Easy",
    "points": 100
  },
  {
    "id": 14,
    "type": "antonym",
    "word": "huge",
    "instruction": "Click the best antonym (opposite) for",
    "options": [
      "giant",
      "vast",
      "massive",
      "tiny"
    ],
    "correctAnswer": "tiny",
    "difficulty": "Easy",
    "points": 100
  },
  {
    "id": 15,
    "type": "antonym",
    "word": "loose",
    "instruction": "Click the best antonym (opposite) for",
    "options": [
      "tight",
      "slack",
      "baggy",
      "free"
    ],
    "correctAnswer": "tight",
    "difficulty": "Easy",
    "points": 100
  },
  {
    "id": 16,
    "type": "antonym",
    "word": "loud",
    "instruction": "Click the best antonym (opposite) for",
    "options": [
      "boisterous",
      "shrill",
      "noisy",
      "quiet"
    ],
    "correctAnswer": "quiet",
    "difficulty": "Easy",
    "points": 100
  },
  {
    "id": 17,
    "type": "antonym",
    "word": "narrow",
    "instruction": "Click the best antonym (opposite) for",
    "options": [
      "thin",
      "tight",
      "slender",
      "wide"
    ],
    "correctAnswer": "wide",
    "difficulty": "Easy",
    "points": 100
  },
  {
    "id": 18,
    "type": "antonym",
    "word": "neat",
    "instruction": "Click the best antonym (opposite) for",
    "options": [
      "clean",
      "messy",
      "orderly",
      "tidy"
    ],
    "correctAnswer": "messy",
    "difficulty": "Easy",
    "points": 100
  },
  {
    "id": 19,
    "type": "antonym",
    "word": "proud",
    "instruction": "Click the best antonym (opposite) for",
    "options": [
      "haughty",
      "humble",
      "pleased",
      "lofty"
    ],
    "correctAnswer": "humble",
    "difficulty": "Easy",
    "points": 100
  },
  {
    "id": 20,
    "type": "antonym",
    "word": "rapid",
    "instruction": "Click the best antonym (opposite) for",
    "options": [
      "slow",
      "swift",
      "quick",
      "fast"
    ],
    "correctAnswer": "slow",
    "difficulty": "Easy",
    "points": 100
  },
  {
    "id": 21,
    "type": "antonym",
    "word": "rough",
    "instruction": "Click the best antonym (opposite) for",
    "options": [
      "rugged",
      "harsh",
      "smooth",
      "coarse"
    ],
    "correctAnswer": "smooth",
    "difficulty": "Easy",
    "points": 100
  },
  {
    "id": 22,
    "type": "antonym",
    "word": "safe",
    "instruction": "Click the best antonym (opposite) for",
    "options": [
      "secure",
      "hazardous",
      "sound",
      "guarded"
    ],
    "correctAnswer": "hazardous",
    "difficulty": "Easy",
    "points": 100
  },
  {
    "id": 23,
    "type": "antonym",
    "word": "sharp",
    "instruction": "Click the best antonym (opposite) for",
    "options": [
      "acute",
      "keen",
      "blunt",
      "pointed"
    ],
    "correctAnswer": "blunt",
    "difficulty": "Easy",
    "points": 100
  },
  {
    "id": 24,
    "type": "antonym",
    "word": "simple",
    "instruction": "Click the best antonym (opposite) for",
    "options": [
      "easy",
      "complex",
      "plain",
      "basic"
    ],
    "correctAnswer": "complex",
    "difficulty": "Easy",
    "points": 100
  },
  {
    "id": 25,
    "type": "antonym",
    "word": "strong",
    "instruction": "Click the best antonym (opposite) for",
    "options": [
      "tough",
      "weak",
      "sturdy",
      "firm"
    ],
    "correctAnswer": "weak",
    "difficulty": "Easy",
    "points": 100
  },
  {
    "id": 26,
    "type": "antonym",
    "word": "sweet",
    "instruction": "Click the best antonym (opposite) for",
    "options": [
      "pleasant",
      "bitter",
      "sugary",
      "mild"
    ],
    "correctAnswer": "bitter",
    "difficulty": "Easy",
    "points": 100
  },
  {
    "id": 27,
    "type": "antonym",
    "word": "true",
    "instruction": "Click the best antonym (opposite) for",
    "options": [
      "genuine",
      "false",
      "accurate",
      "correct"
    ],
    "correctAnswer": "false",
    "difficulty": "Easy",
    "points": 100
  },
  {
    "id": 28,
    "type": "antonym",
    "word": "victory",
    "instruction": "Click the best antonym (opposite) for",
    "options": [
      "triumph",
      "win",
      "defeat",
      "success"
    ],
    "correctAnswer": "defeat",
    "difficulty": "Easy",
    "points": 100
  },
  {
    "id": 29,
    "type": "antonym",
    "word": "warm",
    "instruction": "Click the best antonym (opposite) for",
    "options": [
      "mild",
      "heated",
      "cozy",
      "chilly"
    ],
    "correctAnswer": "chilly",
    "difficulty": "Easy",
    "points": 100
  },
  {
    "id": 30,
    "type": "antonym",
    "word": "wild",
    "instruction": "Click the best antonym (opposite) for",
    "options": [
      "untamed",
      "fierce",
      "feral",
      "tame"
    ],
    "correctAnswer": "tame",
    "difficulty": "Easy",
    "points": 100
  },
  {
    "id": 31,
    "type": "antonym",
    "word": "young",
    "instruction": "Click the best antonym (opposite) for",
    "options": [
      "youthful",
      "junior",
      "new",
      "elderly"
    ],
    "correctAnswer": "elderly",
    "difficulty": "Easy",
    "points": 100
  },
  {
    "id": 32,
    "type": "antonym",
    "word": "peace",
    "instruction": "Click the best antonym (opposite) for",
    "options": [
      "conflict",
      "harmony",
      "truce",
      "calm"
    ],
    "correctAnswer": "conflict",
    "difficulty": "Easy",
    "points": 100
  },
  {
    "id": 33,
    "type": "antonym",
    "word": "joy",
    "instruction": "Click the best antonym (opposite) for",
    "options": [
      "delight",
      "bliss",
      "sorrow",
      "cheer"
    ],
    "correctAnswer": "sorrow",
    "difficulty": "Easy",
    "points": 100
  },
  {
    "id": 34,
    "type": "antonym",
    "word": "praise",
    "instruction": "Click the best antonym (opposite) for",
    "options": [
      "honor",
      "acclaim",
      "criticism",
      "compliment"
    ],
    "correctAnswer": "criticism",
    "difficulty": "Easy",
    "points": 100
  },
  {
    "id": 35,
    "type": "antonym",
    "word": "friend",
    "instruction": "Click the best antonym (opposite) for",
    "options": [
      "enemy",
      "companion",
      "pal",
      "ally"
    ],
    "correctAnswer": "enemy",
    "difficulty": "Easy",
    "points": 100
  },
  {
    "id": 36,
    "type": "synonym",
    "word": "begin",
    "instruction": "Click the best synonym for",
    "options": [
      "close",
      "halt",
      "commence",
      "finish"
    ],
    "correctAnswer": "commence",
    "difficulty": "Easy",
    "points": 100
  },
  {
    "id": 37,
    "type": "synonym",
    "word": "smart",
    "instruction": "Click the best synonym for",
    "options": [
      "slow",
      "silly",
      "clever",
      "dull"
    ],
    "correctAnswer": "clever",
    "difficulty": "Easy",
    "points": 100
  },
  {
    "id": 38,
    "type": "synonym",
    "word": "happy",
    "instruction": "Click the best synonym for",
    "options": [
      "sad",
      "tearful",
      "gloomy",
      "cheerful"
    ],
    "correctAnswer": "cheerful",
    "difficulty": "Easy",
    "points": 100
  },
  {
    "id": 39,
    "type": "synonym",
    "word": "fast",
    "instruction": "Click the best synonym for",
    "options": [
      "creeping",
      "slow",
      "swift",
      "sluggish"
    ],
    "correctAnswer": "swift",
    "difficulty": "Easy",
    "points": 100
  },
  {
    "id": 40,
    "type": "synonym",
    "word": "huge",
    "instruction": "Click the best synonym for",
    "options": [
      "immense",
      "miniature",
      "petty",
      "tiny"
    ],
    "correctAnswer": "immense",
    "difficulty": "Easy",
    "points": 100
  },
  {
    "id": 41,
    "type": "synonym",
    "word": "small",
    "instruction": "Click the best synonym for",
    "options": [
      "giant",
      "minute",
      "broad",
      "colossal"
    ],
    "correctAnswer": "minute",
    "difficulty": "Easy",
    "points": 100
  },
  {
    "id": 42,
    "type": "synonym",
    "word": "correct",
    "instruction": "Click the best synonym for",
    "options": [
      "faulty",
      "wrong",
      "accurate",
      "erroneous"
    ],
    "correctAnswer": "accurate",
    "difficulty": "Easy",
    "points": 100
  },
  {
    "id": 43,
    "type": "synonym",
    "word": "calm",
    "instruction": "Click the best synonym for",
    "options": [
      "serene",
      "turbulent",
      "frantic",
      "wild"
    ],
    "correctAnswer": "serene",
    "difficulty": "Easy",
    "points": 100
  },
  {
    "id": 44,
    "type": "synonym",
    "word": "brave",
    "instruction": "Click the best synonym for",
    "options": [
      "courageous",
      "fearful",
      "timid",
      "cowardly"
    ],
    "correctAnswer": "courageous",
    "difficulty": "Easy",
    "points": 100
  },
  {
    "id": 45,
    "type": "synonym",
    "word": "quiet",
    "instruction": "Click the best synonym for",
    "options": [
      "loud",
      "silent",
      "boisterous",
      "deafening"
    ],
    "correctAnswer": "silent",
    "difficulty": "Easy",
    "points": 100
  },
  {
    "id": 46,
    "type": "synonym",
    "word": "clean",
    "instruction": "Click the best synonym for",
    "options": [
      "filthy",
      "grimy",
      "spotless",
      "soiled"
    ],
    "correctAnswer": "spotless",
    "difficulty": "Easy",
    "points": 100
  },
  {
    "id": 47,
    "type": "synonym",
    "word": "tired",
    "instruction": "Click the best synonym for",
    "options": [
      "lively",
      "energetic",
      "exhausted",
      "refreshed"
    ],
    "correctAnswer": "exhausted",
    "difficulty": "Easy",
    "points": 100
  },
  {
    "id": 48,
    "type": "synonym",
    "word": "rich",
    "instruction": "Click the best synonym for",
    "options": [
      "poor",
      "destitute",
      "impoverished",
      "wealthy"
    ],
    "correctAnswer": "wealthy",
    "difficulty": "Easy",
    "points": 100
  },
  {
    "id": 49,
    "type": "synonym",
    "word": "hard",
    "instruction": "Click the best synonym for",
    "options": [
      "facile",
      "difficult",
      "simple",
      "effortless"
    ],
    "correctAnswer": "difficult",
    "difficulty": "Easy",
    "points": 100
  },
  {
    "id": 50,
    "type": "synonym",
    "word": "afraid",
    "instruction": "Click the best synonym for",
    "options": [
      "valiant",
      "undaunted",
      "bold",
      "fearful"
    ],
    "correctAnswer": "fearful",
    "difficulty": "Easy",
    "points": 100
  },
  {
    "id": 51,
    "type": "synonym",
    "word": "help",
    "instruction": "Click the best synonym for",
    "options": [
      "hamper",
      "assist",
      "impede",
      "obstruct"
    ],
    "correctAnswer": "assist",
    "difficulty": "Easy",
    "points": 100
  },
  {
    "id": 52,
    "type": "synonym",
    "word": "shout",
    "instruction": "Click the best synonym for",
    "options": [
      "mutter",
      "whisper",
      "yell",
      "murmur"
    ],
    "correctAnswer": "yell",
    "difficulty": "Easy",
    "points": 100
  },
  {
    "id": 53,
    "type": "synonym",
    "word": "angry",
    "instruction": "Click the best synonym for",
    "options": [
      "pleased",
      "placid",
      "furious",
      "composed"
    ],
    "correctAnswer": "furious",
    "difficulty": "Easy",
    "points": 100
  },
  {
    "id": 54,
    "type": "synonym",
    "word": "glad",
    "instruction": "Click the best synonym for",
    "options": [
      "grim",
      "delighted",
      "doleful",
      "mournful"
    ],
    "correctAnswer": "delighted",
    "difficulty": "Easy",
    "points": 100
  },
  {
    "id": 55,
    "type": "synonym",
    "word": "start",
    "instruction": "Click the best synonym for",
    "options": [
      "conclude",
      "cease",
      "initiate",
      "terminate"
    ],
    "correctAnswer": "initiate",
    "difficulty": "Easy",
    "points": 100
  },
  {
    "id": 56,
    "type": "synonym",
    "word": "neat",
    "instruction": "Click the best synonym for",
    "options": [
      "orderly",
      "cluttered",
      "chaotic",
      "untidy"
    ],
    "correctAnswer": "orderly",
    "difficulty": "Easy",
    "points": 100
  },
  {
    "id": 57,
    "type": "synonym",
    "word": "show",
    "instruction": "Click the best synonym for",
    "options": [
      "conceal",
      "hide",
      "disguise",
      "display"
    ],
    "correctAnswer": "display",
    "difficulty": "Easy",
    "points": 100
  },
  {
    "id": 58,
    "type": "synonym",
    "word": "choose",
    "instruction": "Click the best synonym for",
    "options": [
      "reject",
      "select",
      "refuse",
      "dismiss"
    ],
    "correctAnswer": "select",
    "difficulty": "Easy",
    "points": 100
  },
  {
    "id": 59,
    "type": "synonym",
    "word": "gather",
    "instruction": "Click the best synonym for",
    "options": [
      "scatter",
      "collect",
      "distribute",
      "disperse"
    ],
    "correctAnswer": "collect",
    "difficulty": "Easy",
    "points": 100
  },
  {
    "id": 60,
    "type": "synonym",
    "word": "true",
    "instruction": "Click the best synonym for",
    "options": [
      "genuine",
      "counterfeit",
      "spurious",
      "fake"
    ],
    "correctAnswer": "genuine",
    "difficulty": "Easy",
    "points": 100
  },
  {
    "id": 61,
    "type": "synonym",
    "word": "fair",
    "instruction": "Click the best synonym for",
    "options": [
      "biased",
      "just",
      "prejudiced",
      "unfair"
    ],
    "correctAnswer": "just",
    "difficulty": "Easy",
    "points": 100
  },
  {
    "id": 62,
    "type": "synonym",
    "word": "foolish",
    "instruction": "Click the best synonym for",
    "options": [
      "silly",
      "wise",
      "sensible",
      "astute"
    ],
    "correctAnswer": "silly",
    "difficulty": "Easy",
    "points": 100
  },
  {
    "id": 63,
    "type": "synonym",
    "word": "glad",
    "instruction": "Click the best synonym for",
    "options": [
      "upset",
      "gloomy",
      "discontent",
      "content"
    ],
    "correctAnswer": "content",
    "difficulty": "Easy",
    "points": 100
  },
  {
    "id": 64,
    "type": "synonym",
    "word": "simple",
    "instruction": "Click the best synonym for",
    "options": [
      "uncomplicated",
      "complex",
      "elaborate",
      "intricate"
    ],
    "correctAnswer": "uncomplicated",
    "difficulty": "Easy",
    "points": 100
  },
  {
    "id": 65,
    "type": "synonym",
    "word": "shine",
    "instruction": "Click the best synonym for",
    "options": [
      "tarnish",
      "darken",
      "fade",
      "glisten"
    ],
    "correctAnswer": "glisten",
    "difficulty": "Easy",
    "points": 100
  },
  {
    "id": 66,
    "type": "antonym",
    "word": "abundant",
    "instruction": "Click the best antonym (opposite) for",
    "options": [
      "copious",
      "scarce",
      "ample",
      "plentiful"
    ],
    "correctAnswer": "scarce",
    "difficulty": "Medium",
    "points": 120
  },
  {
    "id": 67,
    "type": "antonym",
    "word": "admit",
    "instruction": "Click the best antonym (opposite) for",
    "options": [
      "deny",
      "concede",
      "confess",
      "acknowledge"
    ],
    "correctAnswer": "deny",
    "difficulty": "Medium",
    "points": 120
  },
  {
    "id": 68,
    "type": "antonym",
    "word": "advance",
    "instruction": "Click the best antonym (opposite) for",
    "options": [
      "proceed",
      "retreat",
      "forward",
      "progress"
    ],
    "correctAnswer": "retreat",
    "difficulty": "Medium",
    "points": 120
  },
  {
    "id": 69,
    "type": "antonym",
    "word": "apparent",
    "instruction": "Click the best antonym (opposite) for",
    "options": [
      "obvious",
      "evident",
      "hidden",
      "manifest"
    ],
    "correctAnswer": "hidden",
    "difficulty": "Medium",
    "points": 120
  },
  {
    "id": 70,
    "type": "antonym",
    "word": "artificial",
    "instruction": "Click the best antonym (opposite) for",
    "options": [
      "manufactured",
      "feigned",
      "natural",
      "synthetic"
    ],
    "correctAnswer": "natural",
    "difficulty": "Medium",
    "points": 120
  },
  {
    "id": 71,
    "type": "antonym",
    "word": "attach",
    "instruction": "Click the best antonym (opposite) for",
    "options": [
      "fasten",
      "bind",
      "connect",
      "detach"
    ],
    "correctAnswer": "detach",
    "difficulty": "Medium",
    "points": 120
  },
  {
    "id": 72,
    "type": "antonym",
    "word": "attract",
    "instruction": "Click the best antonym (opposite) for",
    "options": [
      "draw",
      "repel",
      "allure",
      "entice"
    ],
    "correctAnswer": "repel",
    "difficulty": "Medium",
    "points": 120
  },
  {
    "id": 73,
    "type": "antonym",
    "word": "benefit",
    "instruction": "Click the best antonym (opposite) for",
    "options": [
      "advantage",
      "boon",
      "detriment",
      "gain"
    ],
    "correctAnswer": "detriment",
    "difficulty": "Medium",
    "points": 120
  },
  {
    "id": 74,
    "type": "antonym",
    "word": "cautious",
    "instruction": "Click the best antonym (opposite) for",
    "options": [
      "reckless",
      "heedful",
      "wary",
      "careful"
    ],
    "correctAnswer": "reckless",
    "difficulty": "Medium",
    "points": 120
  },
  {
    "id": 75,
    "type": "antonym",
    "word": "combine",
    "instruction": "Click the best antonym (opposite) for",
    "options": [
      "separate",
      "blend",
      "merge",
      "unite"
    ],
    "correctAnswer": "separate",
    "difficulty": "Medium",
    "points": 120
  },
  {
    "id": 76,
    "type": "antonym",
    "word": "conceal",
    "instruction": "Click the best antonym (opposite) for",
    "options": [
      "reveal",
      "mask",
      "disguise",
      "hide"
    ],
    "correctAnswer": "reveal",
    "difficulty": "Medium",
    "points": 120
  },
  {
    "id": 77,
    "type": "antonym",
    "word": "confirm",
    "instruction": "Click the best antonym (opposite) for",
    "options": [
      "verify",
      "certify",
      "validate",
      "refute"
    ],
    "correctAnswer": "refute",
    "difficulty": "Medium",
    "points": 120
  },
  {
    "id": 78,
    "type": "antonym",
    "word": "construct",
    "instruction": "Click the best antonym (opposite) for",
    "options": [
      "build",
      "demolish",
      "assemble",
      "erect"
    ],
    "correctAnswer": "demolish",
    "difficulty": "Medium",
    "points": 120
  },
  {
    "id": 79,
    "type": "antonym",
    "word": "courage",
    "instruction": "Click the best antonym (opposite) for",
    "options": [
      "bravery",
      "cowardice",
      "valor",
      "fortitude"
    ],
    "correctAnswer": "cowardice",
    "difficulty": "Medium",
    "points": 120
  },
  {
    "id": 80,
    "type": "antonym",
    "word": "expand",
    "instruction": "Click the best antonym (opposite) for",
    "options": [
      "inflate",
      "contract",
      "dilate",
      "enlarge"
    ],
    "correctAnswer": "contract",
    "difficulty": "Medium",
    "points": 120
  },
  {
    "id": 81,
    "type": "antonym",
    "word": "flexible",
    "instruction": "Click the best antonym (opposite) for",
    "options": [
      "pliable",
      "supple",
      "rigid",
      "elastic"
    ],
    "correctAnswer": "rigid",
    "difficulty": "Medium",
    "points": 120
  },
  {
    "id": 82,
    "type": "antonym",
    "word": "frequent",
    "instruction": "Click the best antonym (opposite) for",
    "options": [
      "rare",
      "repeated",
      "customary",
      "common"
    ],
    "correctAnswer": "rare",
    "difficulty": "Medium",
    "points": 120
  },
  {
    "id": 83,
    "type": "antonym",
    "word": "generous",
    "instruction": "Click the best antonym (opposite) for",
    "options": [
      "stingy",
      "lavish",
      "charitable",
      "openhanded"
    ],
    "correctAnswer": "stingy",
    "difficulty": "Medium",
    "points": 120
  },
  {
    "id": 84,
    "type": "antonym",
    "word": "guilty",
    "instruction": "Click the best antonym (opposite) for",
    "options": [
      "innocent",
      "blameworthy",
      "culpable",
      "remorseful"
    ],
    "correctAnswer": "innocent",
    "difficulty": "Medium",
    "points": 120
  },
  {
    "id": 85,
    "type": "antonym",
    "word": "hostile",
    "instruction": "Click the best antonym (opposite) for",
    "options": [
      "unfriendly",
      "belligerent",
      "amicable",
      "antagonistic"
    ],
    "correctAnswer": "amicable",
    "difficulty": "Medium",
    "points": 120
  },
  {
    "id": 86,
    "type": "antonym",
    "word": "increase",
    "instruction": "Click the best antonym (opposite) for",
    "options": [
      "augment",
      "expand",
      "diminish",
      "boost"
    ],
    "correctAnswer": "diminish",
    "difficulty": "Medium",
    "points": 120
  },
  {
    "id": 87,
    "type": "antonym",
    "word": "inferior",
    "instruction": "Click the best antonym (opposite) for",
    "options": [
      "lower",
      "lesser",
      "superior",
      "subordinate"
    ],
    "correctAnswer": "superior",
    "difficulty": "Medium",
    "points": 120
  },
  {
    "id": 88,
    "type": "antonym",
    "word": "majority",
    "instruction": "Click the best antonym (opposite) for",
    "options": [
      "mass",
      "bulk",
      "preponderance",
      "minority"
    ],
    "correctAnswer": "minority",
    "difficulty": "Medium",
    "points": 120
  },
  {
    "id": 89,
    "type": "antonym",
    "word": "modest",
    "instruction": "Click the best antonym (opposite) for",
    "options": [
      "arrogant",
      "unassuming",
      "humble",
      "meek"
    ],
    "correctAnswer": "arrogant",
    "difficulty": "Medium",
    "points": 120
  },
  {
    "id": 90,
    "type": "antonym",
    "word": "permanent",
    "instruction": "Click the best antonym (opposite) for",
    "options": [
      "enduring",
      "eternal",
      "lasting",
      "temporary"
    ],
    "correctAnswer": "temporary",
    "difficulty": "Medium",
    "points": 120
  },
  {
    "id": 91,
    "type": "antonym",
    "word": "plentiful",
    "instruction": "Click the best antonym (opposite) for",
    "options": [
      "insufficient",
      "copious",
      "teeming",
      "bountiful"
    ],
    "correctAnswer": "insufficient",
    "difficulty": "Medium",
    "points": 120
  },
  {
    "id": 92,
    "type": "antonym",
    "word": "prudent",
    "instruction": "Click the best antonym (opposite) for",
    "options": [
      "imprudent",
      "wise",
      "judicious",
      "discreet"
    ],
    "correctAnswer": "imprudent",
    "difficulty": "Medium",
    "points": 120
  },
  {
    "id": 93,
    "type": "antonym",
    "word": "refuse",
    "instruction": "Click the best antonym (opposite) for",
    "options": [
      "spurn",
      "decline",
      "accept",
      "reject"
    ],
    "correctAnswer": "accept",
    "difficulty": "Medium",
    "points": 120
  },
  {
    "id": 94,
    "type": "antonym",
    "word": "reluctant",
    "instruction": "Click the best antonym (opposite) for",
    "options": [
      "hesitant",
      "averse",
      "willing",
      "loath"
    ],
    "correctAnswer": "willing",
    "difficulty": "Medium",
    "points": 120
  },
  {
    "id": 95,
    "type": "antonym",
    "word": "scarcity",
    "instruction": "Click the best antonym (opposite) for",
    "options": [
      "paucity",
      "abundance",
      "shortage",
      "dearth"
    ],
    "correctAnswer": "abundance",
    "difficulty": "Medium",
    "points": 120
  },
  {
    "id": 96,
    "type": "antonym",
    "word": "stubborn",
    "instruction": "Click the best antonym (opposite) for",
    "options": [
      "headstrong",
      "obstinate",
      "compliant",
      "resolute"
    ],
    "correctAnswer": "compliant",
    "difficulty": "Medium",
    "points": 120
  },
  {
    "id": 97,
    "type": "antonym",
    "word": "transparent",
    "instruction": "Click the best antonym (opposite) for",
    "options": [
      "translucent",
      "lucid",
      "clear",
      "opaque"
    ],
    "correctAnswer": "opaque",
    "difficulty": "Medium",
    "points": 120
  },
  {
    "id": 98,
    "type": "antonym",
    "word": "urgent",
    "instruction": "Click the best antonym (opposite) for",
    "options": [
      "trivial",
      "pressing",
      "imperative",
      "critical"
    ],
    "correctAnswer": "trivial",
    "difficulty": "Medium",
    "points": 120
  },
  {
    "id": 99,
    "type": "antonym",
    "word": "vacant",
    "instruction": "Click the best antonym (opposite) for",
    "options": [
      "occupied",
      "unfilled",
      "empty",
      "void"
    ],
    "correctAnswer": "occupied",
    "difficulty": "Medium",
    "points": 120
  },
  {
    "id": 100,
    "type": "antonym",
    "word": "vigorous",
    "instruction": "Click the best antonym (opposite) for",
    "options": [
      "energetic",
      "strenuous",
      "lethargic",
      "robust"
    ],
    "correctAnswer": "lethargic",
    "difficulty": "Medium",
    "points": 120
  },
  {
    "id": 101,
    "type": "synonym",
    "word": "abandon",
    "instruction": "Click the best synonym for",
    "options": [
      "reclaim",
      "retain",
      "relinquish",
      "keep"
    ],
    "correctAnswer": "relinquish",
    "difficulty": "Medium",
    "points": 120
  },
  {
    "id": 102,
    "type": "synonym",
    "word": "accurate",
    "instruction": "Click the best synonym for",
    "options": [
      "erratic",
      "precise",
      "inaccurate",
      "vague"
    ],
    "correctAnswer": "precise",
    "difficulty": "Medium",
    "points": 120
  },
  {
    "id": 103,
    "type": "synonym",
    "word": "adequate",
    "instruction": "Click the best synonym for",
    "options": [
      "sufficient",
      "lacking",
      "meager",
      "scanty"
    ],
    "correctAnswer": "sufficient",
    "difficulty": "Medium",
    "points": 120
  },
  {
    "id": 104,
    "type": "synonym",
    "word": "allegiance",
    "instruction": "Click the best synonym for",
    "options": [
      "betrayal",
      "loyalty",
      "treachery",
      "disloyalty"
    ],
    "correctAnswer": "loyalty",
    "difficulty": "Medium",
    "points": 120
  },
  {
    "id": 105,
    "type": "synonym",
    "word": "amplify",
    "instruction": "Click the best synonym for",
    "options": [
      "curtail",
      "diminish",
      "lessen",
      "magnify"
    ],
    "correctAnswer": "magnify",
    "difficulty": "Medium",
    "points": 120
  },
  {
    "id": 106,
    "type": "synonym",
    "word": "apparent",
    "instruction": "Click the best synonym for",
    "options": [
      "unseen",
      "inconspicuous",
      "conspicuous",
      "covert"
    ],
    "correctAnswer": "conspicuous",
    "difficulty": "Medium",
    "points": 120
  },
  {
    "id": 107,
    "type": "synonym",
    "word": "applaud",
    "instruction": "Click the best synonym for",
    "options": [
      "censure",
      "commend",
      "condemn",
      "berate"
    ],
    "correctAnswer": "commend",
    "difficulty": "Medium",
    "points": 120
  },
  {
    "id": 108,
    "type": "synonym",
    "word": "arid",
    "instruction": "Click the best synonym for",
    "options": [
      "saturated",
      "lush",
      "parched",
      "soggy"
    ],
    "correctAnswer": "parched",
    "difficulty": "Medium",
    "points": 120
  },
  {
    "id": 109,
    "type": "synonym",
    "word": "barrier",
    "instruction": "Click the best synonym for",
    "options": [
      "opening",
      "pathway",
      "obstacle",
      "conduit"
    ],
    "correctAnswer": "obstacle",
    "difficulty": "Medium",
    "points": 120
  },
  {
    "id": 110,
    "type": "synonym",
    "word": "blend",
    "instruction": "Click the best synonym for",
    "options": [
      "isolate",
      "detach",
      "segregate",
      "mingle"
    ],
    "correctAnswer": "mingle",
    "difficulty": "Medium",
    "points": 120
  },
  {
    "id": 111,
    "type": "synonym",
    "word": "brief",
    "instruction": "Click the best synonym for",
    "options": [
      "verbose",
      "rambling",
      "concise",
      "prolonged"
    ],
    "correctAnswer": "concise",
    "difficulty": "Medium",
    "points": 120
  },
  {
    "id": 112,
    "type": "synonym",
    "word": "candid",
    "instruction": "Click the best synonym for",
    "options": [
      "guileful",
      "frank",
      "deceitful",
      "evasive"
    ],
    "correctAnswer": "frank",
    "difficulty": "Medium",
    "points": 120
  },
  {
    "id": 113,
    "type": "synonym",
    "word": "cease",
    "instruction": "Click the best synonym for",
    "options": [
      "prolong",
      "resume",
      "terminate",
      "commence"
    ],
    "correctAnswer": "terminate",
    "difficulty": "Medium",
    "points": 120
  },
  {
    "id": 114,
    "type": "synonym",
    "word": "clarify",
    "instruction": "Click the best synonym for",
    "options": [
      "confound",
      "muddle",
      "elucidate",
      "obscure"
    ],
    "correctAnswer": "elucidate",
    "difficulty": "Medium",
    "points": 120
  },
  {
    "id": 115,
    "type": "synonym",
    "word": "coarse",
    "instruction": "Click the best synonym for",
    "options": [
      "rough",
      "polished",
      "silky",
      "refined"
    ],
    "correctAnswer": "rough",
    "difficulty": "Medium",
    "points": 120
  },
  {
    "id": 116,
    "type": "synonym",
    "word": "compel",
    "instruction": "Click the best synonym for",
    "options": [
      "impede",
      "delay",
      "oblige",
      "dissuade"
    ],
    "correctAnswer": "oblige",
    "difficulty": "Medium",
    "points": 120
  },
  {
    "id": 117,
    "type": "synonym",
    "word": "concur",
    "instruction": "Click the best synonym for",
    "options": [
      "object",
      "agree",
      "dissent",
      "disagree"
    ],
    "correctAnswer": "agree",
    "difficulty": "Medium",
    "points": 120
  },
  {
    "id": 118,
    "type": "synonym",
    "word": "defend",
    "instruction": "Click the best synonym for",
    "options": [
      "shield",
      "assail",
      "expose",
      "attack"
    ],
    "correctAnswer": "shield",
    "difficulty": "Medium",
    "points": 120
  },
  {
    "id": 119,
    "type": "synonym",
    "word": "diligent",
    "instruction": "Click the best synonym for",
    "options": [
      "careless",
      "assiduous",
      "idle",
      "slothful"
    ],
    "correctAnswer": "assiduous",
    "difficulty": "Medium",
    "points": 120
  },
  {
    "id": 120,
    "type": "synonym",
    "word": "distant",
    "instruction": "Click the best synonym for",
    "options": [
      "remote",
      "adjacent",
      "proximate",
      "near"
    ],
    "correctAnswer": "remote",
    "difficulty": "Medium",
    "points": 120
  },
  {
    "id": 121,
    "type": "synonym",
    "word": "durable",
    "instruction": "Click the best synonym for",
    "options": [
      "resilient",
      "delicate",
      "frail",
      "perishable"
    ],
    "correctAnswer": "resilient",
    "difficulty": "Medium",
    "points": 120
  },
  {
    "id": 122,
    "type": "synonym",
    "word": "eager",
    "instruction": "Click the best synonym for",
    "options": [
      "aloof",
      "enthusiastic",
      "apathetic",
      "indifferent"
    ],
    "correctAnswer": "enthusiastic",
    "difficulty": "Medium",
    "points": 120
  },
  {
    "id": 123,
    "type": "synonym",
    "word": "elude",
    "instruction": "Click the best synonym for",
    "options": [
      "confront",
      "evade",
      "face",
      "encounter"
    ],
    "correctAnswer": "evade",
    "difficulty": "Medium",
    "points": 120
  },
  {
    "id": 124,
    "type": "synonym",
    "word": "famine",
    "instruction": "Click the best synonym for",
    "options": [
      "abundance",
      "feast",
      "plenty",
      "starvation"
    ],
    "correctAnswer": "starvation",
    "difficulty": "Medium",
    "points": 120
  },
  {
    "id": 125,
    "type": "synonym",
    "word": "fortunate",
    "instruction": "Click the best synonym for",
    "options": [
      "unlucky",
      "doomed",
      "calamitous",
      "auspicious"
    ],
    "correctAnswer": "auspicious",
    "difficulty": "Medium",
    "points": 120
  },
  {
    "id": 126,
    "type": "synonym",
    "word": "generous",
    "instruction": "Click the best synonym for",
    "options": [
      "parsimonious",
      "miserly",
      "stingy",
      "magnanimous"
    ],
    "correctAnswer": "magnanimous",
    "difficulty": "Medium",
    "points": 120
  },
  {
    "id": 127,
    "type": "synonym",
    "word": "genuine",
    "instruction": "Click the best synonym for",
    "options": [
      "fabricated",
      "counterfeit",
      "authentic",
      "bogus"
    ],
    "correctAnswer": "authentic",
    "difficulty": "Medium",
    "points": 120
  },
  {
    "id": 128,
    "type": "synonym",
    "word": "hazard",
    "instruction": "Click the best synonym for",
    "options": [
      "peril",
      "security",
      "safeguard",
      "refuge"
    ],
    "correctAnswer": "peril",
    "difficulty": "Medium",
    "points": 120
  },
  {
    "id": 129,
    "type": "synonym",
    "word": "immense",
    "instruction": "Click the best synonym for",
    "options": [
      "microscopic",
      "minute",
      "colossal",
      "petty"
    ],
    "correctAnswer": "colossal",
    "difficulty": "Medium",
    "points": 120
  },
  {
    "id": 130,
    "type": "synonym",
    "word": "inquire",
    "instruction": "Click the best synonym for",
    "options": [
      "reply",
      "state",
      "respond",
      "interrogate"
    ],
    "correctAnswer": "interrogate",
    "difficulty": "Medium",
    "points": 120
  },
  {
    "id": 131,
    "type": "antonym",
    "word": "belligerent",
    "instruction": "Click the best antonym (opposite) for",
    "options": [
      "peaceable",
      "combative",
      "aggressive",
      "pugnacious"
    ],
    "correctAnswer": "peaceable",
    "difficulty": "Harder",
    "points": 150
  },
  {
    "id": 132,
    "type": "antonym",
    "word": "candid",
    "instruction": "Click the best antonym (opposite) for",
    "options": [
      "direct",
      "frank",
      "forthright",
      "evasive"
    ],
    "correctAnswer": "evasive",
    "difficulty": "Harder",
    "points": 150
  },
  {
    "id": 133,
    "type": "antonym",
    "word": "diligent",
    "instruction": "Click the best antonym (opposite) for",
    "options": [
      "attentive",
      "assiduous",
      "indolent",
      "industrious"
    ],
    "correctAnswer": "indolent",
    "difficulty": "Harder",
    "points": 150
  },
  {
    "id": 134,
    "type": "antonym",
    "word": "ephemeral",
    "instruction": "Click the best antonym (opposite) for",
    "options": [
      "perpetual",
      "transient",
      "fleeting",
      "evanescent"
    ],
    "correctAnswer": "perpetual",
    "difficulty": "Harder",
    "points": 150
  },
  {
    "id": 135,
    "type": "antonym",
    "word": "frugal",
    "instruction": "Click the best antonym (opposite) for",
    "options": [
      "thrifty",
      "prudent",
      "spartan",
      "prodigal"
    ],
    "correctAnswer": "prodigal",
    "difficulty": "Harder",
    "points": 150
  },
  {
    "id": 136,
    "type": "antonym",
    "word": "gregarious",
    "instruction": "Click the best antonym (opposite) for",
    "options": [
      "introverted",
      "convivial",
      "sociable",
      "outgoing"
    ],
    "correctAnswer": "introverted",
    "difficulty": "Harder",
    "points": 150
  },
  {
    "id": 137,
    "type": "antonym",
    "word": "immutable",
    "instruction": "Click the best antonym (opposite) for",
    "options": [
      "constant",
      "variable",
      "fixed",
      "invariable"
    ],
    "correctAnswer": "variable",
    "difficulty": "Harder",
    "points": 150
  },
  {
    "id": 138,
    "type": "antonym",
    "word": "lucid",
    "instruction": "Click the best antonym (opposite) for",
    "options": [
      "transparent",
      "obscure",
      "clarified",
      "coherent"
    ],
    "correctAnswer": "obscure",
    "difficulty": "Harder",
    "points": 150
  },
  {
    "id": 139,
    "type": "antonym",
    "word": "mitigate",
    "instruction": "Click the best antonym (opposite) for",
    "options": [
      "alleviate",
      "assuage",
      "moderate",
      "aggravate"
    ],
    "correctAnswer": "aggravate",
    "difficulty": "Harder",
    "points": 150
  },
  {
    "id": 140,
    "type": "antonym",
    "word": "obscure",
    "instruction": "Click the best antonym (opposite) for",
    "options": [
      "hidden",
      "murky",
      "prominent",
      "cryptic"
    ],
    "correctAnswer": "prominent",
    "difficulty": "Harder",
    "points": 150
  },
  {
    "id": 141,
    "type": "antonym",
    "word": "paucity",
    "instruction": "Click the best antonym (opposite) for",
    "options": [
      "surfeit",
      "deficiency",
      "dearth",
      "scarcity"
    ],
    "correctAnswer": "surfeit",
    "difficulty": "Harder",
    "points": 150
  },
  {
    "id": 142,
    "type": "antonym",
    "word": "quandary",
    "instruction": "Click the best antonym (opposite) for",
    "options": [
      "certainty",
      "predicament",
      "dilemma",
      "impasse"
    ],
    "correctAnswer": "certainty",
    "difficulty": "Harder",
    "points": 150
  },
  {
    "id": 143,
    "type": "antonym",
    "word": "resolute",
    "instruction": "Click the best antonym (opposite) for",
    "options": [
      "fickle",
      "unwavering",
      "determined",
      "tenacious"
    ],
    "correctAnswer": "fickle",
    "difficulty": "Harder",
    "points": 150
  },
  {
    "id": 144,
    "type": "antonym",
    "word": "spurious",
    "instruction": "Click the best antonym (opposite) for",
    "options": [
      "bogus",
      "specious",
      "authentic",
      "counterfeit"
    ],
    "correctAnswer": "authentic",
    "difficulty": "Harder",
    "points": 150
  },
  {
    "id": 145,
    "type": "antonym",
    "word": "tenuous",
    "instruction": "Click the best antonym (opposite) for",
    "options": [
      "flimsy",
      "delicate",
      "slender",
      "substantial"
    ],
    "correctAnswer": "substantial",
    "difficulty": "Harder",
    "points": 150
  },
  {
    "id": 146,
    "type": "antonym",
    "word": "ubiquitous",
    "instruction": "Click the best antonym (opposite) for",
    "options": [
      "pervasive",
      "omnipresent",
      "universal",
      "rare"
    ],
    "correctAnswer": "rare",
    "difficulty": "Harder",
    "points": 150
  },
  {
    "id": 147,
    "type": "antonym",
    "word": "venerable",
    "instruction": "Click the best antonym (opposite) for",
    "options": [
      "honorable",
      "disreputable",
      "hallowed",
      "esteemed"
    ],
    "correctAnswer": "disreputable",
    "difficulty": "Harder",
    "points": 150
  },
  {
    "id": 148,
    "type": "antonym",
    "word": "zealous",
    "instruction": "Click the best antonym (opposite) for",
    "options": [
      "apathetic",
      "ardent",
      "fervent",
      "passionate"
    ],
    "correctAnswer": "apathetic",
    "difficulty": "Harder",
    "points": 150
  },
  {
    "id": 149,
    "type": "antonym",
    "word": "austere",
    "instruction": "Click the best antonym (opposite) for",
    "options": [
      "ornate",
      "stark",
      "severe",
      "ascetic"
    ],
    "correctAnswer": "ornate",
    "difficulty": "Harder",
    "points": 150
  },
  {
    "id": 150,
    "type": "antonym",
    "word": "benevolent",
    "instruction": "Click the best antonym (opposite) for",
    "options": [
      "altruistic",
      "benign",
      "malevolent",
      "charitable"
    ],
    "correctAnswer": "malevolent",
    "difficulty": "Harder",
    "points": 150
  },
  {
    "id": 151,
    "type": "antonym",
    "word": "conspicuous",
    "instruction": "Click the best antonym (opposite) for",
    "options": [
      "noticeable",
      "striking",
      "inconspicuous",
      "salient"
    ],
    "correctAnswer": "inconspicuous",
    "difficulty": "Harder",
    "points": 150
  },
  {
    "id": 152,
    "type": "antonym",
    "word": "disparage",
    "instruction": "Click the best antonym (opposite) for",
    "options": [
      "depreciate",
      "belittle",
      "extol",
      "derogate"
    ],
    "correctAnswer": "extol",
    "difficulty": "Harder",
    "points": 150
  },
  {
    "id": 153,
    "type": "antonym",
    "word": "exemplary",
    "instruction": "Click the best antonym (opposite) for",
    "options": [
      "commendable",
      "reprehensible",
      "ideal",
      "model"
    ],
    "correctAnswer": "reprehensible",
    "difficulty": "Harder",
    "points": 150
  },
  {
    "id": 154,
    "type": "antonym",
    "word": "harbinger",
    "instruction": "Click the best antonym (opposite) for",
    "options": [
      "omen",
      "herald",
      "precursor",
      "successor"
    ],
    "correctAnswer": "successor",
    "difficulty": "Harder",
    "points": 150
  },
  {
    "id": 155,
    "type": "antonym",
    "word": "innocuous",
    "instruction": "Click the best antonym (opposite) for",
    "options": [
      "inoffensive",
      "deleterious",
      "benign",
      "harmless"
    ],
    "correctAnswer": "deleterious",
    "difficulty": "Harder",
    "points": 150
  },
  {
    "id": 156,
    "type": "antonym",
    "word": "lethargic",
    "instruction": "Click the best antonym (opposite) for",
    "options": [
      "somnolent",
      "sluggish",
      "invigorated",
      "torpid"
    ],
    "correctAnswer": "invigorated",
    "difficulty": "Harder",
    "points": 150
  },
  {
    "id": 157,
    "type": "antonym",
    "word": "meticulous",
    "instruction": "Click the best antonym (opposite) for",
    "options": [
      "painstaking",
      "cursory",
      "exact",
      "scrupulous"
    ],
    "correctAnswer": "cursory",
    "difficulty": "Harder",
    "points": 150
  },
  {
    "id": 158,
    "type": "antonym",
    "word": "nefarious",
    "instruction": "Click the best antonym (opposite) for",
    "options": [
      "sinister",
      "iniquitous",
      "virtuous",
      "vile"
    ],
    "correctAnswer": "virtuous",
    "difficulty": "Harder",
    "points": 150
  },
  {
    "id": 159,
    "type": "antonym",
    "word": "opulent",
    "instruction": "Click the best antonym (opposite) for",
    "options": [
      "sumptuous",
      "luxurious",
      "destitute",
      "lavish"
    ],
    "correctAnswer": "destitute",
    "difficulty": "Harder",
    "points": 150
  },
  {
    "id": 160,
    "type": "antonym",
    "word": "precarious",
    "instruction": "Click the best antonym (opposite) for",
    "options": [
      "shaky",
      "secure",
      "perilous",
      "uncertain"
    ],
    "correctAnswer": "secure",
    "difficulty": "Harder",
    "points": 150
  },
  {
    "id": 161,
    "type": "synonym",
    "word": "aberration",
    "instruction": "Click the best synonym for",
    "options": [
      "standard",
      "anomaly",
      "normality",
      "conformity"
    ],
    "correctAnswer": "anomaly",
    "difficulty": "Harder",
    "points": 150
  },
  {
    "id": 162,
    "type": "synonym",
    "word": "acrimonious",
    "instruction": "Click the best synonym for",
    "options": [
      "pleasant",
      "caustic",
      "gracious",
      "cordial"
    ],
    "correctAnswer": "caustic",
    "difficulty": "Harder",
    "points": 150
  },
  {
    "id": 163,
    "type": "synonym",
    "word": "admonish",
    "instruction": "Click the best synonym for",
    "options": [
      "compliment",
      "flatter",
      "commend",
      "reprove"
    ],
    "correctAnswer": "reprove",
    "difficulty": "Harder",
    "points": 150
  },
  {
    "id": 164,
    "type": "synonym",
    "word": "altruistic",
    "instruction": "Click the best synonym for",
    "options": [
      "egotistical",
      "narcissistic",
      "selfish",
      "benevolent"
    ],
    "correctAnswer": "benevolent",
    "difficulty": "Harder",
    "points": 150
  },
  {
    "id": 165,
    "type": "synonym",
    "word": "animosity",
    "instruction": "Click the best synonym for",
    "options": [
      "affection",
      "camaraderie",
      "amity",
      "hostility"
    ],
    "correctAnswer": "hostility",
    "difficulty": "Harder",
    "points": 150
  },
  {
    "id": 166,
    "type": "synonym",
    "word": "astute",
    "instruction": "Click the best synonym for",
    "options": [
      "obtuse",
      "perceptive",
      "naive",
      "foolish"
    ],
    "correctAnswer": "perceptive",
    "difficulty": "Harder",
    "points": 150
  },
  {
    "id": 167,
    "type": "synonym",
    "word": "austere",
    "instruction": "Click the best synonym for",
    "options": [
      "somber",
      "elaborate",
      "ornate",
      "luxurious"
    ],
    "correctAnswer": "somber",
    "difficulty": "Harder",
    "points": 150
  },
  {
    "id": 168,
    "type": "synonym",
    "word": "benevolent",
    "instruction": "Click the best synonym for",
    "options": [
      "vicious",
      "ruthless",
      "humane",
      "malignant"
    ],
    "correctAnswer": "humane",
    "difficulty": "Harder",
    "points": 150
  },
  {
    "id": 169,
    "type": "synonym",
    "word": "capricious",
    "instruction": "Click the best synonym for",
    "options": [
      "constant",
      "predictable",
      "whimsical",
      "steadfast"
    ],
    "correctAnswer": "whimsical",
    "difficulty": "Harder",
    "points": 150
  },
  {
    "id": 170,
    "type": "synonym",
    "word": "clandestine",
    "instruction": "Click the best synonym for",
    "options": [
      "covert",
      "manifest",
      "public",
      "overt"
    ],
    "correctAnswer": "covert",
    "difficulty": "Harder",
    "points": 150
  },
  {
    "id": 171,
    "type": "synonym",
    "word": "complaisant",
    "instruction": "Click the best synonym for",
    "options": [
      "rebellious",
      "defiant",
      "obliging",
      "obstinate"
    ],
    "correctAnswer": "obliging",
    "difficulty": "Harder",
    "points": 150
  },
  {
    "id": 172,
    "type": "synonym",
    "word": "connoisseur",
    "instruction": "Click the best synonym for",
    "options": [
      "expert",
      "amateur",
      "novice",
      "apprentice"
    ],
    "correctAnswer": "expert",
    "difficulty": "Harder",
    "points": 150
  },
  {
    "id": 173,
    "type": "synonym",
    "word": "corroborate",
    "instruction": "Click the best synonym for",
    "options": [
      "invalidate",
      "substantiate",
      "disprove",
      "contradict"
    ],
    "correctAnswer": "substantiate",
    "difficulty": "Harder",
    "points": 150
  },
  {
    "id": 174,
    "type": "synonym",
    "word": "deferential",
    "instruction": "Click the best synonym for",
    "options": [
      "disrespectful",
      "insolent",
      "reverent",
      "impudent"
    ],
    "correctAnswer": "reverent",
    "difficulty": "Harder",
    "points": 150
  },
  {
    "id": 175,
    "type": "synonym",
    "word": "disparate",
    "instruction": "Click the best synonym for",
    "options": [
      "homogeneous",
      "identical",
      "uniform",
      "dissimilar"
    ],
    "correctAnswer": "dissimilar",
    "difficulty": "Harder",
    "points": 150
  },
  {
    "id": 176,
    "type": "synonym",
    "word": "eloquent",
    "instruction": "Click the best synonym for",
    "options": [
      "inarticulate",
      "articulate",
      "tongue-tied",
      "hesitant"
    ],
    "correctAnswer": "articulate",
    "difficulty": "Harder",
    "points": 150
  },
  {
    "id": 177,
    "type": "synonym",
    "word": "enigmatic",
    "instruction": "Click the best synonym for",
    "options": [
      "straightforward",
      "clear",
      "cryptic",
      "unambiguous"
    ],
    "correctAnswer": "cryptic",
    "difficulty": "Harder",
    "points": 150
  },
  {
    "id": 178,
    "type": "synonym",
    "word": "erudite",
    "instruction": "Click the best synonym for",
    "options": [
      "illiterate",
      "ignorant",
      "scholarly",
      "untutored"
    ],
    "correctAnswer": "scholarly",
    "difficulty": "Harder",
    "points": 150
  },
  {
    "id": 179,
    "type": "synonym",
    "word": "fastidious",
    "instruction": "Click the best synonym for",
    "options": [
      "meticulous",
      "indiscriminate",
      "careless",
      "sloppy"
    ],
    "correctAnswer": "meticulous",
    "difficulty": "Harder",
    "points": 150
  },
  {
    "id": 180,
    "type": "synonym",
    "word": "fortuitous",
    "instruction": "Click the best synonym for",
    "options": [
      "calculated",
      "deliberate",
      "accidental",
      "premeditated"
    ],
    "correctAnswer": "accidental",
    "difficulty": "Harder",
    "points": 150
  },
  {
    "id": 181,
    "type": "synonym",
    "word": "garrulous",
    "instruction": "Click the best synonym for",
    "options": [
      "loquacious",
      "reserved",
      "reticent",
      "taciturn"
    ],
    "correctAnswer": "loquacious",
    "difficulty": "Harder",
    "points": 150
  },
  {
    "id": 182,
    "type": "synonym",
    "word": "impetuous",
    "instruction": "Click the best synonym for",
    "options": [
      "calculated",
      "cautious",
      "rash",
      "deliberate"
    ],
    "correctAnswer": "rash",
    "difficulty": "Harder",
    "points": 150
  },
  {
    "id": 183,
    "type": "synonym",
    "word": "judicious",
    "instruction": "Click the best synonym for",
    "options": [
      "rash",
      "discreet",
      "foolhardy",
      "imprudent"
    ],
    "correctAnswer": "discreet",
    "difficulty": "Harder",
    "points": 150
  },
  {
    "id": 184,
    "type": "synonym",
    "word": "loquacious",
    "instruction": "Click the best synonym for",
    "options": [
      "laconic",
      "voluble",
      "silent",
      "curt"
    ],
    "correctAnswer": "voluble",
    "difficulty": "Harder",
    "points": 150
  },
  {
    "id": 185,
    "type": "synonym",
    "word": "magnanimous",
    "instruction": "Click the best synonym for",
    "options": [
      "vindictive",
      "rancorous",
      "petty",
      "forgiving"
    ],
    "correctAnswer": "forgiving",
    "difficulty": "Harder",
    "points": 150
  },
  {
    "id": 186,
    "type": "synonym",
    "word": "meticulous",
    "instruction": "Click the best synonym for",
    "options": [
      "cursory",
      "painstaking",
      "negligent",
      "hasty"
    ],
    "correctAnswer": "painstaking",
    "difficulty": "Harder",
    "points": 150
  },
  {
    "id": 187,
    "type": "synonym",
    "word": "nonchalant",
    "instruction": "Click the best synonym for",
    "options": [
      "agitated",
      "perturbed",
      "anxious",
      "unconcerned"
    ],
    "correctAnswer": "unconcerned",
    "difficulty": "Harder",
    "points": 150
  },
  {
    "id": 188,
    "type": "synonym",
    "word": "ostentatious",
    "instruction": "Click the best synonym for",
    "options": [
      "humble",
      "modest",
      "unobtrusive",
      "pretentious"
    ],
    "correctAnswer": "pretentious",
    "difficulty": "Harder",
    "points": 150
  },
  {
    "id": 189,
    "type": "synonym",
    "word": "pernicious",
    "instruction": "Click the best synonym for",
    "options": [
      "beneficial",
      "ruinous",
      "salutary",
      "wholesome"
    ],
    "correctAnswer": "ruinous",
    "difficulty": "Harder",
    "points": 150
  },
  {
    "id": 190,
    "type": "synonym",
    "word": "pragmatic",
    "instruction": "Click the best synonym for",
    "options": [
      "idealistic",
      "utilitarian",
      "impractical",
      "quixotic"
    ],
    "correctAnswer": "utilitarian",
    "difficulty": "Harder",
    "points": 150
  },
  {
    "id": 191,
    "type": "definition",
    "word": "fencerow",
    "instruction": "Click the best definition for",
    "options": [
      "the practice of forming intellectual systems",
      "the land occupied by a fence including the uncultivated area on each side",
      "extremely arduous, exhausting, or demoralizing",
      "for fear that &mdash; often used after an expression denoting fear or apprehension"
    ],
    "correctAnswer": "the land occupied by a fence including the uncultivated area on each side",
    "difficulty": "Medium",
    "points": 120,
    "relationText": "\"fencerow\" means: the land occupied by a fence including the uncultivated area on each side."
  },
  {
    "id": 192,
    "type": "definition",
    "word": "estimator",
    "instruction": "Click the best definition for",
    "options": [
      "one that estimates",
      "to interpose in a way that hinders or impedes",
      "a tool used for boring",
      "a westernized Spanish-speaking Latin American"
    ],
    "correctAnswer": "one that estimates",
    "difficulty": "Harder",
    "points": 150,
    "relationText": "\"estimator\" means: one that estimates."
  },
  {
    "id": 193,
    "type": "definition",
    "word": "hagiographer",
    "instruction": "Click the best definition for",
    "options": [
      "a writer of hagiography",
      "one assigned to protect or oversee another: as",
      "any of a genus (",
      "full of high spirits"
    ],
    "correctAnswer": "a writer of hagiography",
    "difficulty": "Harder",
    "points": 150,
    "relationText": "\"hagiographer\" means: a writer of hagiography."
  },
  {
    "id": 194,
    "type": "definition",
    "word": "modern",
    "instruction": "Click the best definition for",
    "options": [
      "of, relating to, or characteristic of the present or the immediate past",
      "sudden loss of courage or resolution from alarm or fear",
      "a carpet or upholstery fabric having a velvety pile",
      "a member of one of the peoples inhabiting Britain prior to the Anglo-Saxon invasions"
    ],
    "correctAnswer": "of, relating to, or characteristic of the present or the immediate past",
    "difficulty": "Medium",
    "points": 120,
    "relationText": "\"modern\" means: of, relating to, or characteristic of the present or the immediate past."
  },
  {
    "id": 195,
    "type": "definition",
    "word": "taxpaying",
    "instruction": "Click the best definition for",
    "options": [
      "of or relating to topological homology theory",
      "to break up and drive off (as a crowd)",
      "requiring much time, effort, or attention",
      "of, relating to, or subject to the paying of a tax"
    ],
    "correctAnswer": "of, relating to, or subject to the paying of a tax",
    "difficulty": "Harder",
    "points": 150,
    "relationText": "\"taxpaying\" means: of, relating to, or subject to the paying of a tax."
  },
  {
    "id": 196,
    "type": "definition",
    "word": "indiscoverable",
    "instruction": "Click the best definition for",
    "options": [
      "a municipal magistrate in some countries",
      "the last syllable of a word",
      "a woman who commits adultery",
      "not discoverable"
    ],
    "correctAnswer": "not discoverable",
    "difficulty": "Harder",
    "points": 150,
    "relationText": "\"indiscoverable\" means: not discoverable."
  },
  {
    "id": 197,
    "type": "definition",
    "word": "description",
    "instruction": "Click the best definition for",
    "options": [
      "to run away from a debt",
      "not pounded or beaten",
      "planned or carried out with great care",
      "an act of describing"
    ],
    "correctAnswer": "an act of describing",
    "difficulty": "Harder",
    "points": 150,
    "relationText": "\"description\" means: an act of describing."
  },
  {
    "id": 198,
    "type": "definition",
    "word": "theft",
    "instruction": "Click the best definition for",
    "options": [
      "the act or fact of detaining or holding back",
      "the act of stealing",
      "continuing or following without interruption",
      "not having received extreme unction"
    ],
    "correctAnswer": "the act of stealing",
    "difficulty": "Easy",
    "points": 100,
    "relationText": "\"theft\" means: the act of stealing."
  },
  {
    "id": 199,
    "type": "definition",
    "word": "tenner",
    "instruction": "Click the best definition for",
    "options": [
      "one that grants a franchise",
      "to deprive of something important",
      "a 10-pound note",
      "one that has a special liking or interest"
    ],
    "correctAnswer": "a 10-pound note",
    "difficulty": "Medium",
    "points": 120,
    "relationText": "\"tenner\" means: a 10-pound note."
  },
  {
    "id": 200,
    "type": "definition",
    "word": "lexicology",
    "instruction": "Click the best definition for",
    "options": [
      "a porous rock formed as a deposit from springs or streams",
      "a member of a religious group living together in a monastic community",
      "a branch of linguistics concerned with the signification and application of words",
      "one holding evangelical principles or belonging to an evangelical party or church"
    ],
    "correctAnswer": "a branch of linguistics concerned with the signification and application of words",
    "difficulty": "Harder",
    "points": 150,
    "relationText": "\"lexicology\" means: a branch of linguistics concerned with the signification and application of words."
  },
  {
    "id": 201,
    "type": "definition",
    "word": "wretched",
    "instruction": "Click the best definition for",
    "options": [
      "a spring that is the source of a stream",
      "the quality or state of being unpleasant",
      "deeply afflicted, dejected, or distressed in body or mind",
      "to roll or compress into a thin plate"
    ],
    "correctAnswer": "deeply afflicted, dejected, or distressed in body or mind",
    "difficulty": "Medium",
    "points": 120,
    "relationText": "\"wretched\" means: deeply afflicted, dejected, or distressed in body or mind."
  },
  {
    "id": 202,
    "type": "definition",
    "word": "booze",
    "instruction": "Click the best definition for",
    "options": [
      "to insert (a contrasting camera shot) into a take by cutting",
      "a giant from whose body the gods create the world in Norse mythology",
      "to drink intoxicating liquor esp. to excess &mdash; often used in the phrase",
      "to lay hold with or as if with the hands or arms &mdash; used with"
    ],
    "correctAnswer": "to drink intoxicating liquor esp. to excess &mdash; often used in the phrase",
    "difficulty": "Easy",
    "points": 100,
    "relationText": "\"booze\" means: to drink intoxicating liquor esp. to excess &mdash; often used in the phrase."
  },
  {
    "id": 203,
    "type": "definition",
    "word": "laborer",
    "instruction": "Click the best definition for",
    "options": [
      "to remove the contents of",
      "one that labors",
      "discourse marked by force and persuasiveness",
      "the quality or state of being intolerant"
    ],
    "correctAnswer": "one that labors",
    "difficulty": "Medium",
    "points": 120,
    "relationText": "\"laborer\" means: one that labors."
  },
  {
    "id": 204,
    "type": "definition",
    "word": "honesty",
    "instruction": "Click the best definition for",
    "options": [
      "the act of impelling",
      "fairness and straightforwardness of conduct",
      "a small alpine perennial composite herb (",
      "to draw a line under"
    ],
    "correctAnswer": "fairness and straightforwardness of conduct",
    "difficulty": "Medium",
    "points": 120,
    "relationText": "\"honesty\" means: fairness and straightforwardness of conduct."
  },
  {
    "id": 205,
    "type": "definition",
    "word": "incoming",
    "instruction": "Click the best definition for",
    "options": [
      "of, relating to, or marked by extermination",
      "electrical admittance or impedance",
      "to place in a hospital as a patient",
      "the act of coming in"
    ],
    "correctAnswer": "the act of coming in",
    "difficulty": "Medium",
    "points": 120,
    "relationText": "\"incoming\" means: the act of coming in."
  },
  {
    "id": 206,
    "type": "definition",
    "word": "telecommute",
    "instruction": "Click the best definition for",
    "options": [
      "an Egyptian nature goddess and wife and sister of Osiris",
      "any of various reddish annelid worms (as of genera",
      "to bring over from one belief, view, or party to another",
      "to work at home by the use of an electronic linkup with a central office"
    ],
    "correctAnswer": "to work at home by the use of an electronic linkup with a central office",
    "difficulty": "Harder",
    "points": 150,
    "relationText": "\"telecommute\" means: to work at home by the use of an electronic linkup with a central office."
  },
  {
    "id": 207,
    "type": "definition",
    "word": "campaign",
    "instruction": "Click the best definition for",
    "options": [
      "implemented in the form of permanent electronic circuits",
      "the point at which a nervous impulse passes from one neuron to another",
      "a connected series of military operations forming a distinct phase of a war",
      "a 2-wheeled automotive vehicle for one or two people"
    ],
    "correctAnswer": "a connected series of military operations forming a distinct phase of a war",
    "difficulty": "Medium",
    "points": 120,
    "relationText": "\"campaign\" means: a connected series of military operations forming a distinct phase of a war."
  },
  {
    "id": 208,
    "type": "definition",
    "word": "asterisk",
    "instruction": "Click the best definition for",
    "options": [
      "a dispersing agent",
      "the telecommunications industry",
      "limited to invited participants",
      "to mark with an asterisk"
    ],
    "correctAnswer": "to mark with an asterisk",
    "difficulty": "Medium",
    "points": 120,
    "relationText": "\"asterisk\" means: to mark with an asterisk."
  },
  {
    "id": 209,
    "type": "definition",
    "word": "greenstuff",
    "instruction": "Click the best definition for",
    "options": [
      "of, relating to, or constituting muscle",
      "an anatomical part suggesting a helmet",
      "the blare of a trumpet or horn",
      "green vegetation used as foodstuff"
    ],
    "correctAnswer": "green vegetation used as foodstuff",
    "difficulty": "Harder",
    "points": 150,
    "relationText": "\"greenstuff\" means: green vegetation used as foodstuff."
  },
  {
    "id": 210,
    "type": "definition",
    "word": "tempestuous",
    "instruction": "Click the best definition for",
    "options": [
      "involving, encompassing, or extending across two or more races",
      "a square or spot resembling the markings of a checkerboard",
      "the quality or state of having many values, meanings, or appeals",
      "of, relating to, or resembling a tempest"
    ],
    "correctAnswer": "of, relating to, or resembling a tempest",
    "difficulty": "Harder",
    "points": 150,
    "relationText": "\"tempestuous\" means: of, relating to, or resembling a tempest."
  },
  {
    "id": 211,
    "type": "definition",
    "word": "kapellmeister",
    "instruction": "Click the best definition for",
    "options": [
      "the director of a choir or orchestra",
      "any of several small African antelopes comprising two genera (",
      "a highly polymerized globulin (as IgM) of high molecular weight",
      "to affect with visions or imaginary perceptions"
    ],
    "correctAnswer": "the director of a choir or orchestra",
    "difficulty": "Harder",
    "points": 150,
    "relationText": "\"kapellmeister\" means: the director of a choir or orchestra."
  },
  {
    "id": 212,
    "type": "definition",
    "word": "excommunicate",
    "instruction": "Click the best definition for",
    "options": [
      "to price below what is normal or below the real value",
      "to subject to excommunication",
      "impenetrable to bullets",
      "the drink of the Greek and Roman gods"
    ],
    "correctAnswer": "to subject to excommunication",
    "difficulty": "Harder",
    "points": 150,
    "relationText": "\"excommunicate\" means: to subject to excommunication."
  },
  {
    "id": 213,
    "type": "definition",
    "word": "detonation",
    "instruction": "Click the best definition for",
    "options": [
      "a planktonic animal",
      "either of two wild sheep (",
      "a beckoning gesture",
      "the action or process of detonating"
    ],
    "correctAnswer": "the action or process of detonating",
    "difficulty": "Harder",
    "points": 150,
    "relationText": "\"detonation\" means: the action or process of detonating."
  },
  {
    "id": 214,
    "type": "definition",
    "word": "bicameral",
    "instruction": "Click the best definition for",
    "options": [
      "undivided rule or absolute sovereignty by a single person",
      "an albumin that is obtained from whey and is similar to serum albumin",
      "having, consisting of, or based on two legislative chambers",
      "the act or process or an instance of transpiring"
    ],
    "correctAnswer": "having, consisting of, or based on two legislative chambers",
    "difficulty": "Harder",
    "points": 150,
    "relationText": "\"bicameral\" means: having, consisting of, or based on two legislative chambers."
  },
  {
    "id": 215,
    "type": "definition",
    "word": "upland",
    "instruction": "Click the best definition for",
    "options": [
      "high land esp. at some distance from the sea",
      "a ceramic ware made at Meissen near Dresden",
      "loss of physiological or psychological compensation",
      "freight transport by air in volume"
    ],
    "correctAnswer": "high land esp. at some distance from the sea",
    "difficulty": "Medium",
    "points": 120,
    "relationText": "\"upland\" means: high land esp. at some distance from the sea."
  },
  {
    "id": 216,
    "type": "definition",
    "word": "enumerate",
    "instruction": "Click the best definition for",
    "options": [
      "one who takes care of horses or mules",
      "to ascertain the number of",
      "serving, tending, or designed to illustrate",
      "a native or resident of Warsaw, Poland"
    ],
    "correctAnswer": "to ascertain the number of",
    "difficulty": "Harder",
    "points": 150,
    "relationText": "\"enumerate\" means: to ascertain the number of."
  },
  {
    "id": 217,
    "type": "definition",
    "word": "noctambulist",
    "instruction": "Click the best definition for",
    "options": [
      "consisting of bone",
      "an area fronting on a lake",
      "a person who walks while asleep",
      "traveling from place to place"
    ],
    "correctAnswer": "a person who walks while asleep",
    "difficulty": "Harder",
    "points": 150,
    "relationText": "\"noctambulist\" means: a person who walks while asleep."
  },
  {
    "id": 218,
    "type": "definition",
    "word": "bracing",
    "instruction": "Click the best definition for",
    "options": [
      "a person who has expert knowledge in a subject",
      "passage from one state, stage, subject, or place to another",
      "giving strength, vigor, or freshness",
      "the quality or state of being superior"
    ],
    "correctAnswer": "giving strength, vigor, or freshness",
    "difficulty": "Medium",
    "points": 120,
    "relationText": "\"bracing\" means: giving strength, vigor, or freshness."
  },
  {
    "id": 219,
    "type": "definition",
    "word": "virga",
    "instruction": "Click the best definition for",
    "options": [
      "a member of the dominant native people of Pegu division, Myanmar (Burma)",
      "suited to personal comfort or to easy performance",
      "the chief magistrate in the republics of Venice and Genoa",
      "wisps of precipitation evaporating before reaching the ground"
    ],
    "correctAnswer": "wisps of precipitation evaporating before reaching the ground",
    "difficulty": "Easy",
    "points": 100,
    "relationText": "\"virga\" means: wisps of precipitation evaporating before reaching the ground."
  },
  {
    "id": 220,
    "type": "definition",
    "word": "corrigible",
    "instruction": "Click the best definition for",
    "options": [
      "capable of being set right",
      "an open shed or shelter",
      "one that cooks: as",
      "to unwind a roll of"
    ],
    "correctAnswer": "capable of being set right",
    "difficulty": "Harder",
    "points": 150,
    "relationText": "\"corrigible\" means: capable of being set right."
  },
  {
    "id": 221,
    "type": "definition",
    "word": "incomprehensible",
    "instruction": "Click the best definition for",
    "options": [
      "to make a low whining plaintive or broken sound",
      "excision of all or part of the clitoris",
      "having or subject to no limits",
      "a native or inhabitant of Norway"
    ],
    "correctAnswer": "having or subject to no limits",
    "difficulty": "Harder",
    "points": 150,
    "relationText": "\"incomprehensible\" means: having or subject to no limits."
  },
  {
    "id": 222,
    "type": "definition",
    "word": "tarantism",
    "instruction": "Click the best definition for",
    "options": [
      "any of several plants having yellow flowers or smooth soft foliage: as",
      "to cultivate with a harrow",
      "a dancing mania or malady of late medieval Europe",
      "a schematic arrangement of the inflectional forms of a verb"
    ],
    "correctAnswer": "a dancing mania or malady of late medieval Europe",
    "difficulty": "Harder",
    "points": 150,
    "relationText": "\"tarantism\" means: a dancing mania or malady of late medieval Europe."
  },
  {
    "id": 223,
    "type": "definition",
    "word": "candor",
    "instruction": "Click the best definition for",
    "options": [
      "unstained purity",
      "limited in scope or understanding",
      "the supreme or ultimate reality: as",
      "a person who engages in fraud"
    ],
    "correctAnswer": "unstained purity",
    "difficulty": "Medium",
    "points": 120,
    "relationText": "\"candor\" means: unstained purity."
  },
  {
    "id": 224,
    "type": "definition",
    "word": "bottlebrush",
    "instruction": "Click the best definition for",
    "options": [
      "a small usu. terminal branch",
      "a brief survey or sketch",
      "any of a genus (",
      "macaroons made with bitter almonds"
    ],
    "correctAnswer": "any of a genus (",
    "difficulty": "Harder",
    "points": 150,
    "relationText": "\"bottlebrush\" means: any of a genus (."
  },
  {
    "id": 225,
    "type": "definition",
    "word": "dieback",
    "instruction": "Click the best definition for",
    "options": [
      "a short prayer comprising an invocation, petition, and conclusion",
      "to instruct and improve esp. in moral and religious knowledge",
      "a condition in woody plants in which peripheral parts are killed (as by parasites)",
      "relating to or specializing in the treatment of obesity"
    ],
    "correctAnswer": "a condition in woody plants in which peripheral parts are killed (as by parasites)",
    "difficulty": "Medium",
    "points": 120,
    "relationText": "\"dieback\" means: a condition in woody plants in which peripheral parts are killed (as by parasites)."
  },
  {
    "id": 226,
    "type": "definition",
    "word": "heptachlor",
    "instruction": "Click the best definition for",
    "options": [
      "the hair that grows on a man's face often excluding the mustache",
      "a person who writes or sings ballads",
      "a cyclodiene chlorinated hydrocarbon pesticide C",
      "a former European usu. gold coin"
    ],
    "correctAnswer": "a cyclodiene chlorinated hydrocarbon pesticide C",
    "difficulty": "Harder",
    "points": 150,
    "relationText": "\"heptachlor\" means: a cyclodiene chlorinated hydrocarbon pesticide C."
  },
  {
    "id": 227,
    "type": "definition",
    "word": "grandson",
    "instruction": "Click the best definition for",
    "options": [
      "less than normally or adequately saturated",
      "to be extraordinarily proud",
      "the son of one's son or daughter",
      "to postpone induction of (a person) into military service"
    ],
    "correctAnswer": "the son of one's son or daughter",
    "difficulty": "Medium",
    "points": 120,
    "relationText": "\"grandson\" means: the son of one's son or daughter."
  },
  {
    "id": 228,
    "type": "definition",
    "word": "diachrony",
    "instruction": "Click the best definition for",
    "options": [
      "produced at home",
      "diachronic analysis",
      "located in the vanguard",
      "in a gay manner"
    ],
    "correctAnswer": "diachronic analysis",
    "difficulty": "Harder",
    "points": 150,
    "relationText": "\"diachrony\" means: diachronic analysis."
  },
  {
    "id": 229,
    "type": "definition",
    "word": "langostino",
    "instruction": "Click the best definition for",
    "options": [
      "a tactless or awkward act",
      "any of several edible crustaceans (as of the genus",
      "any of various nitro derivatives of alkanes",
      "the quality or state of being bankrupt"
    ],
    "correctAnswer": "any of several edible crustaceans (as of the genus",
    "difficulty": "Harder",
    "points": 150,
    "relationText": "\"langostino\" means: any of several edible crustaceans (as of the genus."
  },
  {
    "id": 230,
    "type": "definition",
    "word": "biosphere",
    "instruction": "Click the best definition for",
    "options": [
      "having an affinity for electrons",
      "full of whispering sounds",
      "something in addition to what is expected or strictly due: as",
      "the part of the world in which life can exist"
    ],
    "correctAnswer": "the part of the world in which life can exist",
    "difficulty": "Harder",
    "points": 150,
    "relationText": "\"biosphere\" means: the part of the world in which life can exist."
  },
  {
    "id": 231,
    "type": "definition",
    "word": "isomeric",
    "instruction": "Click the best definition for",
    "options": [
      "of, relating to, or exhibiting isomerism",
      "the action or process of bearing or generating",
      "the condition of being dingy",
      "wisps of precipitation evaporating before reaching the ground"
    ],
    "correctAnswer": "of, relating to, or exhibiting isomerism",
    "difficulty": "Medium",
    "points": 120,
    "relationText": "\"isomeric\" means: of, relating to, or exhibiting isomerism."
  },
  {
    "id": 232,
    "type": "definition",
    "word": "votaress",
    "instruction": "Click the best definition for",
    "options": [
      "a woman who is a votary",
      "an infantry soldier",
      "any of a genus (",
      "a place or state of exile"
    ],
    "correctAnswer": "a woman who is a votary",
    "difficulty": "Medium",
    "points": 120,
    "relationText": "\"votaress\" means: a woman who is a votary."
  },
  {
    "id": 233,
    "type": "definition",
    "word": "mapping",
    "instruction": "Click the best definition for",
    "options": [
      "a poisonous alkaloid C",
      "lack of or freedom from sophistication",
      "existing or acting within the molecule",
      "the act or process of making a map"
    ],
    "correctAnswer": "the act or process of making a map",
    "difficulty": "Medium",
    "points": 120,
    "relationText": "\"mapping\" means: the act or process of making a map."
  },
  {
    "id": 234,
    "type": "definition",
    "word": "ditransitive",
    "instruction": "Click the best definition for",
    "options": [
      "able to take both a direct and an indirect object",
      "the composing or performing of ballads",
      "greater in dignity, rank, importance, or interest",
      "such as to make approach or passage difficult or impossible"
    ],
    "correctAnswer": "able to take both a direct and an indirect object",
    "difficulty": "Harder",
    "points": 150,
    "relationText": "\"ditransitive\" means: able to take both a direct and an indirect object."
  },
  {
    "id": 235,
    "type": "definition",
    "word": "computernik",
    "instruction": "Click the best definition for",
    "options": [
      "to thrust or push headfirst",
      "a computer enthusiast or expert",
      "a handheld device that aids in accomplishing a task",
      "a toxic alkaloid base [C"
    ],
    "correctAnswer": "a computer enthusiast or expert",
    "difficulty": "Harder",
    "points": 150,
    "relationText": "\"computernik\" means: a computer enthusiast or expert."
  },
  {
    "id": 236,
    "type": "definition",
    "word": "deniable",
    "instruction": "Click the best definition for",
    "options": [
      "capable of being denied",
      "not guided or determined by considerations of logic",
      "markedly friendly to France or French culture",
      "an intimate friend or associate"
    ],
    "correctAnswer": "capable of being denied",
    "difficulty": "Medium",
    "points": 120,
    "relationText": "\"deniable\" means: capable of being denied."
  },
  {
    "id": 237,
    "type": "definition",
    "word": "boink",
    "instruction": "Click the best definition for",
    "options": [
      "the dollar of the Republic of China (Taiwan)",
      "to copulate with",
      "any of several African mongooses",
      "to compare critically"
    ],
    "correctAnswer": "to copulate with",
    "difficulty": "Easy",
    "points": 100,
    "relationText": "\"boink\" means: to copulate with."
  },
  {
    "id": 238,
    "type": "definition",
    "word": "emendation",
    "instruction": "Click the best definition for",
    "options": [
      "a broad neck scarf that is looped under the chin",
      "mutual conversion",
      "a member of an American Indian people of eastern Canada",
      "the act or practice of emending"
    ],
    "correctAnswer": "the act or practice of emending",
    "difficulty": "Harder",
    "points": 150,
    "relationText": "\"emendation\" means: the act or practice of emending."
  },
  {
    "id": 239,
    "type": "definition",
    "word": "gastrovascular",
    "instruction": "Click the best definition for",
    "options": [
      "an abnormal increase of ketone bodies in the body",
      "functioning in both digestion and circulation",
      "to be needful or necessary",
      "showing no gratitude"
    ],
    "correctAnswer": "functioning in both digestion and circulation",
    "difficulty": "Harder",
    "points": 150,
    "relationText": "\"gastrovascular\" means: functioning in both digestion and circulation."
  },
  {
    "id": 240,
    "type": "definition",
    "word": "nominate",
    "instruction": "Click the best definition for",
    "options": [
      "to appoint or propose for appointment to an office or place",
      "a hold in which a wrestler encircles an opponent's head with one arm",
      "bringing some good thing not foreseen as certain",
      "not capable of being separated into component parts or elements"
    ],
    "correctAnswer": "to appoint or propose for appointment to an office or place",
    "difficulty": "Medium",
    "points": 120,
    "relationText": "\"nominate\" means: to appoint or propose for appointment to an office or place."
  },
  {
    "id": 241,
    "type": "definition",
    "word": "alveolus",
    "instruction": "Click the best definition for",
    "options": [
      "any of several aquatic or semiaquatic cresses",
      "a draped female figure supporting an entablature",
      "lacking proper respect or seriousness",
      "a small cavity or pit: as"
    ],
    "correctAnswer": "a small cavity or pit: as",
    "difficulty": "Medium",
    "points": 120,
    "relationText": "\"alveolus\" means: a small cavity or pit: as."
  },
  {
    "id": 242,
    "type": "definition",
    "word": "expat",
    "instruction": "Click the best definition for",
    "options": [
      "a thought or idea based on scanty evidence",
      "to utter successive chirping noises",
      "sunk to or existing in a low state or condition",
      "an expatriate person"
    ],
    "correctAnswer": "an expatriate person",
    "difficulty": "Easy",
    "points": 100,
    "relationText": "\"expat\" means: an expatriate person."
  },
  {
    "id": 243,
    "type": "definition",
    "word": "bagful",
    "instruction": "Click the best definition for",
    "options": [
      "as much or as many as a bag will hold",
      "the act of compensating",
      "having the surface roughened with granules",
      "an assembly of an irregular or unlawful character"
    ],
    "correctAnswer": "as much or as many as a bag will hold",
    "difficulty": "Medium",
    "points": 120,
    "relationText": "\"bagful\" means: as much or as many as a bag will hold."
  },
  {
    "id": 244,
    "type": "definition",
    "word": "vorticity",
    "instruction": "Click the best definition for",
    "options": [
      "a commentary on the Mishnah forming the second part of the Talmud",
      "the state of a fluid in vortical motion",
      "a man who indulges in coquetry",
      "expressing agreement"
    ],
    "correctAnswer": "the state of a fluid in vortical motion",
    "difficulty": "Harder",
    "points": 150,
    "relationText": "\"vorticity\" means: the state of a fluid in vortical motion."
  },
  {
    "id": 245,
    "type": "definition",
    "word": "immittance",
    "instruction": "Click the best definition for",
    "options": [
      "electrical admittance or impedance",
      "infestation with or disease caused by liver flukes (",
      "any of various orchids (genera",
      "to cause to disappear"
    ],
    "correctAnswer": "electrical admittance or impedance",
    "difficulty": "Harder",
    "points": 150,
    "relationText": "\"immittance\" means: electrical admittance or impedance."
  },
  {
    "id": 246,
    "type": "definition",
    "word": "cushaw",
    "instruction": "Click the best definition for",
    "options": [
      "a squash of any of several cultivars of winter squash (",
      "of, relating to, or involving both musculature and skeleton",
      "to strive to achieve or reach",
      "a representation or symbol of an object of worship"
    ],
    "correctAnswer": "a squash of any of several cultivars of winter squash (",
    "difficulty": "Medium",
    "points": 120,
    "relationText": "\"cushaw\" means: a squash of any of several cultivars of winter squash (."
  },
  {
    "id": 247,
    "type": "definition",
    "word": "lefty",
    "instruction": "Click the best definition for",
    "options": [
      "to become pregnant with (young)",
      "an advocate of leftism",
      "a vase-shaped pitcher or jug",
      "to represent as similar"
    ],
    "correctAnswer": "an advocate of leftism",
    "difficulty": "Easy",
    "points": 100,
    "relationText": "\"lefty\" means: an advocate of leftism."
  },
  {
    "id": 248,
    "type": "definition",
    "word": "enter",
    "instruction": "Click the best definition for",
    "options": [
      "a mill for grinding grain",
      "to speak or write jargon",
      "to change to stone",
      "to go or come in"
    ],
    "correctAnswer": "to go or come in",
    "difficulty": "Easy",
    "points": 100,
    "relationText": "\"enter\" means: to go or come in."
  },
  {
    "id": 249,
    "type": "definition",
    "word": "beautiful",
    "instruction": "Click the best definition for",
    "options": [
      "having qualities of beauty",
      "the action or process of entrapping",
      "people engaged in trade",
      "tablets or capsules of the sulfate of dextroamphetamine"
    ],
    "correctAnswer": "having qualities of beauty",
    "difficulty": "Harder",
    "points": 150,
    "relationText": "\"beautiful\" means: having qualities of beauty."
  },
  {
    "id": 250,
    "type": "definition",
    "word": "craniosynostosis",
    "instruction": "Click the best definition for",
    "options": [
      "a hooded sweatshirt",
      "a person whose age is in the nineties",
      "a small phagocyte",
      "premature fusion of the sutures of the skull"
    ],
    "correctAnswer": "premature fusion of the sutures of the skull",
    "difficulty": "Harder",
    "points": 150,
    "relationText": "\"craniosynostosis\" means: premature fusion of the sutures of the skull."
  },
  {
    "id": 251,
    "type": "definition",
    "word": "burdock",
    "instruction": "Click the best definition for",
    "options": [
      "any of a genus (",
      "having or marked with bands",
      "fine particles of matter (as of earth)",
      "a specialist in geometry"
    ],
    "correctAnswer": "any of a genus (",
    "difficulty": "Medium",
    "points": 120,
    "relationText": "\"burdock\" means: any of a genus (."
  },
  {
    "id": 252,
    "type": "definition",
    "word": "unbounded",
    "instruction": "Click the best definition for",
    "options": [
      "the office or mission of an apostle",
      "to kill by smashing the skull",
      "having no limit",
      "something that is impromptu"
    ],
    "correctAnswer": "having no limit",
    "difficulty": "Harder",
    "points": 150,
    "relationText": "\"unbounded\" means: having no limit."
  },
  {
    "id": 253,
    "type": "definition",
    "word": "dialectic",
    "instruction": "Click the best definition for",
    "options": [
      "the evening meal esp. when dinner is taken at midday",
      "being each individual or part of a group without exception",
      "to cause to lose or shift from an established center or focus",
      "discussion and reasoning by dialogue as a method of intellectual investigation"
    ],
    "correctAnswer": "discussion and reasoning by dialogue as a method of intellectual investigation",
    "difficulty": "Harder",
    "points": 150,
    "relationText": "\"dialectic\" means: discussion and reasoning by dialogue as a method of intellectual investigation."
  },
  {
    "id": 254,
    "type": "definition",
    "word": "escarpment",
    "instruction": "Click the best definition for",
    "options": [
      "living in a state of nature and not ordinarily tame or domesticated",
      "a master usu. in an art",
      "a steep slope in front of a fortification",
      "of, relating to, or being instinct"
    ],
    "correctAnswer": "a steep slope in front of a fortification",
    "difficulty": "Harder",
    "points": 150,
    "relationText": "\"escarpment\" means: a steep slope in front of a fortification."
  },
  {
    "id": 255,
    "type": "definition",
    "word": "catastrophe",
    "instruction": "Click the best definition for",
    "options": [
      "participating in or exhibiting codependency",
      "extending between the pupils of the eyes",
      "a person of great wickedness or maliciousness",
      "the final event of the dramatic action esp. of a tragedy"
    ],
    "correctAnswer": "the final event of the dramatic action esp. of a tragedy",
    "difficulty": "Harder",
    "points": 150,
    "relationText": "\"catastrophe\" means: the final event of the dramatic action esp. of a tragedy."
  },
  {
    "id": 256,
    "type": "definition",
    "word": "manille",
    "instruction": "Click the best definition for",
    "options": [
      "a large floating mass of ice detached from a glacier",
      "any of several Spanish argots",
      "a sharp-pointed pinnacle of rock",
      "the second highest trump in various card games (as ombre)"
    ],
    "correctAnswer": "the second highest trump in various card games (as ombre)",
    "difficulty": "Medium",
    "points": 120,
    "relationText": "\"manille\" means: the second highest trump in various card games (as ombre)."
  },
  {
    "id": 257,
    "type": "definition",
    "word": "bunyanesque",
    "instruction": "Click the best definition for",
    "options": [
      "tending or used to cure disease or relieve pain",
      "a flammable gaseous saturated cyclic hydrocarbon C",
      "a party or group (as within a government) that is often contentious or self-seeking",
      "of, relating to, or suggestive of the allegorical writings of John Bunyan"
    ],
    "correctAnswer": "of, relating to, or suggestive of the allegorical writings of John Bunyan",
    "difficulty": "Harder",
    "points": 150,
    "relationText": "\"bunyanesque\" means: of, relating to, or suggestive of the allegorical writings of John Bunyan."
  },
  {
    "id": 258,
    "type": "definition",
    "word": "supranational",
    "instruction": "Click the best definition for",
    "options": [
      "a native or inhabitant of England",
      "to deprive or dispossess esp. of property, authority, or title",
      "a Greek moon goddess often portrayed as a virgin huntress compare diana",
      "transcending national boundaries, authority, or interests"
    ],
    "correctAnswer": "transcending national boundaries, authority, or interests",
    "difficulty": "Harder",
    "points": 150,
    "relationText": "\"supranational\" means: transcending national boundaries, authority, or interests."
  },
  {
    "id": 259,
    "type": "definition",
    "word": "girlfriend",
    "instruction": "Click the best definition for",
    "options": [
      "a horse from New So. Wales",
      "to address by or in apostrophe",
      "a female friend",
      "to make profane"
    ],
    "correctAnswer": "a female friend",
    "difficulty": "Harder",
    "points": 150,
    "relationText": "\"girlfriend\" means: a female friend."
  },
  {
    "id": 260,
    "type": "definition",
    "word": "feeder",
    "instruction": "Click the best definition for",
    "options": [
      "the quality or state of being illegitimate",
      "being at variance",
      "chilled or partly frozen",
      "one that feeds: as"
    ],
    "correctAnswer": "one that feeds: as",
    "difficulty": "Medium",
    "points": 120,
    "relationText": "\"feeder\" means: one that feeds: as."
  },
  {
    "id": 261,
    "type": "definition",
    "word": "capsize",
    "instruction": "Click the best definition for",
    "options": [
      "to cause to overturn",
      "a specialist in cryptography: as",
      "an airplane that tows gliders",
      "a disturbed or uneasy state"
    ],
    "correctAnswer": "to cause to overturn",
    "difficulty": "Medium",
    "points": 120,
    "relationText": "\"capsize\" means: to cause to overturn."
  },
  {
    "id": 262,
    "type": "definition",
    "word": "ethyl",
    "instruction": "Click the best definition for",
    "options": [
      "something that is taught",
      "a carillon player",
      "shrinking from contact or familiarity",
      "an alkyl radical CH"
    ],
    "correctAnswer": "an alkyl radical CH",
    "difficulty": "Easy",
    "points": 100,
    "relationText": "\"ethyl\" means: an alkyl radical CH."
  },
  {
    "id": 263,
    "type": "definition",
    "word": "tolyl",
    "instruction": "Click the best definition for",
    "options": [
      "to strike with sudden fear",
      "a nonflammable toxic liquid C",
      "any of three monovalent radicals CH",
      "a seal used esp. as a mark of official approval"
    ],
    "correctAnswer": "any of three monovalent radicals CH",
    "difficulty": "Easy",
    "points": 100,
    "relationText": "\"tolyl\" means: any of three monovalent radicals CH."
  },
  {
    "id": 264,
    "type": "definition",
    "word": "esoteric",
    "instruction": "Click the best definition for",
    "options": [
      "exposed to or abounding in drafts of air",
      "to behave with pride or arrogance",
      "an electroencephalogram made with the electrodes in direct contact with the brain",
      "designed for or understood by the specially initiated alone"
    ],
    "correctAnswer": "designed for or understood by the specially initiated alone",
    "difficulty": "Medium",
    "points": 120,
    "relationText": "\"esoteric\" means: designed for or understood by the specially initiated alone."
  },
  {
    "id": 265,
    "type": "definition",
    "word": "corruption",
    "instruction": "Click the best definition for",
    "options": [
      "impairment of integrity, virtue, or moral principle",
      "having the characteristics of a kook",
      "containing or constituting a command",
      "to place or insert a tampon into"
    ],
    "correctAnswer": "impairment of integrity, virtue, or moral principle",
    "difficulty": "Harder",
    "points": 150,
    "relationText": "\"corruption\" means: impairment of integrity, virtue, or moral principle."
  },
  {
    "id": 266,
    "type": "definition",
    "word": "khanate",
    "instruction": "Click the best definition for",
    "options": [
      "to rush in forcibly or violently",
      "a mental or emotional letdown or collapse",
      "a one-masted fishing boat used on the English and Irish coasts",
      "the state or jurisdiction of a khan"
    ],
    "correctAnswer": "the state or jurisdiction of a khan",
    "difficulty": "Medium",
    "points": 120,
    "relationText": "\"khanate\" means: the state or jurisdiction of a khan."
  },
  {
    "id": 267,
    "type": "definition",
    "word": "computerize",
    "instruction": "Click the best definition for",
    "options": [
      "to carry out, control, or produce by means of a computer &#x2039",
      "a conductor used to establish electrical contact with a nonmetallic part of a circuit",
      "a table of departure and arrival times of trains, buses, or airplanes",
      "the physiological reception of chemical stimuli"
    ],
    "correctAnswer": "to carry out, control, or produce by means of a computer &#x2039",
    "difficulty": "Harder",
    "points": 150,
    "relationText": "\"computerize\" means: to carry out, control, or produce by means of a computer &#x2039."
  },
  {
    "id": 268,
    "type": "definition",
    "word": "decimate",
    "instruction": "Click the best definition for",
    "options": [
      "one living or born in a dale",
      "a yellow crystalline phosphoric ester C",
      "to select by lot and kill every tenth man of",
      "alternately covered and exposed by waves or tide"
    ],
    "correctAnswer": "to select by lot and kill every tenth man of",
    "difficulty": "Medium",
    "points": 120,
    "relationText": "\"decimate\" means: to select by lot and kill every tenth man of."
  },
  {
    "id": 269,
    "type": "definition",
    "word": "combat",
    "instruction": "Click the best definition for",
    "options": [
      "generally recognized",
      "filled or covered with cobwebs",
      "a fight or contest between individuals or groups",
      "a collection of individuals with similar interests or activities"
    ],
    "correctAnswer": "a fight or contest between individuals or groups",
    "difficulty": "Medium",
    "points": 120,
    "relationText": "\"combat\" means: a fight or contest between individuals or groups."
  },
  {
    "id": 270,
    "type": "definition",
    "word": "confederation",
    "instruction": "Click the best definition for",
    "options": [
      "having the force of a decree",
      "an act of confederating",
      "a worker's manual",
      "a field in which corn is grown"
    ],
    "correctAnswer": "an act of confederating",
    "difficulty": "Harder",
    "points": 150,
    "relationText": "\"confederation\" means: an act of confederating."
  },
  {
    "id": 271,
    "type": "definition",
    "word": "mendelian",
    "instruction": "Click the best definition for",
    "options": [
      "of, relating to, or having good digestion",
      "of or relating to marriage or the married state",
      "of, relating to, or according with Mendel's laws or Mendelism",
      "the dried partly fermented fatty seeds of a So. American evergreen tree ("
    ],
    "correctAnswer": "of, relating to, or according with Mendel's laws or Mendelism",
    "difficulty": "Harder",
    "points": 150,
    "relationText": "\"mendelian\" means: of, relating to, or according with Mendel's laws or Mendelism."
  },
  {
    "id": 272,
    "type": "definition",
    "word": "trusty",
    "instruction": "Click the best definition for",
    "options": [
      "disgusting or distasteful by reason of excess",
      "a charge for the use of a dock",
      "to move in a circle, circuit, or orbit",
      "a trusty or trusted person"
    ],
    "correctAnswer": "a trusty or trusted person",
    "difficulty": "Medium",
    "points": 120,
    "relationText": "\"trusty\" means: a trusty or trusted person."
  },
  {
    "id": 273,
    "type": "definition",
    "word": "immure",
    "instruction": "Click the best definition for",
    "options": [
      "to enclose within or as if within walls",
      "a glycoside containing the ring characteristic of furanose",
      "to an extreme degree",
      "being an inner activating or guiding force"
    ],
    "correctAnswer": "to enclose within or as if within walls",
    "difficulty": "Medium",
    "points": 120,
    "relationText": "\"immure\" means: to enclose within or as if within walls."
  },
  {
    "id": 274,
    "type": "definition",
    "word": "lichen",
    "instruction": "Click the best definition for",
    "options": [
      "any of several skin diseases characterized by a papular eruption",
      "resembling cotton in appearance or character: as",
      "a manager, breeder, or tender of livestock",
      "to insert, register, or enter in a list, catalog, or roll &#x2039;the school ~"
    ],
    "correctAnswer": "any of several skin diseases characterized by a papular eruption",
    "difficulty": "Medium",
    "points": 120,
    "relationText": "\"lichen\" means: any of several skin diseases characterized by a papular eruption."
  },
  {
    "id": 275,
    "type": "definition",
    "word": "morpheme",
    "instruction": "Click the best definition for",
    "options": [
      "a distinctive collocation of phonemes (as the free form",
      "to change through acculturation",
      "a sizable sheet of paper printed on one side (2)",
      "to give up resentment of or claim to requital for"
    ],
    "correctAnswer": "a distinctive collocation of phonemes (as the free form",
    "difficulty": "Medium",
    "points": 120,
    "relationText": "\"morpheme\" means: a distinctive collocation of phonemes (as the free form."
  },
  {
    "id": 276,
    "type": "definition",
    "word": "northeasterner",
    "instruction": "Click the best definition for",
    "options": [
      "a painful involuntary spasmodic contraction of a muscle",
      "relating to, containing, or having the properties of albumen or albumin",
      "a native or inhabitant of a northeastern region (as of the U.S.)",
      "one who installs, maintains, operates, or repairs electrical equipment"
    ],
    "correctAnswer": "a native or inhabitant of a northeastern region (as of the U.S.)",
    "difficulty": "Harder",
    "points": 150,
    "relationText": "\"northeasterner\" means: a native or inhabitant of a northeastern region (as of the U.S.)."
  },
  {
    "id": 277,
    "type": "definition",
    "word": "nuer",
    "instruction": "Click the best definition for",
    "options": [
      "inflammation of a diverticulum",
      "to display excessive or effusive goodwill for",
      "any of various shrubs or trees (genus",
      "a member of a Nilotic people of southern Sudan"
    ],
    "correctAnswer": "a member of a Nilotic people of southern Sudan",
    "difficulty": "Easy",
    "points": 100,
    "relationText": "\"nuer\" means: a member of a Nilotic people of southern Sudan."
  },
  {
    "id": 278,
    "type": "definition",
    "word": "learned",
    "instruction": "Click the best definition for",
    "options": [
      "one of a ruling body of 10",
      "characterized by or associated with learning",
      "associated in pairs in synapsis",
      "implanted in, occurring in, or administered by entering the eyeball"
    ],
    "correctAnswer": "characterized by or associated with learning",
    "difficulty": "Medium",
    "points": 120,
    "relationText": "\"learned\" means: characterized by or associated with learning."
  },
  {
    "id": 279,
    "type": "definition",
    "word": "longbowman",
    "instruction": "Click the best definition for",
    "options": [
      "a wavering between two or more possible courses of action",
      "a predominantly fawn-colored Old World bird (",
      "an archer who uses a longbow",
      "leaving no doubt"
    ],
    "correctAnswer": "an archer who uses a longbow",
    "difficulty": "Harder",
    "points": 150,
    "relationText": "\"longbowman\" means: an archer who uses a longbow."
  },
  {
    "id": 280,
    "type": "definition",
    "word": "flash",
    "instruction": "Click the best definition for",
    "options": [
      "one who swears to an affidavit",
      "borne, deposited, produced, or eroded by the wind",
      "having earned certification",
      "to break forth in or like a sudden flame or flare"
    ],
    "correctAnswer": "to break forth in or like a sudden flame or flare",
    "difficulty": "Easy",
    "points": 100,
    "relationText": "\"flash\" means: to break forth in or like a sudden flame or flare."
  },
  {
    "id": 281,
    "type": "definition",
    "word": "elect",
    "instruction": "Click the best definition for",
    "options": [
      "containing meal",
      "the 11th sign of the zodiac in astrology",
      "to deprive of magnetic properties",
      "carefully selected"
    ],
    "correctAnswer": "carefully selected",
    "difficulty": "Easy",
    "points": 100,
    "relationText": "\"elect\" means: carefully selected."
  },
  {
    "id": 282,
    "type": "definition",
    "word": "erotize",
    "instruction": "Click the best definition for",
    "options": [
      "the inability of two portions of matter to occupy the same space at the same time",
      "a rounded protuberance: as",
      "to invest with erotic significance or sexual feeling",
      "characterized by sinking or dropping"
    ],
    "correctAnswer": "to invest with erotic significance or sexual feeling",
    "difficulty": "Medium",
    "points": 120,
    "relationText": "\"erotize\" means: to invest with erotic significance or sexual feeling."
  },
  {
    "id": 283,
    "type": "definition",
    "word": "bong",
    "instruction": "Click the best definition for",
    "options": [
      "having more importance than others",
      "to breed together: as",
      "to cause to become partially or wholly unpolarized",
      "the deep resonant sound esp. of a bell"
    ],
    "correctAnswer": "the deep resonant sound esp. of a bell",
    "difficulty": "Easy",
    "points": 100,
    "relationText": "\"bong\" means: the deep resonant sound esp. of a bell."
  },
  {
    "id": 284,
    "type": "definition",
    "word": "toneme",
    "instruction": "Click the best definition for",
    "options": [
      "an intonation phoneme in a tone language",
      "small pieces of wood",
      "to intervene between parties with a view to reconciling differences",
      "a quantity drunk at one time"
    ],
    "correctAnswer": "an intonation phoneme in a tone language",
    "difficulty": "Medium",
    "points": 120,
    "relationText": "\"toneme\" means: an intonation phoneme in a tone language."
  },
  {
    "id": 285,
    "type": "definition",
    "word": "blatant",
    "instruction": "Click the best definition for",
    "options": [
      "a garden or park where wild animals are kept for exhibition",
      "noisy esp. in a vulgar or offensive manner",
      "characterized by certainty or security",
      "an advocate or supporter of union or unionism"
    ],
    "correctAnswer": "noisy esp. in a vulgar or offensive manner",
    "difficulty": "Medium",
    "points": 120,
    "relationText": "\"blatant\" means: noisy esp. in a vulgar or offensive manner."
  },
  {
    "id": 286,
    "type": "definition",
    "word": "imperious",
    "instruction": "Click the best definition for",
    "options": [
      "to sing or speak in a gentle murmuring manner",
      "befitting or characteristic of one of eminent rank or attainments",
      "to touch with the lips esp. as a mark of affection or greeting",
      "having or concerned with the power or property of contracting"
    ],
    "correctAnswer": "befitting or characteristic of one of eminent rank or attainments",
    "difficulty": "Harder",
    "points": 150,
    "relationText": "\"imperious\" means: befitting or characteristic of one of eminent rank or attainments."
  },
  {
    "id": 287,
    "type": "definition",
    "word": "locomotion",
    "instruction": "Click the best definition for",
    "options": [
      "a legendary Geatish warrior and hero of the Old English poem",
      "an apple with deep red skin and juicy somewhat tart flesh",
      "an agent used to kill algae",
      "an act or the power of moving from place to place"
    ],
    "correctAnswer": "an act or the power of moving from place to place",
    "difficulty": "Harder",
    "points": 150,
    "relationText": "\"locomotion\" means: an act or the power of moving from place to place."
  },
  {
    "id": 288,
    "type": "definition",
    "word": "benzanthracene",
    "instruction": "Click the best definition for",
    "options": [
      "incapable of being fatigued",
      "a name that precedes one's surname",
      "a crystalline carcinogenic cyclic hydrocarbon C",
      "marked by dissonance"
    ],
    "correctAnswer": "a crystalline carcinogenic cyclic hydrocarbon C",
    "difficulty": "Harder",
    "points": 150,
    "relationText": "\"benzanthracene\" means: a crystalline carcinogenic cyclic hydrocarbon C."
  },
  {
    "id": 289,
    "type": "definition",
    "word": "endow",
    "instruction": "Click the best definition for",
    "options": [
      "to retrace one's course",
      "to clear from alleged fault or guilt",
      "a weighted weapon similar to a blackjack",
      "to furnish with an income"
    ],
    "correctAnswer": "to furnish with an income",
    "difficulty": "Easy",
    "points": 100,
    "relationText": "\"endow\" means: to furnish with an income."
  },
  {
    "id": 290,
    "type": "definition",
    "word": "chibcha",
    "instruction": "Click the best definition for",
    "options": [
      "having a chemical valence of three",
      "any of several American songbirds (genus",
      "a member of an Indian people of central Colombia",
      "the action or an instance of correcting: as"
    ],
    "correctAnswer": "a member of an Indian people of central Colombia",
    "difficulty": "Medium",
    "points": 120,
    "relationText": "\"chibcha\" means: a member of an Indian people of central Colombia."
  }
];
