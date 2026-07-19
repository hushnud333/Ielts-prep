export interface ModelAnswerDetail {
  band: number;
  essay: string;
  examinerNotes: string[];
  keyHighlights: {
    phrase: string;
    type: "lexical" | "grammar" | "cohesion";
    commentary: string;
  }[];
}

export interface PromptModelAnswers {
  promptId: string;
  bandMedium: ModelAnswerDetail;
  bandHigh: ModelAnswerDetail;
  comparisonInsight: string;
}

export const WRITING_MODEL_ANSWERS: Record<string, PromptModelAnswers> = {
  "writing-1": {
    promptId: "writing-1",
    comparisonInsight: "Notice how the Band 8.5+ essay avoids over-simplistic dualisms (such as 'AI is good/bad') and instead uses complex conditional structures to discuss structural economic displacement. The lexical resource upgrades from simple nouns like 'benefits' and 'problems' to academic collocations like 'unprecedented structural disruption' and 'synergistic human-machine paradigm'.",
    bandMedium: {
      band: 6.5,
      essay: `In today's world, technology is growing very fast and artificial intelligence (AI) is being used in many parts of our lives. Some people think that AI will bring great benefits to our society, while other people fear that it will make many people lose their jobs and reduce human connections. In this essay, I will discuss both of these views and write my own opinion.

On the one hand, AI and automation have many good points. They can do jobs much faster than humans and they do not get tired. For example, in factories, robots can make cars or package food all day without stopping. This makes products cheaper and safer for everyone. Also, AI is helpful in hospitals because it can read scan pictures and find diseases early. This saves lives and makes medical work easier.

On the other hand, many people are worried about losing their jobs because of AI. If robots do all the factory work and computers do the office work, then normal people will have no jobs to earn money. This can lead to poverty and stress. Furthermore, people are talking less to each other because of computers. For example, instead of talking to a real teller at the bank, we use a machine. This makes society lonely and cold.

In my opinion, I believe that AI is a powerful tool but we must use it carefully. Governments should make rules so that companies do not fire all their workers. We should train people to do new jobs that AI cannot do, like creative jobs. This way, we can get the benefits of AI without losing our human connection.`,
      examinerNotes: [
        "Task Response: Addresses all parts of the prompt, but the arguments are somewhat simple and lack deeper development.",
        "Coherence and Cohesion: Clear structure with paragraphing. Uses basic transition signals ('On the one hand', 'On the other hand', 'Furthermore').",
        "Lexical Resource: Vocabulary is adequate but repetitive and conversational (e.g., 'good points', 'very fast', 'normal people', 'get tired').",
        "Grammatical Range: Sentences are mostly simple or compound. Minor repetition of clause structures (e.g., 'Some people think...', 'other people fear...')."
      ],
      keyHighlights: [
        {
          phrase: "growing very fast",
          type: "lexical",
          commentary: "A conversational phrase. Replacing this with 'advancing at an exponential rate' elevates the academic register instantly."
        },
        {
          phrase: "have many good points",
          type: "lexical",
          commentary: "Overly simplistic. 'Offer substantial advantages' or 'present distinct utilitarian benefits' is far more appropriate for Academic IELTS."
        },
        {
          phrase: "normal people",
          type: "lexical",
          commentary: "Imprecise. Better to refer to them as 'the working-class population' or 'manual laborers'."
        },
        {
          phrase: "society lonely and cold",
          type: "cohesion",
          commentary: "A simplistic emotional claim. Better formulated as 'diminishing the quality of interpersonal engagement and social solidarity'."
        }
      ]
    },
    bandHigh: {
      band: 8.5,
      essay: `The inexorable march of artificial intelligence (AI) and automation stands as one of the most polarizing developments of the modern era. While proponents argue that these technologies will usher in an era of unprecedented productivity and cognitive convenience, critics harbor profound anxieties regarding widespread labor displacement and the degradation of interpersonal relationships. In my view, while automation undoubtedly poses significant socio-economic challenges, its judicious implementation can yield a synergistic partnership that enhances, rather than diminishes, human potential.

On the one hand, the utilitarian benefits of automation are compelling. By delegating repetitive, hazardous, or high-precision tasks to algorithmic systems, industries achieve optimal operational efficiency and minimize human error. For instance, in the biomedical sector, AI-driven diagnostic tools analyze complex radiographical data with higher accuracy rates than human practitioners, thereby facilitating early intervention. Furthermore, by liberating human capital from mundane administrative labor, automation allows professionals to redirect their cognitive resources toward high-level problem-solving, strategic innovation, and empathy-driven roles.

Conversely, the apprehension surrounding technological unemployment and social alienation is entirely justified. The primary hazard lies in structural unemployment; as automated systems absorb clerical and manufacturing roles, individuals lacking specialized digital literacy face immediate marginalization. Furthermore, a hyper-automated society risks eroding organic social cohesion. When transactions in retail, banking, and public transport are mediated exclusively by interactive interfaces, the spontaneous, brief social exchanges that underpin community solidarity are progressively extinguished, culminating in a fragmented and alienated populace.

In conclusion, although the rapid evolution of artificial intelligence threatens to destabilize traditional job markets and thin our social fabric, these consequences are not inevitable. To mitigate these risks, governments must spearhead educational reforms centering on digital adaptability, while corporations must champion ethical frameworks that view AI as a supplement to, rather than a total replacement for, human labor. Ultimately, the future of AI is not a foregone conclusion but a path that we must actively shape with foresight and ethical responsibility.`,
      examinerNotes: [
        "Task Response: Presents a highly sophisticated, well-developed response that thoroughly explores both viewpoints with nuanced arguments.",
        "Coherence and Cohesion: Cohesion is seamless. Paragraphs flow logically, and transitions are elegant ('The inexorable march', 'On the one hand', 'Conversely', 'Ultimately').",
        "Lexical Resource: Uses a rich variety of precise academic collocations (e.g., 'inexorable march', 'utilitarian benefits', 'cognitive resources', 'structural unemployment', 'social alienation').",
        "Grammatical Range: Demonstrates full control of complex sentence structures, subordination, and modal verbs without any noticeable errors."
      ],
      keyHighlights: [
        {
          phrase: "inexorable march",
          type: "lexical",
          commentary: "An excellent academic collocation suggesting an unstoppable progress, instantly setting a high-level formal tone."
        },
        {
          phrase: "proponents argue... critics harbor",
          type: "cohesion",
          commentary: "A beautifully balanced compound structure that synthesizes contrasting viewpoints without simple 'some believe' repetitions."
        },
        {
          phrase: "liberating human capital",
          type: "lexical",
          commentary: "A sophisticated economic metaphor denoting the freeing of workers from repetitive labor, showing high-tier lexical range."
        },
        {
          phrase: "mediated exclusively by interactive interfaces",
          type: "grammar",
          commentary: "A complex passive construction that perfectly explains a modern socio-technical phenomenon."
        },
        {
          phrase: "underpin community solidarity",
          type: "lexical",
          commentary: "Sophisticated vocabulary choices describing structural components of society."
        }
      ]
    }
  },
  "writing-2": {
    promptId: "writing-2",
    comparisonInsight: "In Task 2 essays discussing responsibility, the best responses explore the dynamic interaction between individual lifestyle changes and structural governmental policies. Note how the Band 8.5+ essay highlights that government mandates and individual willingness are not mutually exclusive, but rather form a continuous feedback loop.",
    bandMedium: {
      band: 6.5,
      essay: `Nowadays, environmental issues are getting worse around the world, like air pollution and global warming. Some people argue that normal citizens cannot do anything to help the planet and only governments or large companies can make a real difference. I disagree with this opinion because I believe that both individuals and authorities must work together to save our environment.

First of all, governments and corporations are very powerful and they can do big projects. For example, a government can build giant wind farms to make clean electricity, or they can ban plastic bags in supermarkets. Companies can also stop throwing chemicals into rivers. If they do not do this, the planet will continue to get hotter. These actions are very big and individuals cannot do them alone because they do not have the money or the power.

However, I believe that individual actions are also very important. If millions of people change their daily habits, it can have a huge effect. For instance, if everyone starts recycling their bottles and paper, we will have less trash in landfills. Furthermore, we can use buses and trains instead of driving cars to reduce exhaust gas. If consumers stop buying products with too much plastic packaging, companies will be forced to change.

In conclusion, while governments and corporations have the power to make big environmental laws, they cannot solve everything alone. Individuals have to do their part by living in a greener way. Therefore, we need everyone's help to protect the Earth for the future.`,
      examinerNotes: [
        "Task Response: Clearly states an agreement/disagreement stance and provides distinct arguments for both sides.",
        "Coherence and Cohesion: Paragraph division is correct. Connectors like 'First of all', 'However', and 'In conclusion' are simple but clear.",
        "Lexical Resource: Uses basic vocabulary such as 'getting worse', 'big projects', 'less trash', and 'exhaust gas'. It's clear but unsophisticated.",
        "Grammatical Range: Sentences are mostly simple or compound. Relies on simple conditionals ('If they do not...')."
      ],
      keyHighlights: [
        {
          phrase: "getting worse",
          type: "lexical",
          commentary: "Basic verb phrase. Elevate to 'deteriorating at an alarming rate' or 'exacerbating global ecological challenges'."
        },
        {
          phrase: "ban plastic bags",
          type: "lexical",
          commentary: "Simple phrasing. Upgrading to 'legislate bans on single-use plastics' demonstrates academic vocabulary."
        },
        {
          phrase: "exhaust gas",
          type: "lexical",
          commentary: "Common spoken term. Use 'carbon emissions', 'greenhouse gas emissions', or 'vehicular emissions' instead."
        },
        {
          phrase: "do their part by living in a greener way",
          type: "grammar",
          commentary: "A bit colloquial. Can be written as 'assume ecological responsibility by adopting sustainable lifestyles'."
        }
      ]
    },
    bandHigh: {
      band: 9.0,
      essay: `The question of whether global environmental degradation is a challenge best tackled through corporate and state intervention or via grass-roots individual action is a subject of ongoing debate. While some contend that solitary individual initiatives are inconsequential in the face of macro-ecological crises, I strongly disagree with this assertion. I argue that while state legislation and corporate accountability provide the necessary structural framework, individual lifestyle choices are the essential catalysts that drive policy compliance and consumer market shifts.

Admittedly, the structural leverage possessed by governments and multinational corporations is indispensable. Macro-level issues such as carbon emission targets, international maritime waste, and renewable energy infrastructure require massive capital and legal authority that transcend individual capabilities. For instance, only state governments can enact carbon tax systems that disincentivize heavy industrial pollution, or invest in public nuclear and solar grids. Similarly, without corporate compliance, efforts to curb plastic production would remain gridlocked, as companies dictate the manufacturing standards of consumer goods.

Nevertheless, dismissing individual contribution is a fundamental fallacy, as institutional action is ultimately sustained by collective civic will. Firstly, democratic governments are responsive to public pressure; green policy reforms are rarely initiated unless demanded by an environmentally conscious electorate. Secondly, consumer purchasing habits wield tremendous economic influence. The rapid expansion of organic, plant-based food sectors and electric vehicle markets is a direct consequence of shifting individual preferences. When millions of households collectively decide to minimize energy consumption, reduce vehicular dependency, and shun non-recyclable goods, they create a bottom-up mandate that corporations cannot ignore.

In conclusion, addressing environmental preservation is not a binary choice between top-down governance and bottom-up individual efforts. They are deeply symbiotic; state regulations are empty mandates without the willing compliance of the citizenry, and consumer-led lifestyle changes require state infrastructure to scale effectively. Only through a unified coalition of personal accountability and systemic regulation can we hope to achieve true ecological equilibrium.`,
      examinerNotes: [
        "Task Response: Fully explores the prompt's nuances and presents a brilliant, balanced argument that shows complete understanding.",
        "Coherence and Cohesion: Cohesive devices are used in an advanced, natural manner ('While some contend...', 'Similarly', 'Nevertheless', 'They are deeply symbiotic').",
        "Lexical Resource: Remarkable lexical range. Uses highly accurate academic collocations ('macro-ecological crises', 'structural framework', 'disincentivize heavy industrial pollution', 'civic will', 'shun non-recyclable goods', 'ecological equilibrium').",
        "Grammatical Range: Flawless control of compound, complex, and conditional clauses. Grammatical structures are varied and sophisticated."
      ],
      keyHighlights: [
        {
          phrase: "grass-roots individual action",
          type: "lexical",
          commentary: "A powerful, precise political and social collocation representing bottom-up community efforts."
        },
        {
          phrase: "transcend individual capabilities",
          type: "lexical",
          commentary: "Elegant phrasing meaning 'is more than what a single person can do', highlighting excellent lexical resource."
        },
        {
          phrase: "dismissing individual contribution is a fundamental fallacy",
          type: "grammar",
          commentary: "Gerund phrase ('dismissing...') serving as the subject of a high-level logical statement."
        },
        {
          phrase: "environmentally conscious electorate",
          type: "lexical",
          commentary: "Superb political vocabulary indicating a voting population that values the environment."
        },
        {
          phrase: "bottom-up mandate",
          type: "cohesion",
          commentary: "Contrasts beautifully with 'top-down governance' used in the conclusion, establishing structural symmetry in the essay."
        }
      ]
    }
  },
  "writing-3": {
    promptId: "writing-3",
    comparisonInsight: "For IELTS Writing Task 1, you must describe data objectively, make comparisons, and point out key trends without adding personal opinions. The Band 8.5+ response groups information logically and uses precise descriptive verbs ('surpassed', 'plateaued', 'converged') to paint a clear comparative picture instead of just listing stats country by country.",
    bandMedium: {
      band: 6.5,
      essay: `The bar chart compares how many young people completed higher education in five different countries, which are Canada, Germany, Japan, South Korea, and the United Kingdom, in the years 2000 and 2015.

Looking at the overview, we can see that in all five countries, the percentage of young adults who got a higher education degree went up over the fifteen-year period. South Korea had the biggest increase of all.

In the year 2000, Canada had the highest rate of higher education completion with about 40%, while Japan was second with 35%. South Korea had only 30% and the UK had about 25%. Germany was the lowest with around 20% of young adults finishing university.

By 2015, the numbers changed a lot. South Korea grew very fast and reached almost 60%, which made it the highest among all five nations. Canada also increased and reached 50%. Japan went up to 45%. The UK climbed to 40%, and Germany also increased but stayed the lowest with only 30% in 2015. 

In conclusion, all countries saw a rise in the percentage of university graduates, but South Korea was the most successful in growing its numbers.`,
      examinerNotes: [
        "Task Achievement: Provides a clear introduction, overview, and describes major points. However, it relies heavily on describing countries one by one, missing deeper comparative synthesis.",
        "Coherence and Cohesion: Organized by years, which is acceptable, but could be integrated better. Cohesive words are simple ('In the year 2000', 'By 2015', 'In conclusion').",
        "Lexical Resource: Uses basic data description terms ('went up', 'the lowest', 'changed a lot', 'reached', 'climbed'). Little variation in vocabulary.",
        "Grammatical Range: Relies on simple past tense clauses and coordinate sentences joined by 'and' or 'while'."
      ],
      keyHighlights: [
        {
          phrase: "how many young people",
          type: "lexical",
          commentary: "Incorrect description of data. The chart shows 'percentages', not raw numbers ('how many'). This is a crucial distinction in Task 1."
        },
        {
          phrase: "went up over the fifteen-year period",
          type: "lexical",
          commentary: "Basic verb. Upgrading to 'experienced upward trajectories' or 'recorded positive growth' sounds much more professional."
        },
        {
          phrase: "grew very fast",
          type: "lexical",
          commentary: "Vague. 'Surged exponentially' or 'demonstrated the most pronounced growth rate' fits academic trends perfectly."
        },
        {
          phrase: "climbed to",
          type: "grammar",
          commentary: "Used correctly, but repeated too often. Varying with 'ascended', 'rose to', or 'peaked at' increases score."
        }
      ]
    },
    bandHigh: {
      band: 8.5,
      essay: `The bar chart delineates the proportion of young adults aged 25 to 34 who successfully attained higher education credentials across five distinct countries—Canada, Germany, Japan, South Korea, and the United Kingdom—in two comparative years: 2000 and 2015.

Overall, it is immediately apparent that all five nations experienced positive growth in higher education attainment over the fifteen-year timeframe. Most notably, South Korea recorded the most dramatic surge, eclipsing all other nations to secure the highest completion rate by 2015, while Germany consistently registered the lowest percentage of graduates in both periods.

In 2000, Canada led the cohort, with approximately 42% of its young adult population possessing tertiary qualifications, followed closely by Japan at 37%. South Korea and the United Kingdom stood at moderate levels of 32% and 26% respectively, whereas Germany trailed the group with only 22% of young adults having completed higher education. 

Over the subsequent fifteen years, a significant restructuring occurred. South Korea's higher education sector experienced an unprecedented expansion, with completion rates nearly doubling to peak at a staggering 60% in 2015. This surge allowed South Korea to surpass Canada, which had nevertheless increased its own proportion to a substantial 51%. Similarly, Japan and the United Kingdom posted solid gains, rising to 47% and 39% respectively. In contrast, Germany's growth was more conservative; although it climbed to 28% by 2015, it failed to narrow the gap with the other nations, remaining firmly at the bottom of the comparative scale.`,
      examinerNotes: [
        "Task Achievement: Fully satisfies the requirements of the task. Features an exceptionally clear overview, accurate data readings, and highly professional comparisons.",
        "Coherence and Cohesion: Outstanding organization. Rather than a dry country list, the paragraphs group countries by initial hierarchy and subsequent restructuring, maintaining high cohesion.",
        "Lexical Resource: Employs rich, varied academic vocabulary for describing graphical trends ('delineates', 'proportion', 'attained higher education credentials', 'eclipsing', 'tertiary qualifications', 'significant restructuring', 'unprecedented expansion').",
        "Grammatical Range: Uses a wide array of sophisticated sentence forms, including relative clauses, non-finite clauses ('following closely...'), and adverbial coordinators ('whereas', 'although')."
      ],
      keyHighlights: [
        {
          phrase: "proportion of young adults",
          type: "lexical",
          commentary: "Excellent paraphrasing of 'percentage of young adults', showing strong command of academic synonyms."
        },
        {
          phrase: "delineates the proportion",
          type: "lexical",
          commentary: "An advanced academic verb choice instead of the simple 'shows' or 'compares'."
        },
        {
          phrase: "eclipsing all other nations",
          type: "cohesion",
          commentary: "An elegant metaphorical verb used to describe one country's trend overtaking all others."
        },
        {
          phrase: "experienced an unprecedented expansion",
          type: "grammar",
          commentary: "A robust noun phrase that acts as the direct object, avoiding repetitive active verbs like 'grew a lot'."
        },
        {
          phrase: "Germany's growth was more conservative",
          type: "lexical",
          commentary: "Highly appropriate academic adjective ('conservative') to describe a slow, modest increase."
        }
      ]
    }
  }
};
