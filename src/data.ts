import { ReadingMaterial, ListeningMaterial } from "./types";

export const CAMBRIDGE_19_READING_TESTS: ReadingMaterial[] = [
  {
    id: "cambridge19-t1p1",
    title: "Cambridge 19 T1P1: How Houseplants Conquered Britain",
    passageTitle: "Cambridge IELTS 19 Test 1 Passage 1: How Houseplants Conquered Britain",
    difficulty: "easy" as const,
    part: 1,
    passageText: `During the Victorian era in Great Britain, indoor gardening underwent an extraordinary surge in popularity, transforming ordinary homes into lush botanical sanctuaries. Before the nineteenth century, indoor plants were largely the preserve of the wealthy aristocracy, who could afford costly glasshouses and conservatories to shelter delicate tropical specimens brought back by botanical explorers from distant parts of the globe.

However, several pivotal developments democratized indoor plant cultivation. First, the abolition of the glass tax in 1845 dramatically lowered the cost of constructing conservatories and windows. Second, Wardian cases—the precursor to modern terraria invented by Dr. Nathaniel Bagshaw Ward—allowed exotic flora to survive long sea voyages by creating a self-sustaining microclimate protected from saltwater spray and soot. Finally, the rise of a prosperous middle class with disposable income and increased leisure time created a eager market for home decor items that signified sophistication and connection to nature.

The Victorian obsession with houseplants was not merely aesthetic; it also held deep symbolic and moral resonance. Indoor greenery was widely believed to purify indoor air polluted by coal fires and gas lamps, while tending to plants was seen as a wholesome, domestic pastime that fostered patience and moral virtue. Popular species included the cast-iron plant (Aspidistra elatior), prized for its exceptional ability to survive in low light and soot-choked rooms, as well as various species of ferns, palms, and orchids. Today, indoor gardening is experiencing a major contemporary resurgence among younger generations, echoing the Victorian passion for bringing the natural world indoors.`,
    questions: [
      {
        questionNumber: 1,
        questionType: "multiple-choice" as const,
        questionText: "Prior to the 19th century, who primarily owned indoor plants in Britain?",
        options: [
          "A) The working-class industrial laborers.",
          "B) The wealthy aristocracy with private conservatories.",
          "C) University botany departments and medical doctors.",
          "D) Foreign traders and commercial importers."
        ],
        correctAnswer: "B",
        explanation: "Paragraph 1 states that before the 19th century, indoor plants were 'largely the preserve of the wealthy aristocracy, who could afford costly glasshouses'."
      },
      {
        questionNumber: 2,
        questionType: "multiple-choice" as const,
        questionText: "What was a major effect of the repeal of the glass tax in 1845?",
        options: [
          "A) It forced plant merchants to lower their prices.",
          "B) It significantly reduced the cost of building conservatories.",
          "C) It caused a shortage of building materials in London.",
          "D) It banned the importation of rare tropical orchids."
        ],
        correctAnswer: "B",
        explanation: "Paragraph 2 notes that 'the abolition of the glass tax in 1845 dramatically lowered the cost of constructing conservatories'."
      },
      {
        questionNumber: 3,
        questionType: "true-false-not-given" as const,
        questionText: "Wardian cases were invented to protect plants from ocean spray and atmospheric soot during transit.",
        correctAnswer: "True",
        explanation: "Paragraph 2 explains that Wardian cases 'allowed exotic flora to survive long sea voyages... protected from saltwater spray and soot.'"
      },
      {
        questionNumber: 4,
        questionType: "true-false-not-given" as const,
        questionText: "The cast-iron plant was named because its pot was manufactured from solid iron.",
        correctAnswer: "False",
        explanation: "Paragraph 3 explains the cast-iron plant was prized 'for its exceptional ability to survive in low light and soot-choked rooms', referring to its durability rather than the material of its pot."
      },
      {
        questionNumber: 5,
        questionType: "true-false-not-given" as const,
        questionText: "Victorian doctors published official medical journals proving plants prevented influenza.",
        correctAnswer: "Not Given",
        explanation: "The text notes plants were believed to purify air and foster patience, but does not state that doctors published medical journals proving they prevented influenza."
      }
    ]
  },
  {
    id: "cambridge19-t1p2",
    title: "Cambridge 19 T1P2: Industrial Heritage of the West Midlands",
    passageTitle: "Cambridge IELTS 19 Test 1 Passage 2: The Industrial Heritage of the West Midlands",
    difficulty: "hard" as const,
    part: 2,
    passageText: `The West Midlands region of England is widely recognized by economic historians as one of the birthplaces of the Industrial Revolution. Fueled by abundant deposits of coal, iron ore, and limestone situated in close geographic proximity, towns such as Birmingham, Wolverhampton, and Ironbridge transformed from tranquil agricultural settlements into global powerhouses of manufacturing and metallurgy during the eighteenth and nineteenth centuries.

Central to this transformation was the development of extensive canal networks. Spearheaded by visionaries such as James Brindley, the canal system enabled the efficient bulk transport of raw materials and heavy manufactured goods long before the advent of steam railways. The Black Country—so named because of the dense black smoke generated by thousands of iron foundries, brickworks, and coal mines—became famous for producing everything from steam engines and railway tracks to delicate brassware, jewelry, and glass.

Today, as heavy manufacturing has declined, the West Midlands is engaged in a major effort to preserve and reinterpret its industrial heritage. Former factory complexes and canal basins have been repurposed into vibrant cultural quarters, museums, and residential hubs. The Ironbridge Gorge, home to the world’s first cast-iron bridge erected in 1779, was designated a UNESCO World Heritage site in 1986. Preserving these historic monuments provides vital educational resources and fosters civic pride, while driving a thriving heritage tourism economy.`,
    questions: [
      {
        questionNumber: 1,
        questionType: "multiple-choice" as const,
        questionText: "Which natural resource combination enabled the rapid industrialization of the West Midlands?",
        options: [
          "A) Gold, copper, and natural gas.",
          "B) Coal, iron ore, and limestone.",
          "C) Timber, petroleum, and shale.",
          "D) Granite, tin, and clean spring water."
        ],
        correctAnswer: "B",
        explanation: "Paragraph 1 explicitly mentions 'Fueled by abundant deposits of coal, iron ore, and limestone situated in close geographic proximity'."
      },
      {
        questionNumber: 2,
        questionType: "multiple-choice" as const,
        questionText: "Why was the canal network so essential before the era of steam railways?",
        options: [
          "A) It served as the primary source of drinking water for factory workers.",
          "B) It allowed the efficient bulk transport of heavy raw materials.",
          "C) It was built exclusively to transport wealthy tourists.",
          "D) It generated hydroelectric power for iron foundries."
        ],
        correctAnswer: "B",
        explanation: "Paragraph 2 states 'the canal system enabled the efficient bulk transport of raw materials and heavy manufactured goods'."
      },
      {
        questionNumber: 3,
        questionType: "true-false-not-given" as const,
        questionText: "The 'Black Country' received its name from the dark soil used for farming in the region.",
        correctAnswer: "False",
        explanation: "Paragraph 2 notes it was named 'because of the dense black smoke generated by thousands of iron foundries, brickworks, and coal mines'."
      },
      {
        questionNumber: 4,
        questionType: "true-false-not-given" as const,
        questionText: "The Ironbridge was designated a UNESCO World Heritage site in 1986.",
        correctAnswer: "True",
        explanation: "Paragraph 3 explicitly states: 'The Ironbridge Gorge... was designated a UNESCO World Heritage site in 1986.'"
      },
      {
        questionNumber: 5,
        questionType: "true-false-not-given" as const,
        questionText: "All historical factory complexes in Birmingham have been converted into commercial shopping malls.",
        correctAnswer: "False",
        explanation: "Paragraph 3 explains that former factory complexes 'have been repurposed into vibrant cultural quarters, museums, and residential hubs', not strictly shopping malls."
      }
    ]
  },
  {
    id: "cambridge19-t1p3",
    title: "Cambridge 19 T1P3: AI Revolution in Medicine",
    passageTitle: "Cambridge IELTS 19 Test 1 Passage 3: The AI Revolution in Medicine and Diagnostics",
    difficulty: "hard" as const,
    part: 3,
    passageText: `The application of artificial intelligence (AI) and machine learning in clinical medicine represents one of the most promising frontiers in modern healthcare. By analyzing vast datasets of medical imaging, genomic sequences, and electronic health records, deep learning algorithms are demonstrating diagnostic accuracy that equals—and in some specialized domains exceeds—that of veteran human clinicians.

In radiology and oncology, deep convolutional neural networks trained on millions of mammograms and MRI scans can detect micro-tumors at stages far earlier than the human eye can perceive. Early detection dramatically improves patient survival rates and reduces the reliance on invasive surgical interventions. Furthermore, in drug discovery, generative AI models can simulate molecular interactions in seconds, reducing the timeline for identifying viable pharmaceutical candidates from years to months.

Despite these breakthroughs, integrating AI into routine clinical workflows presents substantial ethical, legal, and operational hurdles. High among these is the 'algorithmic transparency' problem. Because deep neural networks learn complex patterns without explicit human programming, clinicians often cannot ascertain the precise logic behind an AI recommendation. This opacity complicates legal liability when diagnostic errors occur. Furthermore, algorithms trained predominantly on demographic data from high-income nations may exhibit diagnostic bias when applied to diverse global populations. To fulfill its potential, AI must be implemented as an assistive tool that augments human clinical judgment rather than replaces it.`,
    questions: [
      {
        questionNumber: 1,
        questionType: "multiple-choice" as const,
        questionText: "What key advantage does AI offer in radiology according to the text?",
        options: [
          "A) It eliminates the need for expensive MRI machinery.",
          "B) It detects subtle micro-tumors at earlier stages than human eyes.",
          "C) It performs invasive surgeries automatically without surgeons.",
          "D) It reduces the cost of hospital beds for oncology patients."
        ],
        correctAnswer: "B",
        explanation: "Paragraph 2 states that neural networks 'can detect micro-tumors at stages far earlier than the human eye can perceive'."
      },
      {
        questionNumber: 2,
        questionType: "multiple-choice" as const,
        questionText: "How does generative AI accelerate the pharmaceutical industry?",
        options: [
          "A) By manufacturing physical pills automatically.",
          "B) By simulating molecular interactions to find candidate drugs faster.",
          "C) By bypassing government safety regulations.",
          "D) By conducting clinical trials on digital avatars."
        ],
        correctAnswer: "B",
        explanation: "Paragraph 2 explains 'generative AI models can simulate molecular interactions in seconds, reducing the timeline for identifying viable pharmaceutical candidates'."
      },
      {
        questionNumber: 3,
        questionType: "true-false-not-given" as const,
        questionText: "Deep neural networks provide step-by-step written explanations for every diagnosis they generate.",
        correctAnswer: "False",
        explanation: "Paragraph 3 highlights the 'algorithmic transparency problem' noting 'clinicians often cannot ascertain the precise logic behind an AI recommendation'."
      },
      {
        questionNumber: 4,
        questionType: "true-false-not-given" as const,
        questionText: "Diagnostic algorithms trained only on specific demographics may exhibit bias when applied globally.",
        correctAnswer: "True",
        explanation: "Paragraph 3 states 'algorithms trained predominantly on demographic data from high-income nations may exhibit diagnostic bias when applied to diverse global populations.'"
      },
      {
        questionNumber: 5,
        questionType: "true-false-not-given" as const,
        questionText: "Medical insurance companies have officially banned AI diagnostics in European hospitals.",
        correctAnswer: "Not Given",
        explanation: "The passage discusses ethical and legal hurdles, but does not state that insurance companies have officially banned AI diagnostics in Europe."
      }
    ]
  },
  {
    id: "cambridge19-t2p1",
    title: "Cambridge 19 T2P1: Making Modern Cities Liveable",
    passageTitle: "Cambridge IELTS 19 Test 2 Passage 1: How to Make Modern Cities Liveable",
    difficulty: "easy" as const,
    part: 1,
    passageText: `Rapid urbanization over the past century has transformed the global landscape, with over half of the world's population currently residing in urban centers. While cities are powerful engines of economic innovation and cultural expression, they also face unprecedented challenges regarding traffic congestion, air pollution, and social isolation. City planners and urban designers are increasingly adopting human-centric principles to make modern cities more liveable, resilient, and sustainable.

A cornerstone of liveable urban design is the '15-minute city' concept, popularized by urban scholars in recent years. The core premise is that all residents should be able to access their daily essential needs—such as grocery stores, schools, parks, healthcare clinics, and workplaces—within a 15-minute walk or bicycle ride from their homes. This model drastically reduces dependence on private automobiles, thereby lowering urban greenhouse gas emissions and encouraging active mobility.

In addition to mobility reform, integrating green infrastructure plays a pivotal role in urban well-being. Urban green spaces, such as pocket parks, rooftop gardens, and tree-lined avenues, help mitigate the 'urban heat island' effect caused by concrete and asphalt absorption. Furthermore, access to nature within cities has been empirically proven to lower stress levels, boost mental health, and foster stronger community cohesion among diverse residents.`,
    questions: [
      {
        questionNumber: 1,
        questionType: "multiple-choice" as const,
        questionText: "What is the primary goal of the '15-minute city' concept?",
        options: [
          "A) To ensure high-speed trains connect all major world capitals within 15 minutes.",
          "B) To allow residents to reach daily essential amenities within 15 minutes on foot or bike.",
          "C) To limit car driving speeds inside urban residential areas to 15 kilometers per hour.",
          "D) To restrict work shifts for municipal workers to 15 hours a week."
        ],
        correctAnswer: "B",
        explanation: "Paragraph 2 states 'residents should be able to access their daily essential needs... within a 15-minute walk or bicycle ride from their homes.'"
      },
      {
        questionNumber: 2,
        questionType: "multiple-choice" as const,
        questionText: "What problem is caused by concrete and asphalt absorbing heat in urban areas?",
        options: [
          "A) The urban heat island effect.",
          "B) The 15-minute mobility barrier.",
          "C) The concrete erosion phenomenon.",
          "D) Groundwater contamination."
        ],
        correctAnswer: "A",
        explanation: "Paragraph 3 notes green spaces 'help mitigate the \"urban heat island\" effect caused by concrete and asphalt absorption'."
      },
      {
        questionNumber: 3,
        questionType: "true-false-not-given" as const,
        questionText: "More than 50% of the global human population currently lives in urban areas.",
        correctAnswer: "True",
        explanation: "Paragraph 1 states 'with over half of the world's population currently residing in urban centers.'"
      },
      {
        questionNumber: 4,
        questionType: "true-false-not-given" as const,
        questionText: "Rooftop gardens increase municipal heating bills during winter months.",
        correctAnswer: "Not Given",
        explanation: "Paragraph 3 mentions rooftop gardens as green infrastructure, but does not provide information about municipal heating bills."
      },
      {
        questionNumber: 5,
        questionType: "true-false-not-given" as const,
        questionText: "Empirical studies confirm that urban green spaces have positive effects on mental health.",
        correctAnswer: "True",
        explanation: "Paragraph 3 confirms 'access to nature within cities has been empirically proven to lower stress levels, boost mental health'."
      }
    ]
  },
  {
    id: "cambridge19-t2p2",
    title: "Cambridge 19 T2P2: Evolution of the Compass",
    passageTitle: "Cambridge IELTS 19 Test 2 Passage 2: The History and Science of the Magnetic Compass",
    difficulty: "hard" as const,
    part: 2,
    passageText: `The magnetic compass is arguably one of the most revolutionary navigational tools in human history. Before its invention, mariners relied on celestial navigation—observing the positions of the sun, North Star, and constellations—to plot their courses across open waters. However, cloud cover, fog, and storm conditions frequently rendered celestial tracking impossible, forcing sailors to remain close to coastlines and severely restricting transoceanic commerce.

The earliest primitive compasses originated in Han Dynasty China around the second century BC. These early devices were constructed from lodestone, a naturally magnetized mineral form of iron oxide. Curiously, lodestones were initially employed not for maritime navigation, but for geomancy and feng shui to harmonize environments. By the Song Dynasty in the eleventh century, Chinese scholars had discovered that iron needles stroked with lodestone retained magnetism and could float in water bowls, pointing reliably toward magnetic north.

The dissemination of magnetic compass technology across the Silk Road and Islamic maritime routes revolutionized global trade and exploration during the Age of Discovery. Western European navigators subsequently mounted magnetic needles on dry cards enclosed in protective brass boxes, integrating gimbals to keep the compass card level amidst tumultuous ocean waves. This innovation enabled European explorers to navigate the Atlantic and Pacific oceans, reshaping global cartography, trade, and geopolitics.`,
    questions: [
      {
        questionNumber: 1,
        questionType: "multiple-choice" as const,
        questionText: "What major limitation did mariners face prior to the magnetic compass?",
        options: [
          "A) Ships lacked wooden rudders.",
          "B) Celestial navigation was impossible during cloudy or stormy weather.",
          "C) Maps were kept secret by royal navies.",
          "D) Sailors were unable to calculate ship speed."
        ],
        correctAnswer: "B",
        explanation: "Paragraph 1 explains 'cloud cover, fog, and storm conditions frequently rendered celestial tracking impossible'."
      },
      {
        questionNumber: 2,
        questionType: "multiple-choice" as const,
        questionText: "What material was used to make the earliest Chinese compasses during the Han Dynasty?",
        options: [
          "A) Synthetic neodymium magnets.",
          "B) Naturally magnetized lodestone.",
          "C) Molten copper alloys.",
          "D) Polished quartz crystals."
        ],
        correctAnswer: "B",
        explanation: "Paragraph 2 states early compasses 'were constructed from lodestone, a naturally magnetized mineral form of iron oxide'."
      },
      {
        questionNumber: 3,
        questionType: "true-false-not-given" as const,
        questionText: "The earliest Chinese lodestone compasses were originally designed for maritime voyages.",
        correctAnswer: "False",
        explanation: "Paragraph 2 states 'lodestones were initially employed not for maritime navigation, but for geomancy and feng shui'."
      },
      {
        questionNumber: 4,
        questionType: "true-false-not-given" as const,
        questionText: "Gimbals were added to dry compasses to prevent the needle from becoming demagnetized.",
        correctAnswer: "False",
        explanation: "Paragraph 3 notes gimbals were integrated 'to keep the compass card level amidst tumultuous ocean waves', not to prevent demagnetization."
      },
      {
        questionNumber: 5,
        questionType: "true-false-not-given" as const,
        questionText: "Song Dynasty scholars used water bowls to allow magnetized needles to rotate freely.",
        correctAnswer: "True",
        explanation: "Paragraph 2 states scholars discovered iron needles 'could float in water bowls, pointing reliably toward magnetic north.'"
      }
    ]
  },
  {
    id: "cambridge19-t2p3",
    title: "Cambridge 19 T2P3: Secret Fungal Networks",
    passageTitle: "Cambridge IELTS 19 Test 2 Passage 3: The Secret Communication Network of Subterranean Fungi",
    difficulty: "hard" as const,
    part: 3,
    passageText: `Beneath the floor of forest ecosystems lies a vast, intricate web of fungal threads known as mycorrhizal networks. Often dubbed the 'Wood Wide Web' by ecologists, these underground fungal hyphae form symbiotic relationships with the roots of trees and plants, connecting individual organisms across kilometers of soil into a single cooperative super-organism.

Through these subterranean conduits, fungi exchange essential nutrients with host trees. Fungi absorb water and key minerals like phosphorus and nitrogen from the soil and deliver them to tree roots; in return, trees supply fungi with carbon-rich sugars produced through canopy photosynthesis. However, mycorrhizal networks facilitate far more than simple nutrient trading. Research demonstrates that trees use the network to send warning signals to neighboring plants when under attack by insect pests or disease pathogens, allowing nearby trees to proactively synthesize defensive chemicals.

Furthermore, older 'mother trees' utilize mycorrhizal connections to nourish younger saplings growing in the shaded understory, transferring vital carbon to ensure their survival until they reach the forest canopy. The discovery of these cooperative fungal networks has fundamentally challenged long-held evolutionary assumptions that forest ecosystems are governed strictly by fierce competition between individual plants, highlighting instead the paramount importance of biological interdependence.`,
    questions: [
      {
        questionNumber: 1,
        questionType: "multiple-choice" as const,
        questionText: "What do fungi receive from host trees in mycorrhizal symbiosis?",
        options: [
          "A) Nitrogen and phosphorus minerals.",
          "B) Carbon-rich sugars produced by photosynthesis.",
          "C) Shade and protection from ultraviolet light.",
          "D) Heavy water molecules from subterranean aquifers."
        ],
        correctAnswer: "B",
        explanation: "Paragraph 2 states 'in return, trees supply fungi with carbon-rich sugars produced through canopy photosynthesis'."
      },
      {
        questionNumber: 2,
        questionType: "multiple-choice" as const,
        questionText: "How do neighboring trees benefit when a plant is attacked by pests?",
        options: [
          "A) Fungi destroy the pests directly using toxic spores.",
          "B) Warning signals sent through the network prompt them to produce defensive chemicals.",
          "C) Nearby trees shed their leaves immediately to starve insects.",
          "D) Saplings move their roots away from infected areas."
        ],
        correctAnswer: "B",
        explanation: "Paragraph 2 explains 'trees use the network to send warning signals... allowing nearby trees to proactively synthesize defensive chemicals.'"
      },
      {
        questionNumber: 3,
        questionType: "true-false-not-given" as const,
        questionText: "'Mother trees' use mycorrhizal networks to transmit carbon to shaded saplings.",
        correctAnswer: "True",
        explanation: "Paragraph 3 states 'older \"mother trees\" utilize mycorrhizal connections to nourish younger saplings... transferring vital carbon'."
      },
      {
        questionNumber: 4,
        questionType: "true-false-not-given" as const,
        questionText: "Mycorrhizal networks are destroyed during severe winter freezes in northern forests.",
        correctAnswer: "Not Given",
        explanation: "The passage explains the function and significance of mycorrhizal networks, but does not mention winter freezes destroying them."
      },
      {
        questionNumber: 5,
        questionType: "true-false-not-given" as const,
        questionText: "The discovery of mycorrhizal networks reinforced the belief that plants only compete fiercely with one another.",
        correctAnswer: "False",
        explanation: "Paragraph 3 states the discovery 'fundamentally challenged long-held evolutionary assumptions that forest ecosystems are governed strictly by fierce competition'."
      }
    ]
  },
  {
    id: "cambridge19-t3p1",
    title: "Cambridge 19 T3P1: Origins & Trade of Silk",
    passageTitle: "Cambridge IELTS 19 Test 3 Passage 1: The Ancient Origins and Global Trade of Silk",
    difficulty: "easy" as const,
    part: 1,
    passageText: `Silk is widely regarded as one of the most luxurious and historically significant textiles in human civilization. According to Chinese legend, the discovery of sericulture—the cultivation of silkworms for raw silk production—dates back to the third millennium BC, when Empress Leizu accidentally dropped a silkworm cocoon into a cup of hot tea and watched as a shimmering thread unravelled from the softened shell.

For thousands of years, the Chinese empire guarded the secret of sericulture with extreme vigilance. Revealing the method of silkworm breeding or smuggling silkworm eggs out of China was considered high treason, punishable by death. This strict monopoly allowed China to establish the Silk Road, an expansive network of overland trade routes connecting Chang'an (modern-day Xi'an) with the Mediterranean world, India, and the Middle East.

Silk functioned not merely as a high-status luxury commodity for foreign royalty and religious elites, but also as an official international currency. Chinese emperors used bolts of fine silk to pay government tribute, reward military officers, and negotiate diplomatic treaties with nomadic tribes along the northern frontier. The secret of silk production eventually escaped China around the sixth century AD, when Byzantine monks allegedly smuggled silkworm eggs out of Asia hidden inside hollow bamboo walking sticks, establishing silk industries in Europe.`,
    questions: [
      {
        questionNumber: 1,
        questionType: "multiple-choice" as const,
        questionText: "According to legend, how was sericulture discovered by Empress Leizu?",
        options: [
          "A) She observed wild spiders weaving webs in mulberry bushes.",
          "B) A silkworm cocoon fell into her cup of hot tea and unravelled.",
          "C) She received a woven silk garment from a foreign ambassador.",
          "D) She boiled mulberry leaves to extract natural dye."
        ],
        correctAnswer: "B",
        explanation: "Paragraph 1 states 'Empress Leizu accidentally dropped a silkworm cocoon into a cup of hot tea and watched as a shimmering thread unravelled'."
      },
      {
        questionNumber: 2,
        questionType: "multiple-choice" as const,
        questionText: "What penalty did the Chinese empire impose for smuggling silkworm eggs?",
        options: [
          "A) A heavy financial fine.",
          "B) Imprisonment in royal mines.",
          "C) Permanent exile from the empire.",
          "D) High treason punishable by death."
        ],
        correctAnswer: "D",
        explanation: "Paragraph 2 explicitly states 'smuggling silkworm eggs out of China was considered high treason, punishable by death.'"
      },
      {
        questionNumber: 3,
        questionType: "true-false-not-given" as const,
        questionText: "Silk was used by Chinese emperors as a form of official currency and diplomatic payment.",
        correctAnswer: "True",
        explanation: "Paragraph 3 notes 'Silk functioned... as an official international currency. Chinese emperors used bolts of fine silk to pay government tribute'."
      },
      {
        questionNumber: 4,
        questionType: "true-false-not-given" as const,
        questionText: "Byzantine monks smuggled silkworm eggs out of Asia inside hollow bamboo walking sticks.",
        correctAnswer: "True",
        explanation: "Paragraph 3 explains 'Byzantine monks allegedly smuggled silkworm eggs... hidden inside hollow bamboo walking sticks'."
      },
      {
        questionNumber: 5,
        questionType: "true-false-not-given" as const,
        questionText: "Modern synthetic silk has completely replaced natural silkworm cultivation across Asia.",
        correctAnswer: "Not Given",
        explanation: "The passage deals with ancient history and the Silk Road, and does not mention modern synthetic silk or present-day replacement."
      }
    ]
  },
  {
    id: "cambridge19-t3p2",
    title: "Cambridge 19 T3P2: Swarm Intelligence in Nature",
    passageTitle: "Cambridge IELTS 19 Test 3 Passage 2: Swarm Intelligence in Nature and Technology",
    difficulty: "hard" as const,
    part: 2,
    passageText: `In nature, some of the most complex collective behaviors are exhibited by social insects—such as ants, honeybees, and termites—that possess relatively rudimentary individual brains. Without a central leader or top-down management structure, colonies of thousands or millions of individuals seamlessly coordinate to build sophisticated architecture, forage for food across vast territories, and defend their nests against predators.

Scientists refer to this phenomenon as 'swarm intelligence.' Swarm intelligence emerges from simple, local interactions among individuals following basic behavioral rules. For example, foraging ants communicate via chemical trails called pheromones. When an ant discovers a food source, it lays down a pheromone trail on its return journey to the nest. Subsequent ants follow the trail, reinforcing it with their own pheromones if food remains present. Over time, the shortest and most efficient path to the food source naturally receives the heaviest concentration of pheromones, optimizing the colony's foraging route automatically.

Computer scientists and engineers are applying swarm intelligence algorithms to solve complex human challenges. In logistics and telecommunications, ant colony optimization algorithms are used to route delivery trucks through congested traffic and direct data packets across complex computer networks. Furthermore, in robotics, researchers are developing autonomous drone swarms that can coordinate search-and-rescue operations in disaster zones without requiring continuous human piloting.`,
    questions: [
      {
        questionNumber: 1,
        questionType: "multiple-choice" as const,
        questionText: "How do social insects coordinate complex tasks without a central leader?",
        options: [
          "A) By following strict genetic telepathy.",
          "B) Through simple local interactions and behavioral rules.",
          "C) By imitating the largest member of the colony.",
          "D) By using high-frequency acoustic signals."
        ],
        correctAnswer: "B",
        explanation: "Paragraph 2 states 'Swarm intelligence emerges from simple, local interactions among individuals following basic behavioral rules.'"
      },
      {
        questionNumber: 2,
        questionType: "multiple-choice" as const,
        questionText: "How do ants identify the most efficient route to a food source?",
        options: [
          "A) The queen ant draws a map with soil particles.",
          "B) The shortest path accumulates the highest concentration of pheromones.",
          "C) Ants memorize landmark formations visually.",
          "D) Older ants lead younger ants in single-file lines."
        ],
        correctAnswer: "B",
        explanation: "Paragraph 2 explains 'the shortest and most efficient path to the food source naturally receives the heaviest concentration of pheromones'."
      },
      {
        questionNumber: 3,
        questionType: "true-false-not-given" as const,
        questionText: "Ant colony optimization algorithms are utilized in logistical traffic routing.",
        correctAnswer: "True",
        explanation: "Paragraph 3 notes 'ant colony optimization algorithms are used to route delivery trucks through congested traffic'."
      },
      {
        questionNumber: 4,
        questionType: "true-false-not-given" as const,
        questionText: "Autonomous drone swarms require a human operator to control each individual drone continuously.",
        correctAnswer: "False",
        explanation: "Paragraph 3 highlights autonomous drone swarms that 'can coordinate search-and-rescue operations in disaster zones without requiring continuous human piloting.'"
      },
      {
        questionNumber: 5,
        questionType: "true-false-not-given" as const,
        questionText: "Termites use solar heat to regulate moisture levels inside their mound chimneys.",
        correctAnswer: "Not Given",
        explanation: "The passage mentions termites as social insects exhibiting swarm intelligence, but does not discuss solar heat regulation in mound chimneys."
      }
    ]
  },
  {
    id: "cambridge19-t4p1",
    title: "Cambridge 19 T4P1: Psychology of Human Motivation",
    passageTitle: "Cambridge IELTS 19 Test 4 Passage 1: The Psychology of Human Motivation and Cognitive Focus",
    difficulty: "easy" as const,
    part: 1,
    passageText: `Understanding what drives human motivation and sustained cognitive focus is a central subject in contemporary educational psychology. For decades, traditional incentive structures relied heavily on extrinsic motivators—external rewards such as monetary bonuses, high letter grades, or public praise, as well as external punishments like deadlines and reprimands.

However, groundbreaking research by psychologists Edward Deci and Richard Ryan led to the formulation of Self-Determination Theory (SDT), which highlights the superior power of intrinsic motivation. Intrinsic motivation refers to engaging in an activity purely for its inherent satisfaction, curiosity, or personal growth, rather than for an external payoff. According to SDT, fostering deep intrinsic motivation requires satisfying three core psychological needs: autonomy (feeling in control of one's choices), competence (feeling capable and effective), and relatedness (feeling connected to others).

In academic environments, students who experience high levels of intrinsic motivation demonstrate greater cognitive flexibility, deeper conceptual understanding, and higher resilience when encountering difficult problem-solving tasks. To cultivate these conditions, progressive educators are redesigning learning spaces to offer students choice in project topics, constructive actionable feedback rather than rigid numerical grades, and collaborative group environments.`,
    questions: [
      {
        questionNumber: 1,
        questionType: "multiple-choice" as const,
        questionText: "Which of the following is an example of an extrinsic motivator according to the text?",
        options: [
          "A) Inherent curiosity about a subject.",
          "B) Personal growth and self-fulfillment.",
          "C) External monetary bonuses and letter grades.",
          "D) A sense of deep enjoyment during learning."
        ],
        correctAnswer: "C",
        explanation: "Paragraph 1 defines extrinsic motivators as 'external rewards such as monetary bonuses, high letter grades, or public praise'."
      },
      {
        questionNumber: 2,
        questionType: "multiple-choice" as const,
        questionText: "What are the three core psychological needs identified in Self-Determination Theory?",
        options: [
          "A) Wealth, fame, and influence.",
          "B) Autonomy, competence, and relatedness.",
          "C) Memory, speed, and endurance.",
          "D) Discipline, obedience, and competition."
        ],
        correctAnswer: "B",
        explanation: "Paragraph 2 states SDT requires 'satisfying three core psychological needs: autonomy... competence... and relatedness'."
      },
      {
        questionNumber: 3,
        questionType: "true-false-not-given" as const,
        questionText: "Intrinsic motivation refers to performing a task for external financial gain.",
        correctAnswer: "False",
        explanation: "Paragraph 2 states 'Intrinsic motivation refers to engaging in an activity purely for its inherent satisfaction... rather than for an external payoff.'"
      },
      {
        questionNumber: 4,
        questionType: "true-false-not-given" as const,
        questionText: "Intrinsically motivated students show greater resilience when tackling difficult tasks.",
        correctAnswer: "True",
        explanation: "Paragraph 3 notes intrinsically motivated students 'demonstrate greater cognitive flexibility... and higher resilience when encountering difficult problem-solving tasks.'"
      },
      {
        questionNumber: 5,
        questionType: "true-false-not-given" as const,
        questionText: "Self-Determination Theory was originally developed at Oxford University in 1950.",
        correctAnswer: "Not Given",
        explanation: "The passage mentions Edward Deci and Richard Ryan developed SDT, but does not state the university or exact year 1950."
      }
    ]
  }
];

