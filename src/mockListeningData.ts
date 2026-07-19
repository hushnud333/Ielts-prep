export interface MockListeningQuestion {
  questionNumber: number;
  section: number; // 1, 2, 3, 4
  questionType: "multiple-choice" | "short-answer" | "gap-fill";
  questionText: string;
  options?: string[];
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
    audioScript: "Welcome, everyone, to the annual orientation for the Oakwood Recreation Center. My name is Susan, and I am the facility director here. Today, I want to take you through our newly renovated facilities and explain our membership plans.\n\nFirst, let's talk about our fitness center. We have expanded our cardio suite by adding fifteen new treadmills and ten cross-trainers. The main gymnasium is open daily from six AM until ten PM on weekdays, and eight AM until eight PM on weekends.\n\nNext, our Olympic-sized swimming pool is one of our pride features. Please note that the pool undergoes chemical cleaning every Tuesday morning between eight AM and eleven AM, during which it is closed to the public. For families, we have a family swim slot every Saturday afternoon from one PM to four PM, where children can bring inflatable toys.\n\nFinally, let's discuss memberships. Our standard 'Active' plan costs forty-five pounds monthly. However, we offer a fifteen percent discount for students and senior citizens over sixty. To register, simply visit our front desk with a valid ID and proof of status."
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
  // --- SECTION 1 (1 - 10) ---
  {
    questionNumber: 1,
    section: 1,
    questionType: "multiple-choice",
    questionText: "What is the street name of the advertised apartment?",
    options: ["A) Elm Avenue", "B) Oak Avenue", "C) Maple Street", "D) Pine Crescent"],
    correctAnswer: "B",
    explanation: "The tenant asks about the apartment on 'Oak Avenue' and the agent confirms it is at '42 Oak Avenue'."
  },
  {
    questionNumber: 2,
    section: 1,
    questionType: "multiple-choice",
    questionText: "What is the monthly rent for the flat?",
    options: ["A) 750 pounds", "B) 800 pounds", "C) 850 pounds", "D) 1200 pounds"],
    correctAnswer: "C",
    explanation: "The rental agent states the rent is '850 pounds per month'."
  },
  {
    questionNumber: 3,
    section: 1,
    questionType: "multiple-choice",
    questionText: "What is included in the monthly rent?",
    options: ["A) Gas bills only", "B) Electricity bills only", "C) Water rates only", "D) All utility bills"],
    correctAnswer: "C",
    explanation: "The agent states: 'That includes water rates, but electricity and gas bills are separate.'"
  },
  {
    questionNumber: 4,
    section: 1,
    questionType: "multiple-choice",
    questionText: "How much is the required security deposit?",
    options: ["A) 850 pounds", "B) 1000 pounds", "C) 1200 pounds", "D) 1500 pounds"],
    correctAnswer: "C",
    explanation: "The agent says: 'We require a standard deposit of 1200 pounds.'"
  },
  {
    questionNumber: 5,
    section: 1,
    questionType: "multiple-choice",
    questionText: "What is the minimum standard contract period requested by the landlord?",
    options: ["A) 6 months", "B) 12 months", "C) 18 months", "D) 24 months"],
    correctAnswer: "B",
    explanation: "The agent says: 'The landlord is looking for a minimum twelve-month agreement.'"
  },
  {
    questionNumber: 6,
    section: 1,
    questionType: "multiple-choice",
    questionText: "Which break clause can be added to the contract for extra flexibility?",
    options: ["A) 3-month", "B) 6-month", "C) 9-month", "D) No break clause is possible"],
    correctAnswer: "B",
    explanation: "The agent says: 'However, we can add a six-month break clause if you prefer some flexibility.'"
  },
  {
    questionNumber: 7,
    section: 1,
    questionType: "multiple-choice",
    questionText: "How is the property furnished?",
    options: ["A) Fully furnished", "B) Unfurnished", "C) Semi-furnished", "D) Luxury furnished"],
    correctAnswer: "C",
    explanation: "The agent states: 'It is semi-furnished.'"
  },
  {
    questionNumber: 8,
    section: 1,
    questionType: "multiple-choice",
    questionText: "Which of the following furniture items is NOT provided in the flat?",
    options: ["A) Washing machine", "B) Oven", "C) Sofa", "D) Fridge-freezer"],
    correctAnswer: "C",
    explanation: "The agent notes it includes white goods but 'you will need to bring your own bed and sofa.'"
  },
  {
    questionNumber: 9,
    section: 1,
    questionType: "multiple-choice",
    questionText: "On which day of the week is the viewing scheduled?",
    options: ["A) Tuesday", "B) Wednesday", "C) Thursday", "D) Friday"],
    correctAnswer: "C",
    explanation: "The prospective tenant says: 'Thursday at three PM works perfectly for me. Let's schedule that.'"
  },
  {
    questionNumber: 10,
    section: 1,
    questionType: "multiple-choice",
    questionText: "What time is the viewing appointment set for?",
    options: ["A) 10:00 AM", "B) 12:00 PM", "C) 3:00 PM", "D) 5:00 PM"],
    correctAnswer: "C",
    explanation: "The appointment is scheduled for Thursday afternoon at 'three PM'."
  },

  // --- SECTION 2 (11 - 20) ---
  {
    questionNumber: 11,
    section: 2,
    questionType: "multiple-choice",
    questionText: "What is the name of the recreation center?",
    options: ["A) Maplewood", "B) Oakwood", "C) Pinewood", "D) Elmwood"],
    correctAnswer: "B",
    explanation: "Susan welcomes everyone to the 'Oakwood Recreation Center'."
  },
  {
    questionNumber: 12,
    section: 2,
    questionType: "multiple-choice",
    questionText: "What is Susan's job title at the facility?",
    options: ["A) Gym Instructor", "B) Facility Director", "C) Head Lifeguard", "D) Front Desk Receptionist"],
    correctAnswer: "B",
    explanation: "Susan states: 'My name is Susan, and I am the facility director here.'"
  },
  {
    questionNumber: 13,
    section: 2,
    questionType: "multiple-choice",
    questionText: "How many new treadmills have been added to the cardio suite?",
    options: ["A) 5", "B) 10", "C) 15", "D) 20"],
    correctAnswer: "C",
    explanation: "The monologue mentions adding 'fifteen new treadmills'."
  },
  {
    questionNumber: 14,
    section: 2,
    questionType: "multiple-choice",
    questionText: "What time does the gymnasium close on weekdays?",
    options: ["A) 8:00 PM", "B) 9:00 PM", "C) 10:00 PM", "D) Midnight"],
    correctAnswer: "C",
    explanation: "The gym is open daily 'from six AM until ten PM on weekdays'."
  },
  {
    questionNumber: 15,
    section: 2,
    questionType: "multiple-choice",
    questionText: "What time does the gym open on weekends?",
    options: ["A) 6:00 AM", "B) 7:00 AM", "C) 8:00 AM", "D) 9:00 AM"],
    correctAnswer: "C",
    explanation: "On weekends, the gymnasium opens at 'eight AM' and closes at eight PM."
  },
  {
    questionNumber: 16,
    section: 2,
    questionType: "multiple-choice",
    questionText: "On which day is the swimming pool closed in the morning for chemical cleaning?",
    options: ["A) Monday", "B) Tuesday", "C) Wednesday", "D) Thursday"],
    correctAnswer: "B",
    explanation: "The pool undergoes chemical cleaning 'every Tuesday morning'."
  },
  {
    questionNumber: 17,
    section: 2,
    questionType: "multiple-choice",
    questionText: "What time slot is reserved for family swim sessions on Saturdays?",
    options: ["A) 10:00 AM to 12:00 PM", "B) 1:00 PM to 4:00 PM", "C) 2:00 PM to 5:00 PM", "D) All day Saturday"],
    correctAnswer: "B",
    explanation: "Family swim is 'every Saturday afternoon from one PM to four PM'."
  },
  {
    questionNumber: 18,
    section: 2,
    questionType: "multiple-choice",
    questionText: "How much does the standard 'Active' membership plan cost monthly?",
    options: ["A) 35 pounds", "B) 40 pounds", "C) 45 pounds", "D) 50 pounds"],
    correctAnswer: "C",
    explanation: "The standard Active plan costs 'forty-five pounds monthly'."
  },
  {
    questionNumber: 19,
    section: 2,
    questionType: "multiple-choice",
    questionText: "What discount is offered for students and seniors?",
    options: ["A) 10%", "B) 15%", "C) 20%", "D) 25%"],
    correctAnswer: "B",
    explanation: "They offer a 'fifteen percent discount' for students and senior citizens."
  },
  {
    questionNumber: 20,
    section: 2,
    questionType: "multiple-choice",
    questionText: "What is the minimum age to qualify for the senior citizen discount?",
    options: ["A) 55", "B) 60", "C) 65", "D) 70"],
    correctAnswer: "B",
    explanation: "The discount is for 'senior citizens over sixty'."
  },

  // --- SECTION 3 (21 - 30) ---
  {
    questionNumber: 21,
    section: 3,
    questionType: "multiple-choice",
    questionText: "What is the primary topic of Liam and Clara's research project?",
    options: ["A) Magnetic levitation technology", "B) High-speed rail systems", "C) Electric car batteries", "D) Solar powered airplanes"],
    correctAnswer: "B",
    explanation: "The professor welcomes them to discuss their research project on 'high-speed rail systems'."
  },
  {
    questionNumber: 22,
    section: 3,
    questionType: "multiple-choice",
    questionText: "What is the maximum word limit for the joint project report?",
    options: ["A) 2000 words", "B) 2500 words", "C) 3000 words", "D) 4000 words"],
    correctAnswer: "C",
    explanation: "The professor mentions their 'word limit of three thousand words'."
  },
  {
    questionNumber: 23,
    section: 3,
    questionType: "multiple-choice",
    questionText: "What does the professor suggest the students focus on?",
    options: ["A) Constructing rail tracks", "B) Energy consumption per passenger-kilometer", "C) Global ticket sales comparisons", "D) Architectural depot designs"],
    correctAnswer: "B",
    explanation: "The professor advises focusing on 'energy consumption per passenger-kilometer' as it is quantifiable and fits engineering syllabus."
  },
  {
    questionNumber: 24,
    section: 3,
    questionType: "multiple-choice",
    questionText: "Which country's high-speed rail data did Clara review?",
    options: ["A) Japan", "B) France", "C) Germany", "D) China"],
    correctAnswer: "C",
    explanation: "Clara states: 'I reviewed the German high-speed rail data...'"
  },
  {
    questionNumber: 25,
    section: 3,
    questionType: "multiple-choice",
    questionText: "How much energy did electromagnetic brakes recover during deceleration?",
    options: ["A) Almost 10%", "B) Almost 20%", "C) Almost 30%", "D) Almost 40%"],
    correctAnswer: "C",
    explanation: "Clara says it recovered 'almost thirty percent of energy'."
  },
  {
    questionNumber: 26,
    section: 3,
    questionType: "multiple-choice",
    questionText: "What is the specialized name for energy-recovering brakes?",
    options: ["A) Regenerative braking", "B) Static resistance", "C) Pneumatic friction", "D) Hydraulic compression"],
    correctAnswer: "A",
    explanation: "The professor states: 'That recovery is called regenerative braking, and it is a crucial theme...'"
  },
  {
    questionNumber: 27,
    section: 3,
    questionType: "multiple-choice",
    questionText: "In which section of the report should the braking comparison be included?",
    options: ["A) Section 1", "B) Section 2", "C) Section 3", "D) Conclusion"],
    correctAnswer: "C",
    explanation: "The professor advises to 'include that comparison in section three of your report'."
  },
  {
    questionNumber: 28,
    section: 3,
    questionType: "multiple-choice",
    questionText: "When is the next milestone deadline?",
    options: ["A) This Monday", "B) Next Tuesday", "C) Next Friday", "D) In two weeks"],
    correctAnswer: "C",
    explanation: "The professor expects the outline 'for your next milestone next Friday'."
  },
  {
    questionNumber: 29,
    section: 3,
    questionType: "multiple-choice",
    questionText: "What deliverables are expected by the next deadline?",
    options: ["A) Final draft of the entire essay", "B) Introductory chapter outline and data tables", "C) Completed slides for the oral presentation", "D) Interview audio files"],
    correctAnswer: "B",
    explanation: "The professor expects 'a detailed outline of your introductory chapter and data tables'."
  },
  {
    questionNumber: 30,
    section: 3,
    questionType: "multiple-choice",
    questionText: "Which section will Clara be responsible for writing?",
    options: ["A) Energy efficiency metrics", "B) Braking system comparisons", "C) Introductory history review", "D) Final data calculations"],
    correctAnswer: "B",
    explanation: "Clara says: 'Clara will handle the braking system comparisons...'"
  },

  // --- SECTION 4 (31 - 40) ---
  {
    questionNumber: 31,
    section: 4,
    questionType: "multiple-choice",
    questionText: "What is the main topic of the university lecture?",
    options: ["A) Modern media law", "B) Evolution of modern printing", "C) Monastic scribes and literature", "D) History of European libraries"],
    correctAnswer: "B",
    explanation: "The lecturer opens: 'In today's lecture on media history, we will explore the evolution of printing...'"
  },
  {
    questionNumber: 32,
    section: 4,
    questionType: "multiple-choice",
    questionText: "Who copied books by hand before the movable type press?",
    options: ["A) Local volunteers", "B) Academic professors", "C) Monastic scribes", "D) Royal messengers"],
    correctAnswer: "C",
    explanation: "The lecturer mentions: '...laborious process mostly performed by monastic scribes.'"
  },
  {
    questionNumber: 33,
    section: 4,
    questionType: "multiple-choice",
    questionText: "Around which year did Johannes Gutenberg develop his movable type press?",
    options: ["A) 1400", "B) 1440", "C) 1492", "D) 1500"],
    correctAnswer: "B",
    explanation: "The press was developed 'around 1440 in Mainz, Germany'."
  },
  {
    questionNumber: 34,
    section: 4,
    questionType: "multiple-choice",
    questionText: "In which city of Germany did Gutenberg carry out his development?",
    options: ["A) Berlin", "B) Munich", "C) Frankfurt", "D) Mainz"],
    correctAnswer: "D",
    explanation: "The press was developed in 'Mainz, Germany'."
  },
  {
    questionNumber: 35,
    section: 4,
    questionType: "multiple-choice",
    questionText: "What was Gutenberg's primary, most revolutionary engineering contribution?",
    options: ["A) The wooden screw press", "B) The oil-based ink formula", "C) The metal alloy for casting letters", "D) The water-powered bookbinder"],
    correctAnswer: "C",
    explanation: "The lecturer explains: 'Gutenberg's revolutionary contribution... was the metal alloy used to cast individual letters.'"
  },
  {
    questionNumber: 36,
    section: 4,
    questionType: "multiple-choice",
    questionText: "Which metals were blended in Gutenberg's metal alloy type?",
    options: ["A) Gold, silver, and bronze", "B) Lead, tin, and antimony", "C) Copper, zinc, and iron", "D) Platinum, nickel, and steel"],
    correctAnswer: "B",
    explanation: "Gutenberg 'combined lead, tin, and antimony to create a durable, reusable type'."
  },
  {
    questionNumber: 37,
    section: 4,
    questionType: "multiple-choice",
    questionText: "What famous book did Gutenberg print in 1455?",
    options: ["A) The Gutenberg Grammar Guide", "B) The Canterbury Tales", "C) The Forty-Two Line Bible", "D) The Atlas of Modern Europe"],
    correctAnswer: "C",
    explanation: "In 1455, Gutenberg 'printed his famous Forty-Two Line Bible'."
  },
  {
    questionNumber: 38,
    section: 4,
    questionType: "multiple-choice",
    questionText: "Approximately how many volumes were produced in Europe within 50 years of Gutenberg's invention?",
    options: ["A) 2 million", "B) 5 million", "C) 10 million", "D) 20 million"],
    correctAnswer: "D",
    explanation: "The lecture notes that printing presses spread across Europe, 'producing over twenty million volumes.'"
  },
  {
    questionNumber: 39,
    section: 4,
    questionType: "multiple-choice",
    questionText: "What was a direct societal result of the massive increase in book production?",
    options: ["A) A steep increase in book prices", "B) A sharp drop in book prices and democratization of knowledge", "C) A ban on foreign translation studies", "D) A rise in religious illiteracy"],
    correctAnswer: "B",
    explanation: "The lecturer mentions: 'This massive increase in book production led to a sharp drop in book prices, which in turn democratized knowledge...'"
  },
  {
    questionNumber: 40,
    section: 4,
    questionType: "multiple-choice",
    questionText: "Which historical revolution did Gutenberg's press directly fuel?",
    options: ["A) The Industrial Revolution", "B) The French Revolution", "C) The Scientific Revolution", "D) The Digital Revolution"],
    correctAnswer: "C",
    explanation: "The drop in book prices 'democratized knowledge, fueled the scientific revolution, and transformed political structures.'"
  }
];

export const ieltsListeningBandTable = (correct: number): number => {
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
