import { ReadingMaterial, ListeningMaterial } from "./types";

export const SAMPLE_READING_PASSAGES = [
  {
    id: "deep-ocean",
    title: "Exploring the Deep: Hydrothermal Vents and Extremophiles",
    difficulty: "hard" as const,
    part: 3,
    passageText: `Deep beneath the ocean’s surface, far beyond the reach of sunlight, lies an environment once believed to be completely devoid of life. In 1977, oceanographers exploring the Galapagos Rift made a groundbreaking discovery: hydrothermal vents spewing superheated, mineral-rich water from beneath the earth's crust. Surprisingly, these underwater chimneys were surrounded by thriving communities of bizarre organisms, including giant tube worms, blind shrimp, and unique crabs.

These ecosystems do not rely on photosynthesis, the process by which terrestrial plants convert sunlight into chemical energy. Instead, they depend on chemosynthesis, a process executed by specialized bacteria. These microorganisms harness energy from the chemical bonds of hydrogen sulfide and other chemicals dissolved in the vent fluids, converting them into organic matter. This organic matter forms the base of a unique and resilient deep-sea food web.

Organisms that survive around hydrothermal vents are classified as extremophiles due to their ability to withstand environmental factors that would be lethal to most other forms of life. These include crushing water pressures exceeding 300 atmospheres, toxic chemical concentrations, and massive temperature fluctuations, where water temperature can drop from 400°C near the vent exit to just 2°C in the surrounding abyss within a span of a few meters.

Scientific interest in extremophiles extends far beyond oceanography. Astrobiologists study these organisms to understand the limits of life on Earth and to formulate theories about potential life forms on other planets or icy moons, such as Jupiter's Europa or Saturn's Enceladus, which are suspected to possess subterranean liquid oceans heated by geothermal activity. Furthermore, biochemists are researching the unique, heat-resistant enzymes produced by these bacteria, which find practical applications in industrial processes, such as molecular diagnostics and genetic sequencing.`,
    questions: [
      {
        questionNumber: 1,
        questionType: "multiple-choice" as const,
        questionText: "What was the primary belief about the deep ocean before the 1977 discovery?",
        options: [
          "A) It contained complex photosynthetic life.",
          "B) It was entirely empty of any living organisms.",
          "C) It was heated solely by solar radiation.",
          "D) It was primarily populated by terrestrial species."
        ],
        correctAnswer: "B",
        explanation: "Paragraph 1 states: 'Deep beneath the ocean’s surface... lies an environment once believed to be completely devoid of life.'"
      },
      {
        questionNumber: 2,
        questionType: "multiple-choice" as const,
        questionText: "How do chemosynthetic bacteria obtain their energy?",
        options: [
          "A) By converting sunlight into chemical compounds.",
          "B) By feeding on giant tube worms and blind shrimp.",
          "C) From the chemical bonds of hydrogen sulfide in fluids.",
          "D) From high pressure in the surrounding ocean water."
        ],
        correctAnswer: "C",
        explanation: "Paragraph 2 states: 'They depend on chemosynthesis... These microorganisms harness energy from the chemical bonds of hydrogen sulfide...'"
      },
      {
        questionNumber: 3,
        questionType: "true-false-not-given" as const,
        questionText: "Water temperature remains constant throughout the hydrothermal vent ecosystem.",
        correctAnswer: "False",
        explanation: "Paragraph 3 explains that there are 'massive temperature fluctuations, where water temperature can drop from 400°C near the vent exit to just 2°C in the surrounding abyss within a span of a few meters.'"
      },
      {
        questionNumber: 4,
        questionType: "true-false-not-given" as const,
        questionText: "Astrobiologists believe Europa and Enceladus have hydrothermal vents identical to Earth's.",
        correctAnswer: "Not Given",
        explanation: "Paragraph 4 states that Europa and Enceladus 'are suspected to possess subterranean liquid oceans heated by geothermal activity,' but it does not claim they have vents identical to Earth's."
      },
      {
        questionNumber: 5,
        questionType: "multiple-choice" as const,
        questionText: "Which field of study is researching heat-resistant enzymes for industrial and medical purposes?",
        options: [
          "A) Astrobiology",
          "B) Oceanography",
          "C) Biochemistry",
          "D) Astrophysics"
        ],
        correctAnswer: "C",
        explanation: "Paragraph 4 mentions: 'Furthermore, biochemists are researching the unique, heat-resistant enzymes produced by these bacteria...'"
      }
    ]
  },
  {
    id: "urban-agri",
    title: "The Rise of Urban Agriculture: Cultivating the Concrete Jungle",
    difficulty: "hard" as const,
    part: 2,
    passageText: `As global populations increasingly concentrate in urban centers, the traditional paradigm of agricultural production is undergoing a profound shift. Urban agriculture, defined as the cultivation of crops and rearing of animals within city limits, has transformed from a niche community hobby into a critical mechanism for modern food security and environmental sustainability.

Among the various methodologies employed in urban agriculture, vertical farming stands out as a highly innovative engineering feat. This technique involves stacking crops vertically in multi-story structures, often inside abandoned warehouses or high-rise basements. By employing hydroponic or aeroponic growing mediums—where plant roots are suspended in nutrient-filled water or mist instead of soil—vertical farms eliminate the need for heavy arable land. Moreover, controlled environment agriculture (CEA) technology allows operators to regulate temperature, humidity, and light spectrum using highly efficient LED arrays, maximizing photosynthesis rates throughout the year regardless of external weather conditions.

Proponents of urban farming highlight its extensive environmental benefits. Chief among these is the drastic reduction in 'food miles'—the distance food travels from farm to fork. Because urban farms are located in close proximity to their end consumers, the greenhouse gas emissions associated with long-distance transportation and cold-chain refrigeration are virtually eliminated. Additionally, advanced vertical farms utilize closed-loop water recirculation systems, consuming up to 95% less water than traditional open-field agriculture, making it exceptionally viable for water-scarce metropolitan areas.

However, the widespread implementation of urban agriculture is not without significant obstacles. The most substantial challenge is the exorbitant cost of urban real estate and energy. Operating high-powered LED arrays and temperature control systems consumes vast amounts of electricity, which can undermine the ecological benefits if the municipal power grid is reliant on fossil fuels. Furthermore, the selection of crops viable for vertical farming is currently limited; leafy greens and herbs thrive under these conditions, whereas staple calorie-dense crops like wheat, rice, and maize require far too much horizontal space and energy to be economically feasible.`,
    questions: [
      {
        questionNumber: 1,
        questionType: "multiple-choice" as const,
        questionText: "What is the primary characteristic of vertical farming hydroponic mediums?",
        options: [
          "A) They rely on high-grade organic topsoil.",
          "B) They suspend roots in nutrient-rich water instead of soil.",
          "C) They utilize solar panels directly underneath the roots.",
          "D) They require open-field crop rotation structures."
        ],
        correctAnswer: "B",
        explanation: "Paragraph 2 defines hydroponic growing mediums as 'where plant roots are suspended in nutrient-filled water... instead of soil'."
      },
      {
        questionNumber: 2,
        questionType: "true-false-not-given" as const,
        questionText: "Controlled environment agriculture (CEA) allows vertical farming to run year-round.",
        correctAnswer: "True",
        explanation: "Paragraph 2 states that CEA technology 'allows operators to regulate temperature, humidity, and light... maximizing photosynthesis rates throughout the year regardless of external weather conditions.'"
      },
      {
        questionNumber: 3,
        questionType: "multiple-choice" as const,
        questionText: "What environmental advantage does urban agriculture have over traditional farming regarding shipping?",
        options: [
          "A) It uses electric trucks for all deliveries.",
          "B) It eliminates food miles and transportation-related carbon emissions.",
          "C) It packages food in biodegradable cellulose bags.",
          "D) It only distributes food to small organic shops."
        ],
        correctAnswer: "B",
        explanation: "Paragraph 3 discusses: 'drastic reduction in \"food miles\"... emissions associated with long-distance transportation... are virtually eliminated.'"
      },
      {
        questionNumber: 4,
        questionType: "true-false-not-given" as const,
        questionText: "Leafy greens and staple crops like wheat are equally profitable to grow in vertical farms.",
        correctAnswer: "False",
        explanation: "Paragraph 4 explains: 'the selection of crops viable... is currently limited; leafy greens and herbs thrive... whereas staple calorie-dense crops like wheat... require far too much horizontal space and energy to be economically feasible.'"
      },
      {
        questionNumber: 5,
        questionType: "true-false-not-given" as const,
        questionText: "The majority of urban vertical farms operate entirely on solar and wind power.",
        correctAnswer: "Not Given",
        explanation: "Paragraph 4 mentions that vertical farming consumes 'vast amounts of electricity, which can undermine ecological benefits if the municipal power grid is reliant on fossil fuels', but does not state what proportion currently runs on solar/wind."
      }
    ]
  },
  {
    id: "local-library",
    title: "The Local Library: A Community Hub",
    difficulty: "easy" as const,
    part: 1,
    passageText: `Modern public libraries are much more than just places to borrow books. Today, they serve as active community hubs that offer many different services for people of all ages. In many towns and cities, the local library has become the heart of the community, helping people learn, connect, and access technology.

One of the most popular sections in a modern library is the computer lab. Here, visitors can use computers for free to check their email, search for jobs, or write reports. Libraries also provide free high-speed Wi-Fi, which is very helpful for students and remote workers who need a quiet place to study or work. For people who do not have computer access at home, the library is an essential resource that helps them stay connected to the modern world.

In addition to technology, libraries offer many educational programs. For young children, there are weekly reading circles and storytelling sessions that help them enjoy books from an early age. For adults, libraries often host language classes, computer training workshops, and book discussion clubs. These programs are usually free and run by friendly volunteers or librarians.

Finally, libraries provide comfortable spaces for social interaction. Many libraries now have small cafes or open seating areas where people can meet and talk. Some libraries also rent out meeting rooms to local clubs and groups. By providing these welcoming spaces, libraries help reduce loneliness and bring community members closer together.`,
    questions: [
      {
        questionNumber: 1,
        questionType: "multiple-choice" as const,
        questionText: "What is the main idea of the first paragraph?",
        options: [
          "A) Libraries only provide physical books.",
          "B) Modern libraries provide many valuable services to the community.",
          "C) Public libraries are closing down because of the internet.",
          "D) Librarians are trained to help people search for jobs."
        ],
        correctAnswer: "B",
        explanation: "Paragraph 1 states: 'Today, they serve as active community hubs that offer many different services for people of all ages.'"
      },
      {
        questionNumber: 2,
        questionType: "true-false-not-given" as const,
        questionText: "Library visitors must pay a small fee to use the computers in the lab.",
        correctAnswer: "False",
        explanation: "Paragraph 2 states: 'Here, visitors can use computers for free to check their email...'"
      },
      {
        questionNumber: 3,
        questionType: "multiple-choice" as const,
        questionText: "Which program is specifically offered for young children at the library?",
        options: [
          "A) Language learning classes",
          "B) Computer training workshops",
          "C) Storytelling sessions and reading circles",
          "D) Job search seminars"
        ],
        correctAnswer: "C",
        explanation: "Paragraph 3 mentions: 'For young children, there are weekly reading circles and storytelling sessions...'"
      },
      {
        questionNumber: 4,
        questionType: "true-false-not-given" as const,
        questionText: "Most of the adult education classes are taught by professional university professors.",
        correctAnswer: "False",
        explanation: "Paragraph 3 states: 'These programs are usually free and run by friendly volunteers or librarians.'"
      },
      {
        questionNumber: 5,
        questionType: "true-false-not-given" as const,
        questionText: "Libraries offer free coffee to everyone who attends a book club meeting.",
        correctAnswer: "Not Given",
        explanation: "Paragraph 4 mentions that libraries have small cafes, but it does not say if free coffee is provided to book club members."
      }
    ]
  },
  {
    id: "workplace-safety",
    title: "Workplace Health and Safety Guidelines",
    difficulty: "easy" as const,
    part: 2,
    passageText: `Keeping employees safe is the most important responsibility of any business. A safe workplace prevents injuries, improves worker happiness, and helps the business run smoothly. To achieve this, companies must follow clear safety guidelines and ensure all staff members are properly trained.

First, all workplaces must be kept clean and tidy. Cluttered floors are a major cause of accidents, such as slips, trips, and falls. Tools and boxes should be stored in their proper places immediately after use. If liquid spills on the floor, it must be cleaned up right away, and warning signs should be placed around the area until it is completely dry.

Second, employers must provide proper safety equipment, often called Personal Protective Equipment (PPE). For example, workers in construction zones must wear hard hats, safety boots, and bright clothing so they can be seen easily. Workers in quiet offices may not need PPE, but they should have comfortable chairs and desks that prevent back pain and eye strain. It is the employer's duty to provide this equipment, and the employee's duty to use it correctly.

Finally, regular safety meetings and drills are necessary. Fire drills should be practiced at least twice a year so everyone knows where the emergency exits are and where to gather outside. Workers should also know who to contact if an accident happens. By practicing these safety habits every day, companies can create a healthy and happy environment for everyone.`,
    questions: [
      {
        questionNumber: 1,
        questionType: "multiple-choice" as const,
        questionText: "According to the passage, why is keeping the workplace clean and tidy important?",
        options: [
          "A) It makes the office look professional to customers.",
          "B) It stops tools from getting lost easily.",
          "C) It prevents accidents like slips and trips.",
          "D) It increases the speed of production."
        ],
        correctAnswer: "C",
        explanation: "Paragraph 2 states: 'Cluttered floors are a major cause of accidents, such as slips, trips, and falls.'"
      },
      {
        questionNumber: 2,
        questionType: "true-false-not-given" as const,
        questionText: "If water spills, workers should wait until the end of the day to clean it up.",
        correctAnswer: "False",
        explanation: "Paragraph 2 states: 'If liquid spills on the floor, it must be cleaned up right away...'"
      },
      {
        questionNumber: 3,
        questionType: "multiple-choice" as const,
        questionText: "Who is responsible for providing safety equipment (PPE) in the workplace?",
        options: [
          "A) The employee",
          "B) The employer",
          "C) The government safety officer",
          "D) The equipment manufacturer"
        ],
        correctAnswer: "B",
        explanation: "Paragraph 3 states: 'It is the employer's duty to provide this equipment...'"
      },
      {
        questionNumber: 4,
        questionType: "true-false-not-given" as const,
        questionText: "Office workers are required to wear hard hats while working at their desks.",
        correctAnswer: "False",
        explanation: "Paragraph 3 mentions: 'Workers in quiet offices may not need PPE, but they should have comfortable chairs...'"
      },
      {
        questionNumber: 5,
        questionType: "true-false-not-given" as const,
        questionText: "Fire drills should be conducted at least twice a year.",
        correctAnswer: "True",
        explanation: "Paragraph 4 states: 'Fire drills should be practiced at least twice a year...'"
      }
    ]
  },
  {
    id: "renewable-energy",
    title: "Introduction to Renewable Energy",
    difficulty: "easy" as const,
    part: 3,
    passageText: `Renewable energy is energy that comes from natural sources that never run out. Unlike fossil fuels, such as coal and oil, renewable energy does not damage the environment or produce dangerous gases that cause global warming. The most common forms of renewable energy are solar energy, wind energy, and water energy.

Solar energy is collected using solar panels, which turn sunlight into electricity. These panels can be placed on the roofs of homes, schools, and offices. Solar energy is a wonderful choice because sunlight is free and available almost everywhere. However, solar panels cannot produce electricity at night, and they produce less energy when the sky is cloudy. Therefore, homes still need to store energy in batteries for cloudy days.

Wind energy is captured using giant wind turbines. When the wind blows, it turns the turbine blades, which generates power. Wind turbines are usually built in windy areas, such as flat plains or near the ocean. While wind energy is very clean, some people do not like wind turbines because they are noisy and take up a lot of space in beautiful landscapes.

Water energy, or hydroelectric power, uses the movement of flowing water to generate electricity. This is often done by building large dams across wide rivers. The water flowing through the dam turns large wheels called turbines to create electricity. Hydroelectric power is highly reliable, but building dams can change the natural flow of rivers and affect fish and other river animals.`,
    questions: [
      {
        questionNumber: 1,
        questionType: "multiple-choice" as const,
        questionText: "What is a major advantage of renewable energy over fossil fuels?",
        options: [
          "A) It is cheaper to set up initially.",
          "B) It does not damage the environment or cause global warming.",
          "C) It can be generated only during the daytime.",
          "D) It requires no maintenance or cleaning."
        ],
        correctAnswer: "B",
        explanation: "Paragraph 1 states: 'Unlike fossil fuels... renewable energy does not damage the environment or produce dangerous gases...'"
      },
      {
        questionNumber: 2,
        questionType: "true-false-not-given" as const,
        questionText: "Solar panels can generate the same amount of electricity at night as they do during the day.",
        correctAnswer: "False",
        explanation: "Paragraph 2 states: 'However, solar panels cannot produce electricity at night...'"
      },
      {
        questionNumber: 3,
        questionType: "multiple-choice" as const,
        questionText: "What is one common complaint about wind turbines mentioned in the passage?",
        options: [
          "A) They are very expensive to build.",
          "B) They are noisy and take up too much scenic space.",
          "C) They stop working when it is too hot.",
          "D) They cause dangerous chemical spills."
        ],
        correctAnswer: "B",
        explanation: "Paragraph 3 states: 'some people do not like wind turbines because they are noisy and take up a lot of space in beautiful landscapes.'"
      },
      {
        questionNumber: 4,
        questionType: "true-false-not-given" as const,
        questionText: "Hydroelectric power uses the movement of flowing water to make electricity.",
        correctAnswer: "True",
        explanation: "Paragraph 4 states: 'Water energy, or hydroelectric power, uses the movement of flowing water to generate electricity.'"
      },
      {
        questionNumber: 5,
        questionType: "true-false-not-given" as const,
        questionText: "Building dams is the only way to protect river animals from pollution.",
        correctAnswer: "False",
        explanation: "Paragraph 4 states: 'building dams can change the natural flow of rivers and affect fish and other river animals,' indicating it can hurt them rather than protect them."
      }
    ]
  },
  {
    id: "space-tourism",
    title: "Space Tourism: The Next Frontier of Luxury Travel",
    difficulty: "hard" as const,
    part: 1,
    passageText: `In the decades following the mid-20th century space race, space exploration was exclusively the domain of sovereign governments and heavily funded national space agencies. Today, however, a profound paradigm shift is underway. Enabled by technological breakthroughs and substantial venture capital, private aerospace corporations are spearheading a nascent commercial space tourism industry, promising to make the cosmos accessible to affluent civilians.

The core technology propelling this industry is the development of reusable launch systems. Historically, rockets were expendable, burning up in the Earth’s atmosphere after a single voyage, which drove launch costs to astronomical heights. By successfully landing and refurbishing rocket boosters, private firms have drastically reduced the cost per launch. This breakthrough has facilitated two primary tiers of space tourism: suborbital and orbital flights. Suborbital flights carry passengers to the edge of space, allowing them to experience several minutes of weightlessness and view the curvature of the Earth before returning. Orbital flights are far more ambitious, carrying passengers into a sustained orbit around the Earth, often docking at the International Space Station for multi-day stays.

Despite the excitement, space tourism faces rigorous ethical, environmental, and physiological scrutiny. The environmental impact of rocket launches is a pressing concern; burning tons of rocket fuel releases greenhouse gases and soot directly into the upper stratosphere, potentially accelerating ozone depletion. Physically, space flight subjects untrained civilian participants to extreme gravitational forces and rapid adaptation to weightlessness, which can cause severe motion sickness and cardiovascular strain. 

Furthermore, critics argue that space tourism is an indulgence reserved solely for the ultra-wealthy, widening the gap between societal classes and diverting intellectual resources away from urgent terrestrial crises such as climate change. Nonetheless, advocates contend that the commercialization of space will ultimately drive down costs, stimulate technological innovation, and pave the way for humanity to become a multi-planetary species.`,
    questions: [
      {
        questionNumber: 1,
        questionType: "multiple-choice" as const,
        questionText: "What technological breakthrough is credited with reducing the cost of space travel?",
        options: [
          "A) The creation of stronger, lightweight rocket fuels.",
          "B) The invention of orbital docking systems.",
          "C) The development of reusable launch boosters and systems.",
          "D) The miniaturization of satellite communications."
        ],
        correctAnswer: "C",
        explanation: "Paragraph 2 states: 'The core technology propelling this industry is the development of reusable launch systems... By successfully landing and refurbishing rocket boosters...'"
      },
      {
        questionNumber: 2,
        questionType: "true-false-not-given" as const,
        questionText: "Suborbital flights allow tourists to stay on the International Space Station for several weeks.",
        correctAnswer: "False",
        explanation: "Paragraph 2 states that suborbital flights allow only 'several minutes of weightlessness' before returning, whereas orbital flights are the ones docking at the International Space Station."
      },
      {
        questionNumber: 3,
        questionType: "multiple-choice" as const,
        questionText: "What environmental hazard of rocket launches is highlighted in the text?",
        options: [
          "A) Radioactive waste contaminating local groundwaters.",
          "B) High noise levels disrupting wildlife migrations.",
          "C) Fuel combustion byproducts damaging the stratospheric ozone layer.",
          "D) Heavy metal debris accumulating in oceanic trenches."
        ],
        correctAnswer: "C",
        explanation: "Paragraph 3 explains: 'burning tons of rocket fuel releases greenhouse gases and soot directly into the upper stratosphere, potentially accelerating ozone depletion.'"
      },
      {
        questionNumber: 4,
        questionType: "true-false-not-given" as const,
        questionText: "Every passenger on private space flights undergoes at least two years of intensive physical training.",
        correctAnswer: "Not Given",
        explanation: "Paragraph 3 mentions 'untrained civilian participants,' but does not say how long they train or if there is a mandatory training timeline."
      },
      {
        questionNumber: 5,
        questionType: "true-false-not-given" as const,
        questionText: "Critics argue that resources spent on space tourism should be redirected to address earthbound problems.",
        correctAnswer: "True",
        explanation: "Paragraph 4 notes that critics argue space tourism is 'diverting intellectual resources away from urgent terrestrial crises such as climate change.'"
      }
    ]
  },
  {
    id: "linguistic-evolution",
    title: "The Epistemology of Algorithmic Governance",
    difficulty: "hard" as const,
    part: 2,
    passageText: `As artificial intelligence and automated decision-making engines are increasingly integrated into the public sector, the nature of governance is undergoing a subtle yet profound transformation. This transition from traditional bureaucratic discretion to 'algorithmic governance'—the reliance on automated computational frameworks to allocate public resources, predict crime, and evaluate civic eligibility—presents complex epistemological and ethical dilemmas.

At the core of these dilemmas is the 'black box' phenomenon. Traditional democratic governance relies on the principle of public accountability and reason-giving; citizens have a right to understand the logical processes behind administrative decisions that affect their welfare. However, modern machine-learning models, particularly deep neural networks, operate through high-dimensional statistical correlations that are often opaque even to their developers. When a system denies a loan or forecasts a high risk of criminal recidivism, it is frequently impossible to trace a clear, human-understandable line of reasoning. This opacity threatens the legal doctrine of procedural fairness, which demands that individuals be given clear reasons for adverse decisions so they can mount an effective appeal.

Furthermore, algorithmic systems are not neutral arbiters; they are trained on historical data sets that reflect deep-seated societal biases. Rather than eliminating human prejudice, algorithms risk codifying and automating it. For instance, predictive policing models that use historical arrest data to allocate police forces often create a feedback loop: by sending officers to neighborhoods that were historically over-policed, the system guarantees more arrests in those areas, thereby 'proving' its own accuracy. This recursive bias masquerades as objective mathematical truth, shielding discriminatory practices from scrutiny behind a veneer of scientific neutrality.

To mitigate these risks, legal scholars and computer scientists are advocating for the integration of 'explainable AI' (XAI) and legislative mandates for algorithmic audibility. However, implementing these safeguards is technically challenging and often meets resistance from private contractors who claim intellectual property rights over their algorithms. As we stand on the threshold of an automated civic landscape, the fundamental challenge is to ensure that algorithms remain subordinate to human values of justice, transparency, and equity, rather than allowing computational efficiency to redefine the parameters of public morality.`,
    questions: [
      {
        questionNumber: 1,
        questionType: "multiple-choice" as const,
        questionText: "What does the term 'algorithmic governance' describe in this text?",
        options: [
          "A) A political system ruled entirely by computer programmers.",
          "B) The use of automated computational frameworks to make public administrative decisions.",
          "C) The regulation of social media algorithms by the federal government.",
          "D) An educational curriculum focusing exclusively on mathematics and coding."
        ],
        correctAnswer: "B",
        explanation: "Paragraph 1 defines it as 'the reliance on automated computational frameworks to allocate public resources, predict crime, and evaluate civic eligibility...'"
      },
      {
        questionNumber: 2,
        questionType: "multiple-choice" as const,
        questionText: "Why does the 'black box' phenomenon threaten procedural fairness?",
        options: [
          "A) It requires too much electricity to run.",
          "B) It operates through opaque statistical correlations that cannot explain decisions.",
          "C) It is vulnerable to hacking from hostile nations.",
          "D) It only functions in highly secure military bunkers."
        ],
        correctAnswer: "B",
        explanation: "Paragraph 2 states that neural networks 'operate through high-dimensional statistical correlations that are often opaque' making it 'frequently impossible to trace a clear, human-understandable line of reasoning' which 'threatens the legal doctrine of procedural fairness.'"
      },
      {
        questionNumber: 3,
        questionType: "true-false-not-given" as const,
        questionText: "Algorithms are completely objective and free from human biases because they run on mathematics.",
        correctAnswer: "False",
        explanation: "Paragraph 3 explicitly states: 'algorithmic systems are not neutral arbiters... Rather than eliminating human prejudice, algorithms risk codifying and automating it.'"
      },
      {
        questionNumber: 4,
        questionType: "true-false-not-given" as const,
        questionText: "Predictive policing algorithms have successfully reduced crime rates in every city they were used in.",
        correctAnswer: "Not Given",
        explanation: "Paragraph 3 discusses how predictive policing algorithms create feedback loops, but does not provide any statistics or claims about whether crime rates were successfully reduced."
      },
      {
        questionNumber: 5,
        questionType: "true-false-not-given" as const,
        questionText: "Private contractors often resist algorithmic audit mandates by citing intellectual property concerns.",
        correctAnswer: "True",
        explanation: "Paragraph 4 explains that implementing safeguards 'often meets resistance from private contractors who claim intellectual property rights over their algorithms.'"
      }
    ]
  }
];