export const SAMPLE_READING_PASSAGES: ReadingMaterial[] = [
  ...CAMBRIDGE_19_READING_TESTS,
  {
    id: "deep-ocean",
    title: "Exploring the Deep: Hydrothermal Vents and Extremophiles",
    passageTitle: "Exploring the Deep: Hydrothermal Vents and Extremophiles",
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
    passageTitle: "The Rise of Urban Agriculture: Cultivating the Concrete Jungle",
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
    passageTitle: "The Local Library: A Community Hub",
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
  },
  {
    id: "form-filling-plan-practice",
    title: "University Innovation Center Registration & Facility Map",
    passageTitle: "University Innovation Center: Registration Process and Facility Layout",
    difficulty: "easy" as const,
    part: 1,
    passageText: `The newly inaugurated University Innovation Center serves as an incubator for student entrepreneurs and technology researchers. To gain access to the facilities, all undergraduate and postgraduate students must complete an online orientation form and submit a project proposal.

Once registered, members receive a digital security badge granting 24-hour access to the main workspace. The building is divided into three primary zones. Section A, located on the ground level, houses high-speed 3D printers, laser cutters, and electronics workstations. Section B, on the second floor, contains collaborative soundproof meeting rooms equipped with interactive whiteboards and video conferencing software. Finally, Section C on the roof terrace provides an open eco-cafe and relaxation lounge designed to foster casual networking among student founders.`,
    questions: [
      {
        questionNumber: 1,
        questionType: "form-filling" as const,
        questionText: "Complete the form: Before obtaining access, students must complete an online ________ and submit a project proposal.",
        maxWords: "NO MORE THAN TWO WORDS",
        inputPlaceholder: "Type orientation name...",
        correctAnswer: "orientation form",
        explanation: "Paragraph 1 states: 'students must complete an online orientation form and submit a project proposal.'"
      },
      {
        questionNumber: 2,
        questionType: "sentence-completion" as const,
        questionText: "Members receive a digital security badge that provides ________ access to the main workspace.",
        maxWords: "NO MORE THAN TWO WORDS",
        inputPlaceholder: "Type access duration...",
        correctAnswer: "24-hour",
        explanation: "Paragraph 2 states: 'members receive a digital security badge granting 24-hour access...'"
      },
      {
        questionNumber: 3,
        questionType: "plan-labeling" as const,
        questionText: "Refer to Section A on the facility map. Which equipment is located in Section A on the ground floor?",
        diagramUrl: "https://images.unsplash.com/photo-1530836369250-ef72a3f5cda8?auto=format&fit=crop&w=600&q=80",
        options: [
          "A) 3D printers, laser cutters, and electronics workstations",
          "B) Soundproof meeting rooms with video conferencing",
          "C) Open eco-cafe and relaxation lounge",
          "D) Administrative accounting offices"
        ],
        correctAnswer: "A",
        explanation: "Paragraph 2 states: 'Section A, located on the ground level, houses high-speed 3D printers, laser cutters, and electronics workstations.'"
      },
      {
        questionNumber: 4,
        questionType: "plan-labeling" as const,
        questionText: "Which section on the second floor provides collaborative soundproof meeting rooms?",
        options: [
          "A) Section A",
          "B) Section B",
          "C) Section C",
          "D) Outdoor Courtyard"
        ],
        correctAnswer: "B",
        explanation: "Paragraph 2 states: 'Section B, on the second floor, contains collaborative soundproof meeting rooms.'"
      }
    ]
  },
  {
    id: "headings-yes-no-practice",
    title: "The Future of Smart Grid Power Networks",
    passageTitle: "The Future of Smart Grid Power Networks and Renewable Integration",
    difficulty: "hard" as const,
    part: 2,
    passageText: `Paragraph A: Overcoming Intermittency
The transition toward 100% renewable energy grids faces a fundamental technical bottleneck: intermittency. Solar panels only generate electricity during daylight hours, while wind turbines depend on unpredictable atmospheric airflow. To prevent widespread grid collapse, energy engineers are deploying utility-scale lithium-ion and flow batteries capable of storing gigawatts of excess power produced during peak generation times for redistribution during periods of low production.

Paragraph B: Artificial Intelligence Optimization
In addition to battery storage, modern electrical grids are utilizing machine learning algorithms to balance supply and demand in real time. Smart meters installed in residential households communicate directly with local power stations, predicting usage spikes and dynamically adjusting electricity tariffs. By encouraging consumers to run high-energy appliances during off-peak hours, AI optimization minimizes grid strain without requiring expensive infrastructure overhauls.`,
    questions: [
      {
        questionNumber: 1,
        questionType: "matching-headings" as const,
        questionText: "Select the most appropriate heading for Paragraph A:",
        options: [
          "i. Addressing Renewable Intermittency with Utility-Scale Batteries",
          "ii. The History of Fossil Fuel Generators",
          "iii. Household Electricity Bill Reduction",
          "iv. Wind Turbine Rotor Design Improvements"
        ],
        correctAnswer: "i",
        explanation: "Paragraph A describes overcoming renewable intermittency using lithium-ion and flow batteries."
      },
      {
        questionNumber: 2,
        questionType: "matching-headings" as const,
        questionText: "Select the most appropriate heading for Paragraph B:",
        options: [
          "i. Balancing Grid Demand using AI and Dynamic Smart Meters",
          "ii. Building High-Voltage Transmission Towers",
          "iii. The Environmental Hazards of Battery Disposal",
          "iv. Hydroelectric Storage Dams"
        ],
        correctAnswer: "i",
        explanation: "Paragraph B details machine learning algorithms, smart meters, and dynamic tariff optimization."
      },
      {
        questionNumber: 3,
        questionType: "yes-no-not-given" as const,
        questionText: "Is intermittency a major technical challenge when integrating solar and wind power into electricity grids?",
        correctAnswer: "Yes",
        explanation: "Paragraph A explicitly notes that grid transition faces a fundamental bottleneck: intermittency."
      },
      {
        questionNumber: 4,
        questionType: "yes-no-not-given" as const,
        questionText: "Do AI algorithms completely eliminate the need for electrical engineers in power plants?",
        correctAnswer: "No",
        explanation: "Paragraph B states AI minimizes grid strain, but does not claim human engineers are eliminated."
      }
    ]
  },
  {
    id: "sentence-completion-practice",
    title: "Cambridge 19 Special: Marine Biology & Coral Reef Conservation",
    passageTitle: "Cambridge IELTS 19 Special: Coral Reef Restoration Techniques",
    difficulty: "easy" as const,
    part: 1,
    passageText: `Coral reefs are among the most biodiverse marine ecosystems on Earth, harboring over 25 percent of all marine life despite covering less than 0.1 percent of the ocean floor. However, climate change, rising sea temperatures, and ocean acidification have caused severe global coral bleaching events.

To restore degraded reefs, marine biologists have pioneered a procedure known as coral micro-fragmentation. Scientists slice living coral colonies into tiny fragments using a specialized diamond-bladed saw. This process triggers a rapid healing response, causing the fragments to grow up to 40 times faster than undisturbed coral colonies. Once matured, these fragments are fused together on artificial reef structures and outplanted directly into damaged coastal marine reserves.`,
    questions: [
      {
        questionNumber: 1,
        questionType: "sentence-completion" as const,
        questionText: "Complete the sentence: Coral reefs support over 25 percent of all marine species while occupying less than ________ of the ocean floor.",
        maxWords: "NO MORE THAN THREE WORDS",
        inputPlaceholder: "Type area percentage...",
        correctAnswer: "0.1 percent",
        explanation: "Paragraph 1 states coral reefs cover 'less than 0.1 percent of the ocean floor.'"
      },
      {
        questionNumber: 2,
        questionType: "sentence-completion" as const,
        questionText: "Complete the sentence: Scientists cut living coral into small fragments using a diamond-bladed ________.",
        maxWords: "NO MORE THAN TWO WORDS",
        inputPlaceholder: "Type tool name...",
        correctAnswer: "saw",
        explanation: "Paragraph 2 notes scientists 'slice living coral colonies into tiny fragments using a specialized diamond-bladed saw.'"
      },
      {
        questionNumber: 3,
        questionType: "short-answer" as const,
        questionText: "How much faster do coral fragments grow following micro-fragmentation?",
        maxWords: "NO MORE THAN THREE WORDS",
        inputPlaceholder: "Type multiplier speed...",
        correctAnswer: "40 times faster",
        explanation: "Paragraph 2 states micro-fragmentation causes them to 'grow up to 40 times faster'."
      }
    ]
  },
  {
    id: "plan-map-labeling-practice",
    title: "Cambridge 19 Special: Botanical Garden Masterplan & Visitor Route",
    passageTitle: "Cambridge IELTS 19 Special: Royal Botanical Garden Layout and Navigation",
    difficulty: "easy" as const,
    part: 1,
    passageText: `The Royal Botanical Garden spans 50 hectares and is organized into four distinct visitor zones surrounding a central glass greenhouse. Entering through the South Gate, visitors first encounter Zone 1, which houses native European temperate flora and an alpine rockery. To the east, Zone 2 features a raised boardwalk traversing a protected wetland habitat filled with water lilies and migratory birds.

Continuing north across the central stone bridge brings visitors to Zone 3, where a geothermal glasshouse maintains tropical rainforest humidity year-round. Finally, located in the northwestern quad, Zone 4 features a medicinal herb library and educational amphitheater where daily horticulture lectures are conducted.`,
    questions: [
      {
        questionNumber: 1,
        questionType: "plan-labeling" as const,
        questionText: "Refer to the Botanical Garden Masterplan. Which zone is located directly inside the South Gate?",
        diagramUrl: "https://images.unsplash.com/photo-1585320806297-9794b3e4eeae?auto=format&fit=crop&w=600&q=80",
        options: [
          "A) Zone 1 (Native European flora & alpine rockery)",
          "B) Zone 2 (Protected wetland boardwalk)",
          "C) Zone 3 (Geothermal glasshouse)",
          "D) Zone 4 (Medicinal herb library)"
        ],
        correctAnswer: "A",
        explanation: "Paragraph 1 states: 'Entering through the South Gate, visitors first encounter Zone 1...'"
      },
      {
        questionNumber: 2,
        questionType: "map-labeling" as const,
        questionText: "Which feature is located in the northwestern quad of the garden layout?",
        options: [
          "A) Zone 4 Medicinal herb library and educational amphitheater",
          "B) South Gate Entrance",
          "C) East Boardwalk",
          "D) Central Stone Bridge"
        ],
        correctAnswer: "A",
        explanation: "Paragraph 2 states: 'located in the northwestern quad, Zone 4 features a medicinal herb library...'"
      },
      {
        questionNumber: 3,
        questionType: "diagram-labeling" as const,
        questionText: "What type of environment is maintained inside the glasshouse in Zone 3?",
        options: [
          "A) Geothermal tropical rainforest humidity",
          "B) Freezing arctic tundra temperatures",
          "C) Arid desert sand dunes",
          "D) Submerged saltwater aquarium"
        ],
        correctAnswer: "A",
        explanation: "Paragraph 2 states: 'Zone 3, where a geothermal glasshouse maintains tropical rainforest humidity...'"
      }
    ]
  },
  {
    id: "yes-no-notgiven-practice",
    title: "Cambridge 19 Special: Linguistic Relativity & Human Thought",
    passageTitle: "Cambridge IELTS 19 Special: Does Language Shape Mind and Perception?",
    difficulty: "hard" as const,
    part: 3,
    passageText: `The Sapir-Whorf hypothesis, originally proposed in the early twentieth century, posits that the structure of a language fundamentally shapes or restricts the cognitive processes and worldview of its speakers. While radical linguistic determinism—the belief that language completely dictates what thoughts are possible—has been largely rejected by modern cognitive scientists, milder forms of linguistic relativity have gained strong empirical support.

For example, linguistic studies on color perception demonstrate that native speakers of languages with distinct terminology for light blue and dark blue (such as Russian) categorize visual color gradients faster than speakers of languages that combine both shades under a single umbrella term (such as English). Similarly, speakers of indigenous languages that utilize cardinal directions (north, south, east, west) rather than egocentric coordinates (left, right) possess superior spatial orientation skills.`,
    questions: [
      {
        questionNumber: 1,
        questionType: "yes-no-not-given" as const,
        questionText: "Do modern cognitive scientists reject the idea that language completely limits all possible human thoughts?",
        correctAnswer: "Yes",
        explanation: "Paragraph 1 states that radical linguistic determinism 'has been largely rejected by modern cognitive scientists'."
      },
      {
        questionNumber: 2,
        questionType: "yes-no-not-given" as const,
        questionText: "Does the author state that learning a second language doubles a person's intelligence IQ score?",
        correctAnswer: "No",
        explanation: "The passage discusses color perception and spatial orientation, but does not claim second language acquisition doubles IQ scores."
      },
      {
        questionNumber: 3,
        questionType: "yes-no-not-given" as const,
        questionText: "Are Russian speakers able to distinguish visual color shades of blue faster due to distinct linguistic terms?",
        correctAnswer: "Yes",
        explanation: "Paragraph 2 states Russian speakers 'categorize visual color gradients faster than speakers of languages that combine both shades...'"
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
    id: "std-listening-sec1",
    title: "Section 1: Community Sports Complex Registration",
    audioUrl: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3",
    difficulty: "easy" as const,
    part: 1,
    test_metadata: {
      section_number: 1,
      topic: "Community Sports Complex Registration",
      context_type: "conversation",
      target_band: "6.0 - 9.0"
    },
    audio_script: {
      speakers: ["Receptionist (Sarah)", "Customer (Jacob)"],
      transcript: "Sarah: Good morning, welcome to Riverside Sports Complex. How can I help you today?\nJacob: Hi, I'd like to sign up for a monthly membership and register my details. My surname is Mkere, spelled M-K-E-R-E.\nSarah: Thanks, Jacob. We offer two tiers: peak is $75 per month, but our standard off-peak membership is $55 per month.\nJacob: I'll take the standard $55 monthly option, please.\nSarah: Great. As part of your standard membership, access to the swimming pool and badminton courts is completely free. Badminton courts are located in the East Wing on the first floor.\nJacob: Where are the locker rooms located?\nSarah: Walk past reception and you will find the locker rooms directly opposite the main pool. You must enter a four-digit passcode on the keypad to lock your locker.\nJacob: Perfect. Can I also reserve a squash court for 4:00 PM today?\nSarah: Let me check... Ah, a local swimming club booked the 4:00 PM slot, but 5:30 PM is available.\nJacob: Let me book 5:30 PM then."
    },
    audioScript: "Sarah: Good morning, welcome to Riverside Sports Complex. How can I help you today?\nJacob: Hi, I'd like to sign up for a monthly membership and register my details. My surname is Mkere, spelled M-K-E-R-E.\nSarah: Thanks, Jacob. We offer two tiers: peak is $75 per month, but our standard off-peak membership is $55 per month.\nJacob: I'll take the standard $55 monthly option, please.\nSarah: Great. As part of your standard membership, access to the swimming pool and badminton courts is completely free. Badminton courts are located in the East Wing on the first floor.\nJacob: Where are the locker rooms located?\nSarah: Walk past reception and you will find the locker rooms directly opposite the main pool. You must enter a four-digit passcode on the keypad to lock your locker.\nJacob: Perfect. Can I also reserve a squash court for 4:00 PM today?\nSarah: Let me check... Ah, a local swimming club booked the 4:00 PM slot, but 5:30 PM is available.\nJacob: Let me book 5:30 PM then.",
    questions: [
      {
        id: "1",
        questionNumber: 1,
        type: "FORM_NOTE_TABLE_FLOWCHART_SUMMARY_COMPLETION",
        questionType: "FORM_NOTE_TABLE_FLOWCHART_SUMMARY_COMPLETION",
        instruction: "Complete the form below. Write NO MORE THAN TWO WORDS AND/OR A NUMBER for each answer.",
        prompt_text: "Customer Surname: ______",
        questionText: "Customer Surname: ______",
        options: [],
        correct_answer: "Mkere",
        correctAnswer: "Mkere",
        acceptable_synonyms: ["Mkere", "MKERE"],
        acceptableSynonyms: ["Mkere", "MKERE"],
        explanation: "The speaker spells out the surname M-K-E-R-E directly in the transcript."
      },
      {
        id: "2",
        questionNumber: 2,
        type: "MULTIPLE_CHOICE_SINGLE",
        questionType: "MULTIPLE_CHOICE_SINGLE",
        instruction: "Choose the correct letter, A, B, or C.",
        prompt_text: "Why did Jacob choose the second membership option?",
        questionText: "Why did Jacob choose the second membership option?",
        options: ["A. Close to public transport", "B. Cheaper monthly rate ($55)", "C. Quieter environment"],
        correct_answer: "B",
        correctAnswer: "B",
        acceptable_synonyms: ["B"],
        acceptableSynonyms: ["B"],
        explanation: "The speaker chooses the $55 standard option which is cheaper than the $75 peak rate."
      },
      {
        id: "3",
        questionNumber: 3,
        type: "MULTIPLE_CHOICE_MULTI",
        questionType: "MULTIPLE_CHOICE_MULTI",
        instruction: "Choose TWO options, A-E. Which TWO facilities are included free in the standard membership?",
        prompt_text: "Which TWO facilities are free of charge for standard members?",
        questionText: "Which TWO facilities are free of charge for standard members?",
        options: ["A. Sauna room", "B. Swimming pool", "C. Personal trainer", "D. Badminton courts", "E. Hydrotherapy spa"],
        correct_answer: "B, D",
        correctAnswer: "B, D",
        acceptable_synonyms: ["B, D", "D, B", "B,D", "D,B", "B and D"],
        acceptableSynonyms: ["B, D", "D, B", "B,D", "D,B", "B and D"],
        explanation: "The receptionist states access to the swimming pool and badminton courts is completely free for standard members."
      },
      {
        id: "4",
        questionNumber: 4,
        type: "MATCHING",
        questionType: "MATCHING",
        instruction: "Where are the following facilities located? Choose the correct letter, A, B, or C.",
        prompt_text: "Badminton Courts Location",
        questionText: "Badminton Courts Location",
        options: ["A. Main Atrium Ground Floor", "B. East Wing First Floor", "C. Basement Gym"],
        correct_answer: "B",
        correctAnswer: "B",
        acceptable_synonyms: ["B"],
        acceptableSynonyms: ["B"],
        explanation: "The receptionist explains that badminton courts are located in the East Wing on the first floor."
      },
      {
        id: "5",
        questionNumber: 5,
        type: "PLAN_MAP_DIAGRAM_LABELLING",
        questionType: "PLAN_MAP_DIAGRAM_LABELLING",
        instruction: "Look at the sports facility layout. Identify the location of the Locker Rooms.",
        prompt_text: "Locker Rooms Location",
        questionText: "Locker Rooms Location",
        diagramUrl: "https://images.unsplash.com/photo-1585320806297-9794b3e4eeae?auto=format&fit=crop&w=600&q=80",
        options: ["A. Next to East Entrance", "B. Directly opposite the main pool", "C. Behind Squash Courts"],
        correct_answer: "B",
        correctAnswer: "B",
        acceptable_synonyms: ["B"],
        acceptableSynonyms: ["B"],
        explanation: "Sarah gives directions: 'Walk past reception and you will find the locker rooms directly opposite the main pool.'"
      },
      {
        id: "6",
        questionNumber: 6,
        type: "SENTENCE_COMPLETION",
        questionType: "SENTENCE_COMPLETION",
        instruction: "Complete the sentence below. Write NO MORE THAN TWO WORDS AND/OR A NUMBER.",
        prompt_text: "Members must enter a four-digit ______ on the keypad to lock their assigned locker.",
        questionText: "Members must enter a four-digit ______ on the keypad to lock their assigned locker.",
        options: [],
        correct_answer: "passcode",
        correctAnswer: "passcode",
        acceptable_synonyms: ["passcode", "code", "PIN"],
        acceptableSynonyms: ["passcode", "code", "PIN"],
        explanation: "Sarah explicitly states that members enter a four-digit passcode on the locker lock keypad."
      },
      {
        id: "7",
        questionNumber: 7,
        type: "SHORT_ANSWER",
        questionType: "SHORT_ANSWER",
        instruction: "Answer the question below. Write NO MORE THAN TWO WORDS AND/OR A NUMBER.",
        prompt_text: "At what time is Jacob's court booking confirmed?",
        questionText: "At what time is Jacob's court booking confirmed?",
        options: [],
        correct_answer: "5:30 PM",
        correctAnswer: "5:30 PM",
        acceptable_synonyms: ["5:30 PM", "5:30 pm", "5:30"],
        acceptableSynonyms: ["5:30 PM", "5:30 pm", "5:30"],
        explanation: "Jacob asks for 4:00 PM, but Sarah corrects that a swim club booked it, so they finalize 5:30 PM."
      }
    ]
  },
  {
    id: "std-listening-sec4",
    title: "Section 4: Green Roof Urban Environmental Engineering",
    audioUrl: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-2.mp3",
    difficulty: "hard" as const,
    part: 4,
    test_metadata: {
      section_number: 4,
      topic: "Green Roof Urban Environmental Engineering",
      context_type: "monologue",
      target_band: "6.0 - 9.0"
    },
    audio_script: {
      speakers: ["Professor David Vance"],
      transcript: "Good morning. In today's university lecture on environmental engineering, we examine urban microclimates and green roof design.\nConventional dark rooftops absorb solar radiation due to low surface albedo, driving the urban heat island phenomenon. To counteract this, modern architecture employs green roof technology.\nGreen roofs are categorized into two primary systems: extensive and intensive. Lightweight extensive roofs use a shallow substrate layer under 15 centimeters deep, usually planted with hardy sedum species that demonstrate remarkable drought resistance.\nIn contrast, intensive green roofs feature deeper soil layers over 30 centimeters, supporting trees and public gardens, though requiring reinforced load-bearing concrete pillars.\nEmpirical studies demonstrate that well-engineered green roofs retain up to 70 percent of summer stormwater runoff, significantly mitigating urban flash flooding.\nFurthermore, by lowering roof surface temperatures during extreme summer heatwaves, green roofs decrease building air conditioning loads, yielding substantial energy savings. Finally, municipal authorities encourage widespread adoption by granting developers valuable tax rebates."
    },
    audioScript: "Good morning. In today's university lecture on environmental engineering, we examine urban microclimates and green roof design.\nConventional dark rooftops absorb solar radiation due to low surface albedo, driving the urban heat island phenomenon. To counteract this, modern architecture employs green roof technology.\nGreen roofs are categorized into two primary systems: extensive and intensive. Lightweight extensive roofs use a shallow substrate layer under 15 centimeters deep, usually planted with hardy sedum species that demonstrate remarkable drought resistance.\nIn contrast, intensive green roofs feature deeper soil layers over 30 centimeters, supporting trees and public gardens, though requiring reinforced load-bearing concrete pillars.\nEmpirical studies demonstrate that well-engineered green roofs retain up to 70 percent of summer stormwater runoff, significantly mitigating urban flash flooding.\nFurthermore, by lowering roof surface temperatures during extreme summer heatwaves, green roofs decrease building air conditioning loads, yielding substantial energy savings. Finally, municipal authorities encourage widespread adoption by granting developers valuable tax rebates.",
    questions: [
      {
        id: "s4-q1",
        questionNumber: 1,
        type: "FORM_NOTE_TABLE_FLOWCHART_SUMMARY_COMPLETION",
        questionType: "FORM_NOTE_TABLE_FLOWCHART_SUMMARY_COMPLETION",
        instruction: "Complete the notes below. Write NO MORE THAN TWO WORDS AND/OR A NUMBER for each answer.",
        prompt_text: "Conventional rooftops absorb solar radiation due to low surface ______.",
        questionText: "Conventional rooftops absorb solar radiation due to low surface ______.",
        options: [],
        correct_answer: "albedo",
        correctAnswer: "albedo",
        acceptable_synonyms: ["albedo", "reflectance"],
        acceptableSynonyms: ["albedo", "reflectance"],
        explanation: "The lecturer explains that low surface albedo causes conventional rooftops to absorb heat."
      },
      {
        id: "s4-q2",
        questionNumber: 2,
        type: "FORM_NOTE_TABLE_FLOWCHART_SUMMARY_COMPLETION",
        questionType: "FORM_NOTE_TABLE_FLOWCHART_SUMMARY_COMPLETION",
        instruction: "Complete the sentence. Write NO MORE THAN TWO WORDS AND/OR A NUMBER.",
        prompt_text: "Lightweight extensive green roofs use a substrate depth of less than ______ centimeters.",
        questionText: "Lightweight extensive green roofs use a substrate depth of less than ______ centimeters.",
        options: [],
        correct_answer: "15",
        correctAnswer: "15",
        acceptable_synonyms: ["15", "fifteen", "15 cm"],
        acceptableSynonyms: ["15", "fifteen", "15 cm"],
        explanation: "Professor Vance specifies extensive green roofs use a substrate layer under 15 centimeters deep."
      },
      {
        id: "s4-q3",
        questionNumber: 3,
        type: "MULTIPLE_CHOICE_SINGLE",
        questionType: "MULTIPLE_CHOICE_SINGLE",
        instruction: "Choose the correct letter, A, B, or C.",
        prompt_text: "What percentage of summer stormwater runoff can a well-designed green roof retain?",
        questionText: "What percentage of summer stormwater runoff can a well-designed green roof retain?",
        options: ["A. Up to 40%", "B. Up to 70%", "C. Exactly 90%"],
        correct_answer: "B",
        correctAnswer: "B",
        acceptable_synonyms: ["B"],
        acceptableSynonyms: ["B"],
        explanation: "The transcript states empirical studies show retention of up to 70 percent of summer stormwater runoff."
      },
      {
        id: "s4-q4",
        questionNumber: 4,
        type: "MULTIPLE_CHOICE_MULTI",
        questionType: "MULTIPLE_CHOICE_MULTI",
        instruction: "Choose TWO options, A-E. Which TWO characteristics of sedum plants are highlighted by the lecturer?",
        prompt_text: "Which TWO qualities make sedum plants ideal for extensive roofs?",
        questionText: "Which TWO qualities make sedum plants ideal for extensive roofs?",
        options: ["A. Remarkable drought resistance", "B. Rapid tree height growth", "C. Suitability for shallow soil", "D. Need for synthetic fertilizer", "E. Attraction of invasive pests"],
        correct_answer: "A, C",
        correctAnswer: "A, C",
        acceptable_synonyms: ["A, C", "C, A", "A,C", "C,A"],
        acceptableSynonyms: ["A, C", "C, A", "A,C", "C,A"],
        explanation: "The lecture highlights sedum plants for their drought resistance and suitability in shallow substrate under 15cm."
      },
      {
        id: "s4-q5",
        questionNumber: 5,
        type: "MATCHING",
        questionType: "MATCHING",
        instruction: "Match intensive green roof systems to their key requirement.",
        prompt_text: "Intensive Green Roof Systems Requirement",
        questionText: "Intensive Green Roof Systems Requirement",
        options: ["A. Reinforced load-bearing concrete pillars", "B. Synthetic plastic turf", "C. Glass canopy shelter"],
        correct_answer: "A",
        correctAnswer: "A",
        acceptable_synonyms: ["A"],
        acceptableSynonyms: ["A"],
        explanation: "The speaker states intensive roofs feature deep soil and trees, requiring load-bearing concrete pillars."
      },
      {
        id: "s4-q6",
        questionNumber: 6,
        type: "SENTENCE_COMPLETION",
        questionType: "SENTENCE_COMPLETION",
        instruction: "Complete the sentence below. Write NO MORE THAN TWO WORDS AND/OR A NUMBER.",
        prompt_text: "Green roofs decrease air conditioning costs during heatwaves by lowering exterior roof surface ______.",
        questionText: "Green roofs decrease air conditioning costs during heatwaves by lowering exterior roof surface ______.",
        options: [],
        correct_answer: "temperatures",
        correctAnswer: "temperatures",
        acceptable_synonyms: ["temperatures", "temperature", "heat"],
        acceptableSynonyms: ["temperatures", "temperature", "heat"],
        explanation: "The lecturer explains that lowering roof surface temperatures reduces air conditioning load."
      },
      {
        id: "s4-q7",
        questionNumber: 7,
        type: "SHORT_ANSWER",
        questionType: "SHORT_ANSWER",
        instruction: "Answer the question below. Write NO MORE THAN TWO WORDS AND/OR A NUMBER.",
        prompt_text: "What major incentive do municipal authorities offer to developers who install green roofs?",
        questionText: "What major incentive do municipal authorities offer to developers who install green roofs?",
        options: [],
        correct_answer: "tax rebates",
        correctAnswer: "tax rebates",
        acceptable_synonyms: ["tax rebates", "tax rebate", "rebates"],
        acceptableSynonyms: ["tax rebates", "tax rebate", "rebates"],
        explanation: "The lecture concludes by noting city councils encourage adoption by granting developers tax rebates."
      }
    ]
  },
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
  },
  {
    id: "listening-printing-p4",
    title: "Part 4 Lecture: History of the Printing Press",
    audioUrl: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-6.mp3",
    audioScript: "Good morning, everyone. In today's Part 4 university lecture on media history, we will explore the evolution of printing, from early woodblock techniques to Johannes Gutenberg's movable type press in 15th-century Europe.\n\nBefore Gutenberg, books were copied manually by monastic scribes, making them rare luxury items accessible only to religious institutions and kings. Gutenberg's revolutionary contribution in 1440 was not the press itself, but the durable metal alloy used to cast individual letters—combining lead, tin, and antimony.\n\nThis innovation allowed over 20 million book volumes to be printed within 50 years, causing book prices to drop dramatically, democratizing literacy across Europe, and fueling both the scientific revolution and political reform.",
    difficulty: "hard" as const,
    part: 4,
    questions: [
      {
        id: "l6-q1",
        questionText: "Before Gutenberg's invention, how were books produced?",
        options: [
          "A) Printed using stone blocks",
          "B) Copied manually by monastic scribes",
          "C) Engraved on copper sheets",
          "D) Imported from ancient Asian traders"
        ],
        correctAnswer: "B",
        explanation: "The lecturer explicitly states that before Gutenberg, books were copied by hand by monastic scribes."
      },
      {
        id: "l6-q2",
        questionText: "What key innovation did Gutenberg develop around 1440?",
        options: [
          "A) A steam-powered printing press",
          "B) Reusable durable metal alloy type",
          "C) Synthetic paper from wood pulp",
          "D) Waterproof black ink"
        ],
        correctAnswer: "B",
        explanation: "Gutenberg created a unique alloy combining lead, tin, and antimony to cast durable reusable letters."
      },
      {
        id: "l6-q3",
        questionText: "How many book volumes were printed across Europe within 50 years of the invention?",
        options: [
          "A) Approximately 500,000",
          "B) Over 20 million volumes",
          "C) Over 100 million volumes",
          "D) Exactly 1 million volumes"
        ],
        correctAnswer: "B",
        explanation: "The lecturer mentions that over 20 million book volumes were produced within 50 years."
      }
    ]
  },
  {
    id: "listening-urban-ecology-p4",
    title: "Part 4 Academic Monologue: Urban Ecology & Wildlife Adaptation",
    audioUrl: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-7.mp3",
    audioScript: "Today's environmental biology lecture focuses on urban ecology—specifically how wild animal populations adapt to dense human infrastructure.\n\nHistorically, urbanization was viewed as entirely destructive to biodiversity. However, recent longitudinal studies reveal that certain opportunistic species, such as urban foxes, peregrine falcons, and raccoons, exhibit rapid physiological and behavioral adaptations.\n\nFor instance, urban peregrine falcons utilize skyscraper ledges as artificial cliff faces for nesting, while preying on abundant city pigeon populations. Meanwhile, cognitive tests indicate that urban raccoons solve complex food container latches significantly faster than their rural counterparts due to continuous problem-solving opportunities in urban waste systems.",
    difficulty: "hard" as const,
    part: 4,
    questions: [
      {
        id: "l7-q1",
        questionText: "How do urban peregrine falcons adapt to metropolitan landscapes?",
        options: [
          "A) They build nests inside subway tunnels.",
          "B) They nest on skyscraper ledges like natural cliffs.",
          "C) They migrate south during winter months.",
          "D) They feed exclusively on insects around streetlamps."
        ],
        correctAnswer: "B",
        explanation: "The lecturer states falcons use skyscraper ledges as artificial cliff faces for nesting."
      },
      {
        id: "l7-q2",
        questionText: "Why do urban raccoons solve food container latches faster than rural raccoons?",
        options: [
          "A) They have larger brain capacity from birth.",
          "B) They receive training from animal shelters.",
          "C) Constant problem-solving in city waste systems sharpens their cognition.",
          "D) Their diet contains higher protein levels."
        ],
        correctAnswer: "C",
        explanation: "The lecture highlights that continuous problem-solving opportunities in city waste systems enhance their problem-solving speeds."
      },
      {
        id: "l7-q3",
        questionText: "What was the traditional historical view of urbanization's effect on wildlife?",
        options: [
          "A) It was entirely beneficial for all species.",
          "B) It was viewed as completely destructive to biodiversity.",
          "C) It caused animals to double their body weight.",
          "D) It had no measurable impact on animal behavior."
        ],
        correctAnswer: "B",
        explanation: "The speaker notes that historically, urbanization was viewed as entirely destructive to biodiversity."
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

