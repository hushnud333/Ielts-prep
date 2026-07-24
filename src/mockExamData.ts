import { ReadingMaterial, IELTSQuestionType } from "./types";

export interface MockExamQuestion {
  questionNumber: number;
  part: number; // 1, 2, or 3
  questionType: IELTSQuestionType | string;
  questionText: string;
  options?: string[];
  maxWords?: string;
  inputPlaceholder?: string;
  diagramUrl?: string;
  correctAnswer: string;
  explanation: string;
}

export interface MockExamPassage {
  part: number;
  title: string;
  difficulty: "easy" | "hard";
  passageText: string;
}

export const MOCK_EXAM_PASSAGES: MockExamPassage[] = [
  {
    part: 1,
    title: "The Local Library: A Community Hub",
    difficulty: "easy",
    passageText: `Paragraph A
Modern public libraries are much more than just places to borrow books. Today, they serve as active community hubs that offer many different services for people of all ages. In many towns and cities, the local library has become the heart of the community, helping people learn, connect, and access technology.

Paragraph B
One of the most popular sections in a modern library is the computer lab. Here, visitors can use computers for free to check their email, search for jobs, or write reports. Libraries also provide free high-speed Wi-Fi, which is very helpful for students and remote workers who need a quiet place to study or work. For people who do not have computer access at home, the library is an essential resource that helps them stay connected to the modern world.

Paragraph C
In addition to technology, libraries offer many educational programs. For young children, there are weekly reading circles and storytelling sessions that help them enjoy books from an early age. For adults, libraries often host language classes, computer training workshops, and book discussion clubs. These programs are usually free and run by friendly volunteers or librarians.

Paragraph D
Finally, libraries provide comfortable spaces for social interaction. Many libraries now have small cafes or open seating areas where people can meet and talk. Some libraries also rent out meeting rooms to local clubs and groups. By providing these welcoming spaces, libraries help reduce loneliness and bring community members closer together. Furthermore, some municipal libraries have partnered with local art leagues to hold rotating exhibitions, showcasing painters and sculptors from the local area.`
  },
  {
    part: 2,
    title: "The Rise of Urban Agriculture: Cultivating the Concrete Jungle",
    difficulty: "easy",
    passageText: `Paragraph A: A Shift in Global Agriculture
As global populations increasingly concentrate in urban centers, the traditional paradigm of agricultural production is undergoing a profound shift. Urban agriculture, defined as the cultivation of crops and rearing of animals within city limits, has transformed from a niche community hobby into a critical mechanism for modern food security and environmental sustainability.

Paragraph B: Vertical Farming Engineering
Among the various methodologies employed in urban agriculture, vertical farming stands out as a highly innovative engineering feat. This technique involves stacking crops vertically in multi-story structures, often inside abandoned warehouses or high-rise basements. By employing hydroponic or aeroponic growing mediums—where plant roots are suspended in nutrient-filled water or mist instead of soil—vertical farms eliminate the need for heavy arable land. Moreover, controlled environment agriculture (CEA) technology allows operators to regulate temperature, humidity, and light spectrum using highly efficient LED arrays, maximizing photosynthesis rates throughout the year regardless of external weather conditions.

Paragraph C: Environmental Advantages
Proponents of urban farming highlight its extensive environmental benefits. Chief among these is the drastic reduction in 'food miles'—the distance food travels from farm to fork. Because urban farms are located in close proximity to their end consumers, the greenhouse gas emissions associated with long-distance transportation and cold-chain refrigeration are virtually eliminated. Additionally, advanced vertical farms utilize closed-loop water recirculation systems, consuming up to 95% less water than traditional open-field agriculture, making it exceptionally viable for water-scarce metropolitan areas.

Paragraph D: Financial and Technical Challenges
However, the widespread implementation of urban agriculture is not without significant obstacles. The most substantial challenge is the exorbitant cost of urban real estate and energy. Operating high-powered LED arrays and temperature control systems consumes vast amounts of electricity, which can undermine the ecological benefits if the municipal power grid is reliant on fossil fuels. Furthermore, the selection of crops viable for vertical farming is currently limited; leafy greens and herbs thrive under these conditions, whereas staple calorie-dense crops like wheat, rice, and maize require far too much horizontal space and energy to be economically feasible.`
  },
  {
    part: 3,
    title: "Exploring the Deep: Hydrothermal Vents and Extremophiles",
    difficulty: "hard",
    passageText: `Paragraph A: The Discovery of Abyss Life
Deep beneath the ocean’s surface, far beyond the reach of sunlight, lies an environment once believed to be completely devoid of life. In 1977, oceanographers exploring the Galapagos Rift made a groundbreaking discovery: hydrothermal vents spewing superheated, mineral-rich water from beneath the earth's crust. Surprisingly, these underwater chimneys were surrounded by thriving communities of bizarre organisms, including giant tube worms, blind shrimp, and unique crabs.

Paragraph B: The Chemistry of Chemosynthesis
These ecosystems do not rely on photosynthesis, the process by which terrestrial plants convert sunlight into chemical energy. Instead, they depend on chemosynthesis, a process executed by specialized bacteria. These microorganisms harness energy from the chemical bonds of hydrogen sulfide and other chemicals dissolved in the vent fluids, converting them into organic matter. This organic matter forms the base of a unique and resilient deep-sea food web.

Paragraph C: Survival Under Extreme Conditions
Organisms that survive around hydrothermal vents are classified as extremophiles due to their ability to withstand environmental factors that would be lethal to most other forms of life. These include crushing water pressures exceeding 300 atmospheres, toxic chemical concentrations, and massive temperature fluctuations, where water temperature can drop from 400°C near the vent exit to just 2°C in the surrounding abyss within a span of a few meters.

Paragraph D: Implications for Astrobiology and Medicine
Scientific interest in extremophiles extends far beyond oceanography. Astrobiologists study these organisms to understand the limits of life on Earth and to formulate theories about potential life forms on other planets or icy moons, such as Jupiter's Europa or Saturn's Enceladus, which are suspected to possess subterranean liquid oceans heated by geothermal activity. Furthermore, biochemists are researching the unique, heat-resistant enzymes produced by these bacteria, which find practical applications in industrial processes, such as molecular diagnostics and genetic sequencing.`
  }
];