export const SAMPLE_WRITING_PROMPTS = [
  {
    id: "writing-1",
    title: "Task 2: AI and Automation (Technology)",
    promptText: "Some people believe that the rapid development of artificial intelligence (AI) and automation will bring great benefits to society. Others fear that it will lead to massive unemployment and a loss of human connection. Discuss both views and give your own opinion."
  },
  {
    id: "writing-2",
    title: "Task 2: Environmental Protection (Global)",
    promptText: "Some people argue that individuals can do very little to improve the environment, and that only governments and large corporations can make a real difference. To what extent do you agree or disagree?"
  },
  {
    id: "writing-3",
    title: "Task 1: Academic Report (Education)",
    promptText: "The chart below shows the percentage of young adults in five countries who completed higher education between 2000 and 2015. Write a report for a university lecturer describing the information and making comparisons where relevant."
  }
];

export const SAMPLE_SPEAKING_CUES = [
  {
    title: "Describe a person you admire",
    bulletPoints: [
      "Who this person is",
      "How you met or know about them",
      "What they do and achieve",
      "And explain why you admire them so much"
    ]
  },
  {
    title: "Describe an interesting place in your country",
    bulletPoints: [
      "Where it is located",
      "What people can see and do there",
      "How you first learned about this place",
      "And explain why you think it is so interesting"
    ]
  },
  {
    title: "Describe a memorable event from your childhood",
    bulletPoints: [
      "When and where it occurred",
      "Who was present with you",
      "Exactly what happened during the event",
      "And explain why it remains so memorable to you"
    ]
  },
  {
    title: "Describe a book or movie that had a major impact on you",
    bulletPoints: [
      "What the title is and what it is about",
      "When you read or watched it",
      "How you felt immediately after",
      "And explain why it made such a deep impression on you"
    ]
  },
  {
    title: "Describe a technology you find useful in your daily life",
    bulletPoints: [
      "What the technology is and what it does",
      "How long you have been using it",
      "What tasks you use it to accomplish",
      "And explain why you find it so useful in your life"
    ]
  },
  {
    title: "Describe a time when you had to solve a difficult problem",
    bulletPoints: [
      "What the problem was and when it occurred",
      "What resources or people you used to solve it",
      "How you eventually solved the problem",
      "And explain how you felt after resolving the difficulty"
    ]
  },
  {
    title: "Describe a website you visit frequently",
    bulletPoints: [
      "What the website is and how you found it",
      "What kind of content or service it provides",
      "How often you visit it",
      "And explain why you find this website so useful or interesting"
    ]
  },
  {
    title: "Describe a skill you would like to learn in the future",
    bulletPoints: [
      "What the skill is",
      "Why you want to learn it",
      "How you plan to learn it",
      "And explain how this skill will help you in your life or career"
    ]
  },
  {
    title: "Describe an item of clothing you wear on special occasions",
    bulletPoints: [
      "What it looks like and where you got it",
      "What kind of occasions you wear it to",
      "How other people react when you wear it",
      "And explain why you feel special when you wear this item of clothing"
    ]
  },
  {
    title: "Describe an exciting journey or trip you have taken",
    bulletPoints: [
      "Where you went and who was with you",
      "How you traveled there",
      "What activities you did during the journey",
      "And explain why you found this journey so exciting"
    ]
  },
  {
    title: "Describe a time when you received extremely good news",
    bulletPoints: [
      "What the news was and when you received it",
      "How you found out about it",
      "Who you shared this news with",
      "And explain why this news made you feel so happy"
    ]
  },
  {
    title: "Describe a rule in your school or workplace that you agree or disagree with",
    bulletPoints: [
      "What the rule is and who made it",
      "Why this rule was established",
      "How people feel about this rule",
      "And explain why you agree or disagree with this rule"
    ]
  },
  {
    title: "Describe a piece of art or handicraft you made yourself",
    bulletPoints: [
      "What the item is and what it looks like",
      "When and why you made it",
      "What materials and tools you used",
      "And explain how you felt about the finished product"
    ]
  },
  {
    title: "Describe an interesting animal native to your country",
    bulletPoints: [
      "What kind of animal it is and what it looks like",
      "Where it typically lives in the wild",
      "What unique behaviors or characteristics it has",
      "And explain why you think this animal is so interesting"
    ]
  },
  {
    title: "Describe a beautiful city you have visited",
    bulletPoints: [
      "Where it is located",
      "When you visited it",
      "What you did or saw there",
      "And explain why you think this city is so beautiful"
    ]
  },
  {
    title: "Describe an ambient coffee shop or cafe you like to spend time in",
    bulletPoints: [
      "Where it is and what it looks like",
      "How often you go there",
      "What you usually do or order there",
      "And explain why you like spending time there"
    ]
  },
  {
    title: "Describe a crowded place you have visited",
    bulletPoints: [
      "Where this place was",
      "When and why you went there",
      "Who you were with",
      "And explain how you felt about being in that crowded place"
    ]
  },
  {
    title: "Describe a successful businessperson you know or know about",
    bulletPoints: [
      "Who this person is",
      "What kind of business they run",
      "How they became successful",
      "And explain what you think of this person"
    ]
  },
  {
    title: "Describe an electronic device you bought and find useful",
    bulletPoints: [
      "What device it is",
      "Where and when you bought it",
      "How you use it",
      "And explain why you find it so useful"
    ]
  },
  {
    title: "Describe a historic building or landmark you visited",
    bulletPoints: [
      "Where it was and what it looked like",
      "What you learned about its history",
      "What you did during your visit",
      "And explain why you visited it"
    ]
  },
  {
    title: "Describe a natural talent you would like to have",
    bulletPoints: [
      "What talent it is",
      "Why you want to have this talent",
      "How it would benefit your life or career",
      "And explain how you would feel if you possessed this talent"
    ]
  }
];

