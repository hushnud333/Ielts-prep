import { ReadingMaterial } from "./types";

export interface MockExamQuestion {
  questionNumber: number;
  part: number; // 1, 2, or 3
  questionType: "multiple-choice" | "true-false-not-given";
  questionText: string;
  options?: string[];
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
    passageText: `Modern public libraries are much more than just places to borrow books. Today, they serve as active community hubs that offer many different services for people of all ages. In many towns and cities, the local library has become the heart of the community, helping people learn, connect, and access technology.

One of the most popular sections in a modern library is the computer lab. Here, visitors can use computers for free to check their email, search for jobs, or write reports. Libraries also provide free high-speed Wi-Fi, which is very helpful for students and remote workers who need a quiet place to study or work. For people who do not have computer access at home, the library is an essential resource that helps them stay connected to the modern world.

In addition to technology, libraries offer many educational programs. For young children, there are weekly reading circles and storytelling sessions that help them enjoy books from an early age. For adults, libraries often host language classes, computer training workshops, and book discussion clubs. These programs are usually free and run by friendly volunteers or librarians.

Finally, libraries provide comfortable spaces for social interaction. Many libraries now have small cafes or open seating areas where people can meet and talk. Some libraries also rent out meeting rooms to local clubs and groups. By providing these welcoming spaces, libraries help reduce loneliness and bring community members closer together. Furthermore, some municipal libraries have partnered with local art leagues to hold rotating exhibitions, showcasing painters and sculptors from the local area. This integration of literature, community, and fine arts has revitalized urban centers and drawn visitors who might not otherwise step foot in a library.`
  },
  {
    part: 2,
    title: "The Rise of Urban Agriculture: Cultivating the Concrete Jungle",
    difficulty: "easy",
    passageText: `As global populations increasingly concentrate in urban centers, the traditional paradigm of agricultural production is undergoing a profound shift. Urban agriculture, defined as the cultivation of crops and rearing of animals within city limits, has transformed from a niche community hobby into a critical mechanism for modern food security and environmental sustainability.

Among the various methodologies employed in urban agriculture, vertical farming stands out as a highly innovative engineering feat. This technique involves stacking crops vertically in multi-story structures, often inside abandoned warehouses or high-rise basements. By employing hydroponic or aeroponic growing mediums—where plant roots are suspended in nutrient-filled water or mist instead of soil—vertical farms eliminate the need for heavy arable land. Moreover, controlled environment agriculture (CEA) technology allows operators to regulate temperature, humidity, and light spectrum using highly efficient LED arrays, maximizing photosynthesis rates throughout the year regardless of external weather conditions.

Proponents of urban farming highlight its extensive environmental benefits. Chief among these is the drastic reduction in 'food miles'—the distance food travels from farm to fork. Because urban farms are located in close proximity to their end consumers, the greenhouse gas emissions associated with long-distance transportation and cold-chain refrigeration are virtually eliminated. Additionally, advanced vertical farms utilize closed-loop water recirculation systems, consuming up to 95% less water than traditional open-field agriculture, making it exceptionally viable for water-scarce metropolitan areas.

However, the widespread implementation of urban agriculture is not without significant obstacles. The most substantial challenge is the exorbitant cost of urban real estate and energy. Operating high-powered LED arrays and temperature control systems consumes vast amounts of electricity, which can undermine the ecological benefits if the municipal power grid is reliant on fossil fuels. Furthermore, the selection of crops viable for vertical farming is currently limited; leafy greens and herbs thrive under these conditions, whereas staple calorie-dense crops like wheat, rice, and maize require far too much horizontal space and energy to be economically feasible.`
  },
  {
    part: 3,
    title: "Exploring the Deep: Hydrothermal Vents and Extremophiles",
    difficulty: "hard",
    passageText: `Deep beneath the ocean’s surface, far beyond the reach of sunlight, lies an environment once believed to be completely devoid of life. In 1977, oceanographers exploring the Galapagos Rift made a groundbreaking discovery: hydrothermal vents spewing superheated, mineral-rich water from beneath the earth's crust. Surprisingly, these underwater chimneys were surrounded by thriving communities of bizarre organisms, including giant tube worms, blind shrimp, and unique crabs.

These ecosystems do not rely on photosynthesis, the process by which terrestrial plants convert sunlight into chemical energy. Instead, they depend on chemosynthesis, a process executed by specialized bacteria. These microorganisms harness energy from the chemical bonds of hydrogen sulfide and other chemicals dissolved in the vent fluids, converting them into organic matter. This organic matter forms the base of a unique and resilient deep-sea food web.

Organisms that survive around hydrothermal vents are classified as extremophiles due to their ability to withstand environmental factors that would be lethal to most other forms of life. These include crushing water pressures exceeding 300 atmospheres, toxic chemical concentrations, and massive temperature fluctuations, where water temperature can drop from 400°C near the vent exit to just 2°C in the surrounding abyss within a span of a few meters.

Scientific interest in extremophiles extends far beyond oceanography. Astrobiologists study these organisms to understand the limits of life on Earth and to formulate theories about potential life forms on other planets or icy moons, such as Jupiter's Europa or Saturn's Enceladus, which are suspected to possess subterranean liquid oceans heated by geothermal activity. Furthermore, biochemists are researching the unique, heat-resistant enzymes produced by these bacteria, which find practical applications in industrial processes, such as molecular diagnostics and genetic sequencing.`
  }
];

