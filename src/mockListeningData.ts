import { IELTSQuestionType } from "./types";

export const ieltsListeningBandTable: Record<number, number> = {
  40: 9.0, 39: 9.0, 38: 8.5, 37: 8.5, 36: 8.0, 35: 8.0, 34: 7.5, 33: 7.5, 32: 7.5,
  30: 7.0, 31: 7.0, 28: 6.5, 29: 6.5, 26: 6.0, 27: 6.0, 23: 5.5, 24: 5.5, 25: 5.5,
  18: 5.0, 19: 5.0, 20: 5.0, 21: 5.0, 22: 5.0, 16: 4.5, 17: 4.5, 13: 4.0, 14: 4.0, 15: 4.0
};

export interface MockListeningQuestion {
  questionNumber: number;
  section: number; // 1, 2, 3, 4
  questionType: IELTSQuestionType | string;
  questionText: string;
  options?: string[];
  maxWords?: string;
  inputPlaceholder?: string;
  diagramUrl?: string;
  correctAnswer: string;
  explanation: string;
}

export interface MockListeningSection {
  section: number;
  title: string;
  audioUrl: string;
  audioScript: string;
  description: string;
}

export const MOCK_LISTENING_SECTIONS: MockListeningSection[] = [
  {
    section: 1,
    title: "Section 1: Rental Agreement Enquiry",
    audioUrl: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3",
    description: "An everyday conversation between a prospective tenant and a rental agent.",
    audioScript: "Agent: Good morning, Apex Rentals. How can I assist you today?\n\nTenant: Hello. I'm calling about the apartment on Oak Avenue that was advertised online yesterday.\n\nAgent: Ah, yes. The two-bedroom flat on 42 Oak Avenue. It's a lovely property with a spacious living room and a modern kitchen.\n\nTenant: Great! What is the monthly rent for that property?\n\nAgent: The rent is 850 pounds per month. That includes water rates, but electricity and gas bills are separate.\n\nTenant: Okay, that's within my budget. And is there a security deposit required?\n\nAgent: Yes, we require a standard deposit of 1200 pounds, which is held in a protected government scheme. This must be paid before you move in, alongside the first month's rent.\n\nTenant: Perfect. What is the minimum contract period?\n\nAgent: The landlord is looking for a minimum twelve-month agreement. However, we can add a six-month break clause if you prefer some flexibility.\n\nTenant: A break clause would be excellent. Is the property furnished?\n\nAgent: It is semi-furnished. It includes major white goods like a washing machine, fridge-freezer, and oven, but you will need to bring your own bed and sofa.\n\nTenant: That suits me as I have my own furniture. When is the earliest I could view the flat?\n\nAgent: We have viewing slots open this Thursday afternoon at three PM, or Friday morning at ten AM.\n\nTenant: Thursday at three PM works perfectly for me. Let's schedule that."
  },
  {
    section: 2,
    title: "Section 2: Community Recreation Center Orientation",
    audioUrl: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-2.mp3",
    description: "A monologue introducing local community services and fitness memberships.",
    audioScript: "Welcome, everyone, to the annual orientation for the Oakwood Recreation Center. My name is Susan, and I am the facility director here. Today, I want to take you through our newly renovated facilities and explain our membership plans.\n\nFirst, looking at the center floor plan: as you enter through the main entrance, the Reception Desk is directly in front of you. To the left of reception is Room A, which houses our new Cardio Suite equipped with fifteen treadmills. Directly behind reception in Room B is the Olympic-sized swimming pool. To the right of reception in Room C is our Group Dance and Yoga Studio.\n\nNext, regarding pool schedules: please note that the pool undergoes chemical cleaning every Tuesday morning between eight AM and eleven AM, during which it is closed to the public. For families, we have a family swim slot every Saturday afternoon from one PM to four PM, where children can bring inflatable toys.\n\nFinally, let's discuss memberships. Our standard 'Active' plan costs forty-five pounds monthly. However, we offer a fifteen percent discount for students and senior citizens over sixty. To register, simply visit our front desk with a valid ID and proof of status."
  },
  {
    section: 3,
    title: "Section 3: Academic Coursework Consultation",
    audioUrl: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-3.mp3",
    description: "An academic conversation between two students and their professor discussing a joint project.",
    audioScript: "Professor: Come in, Liam, Clara. I wanted to check on the progress of your joint engineering research project on high-speed rail systems.\n\nLiam: Hello, Professor. We've compiled most of our primary data, but we're struggling to organize our final comparative analysis.\n\nClara: Yes, Professor. We aren't sure if we should focus primarily on the energy efficiency of the train sets, or the environmental impact of constructing the railway lines.\n\nProfessor: Well, both are key aspects, but given your word limit of three thousand words, I strongly suggest focusing on the energy consumption per passenger-kilometer. It's more quantifiable and aligns better with your engineering syllabus.\n\nLiam: That makes sense. We also found some conflicting reports on electromagnetic braking systems vs traditional mechanical brakes.\n\nClara: I reviewed the German high-speed rail data, and it showed that electromagnetic brakes recovered almost thirty percent of energy during deceleration. Mechanical systems lost all of that energy as heat.\n\nProfessor: Exactly. That recovery is called regenerative braking, and it is a crucial theme for your paper. Make sure to include that comparison in section three of your report. For your next milestone next Friday, I'll expect a detailed outline of your introductory chapter and data tables.\n\nClara: Excellent, we'll divide the work. Liam will write the section on energy efficiency metrics, and I'll compile the braking system comparisons."
  },
  {
    section: 4,
    title: "Section 4: Lecture on the Evolution of Modern Printing",
    audioUrl: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-4.mp3",
    description: "A university lecture discussing the historical development of printing technology.",
    audioScript: "Good morning, everyone. In today's lecture on media history, we will explore the evolution of printing, from woodblock techniques in ancient East Asia to Johannes Gutenberg's movable type press in fifteenth-century Europe.\n\nBefore Gutenberg, books were copied by hand, a laborious process mostly performed by monastic scribes. This made books luxury items accessible only to the wealthy elite and religious institutions. Gutenberg's revolutionary contribution, developed around 1440 in Mainz, Germany, was not the press itself, but the metal alloy used to cast individual letters. He combined lead, tin, and antimony to create a durable, reusable type that could withstand immense pressure without warping.\n\nThis technology led to an unprecedented explosion of literacy. In 1455, Gutenberg printed his famous Forty-Two Line Bible. Within fifty years, printing presses spread across Europe, producing over twenty million volumes. This massive increase in book production led to a sharp drop in book prices, which in turn democratized knowledge, fueled the scientific revolution, and transformed political structures. Ideas could now spread faster than ever before in human history."
  }
];