export const MOCK_EXAM_QUESTIONS: MockExamQuestion[] = [
  // --- PART 1 (Questions 1 - 13) ---
  // TYPE 1: FORM FILLING / SENTENCE COMPLETION (Q1-Q4)
  {
    questionNumber: 1,
    part: 1,
    questionType: "form-filling",
    questionText: "Complete the sentence: Modern public libraries function primarily as active ________ for people of all ages.",
    maxWords: "NO MORE THAN TWO WORDS",
    inputPlaceholder: "Type missing word(s)...",
    correctAnswer: "community hubs",
    explanation: "Paragraph A states: 'they serve as active community hubs that offer many different services...'"
  },
  {
    questionNumber: 2,
    part: 1,
    questionType: "sentence-completion",
    questionText: "In the library's computer lab, visitors are allowed to use computers for free to search for ________.",
    maxWords: "NO MORE THAN TWO WORDS",
    inputPlaceholder: "Type missing word(s)...",
    correctAnswer: "jobs",
    explanation: "Paragraph B states: 'visitors can use computers for free to check their email, search for jobs...'"
  },
  {
    questionNumber: 3,
    part: 1,
    questionType: "form-filling",
    questionText: "Weekly reading circles and storytelling sessions are specially organized for ________.",
    maxWords: "NO MORE THAN TWO WORDS",
    inputPlaceholder: "Type missing word(s)...",
    correctAnswer: "young children",
    explanation: "Paragraph C notes: 'For young children, there are weekly reading circles...'"
  },
  {
    questionNumber: 4,
    part: 1,
    questionType: "sentence-completion",
    questionText: "To display local creative works, some libraries host rotating exhibitions with local ________.",
    maxWords: "NO MORE THAN TWO WORDS",
    inputPlaceholder: "Type missing word(s)...",
    correctAnswer: "art leagues",
    explanation: "Paragraph D explains: 'partnered with local art leagues to hold rotating exhibitions...'"
  },

  // TYPE 2: TRUE / FALSE / NOT GIVEN (Q5-Q8)
  {
    questionNumber: 5,
    part: 1,
    questionType: "true-false-not-given",
    questionText: "Library visitors are required to pay a fee to access the computer lab.",
    correctAnswer: "False",
    explanation: "Paragraph B states visitors can use computers 'for free'."
  },
  {
    questionNumber: 6,
    part: 1,
    questionType: "true-false-not-given",
    questionText: "High-speed Wi-Fi is beneficial for students and remote workers.",
    correctAnswer: "True",
    explanation: "Paragraph B states Wi-Fi is 'very helpful for students and remote workers'."
  },
  {
    questionNumber: 7,
    part: 1,
    questionType: "true-false-not-given",
    questionText: "All adult educational programs are taught exclusively by university professors.",
    correctAnswer: "False",
    explanation: "Paragraph C states programs are run by 'friendly volunteers or librarians'."
  },
  {
    questionNumber: 8,
    part: 1,
    questionType: "true-false-not-given",
    questionText: "The local council funds all coffee purchases in library cafes.",
    correctAnswer: "Not Given",
    explanation: "Paragraph D mentions small cafes in libraries, but does not state who funds coffee purchases."
  },

  // TYPE 3: MULTIPLE CHOICE (Q9-Q13)
  {
    questionNumber: 9,
    part: 1,
    questionType: "multiple-choice",
    questionText: "What main purpose do modern libraries serve beyond book lending?",
    options: [
      "A) Commercial coffee distribution",
      "B) Active community hubs providing technology and learning resources",
      "C) Specialized sports training facilities",
      "D) Government passport application centers"
    ],
    correctAnswer: "B",
    explanation: "Paragraph A states libraries serve as active community hubs for learning and technology."
  },
  {
    questionNumber: 10,
    part: 1,
    questionType: "multiple-choice",
    questionText: "Who helps instruct or host adult language classes and workshops in libraries?",
    options: [
      "A) Paid private tutors",
      "B) University professors",
      "C) Friendly volunteers or librarians",
      "D) International exchange directors"
    ],
    correctAnswer: "C",
    explanation: "Paragraph C explicitly mentions volunteers and librarians."
  },
  {
    questionNumber: 11,
    part: 1,
    questionType: "multiple-choice",
    questionText: "What feature is mentioned as helping reduce social isolation?",
    options: [
      "A) Automatic book sorting machines",
      "B) Quiet study cubicles with soundproofing",
      "C) Open seating areas, cafes, and meeting rooms",
      "D) High-resolution surveillance systems"
    ],
    correctAnswer: "C",
    explanation: "Paragraph D notes welcoming spaces like cafes and seating areas help reduce loneliness."
  },
  {
    questionNumber: 12,
    part: 1,
    questionType: "multiple-choice",
    questionText: "How have art exhibitions affected library attendance?",
    options: [
      "A) They decreased overall foot traffic.",
      "B) They attracted visitors who might not otherwise visit a library.",
      "C) They forced libraries to reduce opening hours.",
      "D) They caused controversy among municipal officials."
    ],
    correctAnswer: "B",
    explanation: "Paragraph D mentions exhibitions have 'drawn visitors who might not otherwise step foot in a library.'"
  },
  {
    questionNumber: 13,
    part: 1,
    questionType: "multiple-choice",
    questionText: "Which group benefits specifically from quiet study environments provided by libraries?",
    options: [
      "A) Preschool toddlers",
      "B) Students and remote workers",
      "C) Professional athletes",
      "D) Construction supervisors"
    ],
    correctAnswer: "B",
    explanation: "Paragraph B mentions Wi-Fi and quiet spaces are helpful for students and remote workers."
  },

  // --- PART 2 (Questions 14 - 27) ---
  // TYPE 4: MATCHING HEADINGS (Q14-Q17)
  {
    questionNumber: 14,
    part: 2,
    questionType: "matching-headings",
    questionText: "Select the most appropriate heading for Paragraph A:",
    options: [
      "i. The Financial and Energy Costs of Artificial Light",
      "ii. Re-evaluating Urban Space for Food Security",
      "iii. A Shift in Global Population and Food Production Paradigms",
      "iv. Reducing Food Miles and Water Recirculation",
      "v. Hydroponic Engineering in Multi-story Buildings"
    ],
    correctAnswer: "iii",
    explanation: "Paragraph A focuses on urban population shift and the changing paradigm of agricultural production."
  },
  {
    questionNumber: 15,
    part: 2,
    questionType: "matching-headings",
    questionText: "Select the most appropriate heading for Paragraph B:",
    options: [
      "i. The Financial and Energy Costs of Artificial Light",
      "ii. Controlled Environment Agriculture and Vertical Stacking",
      "iii. Re-evaluating Urban Space for Food Security",
      "iv. Reducing Food Miles and Water Recirculation",
      "v. Traditional Arable Land Requirements"
    ],
    correctAnswer: "ii",
    explanation: "Paragraph B details vertical farming technology, hydroponics, and controlled environment agriculture (CEA)."
  },
  {
    questionNumber: 16,
    part: 2,
    questionType: "matching-headings",
    questionText: "Select the most appropriate heading for Paragraph C:",
    options: [
      "i. Ecological Advantages: Reduced Emissions and Water Conservation",
      "ii. High Electricity Demands and Fossil Fuel Reliance",
      "iii. Crop Selection Limitations in Urban Farming",
      "iv. The History of Open-Field Agriculture",
      "v. Cold-Chain Refrigeration Costs"
    ],
    correctAnswer: "i",
    explanation: "Paragraph C describes environmental benefits, zero 'food miles' emissions, and 95% water savings."
  },
  {
    questionNumber: 17,
    part: 2,
    questionType: "matching-headings",
    questionText: "Select the most appropriate heading for Paragraph D:",
    options: [
      "i. Advantages of Leafy Greens over Staple Crops",
      "ii. Financial, Energy, and Crop Viability Obstacles",
      "iii. How Water-Scarce Cities Benefit from Hydroponics",
      "iv. Stacking Methods in High-Rise Basements",
      "v. Municipal Power Grid Overhaul Strategies"
    ],
    correctAnswer: "ii",
    explanation: "Paragraph D covers major obstacles: expensive real estate, high electricity consumption, and limited crop selection."
  },

  // TYPE 5: MATCHING FEATURES / MATCHING (Q18-Q21)
  {
    questionNumber: 18,
    part: 2,
    questionType: "matching",
    questionText: "Match the statement: 'Eliminates the requirement for heavy arable soil by suspending roots in mist or water.'",
    options: [
      "A) Hydroponics and Aeroponics",
      "B) Open-Field Agriculture",
      "C) Cold-Chain Refrigeration",
      "D) Traditional Crop Rotation"
    ],
    correctAnswer: "A",
    explanation: "Paragraph B explicitly describes hydroponic or aeroponic growing mediums where plant roots are suspended in water or mist."
  },
  {
    questionNumber: 19,
    part: 2,
    questionType: "matching",
    questionText: "Match the concept: 'Dramatically reduces transportation emissions by placing production near consumers.'",
    options: [
      "A) Controlled Environment Agriculture",
      "B) Food Miles Reduction",
      "C) Soil Degradation",
      "D) Monoculture Farming"
    ],
    correctAnswer: "B",
    explanation: "Paragraph C describes 'food miles' reduction as eliminating transport and cold-chain emissions."
  },
  {
    questionNumber: 20,
    part: 2,
    questionType: "matching",
    questionText: "Match the crop group: 'Crops that thrive under current vertical farming indoor LED setups.'",
    options: [
      "A) Wheat, maize, and rice",
      "B) Leafy greens and herbs",
      "C) Deep root tubers like potatoes",
      "D) High-canopy fruit trees"
    ],
    correctAnswer: "B",
    explanation: "Paragraph D notes that 'leafy greens and herbs thrive under these conditions'."
  },
  {
    questionNumber: 21,
    part: 2,
    questionType: "matching",
    questionText: "Match the feature: 'Consumes up to 95% less liquid compared to traditional outdoor farming.'",
    options: [
      "A) Closed-loop water recirculation",
      "B) Rainwater harvest irrigation",
      "C) Open canal flooding",
      "D) High-pressure sprinkler array"
    ],
    correctAnswer: "A",
    explanation: "Paragraph C mentions 'closed-loop water recirculation systems, consuming up to 95% less water'."
  },

  // TYPE 6: PLAN / DIAGRAM LABELING (Q22-Q24)
  {
    questionNumber: 22,
    part: 2,
    questionType: "plan-labeling",
    questionText: "Refer to the Vertical Farm Facility Diagram. What is housed in Section A (the upper climate-controlled level)?",
    diagramUrl: "https://images.unsplash.com/photo-1530836369250-ef72a3f5cda8?auto=format&fit=crop&w=600&q=80",
    options: [
      "A) High-density stacked LED growing trays",
      "B) Heavy tractor parking bay",
      "C) Underground water purification tanks",
      "D) Solar power batteries storage"
    ],
    correctAnswer: "A",
    explanation: "Vertical farms stack crops in multi-story structures using high-density LED arrays."
  },
  {
    questionNumber: 23,
    part: 2,
    questionType: "plan-labeling",
    questionText: "In Section B of the facility diagram (basement level), water is treated using ________ systems.",
    maxWords: "NO MORE THAN TWO WORDS",
    inputPlaceholder: "Type facility system name...",
    correctAnswer: "closed-loop water",
    explanation: "Paragraph C describes closed-loop water recirculation systems in vertical farming."
  },
  {
    questionNumber: 24,
    part: 2,
    questionType: "plan-labeling",
    questionText: "What type of artificial lighting is mounted above the vertical crop trays in Section A?",
    options: [
      "A) Fluorescent tube lights",
      "B) High-efficiency LED arrays",
      "C) Halogen heat lamps",
      "D) Incandescent floodlights"
    ],
    correctAnswer: "B",
    explanation: "Paragraph B states CEA technology uses 'highly efficient LED arrays'."
  },

  // TYPE 7: MULTIPLE CHOICE PART 2 (Q25-Q27)
  {
    questionNumber: 25,
    part: 2,
    questionType: "multiple-choice",
    questionText: "Why are staple crops like wheat and maize unsuited for current vertical farms?",
    options: [
      "A) They require cold temperatures below freezing.",
      "B) They demand excessive horizontal space and energy, making them economically unfeasible.",
      "C) They cannot absorb nutrients dissolved in liquid mist.",
      "D) They are banned by municipal agricultural codes."
    ],
    correctAnswer: "B",
    explanation: "Paragraph D states staple crops 'require far too much horizontal space and energy to be economically feasible.'"
  },
  {
    questionNumber: 26,
    part: 2,
    questionType: "multiple-choice",
    questionText: "Under what condition could vertical farming's ecological benefits be undermined?",
    options: [
      "A) If the municipal electricity grid relies heavily on fossil fuels",
      "B) If crops are harvested during the nighttime",
      "C) If water is recirculated more than three times",
      "D) If workers wear plastic footwear inside warehouses"
    ],
    correctAnswer: "A",
    explanation: "Paragraph D explains that operating LEDs 'consumes vast electricity, which can undermine ecological benefits if the municipal power grid is reliant on fossil fuels.'"
  },
  {
    questionNumber: 27,
    part: 2,
    questionType: "multiple-choice",
    questionText: "What key advantage does CEA (Controlled Environment Agriculture) provide?",
    options: [
      "A) Allows year-round photosynthesis regardless of external weather conditions",
      "B) Guarantees zero land purchase costs",
      "C) Enables crops to grow without any lighting source",
      "D) Automatically converts carbon dioxide directly into methane"
    ],
    correctAnswer: "A",
    explanation: "Paragraph B states CEA allows operators to regulate light and climate, 'maximizing photosynthesis rates throughout the year regardless of external weather.'"
  },

  // --- PART 3 (Questions 28 - 40) ---
  // TYPE 8: YES / NO / NOT GIVEN (Q28-Q32)
  {
    questionNumber: 28,
    part: 3,
    questionType: "yes-no-not-given",
    questionText: "Did oceanographers discover hydrothermal vents in the Galapagos Rift during the late 1970s?",
    correctAnswer: "Yes",
    explanation: "Paragraph A states: 'In 1977, oceanographers exploring the Galapagos Rift made a groundbreaking discovery: hydrothermal vents...'"
  },
  {
    questionNumber: 29,
    part: 3,
    questionType: "yes-no-not-given",
    questionText: "Do hydrothermal vent ecosystems depend on sunlight for chemical energy production?",
    correctAnswer: "No",
    explanation: "Paragraph B states: 'These ecosystems do not rely on photosynthesis... Instead, they depend on chemosynthesis.'"
  },
  {
    questionNumber: 30,
    part: 3,
    questionType: "yes-no-not-given",
    questionText: "Are extremophiles capable of surviving water pressures in excess of 300 atmospheres?",
    correctAnswer: "Yes",
    explanation: "Paragraph C states extremophiles withstand 'crushing water pressures exceeding 300 atmospheres'."
  },
  {
    questionNumber: 31,
    part: 3,
    questionType: "yes-no-not-given",
    questionText: "Has NASA already dispatched a robotic submarine directly into Europa's subterranean ocean?",
    correctAnswer: "Not Given",
    explanation: "Paragraph D mentions astrobiologists formulate theories about Europa, but does not mention dispatching a robotic submarine."
  },
  {
    questionNumber: 32,
    part: 3,
    questionType: "yes-no-not-given",
    questionText: "Are heat-resistant enzymes from vent bacteria utilized in genetic sequencing diagnostics?",
    correctAnswer: "Yes",
    explanation: "Paragraph D confirms biochemists research enzymes for 'practical applications in industrial processes, such as molecular diagnostics and genetic sequencing.'"
  },

  // TYPE 9: SUMMARY COMPLETION / NOTE COMPLETION (Q33-Q36)
  {
    questionNumber: 33,
    part: 3,
    questionType: "summary-completion",
    questionText: "Complete the summary: Hydrothermal vent bacteria synthesize organic matter using energy derived from ________ instead of sunlight.",
    maxWords: "NO MORE THAN TWO WORDS",
    inputPlaceholder: "Type chemical compound...",
    correctAnswer: "hydrogen sulfide",
    explanation: "Paragraph B explains bacteria harness energy from 'the chemical bonds of hydrogen sulfide'."
  },
  {
    questionNumber: 34,
    part: 3,
    questionType: "summary-completion",
    questionText: "Organisms capable of enduring extreme heat, high toxicity, and high pressure are categorized as ________.",
    maxWords: "ONE WORD ONLY",
    inputPlaceholder: "Type category name...",
    correctAnswer: "extremophiles",
    explanation: "Paragraph C states: 'Organisms that survive around hydrothermal vents are classified as extremophiles.'"
  },
  {
    questionNumber: 35,
    part: 3,
    questionType: "summary-completion",
    questionText: "Astrobiologists study extremophiles to explore potential life on Jupiter's moon called ________.",
    maxWords: "ONE WORD ONLY",
    inputPlaceholder: "Type moon name...",
    correctAnswer: "Europa",
    explanation: "Paragraph D mentions theories about 'other planets or icy moons, such as Jupiter's Europa'."
  },
  {
    questionNumber: 36,
    part: 3,
    questionType: "summary-completion",
    questionText: "Water temperature near the vent exit can reach up to ________ before dropping dramatically.",
    maxWords: "NO MORE THAN A NUMBER AND/OR DEGREE",
    inputPlaceholder: "Type temperature (e.g., 400°C)...",
    correctAnswer: "400°C",
    explanation: "Paragraph C notes water temperature can drop from '400°C near the vent exit'."
  },

  // TYPE 10: MULTIPLE CHOICE PART 3 (Q37-Q40)
  {
    questionNumber: 37,
    part: 3,
    questionType: "multiple-choice",
    questionText: "What process forms the foundation of deep-sea hydrothermal vent food chains?",
    options: [
      "A) Solar photosynthesis",
      "B) Bacterial chemosynthesis using hydrogen sulfide bonds",
      "C) Atmospheric nitrogen fixation",
      "D) Anaerobic fermentation of fallen kelp"
    ],
    correctAnswer: "B",
    explanation: "Paragraph B explains chemosynthesis by specialized bacteria forms the base of the food web."
  },
  {
    questionNumber: 38,
    part: 3,
    questionType: "multiple-choice",
    questionText: "What extreme thermal transition occurs near hydrothermal vent chimneys?",
    options: [
      "A) Water remains at a uniform 100°C throughout the entire ocean column.",
      "B) Superheated water at 400°C cools down to 2°C within a span of just a few meters.",
      "C) Water instantly freezes into thick ice sheets upon contact with deep currents.",
      "D) Temperatures fluctuate randomly between -50°C and 1000°C every minute."
    ],
    correctAnswer: "B",
    explanation: "Paragraph C notes water drops from 400°C near the exit to 2°C in the surrounding abyss."
  },
  {
    questionNumber: 39,
    part: 3,
    questionType: "multiple-choice",
    questionText: "Why are biochemists interested in bacteria found near hydrothermal vents?",
    options: [
      "A) They produce gold and platinum compounds.",
      "B) They yield heat-resistant enzymes valuable for molecular diagnostics and sequencing.",
      "C) They can be consumed directly as high-protein livestock feed.",
      "D) They emit visible laser light usable in optical fiber communications."
    ],
    correctAnswer: "B",
    explanation: "Paragraph D states biochemists research heat-resistant enzymes for diagnostics and sequencing."
  },
  {
    questionNumber: 40,
    part: 3,
    questionType: "multiple-choice",
    questionText: "What planetary bodies are mentioned as candidates for extra-terrestrial ocean life?",
    options: [
      "A) Mars' atmosphere and Venus' clouds",
      "B) Jupiter's Europa and Saturn's Enceladus",
      "C) Earth's Moon and Mercury's poles",
      "D) Neptune's rings and Pluto's surface"
    ],
    correctAnswer: "B",
    explanation: "Paragraph D explicitly names 'Jupiter's Europa or Saturn's Enceladus'."
  }
];