export const MOCK_EXAM_QUESTIONS: MockExamQuestion[] = [
  // --- PART 1 (Questions 1 - 13) ---
  {
    questionNumber: 1,
    part: 1,
    questionType: "multiple-choice",
    questionText: "What is the primary theme of the first paragraph regarding modern public libraries?",
    options: [
      "A) They are experiencing a major budget crisis.",
      "B) They are evolving into diverse community hubs serving all age groups.",
      "C) They are focusing solely on digital book rentals.",
      "D) They are being relocated from city centers to rural areas."
    ],
    correctAnswer: "B",
    explanation: "Paragraph 1 states that libraries serve as 'active community hubs that offer many different services for people of all ages.'"
  },
  {
    questionNumber: 2,
    part: 1,
    questionType: "multiple-choice",
    questionText: "Which group of people is mentioned as benefiting from the quiet study spaces and high-speed Wi-Fi?",
    options: [
      "A) Professional sculptors and painters",
      "B) Preschool children",
      "C) Students and remote workers",
      "D) Job seekers writing reports manually"
    ],
    correctAnswer: "C",
    explanation: "Paragraph 2 notes that free Wi-Fi is 'very helpful for students and remote workers who need a quiet place to study or work.'"
  },
  {
    questionNumber: 3,
    part: 1,
    questionType: "multiple-choice",
    questionText: "Who primarily operates the educational programs and language classes in libraries?",
    options: [
      "A) Certified university lecturers and professors",
      "B) Private tutoring companies",
      "C) Friendly volunteers or librarians",
      "D) Corporate sponsors and developers"
    ],
    correctAnswer: "C",
    explanation: "Paragraph 3 explicitly mentions: 'These programs are usually free and run by friendly volunteers or librarians.'"
  },
  {
    questionNumber: 4,
    part: 1,
    questionType: "multiple-choice",
    questionText: "What represents a recent creative addition to libraries according to the final paragraph?",
    options: [
      "A) Automatic book-sorting machines",
      "B) Rotating exhibitions partnering with local art leagues",
      "C) Specialized computer repair centers",
      "D) Children's playground areas"
    ],
    correctAnswer: "B",
    explanation: "Paragraph 4 explains: 'Furthermore, some municipal libraries have partnered with local art leagues to hold rotating exhibitions...'"
  },
  {
    questionNumber: 5,
    part: 1,
    questionType: "multiple-choice",
    questionText: "What is a major social benefit of providing comfortable seating and cafes?",
    options: [
      "A) It increases the library's overall book sales.",
      "B) It reduces loneliness and brings community members closer together.",
      "C) It provides jobs for professional baristas.",
      "D) It allows the library to compete with private coffee chains."
    ],
    correctAnswer: "B",
    explanation: "Paragraph 4 mentions: 'By providing these welcoming spaces, libraries help reduce loneliness and bring community members closer together.'"
  },
  {
    questionNumber: 6,
    part: 1,
    questionType: "true-false-not-given",
    questionText: "Library visitors must pay a small rental fee to use the computers in the lab.",
    correctAnswer: "False",
    explanation: "Paragraph 2 states: 'Here, visitors can use computers for free to check their email...'"
  },
  {
    questionNumber: 7,
    part: 1,
    questionType: "true-false-not-given",
    questionText: "Free high-speed Wi-Fi is only available to visitors who hold a valid library membership card.",
    correctAnswer: "Not Given",
    explanation: "Paragraph 2 mentions libraries provide free Wi-Fi, but there is no mention of membership card requirements to access it."
  },
  {
    questionNumber: 8,
    part: 1,
    questionType: "true-false-not-given",
    questionText: "Weekly reading circles and storytelling sessions are aimed at elderly community members.",
    correctAnswer: "False",
    explanation: "Paragraph 3 states: 'For young children, there are weekly reading circles and storytelling sessions...'"
  },
  {
    questionNumber: 9,
    part: 1,
    questionType: "true-false-not-given",
    questionText: "Some adult educational programs are run entirely by friendly volunteers.",
    correctAnswer: "True",
    explanation: "Paragraph 3 notes: 'These programs are usually free and run by friendly volunteers or librarians.'"
  },
  {
    questionNumber: 10,
    part: 1,
    questionType: "true-false-not-given",
    questionText: "Meeting rooms in libraries are available to local clubs and groups at no cost.",
    correctAnswer: "Not Given",
    explanation: "Paragraph 4 states that libraries 'rent out meeting rooms to local clubs,' but it does not specify if they are free or charge a rental fee."
  },
  {
    questionNumber: 11,
    part: 1,
    questionType: "true-false-not-given",
    questionText: "The integration of literature and fine arts has helped revitalize urban centers.",
    correctAnswer: "True",
    explanation: "Paragraph 4 concludes: 'This integration of literature, community, and fine arts has revitalized urban centers...'"
  },
  {
    questionNumber: 12,
    part: 1,
    questionType: "true-false-not-given",
    questionText: "Librarians are trained in molecular biology to help students research scientific papers.",
    correctAnswer: "Not Given",
    explanation: "The text mentions librarians running educational sessions, but there is no mention of scientific training or molecular biology."
  },
  {
    questionNumber: 13,
    part: 1,
    questionType: "true-false-not-given",
    questionText: "Rotating art exhibitions have successfully attracted people who normally do not visit libraries.",
    correctAnswer: "True",
    explanation: "Paragraph 4 states the art exhibitions have 'drawn visitors who might not otherwise step foot in a library.'"
  },

  // --- PART 2 (Questions 14 - 27) ---
  {
    questionNumber: 14,
    part: 2,
    questionType: "multiple-choice",
    questionText: "What has urban agriculture transformed from according to the second passage?",
    options: [
      "A) A state-mandated program",
      "B) A commercialized corporate system",
      "C) A niche community hobby",
      "D) An ancient rural tradition"
    ],
    correctAnswer: "C",
    explanation: "Paragraph 1 states urban agriculture 'has transformed from a niche community hobby into a critical mechanism...'"
  },
  {
    questionNumber: 15,
    part: 2,
    questionType: "multiple-choice",
    questionText: "What is the primary function of hydroponic and aeroponic growing mediums?",
    options: [
      "A) They eliminate the need for water entirely.",
      "B) They suspend plant roots in nutrient-filled water or mist instead of soil.",
      "C) They utilize organic topsoil imported from local forests.",
      "D) They speed up photosynthesis using high-frequency sound waves."
    ],
    correctAnswer: "B",
    explanation: "Paragraph 2 defines them as mediums 'where plant roots are suspended in nutrient-filled water or mist instead of soil.'"
  },
  {
    questionNumber: 16,
    part: 2,
    questionType: "multiple-choice",
    questionText: "What represents a major technological component of Controlled Environment Agriculture (CEA)?",
    options: [
      "A) Heavy diesel-powered tractors",
      "B) Genetically modified seeds exclusively",
      "C) Regulated temperature, humidity, and light spectrum using LED arrays",
      "D) Satellite-based weather forecasting stations"
    ],
    correctAnswer: "C",
    explanation: "Paragraph 2 states: 'controlled environment agriculture (CEA) technology allows operators to regulate temperature, humidity, and light spectrum using highly efficient LED arrays...'"
  },
  {
    questionNumber: 17,
    part: 2,
    questionType: "multiple-choice",
    questionText: "What is defined as 'food miles' in the third paragraph?",
    options: [
      "A) The speed at which fresh crops are shipped.",
      "B) The cost of shipping agricultural products locally.",
      "C) The distance food travels from farm to fork.",
      "D) The environmental footprint of food storage centers."
    ],
    correctAnswer: "C",
    explanation: "Paragraph 3 defines 'food miles' as 'the distance food travels from farm to fork.'"
  },
  {
    questionNumber: 18,
    part: 2,
    questionType: "multiple-choice",
    questionText: "By what percentage can advanced vertical farms reduce water consumption compared to open-field agriculture?",
    options: [
      "A) Up to 50%",
      "B) Up to 75%",
      "C) Up to 90%",
      "D) Up to 95%"
    ],
    correctAnswer: "D",
    explanation: "Paragraph 3 notes that closed-loop water recirculation systems consume 'up to 95% less water than traditional open-field agriculture.'"
  },
  {
    questionNumber: 19,
    part: 2,
    questionType: "multiple-choice",
    questionText: "What is cited as the most substantial obstacle to widespread urban agriculture?",
    options: [
      "A) The lack of interested urban workers",
      "B) Strict municipal zoning laws",
      "C) The exorbitant cost of urban real estate and energy",
      "D) Inadequate water supplies in big cities"
    ],
    correctAnswer: "C",
    explanation: "Paragraph 4 explains: 'The most substantial challenge is the exorbitant cost of urban real estate and energy.'"
  },
  {
    questionNumber: 20,
    part: 2,
    questionType: "multiple-choice",
    questionText: "Which crops are currently NOT economically feasible for vertical farming due to spatial constraints?",
    options: [
      "A) Leafy greens and lettuce",
      "B) Sage, rosemary, and culinary herbs",
      "C) Staple calorie-dense crops like wheat, rice, and maize",
      "D) Rare organic berries"
    ],
    correctAnswer: "C",
    explanation: "Paragraph 4 states: 'whereas staple calorie-dense crops like wheat, rice, and maize require far too much horizontal space...'"
  },
  {
    questionNumber: 21,
    part: 2,
    questionType: "true-false-not-given",
    questionText: "Vertical farming involves stacking crops horizontally across large public parks.",
    correctAnswer: "False",
    explanation: "Paragraph 2 explains: 'This technique involves stacking crops vertically in multi-story structures...'"
  },
  {
    questionNumber: 22,
    part: 2,
    questionType: "true-false-not-given",
    questionText: "Hydroponics relies on high-quality organic soil to deliver minerals to plant roots.",
    correctAnswer: "False",
    explanation: "Paragraph 2 states that hydroponics suspends plant roots in 'nutrient-filled water... instead of soil.'"
  },
  {
    questionNumber: 23,
    part: 2,
    questionType: "true-false-not-given",
    questionText: "Controlled environment technology allows vertical farms to run successfully in winter.",
    correctAnswer: "True",
    explanation: "Paragraph 2 states CEA technology maximizes 'photosynthesis rates throughout the year regardless of external weather conditions.'"
  },
  {
    questionNumber: 24,
    part: 2,
    questionType: "true-false-not-given",
    questionText: "Urban farming has virtually eliminated the greenhouse gas emissions associated with long-distance transport.",
    correctAnswer: "True",
    explanation: "Paragraph 3 states: 'emissions associated with long-distance transportation and cold-chain refrigeration are virtually eliminated.'"
  },
  {
    questionNumber: 25,
    part: 2,
    questionType: "true-false-not-given",
    questionText: "Most urban vertical farms are owned and operated by non-profit organizations.",
    correctAnswer: "Not Given",
    explanation: "The text mentions urban agriculture as a critical mechanism, but does not provide data about who owns or runs them (non-profit vs. commercial)."
  },
  {
    questionNumber: 26,
    part: 2,
    questionType: "true-false-not-given",
    questionText: "Heavy electricity consumption can offset ecological benefits if the power grid relies on fossil fuels.",
    correctAnswer: "True",
    explanation: "Paragraph 4 mentions: 'consumes vast amounts of electricity, which can undermine the ecological benefits if the municipal power grid is reliant on fossil fuels.'"
  },
  {
    questionNumber: 27,
    part: 2,
    questionType: "true-false-not-given",
    questionText: "Wheat and rice are highly profitable crops in modern vertical farms.",
    correctAnswer: "False",
    explanation: "Paragraph 4 states that staple crops like wheat and rice require too much space and are NOT economically feasible."
  },

  // --- PART 3 (Questions 28 - 40) ---
  {
    questionNumber: 28,
    part: 3,
    questionType: "multiple-choice",
    questionText: "What was the popular consensus regarding the deep ocean prior to the Galapagos Rift discoveries?",
    options: [
      "A) It was populated by bioluminescent mammals.",
      "B) It was entirely devoid of any living organisms.",
      "C) It contained massive deposits of oil and gas.",
      "D) It was primarily lit by volcanic fire."
    ],
    correctAnswer: "B",
    explanation: "Paragraph 1 states: 'Deep beneath the ocean’s surface... lies an environment once believed to be completely devoid of life.'"
  },
  {
    questionNumber: 29,
    part: 3,
    questionType: "multiple-choice",
    questionText: "In what year did oceanographers discover hydrothermal vents in the Galapagos Rift?",
    options: [
      "A) 1957",
      "B) 1969",
      "C) 1977",
      "D) 1985"
    ],
    correctAnswer: "C",
    explanation: "Paragraph 1 explicitly notes: 'In 1977, oceanographers exploring the Galapagos Rift made a groundbreaking discovery...'"
  },
  {
    questionNumber: 30,
    part: 3,
    questionType: "multiple-choice",
    questionText: "What distinguishes chemosynthesis from photosynthesis?",
    options: [
      "A) It uses carbon dioxide instead of oxygen.",
      "B) It utilizes chemical energy from hydrogen sulfide instead of sunlight.",
      "C) It can only occur in freshwater lakes.",
      "D) It relies entirely on volcanic ash."
    ],
    correctAnswer: "B",
    explanation: "Paragraph 2 states: 'Instead, they depend on chemosynthesis... These microorganisms harness energy from the chemical bonds of hydrogen sulfide...'"
  },
  {
    questionNumber: 31,
    part: 3,
    questionType: "multiple-choice",
    questionText: "Why are vent-dwelling organisms classified as 'extremophiles'?",
    options: [
      "A) They grow to extremely large sizes quickly.",
      "B) They are highly sensitive to minor chemical changes.",
      "C) They can withstand lethal pressure and temperature factors.",
      "D) They survive on extremely small amounts of food."
    ],
    correctAnswer: "C",
    explanation: "Paragraph 3 defines them as extremophiles 'due to their ability to withstand environmental factors that would be lethal to most other forms of life.'"
  },
  {
    questionNumber: 32,
    part: 3,
    questionType: "multiple-choice",
    questionText: "What pressure limit do extremophiles around hydrothermal vents survive?",
    options: [
      "A) Pressures exceeding 100 atmospheres",
      "B) Pressures exceeding 200 atmospheres",
      "C) Pressures exceeding 300 atmospheres",
      "D) Pressures exceeding 400 atmospheres"
    ],
    correctAnswer: "C",
    explanation: "Paragraph 3 mentions: 'These include crushing water pressures exceeding 300 atmospheres...'"
  },
  {
    questionNumber: 33,
    part: 3,
    questionType: "multiple-choice",
    questionText: "Which academic field studies extremophiles to hypothesize about alien life?",
    options: [
      "A) Astrobiology",
      "B) Geomorphology",
      "C) Quantum Mechanics",
      "D) Bioarchaeology"
    ],
    correctAnswer: "A",
    explanation: "Paragraph 4 explains: 'Astrobiologists study these organisms to understand the limits of life on Earth and to formulate theories about potential life forms on other planets...'"
  },
  {
    questionNumber: 34,
    part: 3,
    questionType: "multiple-choice",
    questionText: "How are biochemists applying heat-resistant enzymes from extremophilic bacteria?",
    options: [
      "A) To manufacture heat-resistant space suits",
      "B) In industrial molecular diagnostics and genetic sequencing",
      "C) To neutralize radioactive nuclear waste",
      "D) To purify drinking water in heavy industries"
    ],
    correctAnswer: "B",
    explanation: "Paragraph 4 states biochemists are researching enzymes 'which find practical applications in industrial processes, such as molecular diagnostics and genetic sequencing.'"
  },
  {
    questionNumber: 35,
    part: 3,
    questionType: "true-false-not-given",
    questionText: "Hydrothermal vent systems rely primarily on photosynthesis to support their food web.",
    correctAnswer: "False",
    explanation: "Paragraph 2 explains: 'These ecosystems do not rely on photosynthesis... Instead, they depend on chemosynthesis...'"
  },
  {
    questionNumber: 36,
    part: 3,
    questionType: "true-false-not-given",
    questionText: "The temperature around hydrothermal vents can drop from 400°C to 2°C within a distance of just a few meters.",
    correctAnswer: "True",
    explanation: "Paragraph 3 states: 'water temperature can drop from 400°C near the vent exit to just 2°C in the surrounding abyss within a span of a few meters.'"
  },
  {
    questionNumber: 37,
    part: 3,
    questionType: "true-false-not-given",
    questionText: "Giant tube worms have a life expectancy of more than two hundred years.",
    correctAnswer: "Not Given",
    explanation: "The text mentions 'giant tube worms' as part of the communities, but does not provide any information regarding their lifespan or life expectancy."
  },
  {
    questionNumber: 38,
    part: 3,
    questionType: "true-false-not-given",
    questionText: "Astrobiologists have confirmed the existence of hydrothermal vents on Saturn's moon Enceladus.",
    correctAnswer: "Not Given",
    explanation: "Paragraph 4 states Europa and Enceladus 'are suspected to possess subterranean liquid oceans heated by geothermal activity,' but does not confirm that vents have been discovered or photographed."
  },
  {
    questionNumber: 39,
    part: 3,
    questionType: "true-false-not-given",
    questionText: "Heat-resistant enzymes from hydrothermal vent bacteria are used in genetic sequencing.",
    correctAnswer: "True",
    explanation: "Paragraph 4 notes that unique, heat-resistant enzymes 'find practical applications in industrial processes, such as molecular diagnostics and genetic sequencing.'"
  },
  {
    questionNumber: 40,
    part: 3,
    questionType: "true-false-not-given",
    questionText: "Oceanographers exploring the Galapagos Rift in 1977 were funded entirely by private space travel corporations.",
    correctAnswer: "False",
    explanation: "Paragraph 1 and 4 state space exploration was the domain of 'sovereign governments' and 'national space agencies', and there is no mention of private space travel corporations funding the 1977 Galapagos Rift oceanography expedition."
  }
];

export const ieltsReadingBandTable = (correct: number): number => {
  if (correct >= 39) return 9.0;
  if (correct === 38 || correct === 37) return 8.5;
  if (correct === 36 || correct === 35) return 8.0;
  if (correct >= 32) return 7.5;
  if (correct >= 30) return 7.0;
  if (correct >= 27) return 6.5;
  if (correct >= 23) return 6.0;
  if (correct >= 19) return 5.5;
  if (correct >= 15) return 5.0;
  if (correct >= 13) return 4.5;
  if (correct >= 10) return 4.0;
  if (correct >= 8) return 3.5;
  if (correct >= 6) return 3.0;
  if (correct >= 4) return 2.5;
  return 2.0;
};