export const MOCK_LISTENING_QUESTIONS: MockListeningQuestion[] = [
  // --- SECTION 1 (Questions 1 - 10) ---
  // QUESTION TYPE: FORM FILLING (Q1-Q5)
  {
    questionNumber: 1,
    section: 1,
    questionType: "form-filling",
    questionText: "Complete the Rental Enquiry Form: Street Address of Property: ________ Oak Avenue.",
    maxWords: "A NUMBER ONLY",
    inputPlaceholder: "e.g. 42",
    correctAnswer: "42",
    explanation: "The agent confirms the apartment is located at '42 Oak Avenue'."
  },
  {
    questionNumber: 2,
    section: 1,
    questionType: "form-filling",
    questionText: "Complete the Rental Enquiry Form: Monthly Rent: £________ per month.",
    maxWords: "A NUMBER ONLY",
    inputPlaceholder: "e.g. 850",
    correctAnswer: "850",
    explanation: "The agent explicitly states the monthly rent is '850 pounds'."
  },
  {
    questionNumber: 3,
    section: 1,
    questionType: "form-filling",
    questionText: "Complete the Rental Enquiry Form: Utility included in rent: ________.",
    maxWords: "ONE WORD ONLY",
    inputPlaceholder: "e.g. water",
    correctAnswer: "water",
    explanation: "The agent says rent includes 'water rates'."
  },
  {
    questionNumber: 4,
    section: 1,
    questionType: "form-filling",
    questionText: "Complete the Rental Enquiry Form: Security Deposit Amount: £________.",
    maxWords: "A NUMBER ONLY",
    inputPlaceholder: "e.g. 1200",
    correctAnswer: "1200",
    explanation: "The agent confirms a standard deposit of '1200 pounds'."
  },
  {
    questionNumber: 5,
    section: 1,
    questionType: "form-filling",
    questionText: "Complete the Rental Enquiry Form: Minimum Contract Period: ________ months.",
    maxWords: "A NUMBER ONLY",
    inputPlaceholder: "e.g. 12",
    correctAnswer: "12",
    explanation: "The agent states the landlord asks for a 'minimum twelve-month agreement'."
  },

  // QUESTION TYPE: NOTE COMPLETION / SENTENCE COMPLETION (Q6-Q10)
  {
    questionNumber: 6,
    section: 1,
    questionType: "note-completion",
    questionText: "Tenant can request a six-month ________ clause for added contract flexibility.",
    maxWords: "ONE WORD ONLY",
    inputPlaceholder: "Type missing word...",
    correctAnswer: "break",
    explanation: "The agent mentions adding a 'six-month break clause'."
  },
  {
    questionNumber: 7,
    section: 1,
    questionType: "note-completion",
    questionText: "The flat is semi-furnished and includes major white goods such as a ________ machine.",
    maxWords: "ONE WORD ONLY",
    inputPlaceholder: "Type appliance name...",
    correctAnswer: "washing",
    explanation: "The agent lists 'a washing machine, fridge-freezer, and oven'."
  },
  {
    questionNumber: 8,
    section: 1,
    questionType: "note-completion",
    questionText: "The prospective tenant will need to bring their own bed and ________.",
    maxWords: "ONE WORD ONLY",
    inputPlaceholder: "Type furniture item...",
    correctAnswer: "sofa",
    explanation: "The agent states tenant needs to bring 'their own bed and sofa'."
  },
  {
    questionNumber: 9,
    section: 1,
    questionType: "sentence-completion",
    questionText: "The chosen viewing appointment is scheduled for ________ afternoon.",
    maxWords: "ONE WORD ONLY",
    inputPlaceholder: "Type day of week...",
    correctAnswer: "Thursday",
    explanation: "The tenant agrees to 'Thursday at three PM'."
  },
  {
    questionNumber: 10,
    section: 1,
    questionType: "sentence-completion",
    questionText: "The viewing appointment time on Thursday is at ________ PM.",
    maxWords: "A NUMBER OR WORD",
    inputPlaceholder: "e.g. 3 or three",
    correctAnswer: "3",
    explanation: "The viewing is at 3 PM (three PM)."
  },

  // --- SECTION 2 (Questions 11 - 20) ---
  // QUESTION TYPE: PLAN / MAP LABELING (Q11-Q15)
  {
    questionNumber: 11,
    section: 2,
    questionType: "plan-labeling",
    questionText: "Refer to the Oakwood Recreation Center Layout. Which room is located to the left of reception (Room A)?",
    diagramUrl: "https://images.unsplash.com/photo-1534438327276-14e5300c3a48?auto=format&fit=crop&w=600&q=80",
    options: [
      "A) Cardio Suite with 15 treadmills",
      "B) Olympic-sized Swimming Pool",
      "C) Group Dance and Yoga Studio",
      "D) Cafeteria and Lounge"
    ],
    correctAnswer: "A",
    explanation: "The director states: 'To the left of reception is Room A, which houses our new Cardio Suite.'"
  },
  {
    questionNumber: 12,
    section: 2,
    questionType: "plan-labeling",
    questionText: "Which facility is positioned directly behind the reception desk in Room B?",
    diagramUrl: "https://images.unsplash.com/photo-1534438327276-14e5300c3a48?auto=format&fit=crop&w=600&q=80",
    options: [
      "A) Cardio Suite",
      "B) Olympic-sized swimming pool",
      "C) Group Dance and Yoga Studio",
      "D) Sauna and Steam room"
    ],
    correctAnswer: "B",
    explanation: "The director states: 'Directly behind reception in Room B is the Olympic-sized swimming pool.'"
  },
  {
    questionNumber: 13,
    section: 2,
    questionType: "plan-labeling",
    questionText: "Room C on the right side of reception is designated as the ________.",
    diagramUrl: "https://images.unsplash.com/photo-1534438327276-14e5300c3a48?auto=format&fit=crop&w=600&q=80",
    maxWords: "NO MORE THAN THREE WORDS",
    inputPlaceholder: "Type room designation...",
    correctAnswer: "Group Dance and Yoga Studio",
    explanation: "The audio script states Room C is 'our Group Dance and Yoga Studio'."
  },
  {
    questionNumber: 14,
    section: 2,
    questionType: "plan-labeling",
    questionText: "On which day of the week is the swimming pool closed for chemical maintenance between 8 AM and 11 AM?",
    maxWords: "ONE WORD ONLY",
    inputPlaceholder: "Type day...",
    correctAnswer: "Tuesday",
    explanation: "The director mentions chemical cleaning occurs 'every Tuesday morning'."
  },
  {
    questionNumber: 15,
    section: 2,
    questionType: "plan-labeling",
    questionText: "Family swim sessions occur every Saturday afternoon between 1 PM and ________ PM.",
    maxWords: "A NUMBER ONLY",
    inputPlaceholder: "e.g. 4",
    correctAnswer: "4",
    explanation: "Family swim is 'every Saturday afternoon from one PM to four PM'."
  },

  // QUESTION TYPE: MATCHING (Q16-Q20)
  {
    questionNumber: 16,
    section: 2,
    questionType: "matching",
    questionText: "Match the membership plan: 'Standard Active Plan monthly cost without discounts.'",
    options: ["A) 15 pounds", "B) 30 pounds", "C) 45 pounds", "D) 60 pounds"],
    correctAnswer: "C",
    explanation: "The director confirms: 'Our standard Active plan costs forty-five pounds monthly.'"
  },
  {
    questionNumber: 17,
    section: 2,
    questionType: "matching",
    questionText: "Match the discount percentage available for students and senior citizens over 60:",
    options: ["A) 5 percent", "B) 10 percent", "C) 15 percent", "D) 25 percent"],
    correctAnswer: "C",
    explanation: "The speaker states: 'we offer a fifteen percent discount for students and senior citizens over sixty.'"
  },
  {
    questionNumber: 18,
    section: 2,
    questionType: "matching",
    questionText: "Match the weekday opening time for the gym facility:",
    options: ["A) 6 AM", "B) 7 AM", "C) 8 AM", "D) 9 AM"],
    correctAnswer: "A",
    explanation: "The main gym is open from 'six AM until ten PM on weekdays'."
  },
  {
    questionNumber: 19,
    section: 2,
    questionType: "matching",
    questionText: "Match the weekend opening time for the gym facility:",
    options: ["A) 6 AM", "B) 8 AM", "C) 10 AM", "D) 12 PM"],
    correctAnswer: "B",
    explanation: "The script mentions weekend hours are 'eight AM until eight PM'."
  },
  {
    questionNumber: 20,
    section: 2,
    questionType: "matching",
    questionText: "What requirement must be presented at the front desk to register for membership?",
    options: [
      "A) Valid ID and proof of status",
      "B) Medical check certificate",
      "C) Two passport photographs",
      "D) Recommendation letter from a doctor"
    ],
    correctAnswer: "A",
    explanation: "The speaker advises bringing 'a valid ID and proof of status'."
  },

  // --- SECTION 3 (Questions 21 - 30) ---
  // QUESTION TYPE: MULTIPLE CHOICE (Q21-Q25)
  {
    questionNumber: 21,
    section: 3,
    questionType: "multiple-choice",
    questionText: "What is the topic of Liam and Clara's joint engineering research project?",
    options: [
      "A) Solar-powered aircraft design",
      "B) High-speed rail systems",
      "C) Autonomous maritime vessels",
      "D) Wind turbine blade materials"
    ],
    correctAnswer: "B",
    explanation: "The professor welcomes them to check progress on 'high-speed rail systems'."
  },
  {
    questionNumber: 22,
    section: 3,
    questionType: "multiple-choice",
    questionText: "What word limit constraint was set for their final research paper?",
    options: [
      "A) 1,500 words",
      "B) 2,000 words",
      "C) 3,000 words",
      "D) 5,000 words"
    ],
    correctAnswer: "C",
    explanation: "The professor mentions: 'given your word limit of three thousand words...'"
  },
  {
    questionNumber: 23,
    section: 3,
    questionType: "multiple-choice",
    questionText: "What focus does the professor strongly recommend for their comparative analysis?",
    options: [
      "A) Land acquisition costs for railway lines",
      "B) Energy consumption per passenger-kilometer",
      "C) Passenger ticket pricing models",
      "D) Noise pollution mitigation along urban tracks"
    ],
    correctAnswer: "B",
    explanation: "The professor suggests 'focusing on the energy consumption per passenger-kilometer'."
  },
  {
    questionNumber: 24,
    section: 3,
    questionType: "multiple-choice",
    questionText: "According to Clara's review of German high-speed rail data, how much energy did electromagnetic brakes recover during deceleration?",
    options: [
      "A) Almost 10 percent",
      "B) Almost 20 percent",
      "C) Almost 30 percent",
      "D) Almost 50 percent"
    ],
    correctAnswer: "C",
    explanation: "Clara states electromagnetic brakes 'recovered almost thirty percent of energy during deceleration'."
  },
  {
    questionNumber: 25,
    section: 3,
    questionType: "multiple-choice",
    questionText: "What technical term is used to describe energy recovery during train deceleration?",
    options: [
      "A) Friction dissipation",
      "B) Regenerative braking",
      "C) Kinetic insulation",
      "D) Thermal convection"
    ],
    correctAnswer: "B",
    explanation: "The professor explains: 'That recovery is called regenerative braking.'"
  },

  // QUESTION TYPE: MATCHING RESPONSIBILITIES (Q26-Q30)
  {
    questionNumber: 26,
    section: 3,
    questionType: "matching",
    questionText: "Match project task: 'Writing the section on energy efficiency metrics'",
    options: ["A) Liam", "B) Clara", "C) Professor", "D) Both Liam and Clara"],
    correctAnswer: "A",
    explanation: "Clara states: 'Liam will write the section on energy efficiency metrics.'"
  },
  {
    questionNumber: 27,
    section: 3,
    questionType: "matching",
    questionText: "Match project task: 'Compiling the braking system comparisons'",
    options: ["A) Liam", "B) Clara", "C) Professor", "D) Both Liam and Clara"],
    correctAnswer: "B",
    explanation: "Clara says: 'and I'll compile the braking system comparisons.'"
  },
  {
    questionNumber: 28,
    section: 3,
    questionType: "matching",
    questionText: "Match project milestone: 'Submission deadline for introductory chapter outline and data tables'",
    options: ["A) Next Monday", "B) Next Wednesday", "C) Next Friday", "D) In two weeks"],
    correctAnswer: "C",
    explanation: "The professor specifies: 'For your next milestone next Friday, I'll expect a detailed outline...'"
  },
  {
    questionNumber: 29,
    section: 3,
    questionType: "matching",
    questionText: "In which report section should the regenerative braking comparison be placed?",
    options: ["A) Section 1", "B) Section 2", "C) Section 3", "D) Section 4"],
    correctAnswer: "C",
    explanation: "The professor advises: 'Make sure to include that comparison in section three of your report.'"
  },
  {
    questionNumber: 30,
    section: 3,
    questionType: "matching",
    questionText: "What was the main flaw of traditional mechanical brakes mentioned by Clara?",
    options: [
      "A) Lost all energy as heat",
      "B) Caused excessive noise",
      "C) Wore out within one week",
      "D) Required hydraulic fluid"
    ],
    correctAnswer: "A",
    explanation: "Clara noted mechanical systems 'lost all of that energy as heat'."
  },

  // --- SECTION 4 (Questions 31 - 40) ---
  // QUESTION TYPE: TABLE / NOTE COMPLETION / SENTENCE COMPLETION (Q31-Q40)
  {
    questionNumber: 31,
    section: 4,
    questionType: "table-completion",
    questionText: "Complete the Lecture Notes: Before Gutenberg, handwritten book copying was mostly performed by monastic ________.",
    maxWords: "ONE WORD ONLY",
    inputPlaceholder: "Type missing noun...",
    correctAnswer: "scribes",
    explanation: "The lecturer states copying was 'mostly performed by monastic scribes'."
  },
  {
    questionNumber: 32,
    section: 4,
    questionType: "table-completion",
    questionText: "Complete the Lecture Notes: Johannes Gutenberg developed movable type printing around the year ________ in Mainz, Germany.",
    maxWords: "A NUMBER ONLY",
    inputPlaceholder: "e.g. 1440",
    correctAnswer: "1440",
    explanation: "The lecture states it was 'developed around 1440 in Mainz, Germany'."
  },
  {
    questionNumber: 33,
    section: 4,
    questionType: "sentence-completion",
    questionText: "Gutenberg created durable type by mixing lead, tin, and ________.",
    maxWords: "ONE WORD ONLY",
    inputPlaceholder: "Type metal name...",
    correctAnswer: "antimony",
    explanation: "The lecturer explains Gutenberg 'combined lead, tin, and antimony'."
  },
  {
    questionNumber: 34,
    section: 4,
    questionType: "note-completion",
    questionText: "In 1455, Gutenberg completed printing his famous ________ Line Bible.",
    maxWords: "NO MORE THAN TWO WORDS",
    inputPlaceholder: "e.g. Forty-Two",
    correctAnswer: "Forty-Two",
    explanation: "The script mentions Gutenberg printed his 'Forty-Two Line Bible'."
  },
  {
    questionNumber: 35,
    section: 4,
    questionType: "note-completion",
    questionText: "Within 50 years of Gutenberg's invention, European printing presses produced over ________ million volumes.",
    maxWords: "A NUMBER ONLY",
    inputPlaceholder: "e.g. 20",
    correctAnswer: "20",
    explanation: "The lecturer states presses were 'producing over twenty million volumes'."
  },
  {
    questionNumber: 36,
    section: 4,
    questionType: "sentence-completion",
    questionText: "The sudden abundance of books caused a sharp drop in book ________.",
    maxWords: "ONE WORD ONLY",
    inputPlaceholder: "Type missing word...",
    correctAnswer: "prices",
    explanation: "The lecturer states book production led to 'a sharp drop in book prices'."
  },
  {
    questionNumber: 37,
    section: 4,
    questionType: "table-completion",
    questionText: "Mass book production helped democratize knowledge and fueled the ________ revolution.",
    maxWords: "ONE WORD ONLY",
    inputPlaceholder: "Type adjective...",
    correctAnswer: "scientific",
    explanation: "The script notes it 'democratized knowledge, fueled the scientific revolution'."
  },
  {
    questionNumber: 38,
    section: 4,
    questionType: "sentence-completion",
    questionText: "Ancient East Asian printing originally utilized ________ techniques before metal type.",
    maxWords: "ONE WORD ONLY",
    inputPlaceholder: "Type technique name...",
    correctAnswer: "woodblock",
    explanation: "The lecturer introduces 'woodblock techniques in ancient East Asia'."
  },
  {
    questionNumber: 39,
    section: 4,
    questionType: "note-completion",
    questionText: "Gutenberg's metal alloy type could withstand high pressure without ________.",
    maxWords: "ONE WORD ONLY",
    inputPlaceholder: "Type verb/action...",
    correctAnswer: "warping",
    explanation: "The script states the type could 'withstand immense pressure without warping'."
  },
  {
    questionNumber: 40,
    section: 4,
    questionType: "sentence-completion",
    questionText: "Overall, printing technology transformed political structures and allowed ________ to spread faster than ever.",
    maxWords: "ONE WORD ONLY",
    inputPlaceholder: "Type missing noun...",
    correctAnswer: "ideas",
    explanation: "The lecturer concludes: 'Ideas could now spread faster than ever before in human history.'"
  }
];
