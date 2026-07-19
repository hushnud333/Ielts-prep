export interface SpeakingTips {
  topicName: string;
  fluencyCoherence: {
    tips: string[];
    connectors: string[];
  };
  lexicalResource: {
    tips: string[];
    vocabulary: { word: string; definition: string }[];
  };
  grammaticalRange: {
    tips: string[];
    structures: string[];
  };
  pronunciation: {
    tips: string[];
    words: string[];
  };
}

export function getDynamicTips(question: string, isPart2: boolean): SpeakingTips {
  const qLower = question.toLowerCase();

  // Tech / AI / Robots topic
  if (
    qLower.includes("robot") ||
    qLower.includes("ai") ||
    qLower.includes("artificial intelligence") ||
    qLower.includes("technology") ||
    qLower.includes("device") ||
    qLower.includes("electronic")
  ) {
    return {
      topicName: "Technology & Artificial Intelligence",
      fluencyCoherence: {
        tips: [
          isPart2
            ? "In Part 2, structure your response chronologically: from your first encounter with the technology to its daily utility."
            : "Keep your response fluid. Avoid long pauses trying to remember technical words; use simpler descriptive phrases instead.",
          "Link your opinions about technology using contrast markers to show you can handle complex discussions."
        ],
        connectors: ["Furthermore", "On the other hand", "In this day and age", "Consequently", "That being said"]
      },
      lexicalResource: {
        tips: [
          "Avoid repeating 'useful' or 'good'. Instead, use advanced lexical items describing utility, impact, or sophistication.",
          "Use precise verbs like 'streamline', 'revolutionize', or 'integrate'."
        ],
        vocabulary: [
          { word: "Cutting-edge", definition: "Highly advanced; state-of-the-art." },
          { word: "Obsolete", definition: "No longer produced or used; out of date." },
          { word: "Streamline", definition: "Make an organization or system more efficient." },
          { word: "Ubiquitous", definition: "Present, appearing, or found everywhere." },
          { word: "Automation", definition: "The use of automatic equipment in manufacturing or other processes." }
        ]
      },
      grammaticalRange: {
        tips: [
          "Use present perfect to express changes over time (e.g., 'AI has revolutionized...').",
          "Try conditional sentences to hypothesize about future outcomes (e.g., 'If we rely too heavily on automation, we might lose...')."
        ],
        structures: [
          "Subject + has/have + past participle + since + [point in time]",
          "Conditional type 2: If + Past Simple, would + Verb"
        ]
      },
      pronunciation: {
        tips: [
          "Be careful with the word stress on technology-related terms. 'Technology' has stress on the second syllable.",
          "Avoid clipping consonants in multi-syllable terms like 'artificial'."
        ],
        words: ["Tech-NOL-o-gy (stress on NOL)", "Ar-ti-FI-cial (stress on FI)", "Au-to-MA-tion (stress on MA)"]
      }
    };
  }

  // Places / Cities / Crowded / Landmark
  if (
    qLower.includes("city") ||
    qLower.includes("place") ||
    qLower.includes("crowded") ||
    qLower.includes("hometown") ||
    qLower.includes("building") ||
    qLower.includes("landmark") ||
    qLower.includes("cafe") ||
    qLower.includes("coffee") ||
    qLower.includes("where")
  ) {
    return {
      topicName: "Places, Travel & Environments",
      fluencyCoherence: {
        tips: [
          "When describing a place, use spatial adjectives to paint a mental picture instead of just listing features.",
          "Signpost your transitions between describing the physical atmosphere and your personal feelings/recollections."
        ],
        connectors: ["Nestled in", "On the outskirts of", "Within walking distance", "Boasting a...", "To the best of my recollection"]
      },
      lexicalResource: {
        tips: [
          "Ditch generic words like 'beautiful', 'nice', or 'crowded'. Use powerful sensory adjectives.",
          "Incorporate descriptive nouns describing architecture, mood, or density."
        ],
        vocabulary: [
          { word: "Picturesque", definition: "Visually attractive, especially in a quaint or charming way." },
          { word: "Bustling", definition: "Full of activity; lively and busy." },
          { word: "Hustle and bustle", definition: "Busy, noisy activity (usually of a city)." },
          { word: "Architectural marvel", definition: "A building or structure that is exceptionally beautiful or complex." },
          { word: "Serene", definition: "Calm, peaceful, and untroubled." }
        ]
      },
      grammaticalRange: {
        tips: [
          "Utilize relative clauses to add descriptions smoothly (e.g., 'The cafe, which is situated near...').",
          "Use past narrative tenses (Past Continuous / Past Perfect) if recounting a specific visit."
        ],
        structures: [
          "Noun + [non-defining relative clause with 'which' or 'where']",
          "I had never seen such a... until I visited..."
        ]
      },
      pronunciation: {
        tips: [
          "Focus on the soft 's' sounds in 'picturesque' and avoid putting too much stress on the end of words.",
          "Ensure correct vowel length in words like 'scenery' vs 'scenic'."
        ],
        words: ["Pic-tur-ESQUE (stress on ESQUE)", "SCE-ne-ry (long E sound)", "SCE-nic (short E/I sound)"]
      }
    };
  }

  // Study / Work / Business / Career
  if (
    qLower.includes("study") ||
    qLower.includes("work") ||
    qLower.includes("job") ||
    qLower.includes("career") ||
    qLower.includes("business") ||
    qLower.includes("businessperson") ||
    qLower.includes("talent") ||
    qLower.includes("successful")
  ) {
    return {
      topicName: "Work, Study & Success",
      fluencyCoherence: {
        tips: [
          "Express clear transitions between your tasks/studies and your long-term ambitions.",
          "Ensure you structure answers explaining cause and effect when describing careers or skills."
        ],
        connectors: ["With a view to", "First and foremost", "In the long run", "To be precise", "As a result of"]
      },
      lexicalResource: {
        tips: [
          "Replace standard verbs like 'study' or 'do' with collocations related to vocational achievement or tasks.",
          "Describe professional characteristics using high-level adjectives."
        ],
        vocabulary: [
          { word: "Lucrative", definition: "Producing a great deal of profit or wealth." },
          { word: "Perseverance", definition: "Persistence in doing something despite difficulty or delay in achieving success." },
          { word: "Meticulous", definition: "Showing great attention to detail; very careful and precise." },
          { word: "To carve out a niche", definition: "To establish a unique, comfortable, or secure professional role." },
          { word: "Demanding", definition: "Requiring much skill, effort, or time." }
        ]
      },
      grammaticalRange: {
        tips: [
          "Express future intention using advanced future constructions (e.g., 'I hope to be...', 'I am planning on...').",
          "Use inversion or cleft sentences for strong emphasis (e.g., 'What I find most rewarding about my job is...')."
        ],
        structures: [
          "Cleft sentence: What + Subject + Verb + is/was + [emphasized part]",
          "Future Perfect: I hope I will have completed my degree by..."
        ]
      },
      pronunciation: {
        tips: [
          "Mind the syllable count and stress in 'career' vs 'carrier'. 'Career' has stress on the second syllable.",
          "Pronounce silent letters or ending sounds clearly in words like 'perseverance'."
        ],
        words: ["Ca-REER (stress on REER)", "MET-i-cu-lous (stress on MET)", "Suc-CESS-ful (stress on CESS)"]
      }
    };
  }

  // Health / Exercise / Outdoors / Leisure / Run
  if (
    qLower.includes("run") ||
    qLower.includes("running") ||
    qLower.includes("exercise") ||
    qLower.includes("healthy") ||
    qLower.includes("sport") ||
    qLower.includes("outdoors") ||
    qLower.includes("activity") ||
    qLower.includes("leisure")
  ) {
    return {
      topicName: "Health, Exercise & Leisure",
      fluencyCoherence: {
        tips: [
          "Signpost how often you participate in the activity, explaining the physical benefits alongside mental relaxation.",
          "Connect points by showing how your current fitness/leisure habits contrast with those from your childhood."
        ],
        connectors: ["On a regular basis", "Once in a blue moon", "Not only that, but", "To clear my mind", "It keeps me in shape"]
      },
      lexicalResource: {
        tips: [
          "Use specialized synonyms for exercise, fitness, and state of mind rather than just 'good' or 'fun'.",
          "Incorporate idioms or common collocations about health."
        ],
        vocabulary: [
          { word: "Sedentary", definition: "Tending to spend much time seated; inactive." },
          { word: "Reinvigorated", definition: "Filled with new energy or strength." },
          { word: "A picture of health", definition: "An idiom meaning someone is extremely healthy and fit." },
          { word: "Endurance", definition: "The ability to sustain a prolonged stressful effort or activity." },
          { word: "Therapeutic", definition: "Having a healing or soothing effect on mind or body." }
        ]
      },
      grammaticalRange: {
        tips: [
          "Compare past habits using 'used to' or 'would' (e.g., 'I used to be quite lazy, but now...').",
          "Incorporate modal verbs for suggestion or advice (e.g., 'People should definitely set aside time...')."
        ],
        structures: [
          "Subject + used to + infinitive verb",
          "Gerund as a Subject: 'Engaging in outdoor sports is vital because...'"
        ]
      },
      pronunciation: {
        tips: [
          "Pay close attention to vowel sounds in 'therapeutic' and soft nasal ending sounds on words ending in '-ing'.",
          "Pronounce multi-syllable nouns like 'endurance' clearly without rushing."
        ],
        words: ["Ther-a-PEU-tic (stress on PEU)", "En-DUR-ance (stress on DUR)", "Sed-en-tary (stress on SED)"]
      }
    };
  }

  // Media / Social Media / Advertisements
  if (
    qLower.includes("social media") ||
    qLower.includes("app") ||
    qLower.includes("website") ||
    qLower.includes("ad") ||
    qLower.includes("advertisement") ||
    qLower.includes("internet") ||
    qLower.includes("platform")
  ) {
    return {
      topicName: "Media & Digital Communication",
      fluencyCoherence: {
        tips: [
          "Express balanced view points. Start with why social platforms are useful, then transition to their potential pitfalls.",
          "Use discourse markers of addition and contrast to structure long arguments logically."
        ],
        connectors: ["Paradoxically", "In addition to", "In my estimation", "Broadly speaking", "Ultimately"]
      },
      lexicalResource: {
        tips: [
          "Utilize collocations related to online interaction, network psychology, and algorithms.",
          "Use formal verbs describing marketing impact or digital connectivity."
        ],
        vocabulary: [
          { word: "Algorithm", definition: "A process or set of rules followed by a computer in calculations." },
          { word: "Persuasive", definition: "Good at convincing someone to do or believe something through reasoning." },
          { word: "Consumer culture", definition: "A form of material culture facilitated by market economies." },
          { word: "Double-edged sword", definition: "Something that has or can have both favorable and unfavorable consequences." },
          { word: "Engaging", definition: "Charming, interesting, or attention-grabbing." }
        ]
      },
      grammaticalRange: {
        tips: [
          "Construct passive voice statements when discussing advertisements or algorithmic actions (e.g., 'We are constantly bombarded by ads...').",
          "Employ complex noun clauses as subjects."
        ],
        structures: [
          "Passive voice: Subject + is/are/was/were + past participle",
          "Noun clause: 'What concerns me the most about social media is...'"
        ]
      },
      pronunciation: {
        tips: [
          "The word 'advertisement' has two main pronunciations. In British English, stress is on 'VER', whereas US stresses 'TI'." ,
          "Check vowel sounds in words like 'algorithm'."
        ],
        words: ["Ad-VER-tise-ment (UK) / Ad-ver-TISE-ment (US)", "Al-go-ri-thm (short i sound)", "Per-SUA-sive (stress on SUA)"]
      }
    };
  }

  // Default General Tips Profile (if no keyword matches)
  return {
    topicName: isPart2 ? "Cue Card Description Task" : "General Personal Topic",
    fluencyCoherence: {
      tips: [
        isPart2
          ? "Ensure you cover all bullet points on your card, but don't limit yourself to them. Expand with natural detail."
          : "Avoid one-word answers. Aim to speak for 30-40 seconds per question in Part 1 to demonstrate fluency.",
        "Use transition words to bridge ideas instead of repeating basic connectors like 'and' or 'because'."
      ],
      connectors: ["Having said that", "Essentially", "To put it another way", "For instance", "What's more"]
    },
    lexicalResource: {
      tips: [
        "Incorporate a mix of idiomatic phrasing and precise vocabulary terms.",
        "Paraphrase the examiner's question instead of echoing it back using the exact same words."
      ],
      vocabulary: [
        { word: "Invaluable", definition: "Extremely useful; indispensable." },
        { word: "To a great extent", definition: "Mostly; largely; to a significant degree." },
        { word: "Fascinating", definition: "Extremely interesting." },
        { word: "Incorporate", definition: "Take in or contain something as part of a whole." },
        { word: "Crucial", definition: "Decisive or critical, especially in the success of something." }
      ]
    },
    grammaticalRange: {
      tips: [
        "Incorporate a mix of simple and complex sentence patterns.",
        "Demonstrate error-free simple tenses alongside advanced modal expressions."
      ],
      structures: [
        "Compound sentence using FANBOYS connectors (for, and, nor, but, or, yet, so)",
        "Complex sentence using subordinating conjunctions (although, since, even though)"
      ]
    },
    pronunciation: {
      tips: [
        "Speak with expressive intonation to show enthusiasm or shift emphasis on key descriptive adjectives.",
        "Pronounce word endings clearly, ensuring plural 's' and past tense 'ed' suffixes are fully audible."
      ],
      words: ["IN-val-u-a-ble (stress on IN)", "FAS-ci-na-ting (stress on FAS)", "Par-a-phrase (stress on Par)"]
    }
  };
}