export const SAMPLE_LISTENING_MATERIALS: ListeningMaterial[] = [
  {
    id: "listening-1",
    title: "Academic Seminar: Research Methodology",
    audioUrl: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3", // Free mock audio sample
    audioScript: "Good morning, everyone. In today's seminar, I want to introduce the core foundations of academic research. Specifically, our primary focus will be on comparing quantitative and qualitative research methodologies, so that you can choose the correct paradigm for your postgraduate thesis.\n\nNow, when we discuss quantitative research, we are talking about statistical, numerical, and structural data collection. The most common tool here is the survey or questionnaire. While surveys allow you to reach hundreds of respondents quickly, their primary drawback is that responses can suffer from self-reporting bias, where subjects answer what they think is socially desirable rather than the objective truth.\n\nOn the other hand, qualitative research relies on observation, open interviews, and deeper context. For those of you conducting semi-structured interviews, my main recommendation is to maintain absolute flexibility to explore unexpected lines of inquiry as they emerge, rather than rigidly adhering to a preset list of questions. This allows for rich, unanticipated insights.",
    difficulty: "hard" as const,
    part: 3,
    questions: [
      {
        id: "l1-q1",
        questionText: "What is the primary topic of Professor Harrison's introduction?",
        options: [
          "A) Quantitative vs Qualitative research methods",
          "B) Ethical standards in medical research",
          "C) Formulating a robust thesis statement",
          "D) Funding opportunities for academic studies"
        ],
        correctAnswer: "A",
        explanation: "The introduction clearly sets out to contrast statistical data collection (quantitative) with observational paradigms (qualitative)."
      },
      {
        id: "l1-q2",
        questionText: "According to the speaker, what is a primary drawback of survey-based data?",
        options: [
          "A) Surveys take too long to distribute.",
          "B) Responses can suffer from self-reporting bias.",
          "C) They require advanced software to compute.",
          "D) Respondents are generally uncooperative."
        ],
        correctAnswer: "B",
        explanation: "The speaker mentions that surveys often rely on self-reporting, which can lead to social desirability bias."
      },
      {
        id: "l1-q3",
        questionText: "Which of the following is recommended when conducting semi-structured interviews?",
        options: [
          "A) Following a strict, unalterable list of questions",
          "B) Recording audio without informing the subject",
          "C) Maintaining flexibility to explore unexpected lines of inquiry",
          "D) Keeping the duration under exactly five minutes"
        ],
        correctAnswer: "C",
        explanation: "Flexibility and conversational probing are identified as the hallmarks of semi-structured interviews."
      }
    ]
  },
  {
    id: "listening-2",
    title: "Everyday Conversation: Library Membership",
    audioUrl: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-2.mp3",
    audioScript: "Receptionist: Good afternoon, welcome to the city central library. How can I help you today?\n\nVisitor: Hello, I'd like to apply for a library membership card, please. I just moved to this neighborhood.\n\nReceptionist: Excellent! We'd love to have you. To register you as a member, I'll need to see some identification, and also a proof of address.\n\nVisitor: I have my passport right here. Will that work?\n\nReceptionist: Yes, the passport is perfect for your photo ID. However, to prove your local residency, we'll need another document, such as a utility bill or tenancy agreement dated within the last three months.\n\nVisitor: Oh, I have a copy of my tenancy agreement on my phone.\n\nReceptionist: That's perfect, you can show me that. Now, as a temporary new member for the first month, the maximum number of books you can borrow at any one time is eight. Once your address is fully verified, that limit will increase to twelve.\n\nVisitor: That is plenty. Are there any late fines?\n\nReceptionist: Yes, overdue general fiction books have a fee of twenty pence per day, but academic course reserve textbooks are high-demand, so they incur a late fine of fifty pence per day.\n\nVisitor: Understood. I will make sure to return them on time!",
    difficulty: "easy" as const,
    part: 1,
    questions: [
      {
        id: "l2-q1",
        questionText: "What document must the speaker provide to prove their local residency?",
        options: [
          "A) A passport or driver's license",
          "B) A utility bill or tenancy agreement",
          "C) A student ID card",
          "D) A letter from a landlord"
        ],
        correctAnswer: "B",
        explanation: "The receptionist specifies that photo ID can be a passport, but proving residency requires a utility bill or tenancy agreement from the past three months."
      },
      {
        id: "l2-q2",
        questionText: "What is the maximum number of books a new member can borrow at any one time?",
        options: [
          "A) 5 books",
          "B) 8 books",
          "C) 10 books",
          "D) 12 books"
        ],
        correctAnswer: "B",
        explanation: "The librarian states that while standard members can check out 12 books, temporary new members are limited to 8 items."
      },
      {
        id: "l2-q3",
        questionText: "How much is the fine for overdue academic textbooks?",
        options: [
          "A) £0.50 per day",
          "B) £1.00 per day",
          "C) £2.50 per day",
          "D) £5.00 per day"
        ],
        correctAnswer: "A",
        explanation: "Overdue general fiction costs £0.20 daily, but academic course reserve items incur a higher fine of £0.50 per day."
      }
    ]
  },
  {
    id: "listening-3",
    title: "Section 3 Discussion: Green Energy Project",
    audioUrl: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-3.mp3",
    audioScript: "Dr. Reynolds: Hello, Sarah. Hello, Mark. Thanks for coming. I've read the first draft of your Green Energy Project proposal, and I have some constructive feedback.\n\nSarah: Thank you, Dr. Reynolds. We worked hard on it, but we were a bit unsure about the direction.\n\nDr. Reynolds: Well, the writing is excellent, but my primary criticism is that the project's scope is simply too broad. Trying to analyze wind and solar installations on a global scale in a two-thousand-word essay is far too ambitious. I strongly advise you to narrow the focus to local community wind grids right here in Oxfordshire.\n\nMark: That makes sense. What did you think about the section on tidal energy, Sarah?\n\nSarah: I still think we should exclude it, Mark. As I argued before, tidal energy is completely irrelevant to our target study because Oxfordshire is entirely landlocked! It doesn't make logical sense to include coastal systems.\n\nMark: Fair point. I guess I was just thinking of green energy in general.\n\nDr. Reynolds: Yes, Sarah is right. Keep it local. For our next meeting, I'll need you to update the data tables.\n\nMark: I can do that, Dr. Reynolds. Sarah will handle the interviews with local residents, and I agree to complete the formatting of the statistical data tables by our next Tuesday session.",
    difficulty: "hard" as const,
    part: 3,
    questions: [
      {
        id: "l3-q1",
        questionText: "What criticism does Dr. Reynolds make about the students' first draft?",
        options: [
          "A) The bibliography is outdated.",
          "B) The project's scope is too broad.",
          "C) The graphics are low quality.",
          "D) The introductory section is too short."
        ],
        correctAnswer: "B",
        explanation: "Dr. Reynolds remarks that trying to cover global wind and solar installations in 2,000 words is over-ambitious, advising them to limit the scope to local community wind grids."
      },
      {
        id: "l3-q2",
        questionText: "Why do Sarah and Mark disagree about the inclusion of tidal energy?",
        options: [
          "A) Sarah believes it is too expensive to implement.",
          "B) Mark thinks there is not enough reliable research available.",
          "C) Sarah argues it is irrelevant to their geographical area.",
          "D) Mark feels it is more efficient than solar energy."
        ],
        correctAnswer: "C",
        explanation: "Sarah argues that tidal power is irrelevant because their target study is landlocked Oxfordshire, while Mark believes it should be included for completeness."
      },
      {
        id: "l3-q3",
        questionText: "What task does Mark agree to complete by their next meeting?",
        options: [
          "A) Conducting interviews with local council members",
          "B) Creating the project presentation slides",
          "C) Rewriting the abstract section",
          "D) Formatting the statistical data tables"
        ],
        correctAnswer: "D",
        explanation: "Mark states he will synthesize the raw data into tables and format them before the Tuesday check-in, leaving interviews to Sarah."
      }
    ]
  },
  {
    id: "listening-botanical",
    title: "Botanical Garden Guided Tour",
    audioUrl: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-4.mp3",
    audioScript: "Guide: Welcome, everyone, to the annual botanical garden guided tour! I'm delighted to show you our unique collection today.\n\nTo start, please take a look at this spectacular glass greenhouse. It was designed by Victorian architects and constructed in 1872, meaning this historic landmark is now more than 150 years old!\n\nNext, let's walk over to the tropical rainforest room. If you look to your left, we are incredibly lucky today because the giant Amazon Lily is currently in full bloom! This remarkable, rare flower only blooms once a year for a single night, so you are seeing something truly special.\n\nFinally, we will visit our famous interactive butterfly habitat. Before we enter, please remember the golden rule: for the safety of our sensitive species, do not touch the butterflies or the surrounding plants under any circumstances. Thank you and enjoy the tour!",
    difficulty: "easy" as const,
    part: 2,
    questions: [
      {
        id: "l4-q1",
        questionText: "What is the age of the giant glass greenhouse?",
        options: [
          "A) Just over 50 years old",
          "B) Exactly 100 years old",
          "C) More than 150 years old",
          "D) It was built last year"
        ],
        correctAnswer: "C",
        explanation: "The guide welcomes the tour and notes the Victorian-era glasshouse was constructed in 1872, making it over 150 years old."
      },
      {
        id: "l4-q2",
        questionText: "Which rare flower is currently blooming in the tropical room?",
        options: [
          "A) The Golden Orchid",
          "B) The Amazon Lily",
          "C) The Blue Rose",
          "D) The Sahara Cactus"
        ],
        correctAnswer: "B",
        explanation: "The guide mentions that visitors are in luck because the giant Amazon Water Lily is currently blooming, which only occurs once a year."
      },
      {
        id: "l4-q3",
        questionText: "What rule must all visitors follow while inside the butterfly habitat?",
        options: [
          "A) Keep their phones turned off completely",
          "B) Do not touch the butterflies or plants",
          "C) Wear protective glasses at all times",
          "D) Do not speak above a whisper"
        ],
        correctAnswer: "B",
        explanation: "The guide requests that visitors keep their hands to themselves and avoid touching the butterflies or plants to protect the sensitive ecosystem."
      }
    ]
  },
  {
    id: "listening-quantum",
    title: "Symposium on Quantum Computing Architectures",
    audioUrl: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-5.mp3",
    audioScript: "Keynote Speaker: Welcome, colleagues, to the annual symposium. Today, we address the frontiers of quantum computing architectures.\n\nAs many of you know, the theoretical potential is vast, but the primary obstacle to achieving practical quantum supremacy is the high rates of environmental noise, which leads to qubit decoherence and system errors.\n\nTo mitigate this, our team has researched several error correction methodologies. At present, we heavily favor surface code lattices. Due to their high error thresholds and nearest-neighbor routing, they represent the most viable pathway toward active fault-tolerant quantum computing.\n\nFurthermore, looking at operational demands, we anticipate that solid-state spin qubits operating at slightly warmer Kelvin levels will decrease cryogenic cooling demands significantly. Specifically, our models show a solid twofold reduction in cooling strain through these solid-state nodes. This will dramatically improve deployment scale.",
    difficulty: "hard" as const,
    part: 2,
    questions: [
      {
        id: "l5-q1",
        questionText: "What is the primary obstacle to achieving practical quantum supremacy?",
        options: [
          "A) The lack of suitable programming languages",
          "B) High rates of environmental noise causing qubit decoherence",
          "C) The slow speed of quantum data buses",
          "D) The excessive size of supercooled refrigerators"
        ],
        correctAnswer: "B",
        explanation: "The keynote speaker emphasizes that maintaining quantum coherence against environmental thermal noise remains the most formidable barrier to scalability."
      },
      {
        id: "l5-q2",
        questionText: "What error correction method is currently favored by the research team?",
        options: [
          "A) Linear repetition coding",
          "B) Surface code lattices",
          "C) Topological braiding bypasses",
          "D) Parity check filters"
        ],
        correctAnswer: "B",
        explanation: "The speaker details that topological surface codes, with their high error thresholds, are currently the leading pathway for active fault-tolerance."
      },
      {
        id: "l5-q3",
        questionText: "By what factor does the speaker expect cryogenic cooling demands to decrease?",
        options: [
          "A) No change is anticipated",
          "B) Decreasing by exactly 10 percent",
          "C) A twofold reduction through solid-state nodes",
          "D) A tenfold reduction using helium alternatives"
        ],
        correctAnswer: "C",
        explanation: "The presentation concludes that solid-state spin qubits operating at slightly higher temperatures will reduce cryostat strain by approximately half."
      }
    ]
  }
];

export const SAMPLE_SPEAKING_PART1 = [
  {
    topic: "Music",
    questions: [
      "Do you like listening to music?",
      "What kind of music do you like to listen to?",
      "When do you usually listen to music?",
      "Has your taste in music changed since you were a child?"
    ]
  },
  {
    topic: "Teachers",
    questions: [
      "Do you have a favorite teacher from school?",
      "What qualities make a good teacher?",
      "Do you think teachers should be strict?",
      "Would you like to be a teacher in the future?"
    ]
  },
  {
    topic: "Hometown",
    questions: [
      "Where is your hometown located?",
      "Do you like your hometown?",
      "What is the most interesting part of your hometown?",
      "Do you think you will live there for a long time?"
    ]
  },
  {
    topic: "Tidiness",
    questions: [
      "Are you a tidy person?",
      "Do you think it is important to keep your room clean?",
      "How do you feel when you are in a messy place?",
      "Did your parents teach you to be tidy when you were a child?"
    ]
  },
  {
    topic: "Work and Studies",
    questions: [
      "Do you work or are you a student?",
      "What is your favorite subject or major?",
      "Why did you choose that field of study or career?",
      "Is there anything you would like to change about your study or work?"
    ]
  },
  {
    topic: "Robots and AI",
    questions: [
      "Are you interested in robots or artificial intelligence?",
      "Do you think robots will replace human workers in the future?",
      "Would you like to have a robot or smart assistant at home to help you?",
      "How do you feel about the rapid development of AI technologies?"
    ]
  },
  {
    topic: "Crowded Places",
    questions: [
      "What kinds of places are usually crowded in your city?",
      "Do you like visiting crowded places when you are on holiday?",
      "How do you feel when you are surrounded by a large crowd?",
      "When was the last time you went to a very crowded place?"
    ]
  },
  {
    topic: "Running",
    questions: [
      "Do you enjoy running as a form of exercise?",
      "How often do you go for a run?",
      "Where is the best place to run in your hometown?",
      "Is running a popular activity in your country?"
    ]
  },
  {
    topic: "Social Media",
    questions: [
      "Do you use social media websites or mobile apps often?",
      "What is your favorite social media platform and why?",
      "Do you think social media has a positive or negative impact on people's relationships?",
      "Has the way you use social media changed since you were younger?"
    ]
  },
  {
    topic: "Advertisements",
    questions: [
      "Do you like watching or looking at advertisements?",
      "Where do you usually see advertisements in your daily life?",
      "Have you ever bought something because you saw an interesting ad?",
      "What do you think makes an advertisement successful?"
    ]
  }
];

