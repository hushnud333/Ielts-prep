import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

async function startServer() {
  const app = express();
  const PORT = 3000;

  // Increase payload limit to handle base64 audio and text uploads
  app.use(express.json({ limit: "50mb" }));
  app.use(express.urlencoded({ limit: "50mb", extended: true }));

  // Initialize Gemini Client
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    console.warn("WARNING: GEMINI_API_KEY environment variable is not defined!");
  }

  const ai = new GoogleGenAI({
    apiKey: apiKey || "MOCK_KEY",
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      }
    }
  });

  // --- API ROUTES ---

  // 1. Generate Reading Passage or Create Questions for Uploaded Passage
  app.post("/api/ielts/generate-reading", async (req, res) => {
    try {
      const { passageText, topic, customPassage, difficulty, part } = req.body;

      let prompt = "";
      if (customPassage && passageText) {
        prompt = `You are an expert IELTS Academic Reading examiner.
Analyze the following user-submitted passage and generate exactly 5 realistic IELTS Reading comprehension questions.

Passage text:
"""
${passageText}
"""

Instructions:
- Provide the passage title.
- Keep the exact passage text in your response.
- Create exactly 5 IELTS Reading questions. They should be a mix of Multiple Choice (with 4 options: A, B, C, D) and/or True/False/Not Given questions.
- For each question, provide the correct answer, question text, and a highly detailed explanation of where the answer can be found in the passage and why it is correct.
- Ensure the output strictly conforms to the JSON schema.`;
      } else {
        const selectedTopic = topic || "science and technology";
        const targetDiff = difficulty === 'easy' ? "Easy / Band 6-7 level (using natural vocabulary, straightforward sentence structures, and clear structural transitions)" : "Advanced / Band 8-9 level (using sophisticated academic vocabulary, complex grammar, and rich cohesive paragraphs)";
        const targetPart = part ? `Part ${part}` : "Part 1";

        prompt = `You are an expert IELTS Academic Reading examiner.
Generate a realistic academic IELTS Reading passage of about 400-500 words on the topic: "${selectedTopic}".
The writing style must strictly target:
- Difficulty Level: ${targetDiff}
- Exam Structure Match: ${targetPart}

Instructions:
- Create a compelling, professional title.
- Write the reading passage text (400-500 words) matching the requested difficulty and exam section part guidelines above.
- Based on the passage you write, generate exactly 5 IELTS Reading comprehension questions. They should be a mix of Multiple Choice (with 4 options: A, B, C, D) and/or True/False/Not Given questions.
- For each question, provide the correct answer, question text, and a highly detailed explanation of where the answer can be found in the passage and why it is correct.
- Ensure the output strictly conforms to the JSON schema.`;
      }

      console.log("Generating IELTS Reading material via Gemini...");
      const response = await ai.models.generateContent({
        model: "gemini-3.5-flash",
        contents: prompt,
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              passageTitle: { type: Type.STRING },
              passageText: { type: Type.STRING },
              questions: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    questionNumber: { type: Type.INTEGER },
                    questionType: { type: Type.STRING, description: "Value must be 'multiple-choice' or 'true-false-not-given'" },
                    questionText: { type: Type.STRING },
                    options: {
                      type: Type.ARRAY,
                      items: { type: Type.STRING },
                      description: "List of exactly 4 choices (e.g. ['A) Option A', 'B) Option B', ...]) for multiple-choice, or empty/omitted for True/False/Not Given."
                    },
                    correctAnswer: { type: Type.STRING, description: "Correct choice letter (A, B, C, or D) or 'True' / 'False' / 'Not Given'" },
                    explanation: { type: Type.STRING, description: "Detail explaining the answer and pointing to the paragraph/line in the passage." }
                  },
                  required: ["questionNumber", "questionType", "questionText", "correctAnswer", "explanation"]
                }
              }
            },
            required: ["passageTitle", "passageText", "questions"]
          }
        }
      });

      const responseText = response.text;
      if (!responseText) {
        throw new Error("No response from Gemini API");
      }

      res.json(JSON.parse(responseText.trim()));
    } catch (error: any) {
      console.error("Error in generate-reading:", error);
      res.status(500).json({ error: error.message || "Failed to generate reading material." });
    }
  });

  // 2. Evaluate Writing Essay
  app.post("/api/ielts/evaluate-writing", async (req, res) => {
    try {
      const { promptText, essayText, image } = req.body;

      if (!promptText || !essayText) {
        return res.status(400).json({ error: "Prompt text and essay text are required." });
      }

      const prompt = `You are an expert certified IELTS Writing examiner.
Evaluate the following IELTS writing response based on the official IELTS band descriptors.

Writing Prompt:
"""
${promptText}
"""

User's Submitted Essay:
"""
${essayText}
"""

BAND-SPECIFIC COACHING AND VOCABULARY RULES:
- Analyze the user's writing quality and estimated band level.
- IF THE ESSAY LOOKS BAD OR IS AT A LOWER LEVEL (Estimated Band 6.0 or below):
  1. DO NOT suggest overly complex, academic, or esoteric vocabulary that might confuse the student.
  2. Instead, suggest simple, highly natural, clear words that express their ideas accurately and cleanly.
  3. Under generalFeedback and weaknesses, explain how to connect their ideas together simply. Provide clear templates and examples of simple linking devices (e.g. 'First of all', 'However', 'For instance', 'As a result', 'On the other hand') and show exactly where and how to place them to build solid paragraph structures.
- IF THE ESSAY IS AT A MODERATE TO DECENT LEVEL (Estimated Band 6.5 or above):
  1. Suggest sophisticated, Band 7+ academic vocabulary, precise native collocations, and idiomatic replacements to eliminate repetitive phrasing.
  2. Provide advanced cohesive devices and complex transitions in generalFeedback to help push their structural integration to Band 7/8.

Instructions:
1. Provide an overall band score (from 1.0 to 9.0 in increments of 0.5).
2. Rate the response individually on the four official IELTS criteria (each from 1.0 to 9.0):
   - Task Achievement / Response
   - Coherence & Cohesion
   - Lexical Resource (Vocabulary)
   - Grammatical Range & Accuracy
3. Give general constructive feedback, highlighting key strengths and major weaknesses, custom-tailored to the estimated level as specified above. If an image/chart was submitted alongside the essay, make sure to evaluate how accurately and comprehensively the essay describes, synthesizes, and highlights the features of the visual chart/image.
4. Provide a list of grammar or sentence structure corrections. CRITICAL: The "original" field MUST contain the exact case-sensitive substring from the User's Submitted Essay that contains the grammar/spelling error, so that the front-end can highlight it accurately inside the essay text. Do not summarize or paraphrase the original text in the "original" field — copy it exactly word-for-word.
5. Provide a list of vocabulary suggestions matching the band rules (simple words and clear explanations for weak essays; advanced 7+ academic terms for better essays).
6. Return your response matching the specified JSON schema.`;

      // Multimodal processing if image is provided
      let contents: any = prompt;
      if (image && typeof image === "string" && image.trim().length > 0) {
        console.log("Analyzing writing response with attached image/chart (multimodal analysis)...");
        const base64Data = image.replace(/^data:image\/\w+;base64,/, "");
        contents = {
          parts: [
            {
              inlineData: {
                data: base64Data,
                mimeType: "image/png"
              }
            },
            {
              text: prompt
            }
          ]
        };
      } else {
        console.log("Evaluating IELTS Writing text response...");
      }

      const response = await ai.models.generateContent({
        model: "gemini-3.5-flash",
        contents: contents,
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              overallBand: { type: Type.NUMBER },
              criteriaScores: {
                type: Type.OBJECT,
                properties: {
                  taskAchievement: { type: Type.NUMBER },
                  coherenceCohesion: { type: Type.NUMBER },
                  lexicalResource: { type: Type.NUMBER },
                  grammarAccuracy: { type: Type.NUMBER }
                },
                required: ["taskAchievement", "coherenceCohesion", "lexicalResource", "grammarAccuracy"]
              },
              generalFeedback: { type: Type.STRING },
              strengths: {
                type: Type.ARRAY,
                items: { type: Type.STRING }
              },
              weaknesses: {
                type: Type.ARRAY,
                items: { type: Type.STRING }
              },
              grammarCorrections: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    original: { type: Type.STRING },
                    corrected: { type: Type.STRING },
                    explanation: { type: Type.STRING }
                  },
                  required: ["original", "corrected", "explanation"]
                }
              },
              vocabularySuggestions: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    word: { type: Type.STRING },
                    suggestions: {
                      type: Type.ARRAY,
                      items: { type: Type.STRING }
                    },
                    explanation: { type: Type.STRING }
                  },
                  required: ["word", "suggestions", "explanation"]
                }
              }
            },
            required: ["overallBand", "criteriaScores", "generalFeedback", "strengths", "weaknesses", "grammarCorrections", "vocabularySuggestions"]
          }
        }
      });

      const responseText = response.text;
      if (!responseText) {
        throw new Error("No evaluation response from Gemini");
      }

      res.json(JSON.parse(responseText.trim()));
    } catch (error: any) {
      console.error("Error in evaluate-writing:", error);
      res.status(500).json({ error: error.message || "Failed to evaluate writing." });
    }
  });

  // 2b. Generate Custom IELTS Writing Topic via AI
  app.post("/api/ielts/generate-writing-topic", async (req, res) => {
    try {
      const { taskType, theme } = req.body;

      const targetType = taskType || "Task 2";
      const targetTheme = theme || "any topic";

      const prompt = `You are an expert certified IELTS Academic Writing examiner.
Generate a realistic and challenging IELTS Writing prompt.
The prompt must be for: ${targetType}.
Category/theme constraint: ${targetTheme}.

If Task 1:
Generate a task describing a data visualization (like a bar chart, line graph, table, or pie chart). Create a descriptive and comprehensive prompt text with clear variables, years, and categories so the student can describe, summarize, and compare them.
Example prompt text: "The chart below shows the percentage of young adults in five countries who completed higher education between 2000 and 2015. Write a report for a university lecturer describing the information and making comparisons where relevant."

If Task 2:
Generate an argumentative or explanatory essay prompt asking for a discussion of both views, agreement/disagreement, or advantages/disadvantages on a contemporary, high-level topic (like technology, environmental protection, global urban development, work-life balance, education, or economics).
Example prompt text: "Some people believe that the rapid development of artificial intelligence (AI) and automation will bring great benefits to society. Others fear that it will lead to massive unemployment and a loss of human connection. Discuss both views and give your own opinion."

Instructions:
- Provide a concise title identifying the task and theme (e.g. "Task 1: Renewable Energy Resources" or "Task 2: Urbanization Challenges").
- Provide the full prompt text that instructions the student on what to write.
- Ensure the output strictly conforms to the JSON schema.`;

      console.log("Generating writing prompt via Gemini...");
      const response = await ai.models.generateContent({
        model: "gemini-3.5-flash",
        contents: prompt,
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              id: { type: Type.STRING, description: "A unique slug, e.g. 'writing-ai-topic-1'" },
              title: { type: Type.STRING, description: "Display title for the writing task" },
              promptText: { type: Type.STRING, description: "Complete prompt content instructions for the student" }
            },
            required: ["id", "title", "promptText"]
          }
        }
      });

      const responseText = response.text;
      if (!responseText) {
        throw new Error("No response from Gemini");
      }

      res.json(JSON.parse(responseText.trim()));
    } catch (error: any) {
      console.error("Error generating writing topic:", error);
      res.status(500).json({ error: error.message || "Failed to generate writing topic." });
    }
  });

  // 3. Evaluate Speaking Response (Accepts base64 audio and cue prompt)
  app.post("/api/ielts/evaluate-speaking", async (req, res) => {
    try {
      const { audioBase64, mimeType, promptText } = req.body;

      if (!audioBase64) {
        return res.status(400).json({ error: "Missing audio recording data." });
      }

      console.log(`Evaluating speaking audio of mimeType: ${mimeType || "audio/webm"}...`);

      // Setup multimodal audio content
      const audioPart = {
        inlineData: {
          data: audioBase64,
          mimeType: mimeType || "audio/webm",
        },
      };

      const textPart = {
        text: `You are a fair, realistic, and highly professional certified IELTS Speaking examiner.
Listen to the user's recorded speaking response for this IELTS Speaking Part 2 Cue Card:
"""
${promptText || "Describe a person you admire."}
"""

CRITICAL AUDIBILITY & VALIDATION RULES:
1. First, check if the audio is silent, consists of only static/background noise, deep breathing, or has no actual spoken human words.
2. If the audio has no speech or is completely silent:
   - You MUST set "transcription" to "No speech detected in this recording."
   - Set "overallBand" to 0.0.
   - Set all "criteriaScores" values (fluencyCoherence, lexicalResource, grammaticalRange, pronunciation) to 0.0.
   - Set "generalFeedback" to "We did not hear any voice or speech in your recording. Please ensure your microphone is enabled, you have granted microphone permissions, and that you are speaking clearly."
   - Set "strengths" to [] (empty array).
   - Set "improvements" to ["Make sure to speak clearly and loudly into your microphone."]
   - Set "fluencyFeedback", "lexicalFeedback", "grammaticalFeedback", and "pronunciationFeedback" to "No human speech detected to evaluate."
   - Do NOT try to transcribe or grade any words if the recording does not contain human speech.

If the audio does contain speech, follow these IELTS grading guidelines:

CRITICAL CALIBRATION FOR REALISTIC GRADING (DO NOT BE OVERLY HARSH):
Many AI evaluators penalize minor pauses, occasional grammatical slips, or simple everyday English vocabulary too harshly, defaulting students to a Band 4.0 or 5.0. This is incorrect and highly discouraging. Please calibrate your scores strictly according to the official IELTS Speaking Rubric:
- **Band 7.0 - 8.0**: Assign if the user speaks at length, is generally coherent and easy to follow, has good vocabulary and sentence structures, despite some minor mistakes, natural pauses, or occasional hesitation.
- **Band 6.0 - 6.5**: Assign if the user communicates their meaning clearly, speaks at length with some repetition or self-correction, uses a reasonable range of vocabulary and simple/complex structures, even if they make common grammatical slips and have occasional pacing issues.
- **Band 5.0 - 5.5**: Assign if the user can keep talking but has slower speech, relies heavily on repetition/self-correction, has limited vocabulary for unfamiliar topics, or makes frequent grammatical errors that sometimes make it slightly harder to understand.
- **Band 4.0 or lower**: ONLY assign if the speech is highly fragmented, contains extremely long silent gaps, has severe grammatical errors that constantly block comprehension, or is mostly unintelligible.

Be supportive, constructive, and fair. Match real human IELTS examiners who look for communication success rather than theoretical perfection.

Evaluation tasks:
1. Transcribe the audio exactly as spoken in "transcription".
2. Rate the response with an overall estimated band score in "overallBand" (from 1.0 to 9.0 in increments of 0.5).
3. Evaluate the speaker across the four standard IELTS Speaking criteria in "criteriaScores" (1.0 to 9.0):
   - Fluency and Coherence (pacing, hesitation, self-correction, logical flow)
   - Lexical Resource (range and accuracy of vocabulary used)
   - Grammatical Range and Accuracy (sentence structures, errors)
   - Pronunciation (clarity, intonation, chunking)
4. Provide general constructive feedback in "generalFeedback", including detailed strengths and key areas for improvement.
5. Provide detailed granular feedback strings of 2-3 sentences each for:
   - "fluencyFeedback": Analyze their flow, hesitant pauses, filler words, and natural rhythm.
   - "lexicalFeedback": Assess vocabulary choice, repetition, idiomatic usage, and correctness.
   - "grammaticalFeedback": Point out complex structures used, grammatical precision, and errors.
   - "pronunciationFeedback": Break down their syllable clarity, stress, speech chunking, and intonation.
6. Return your assessment in JSON format matching the specified schema.`,
      };

      console.log("Analyzing audio speaking response via Gemini...");
      const response = await ai.models.generateContent({
        model: "gemini-3.5-flash",
        contents: [audioPart, textPart],
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              transcription: { type: Type.STRING },
              overallBand: { type: Type.NUMBER },
              criteriaScores: {
                type: Type.OBJECT,
                properties: {
                  fluencyCoherence: { type: Type.NUMBER },
                  lexicalResource: { type: Type.NUMBER },
                  grammaticalRange: { type: Type.NUMBER },
                  pronunciation: { type: Type.NUMBER }
                },
                required: ["fluencyCoherence", "lexicalResource", "grammaticalRange", "pronunciation"]
              },
              generalFeedback: { type: Type.STRING },
              strengths: {
                type: Type.ARRAY,
                items: { type: Type.STRING }
              },
              improvements: {
                type: Type.ARRAY,
                items: { type: Type.STRING }
              },
              fluencyFeedback: { type: Type.STRING },
              lexicalFeedback: { type: Type.STRING },
              grammaticalFeedback: { type: Type.STRING },
              pronunciationFeedback: { type: Type.STRING }
            },
            required: [
              "transcription",
              "overallBand",
              "criteriaScores",
              "generalFeedback",
              "strengths",
              "improvements",
              "fluencyFeedback",
              "lexicalFeedback",
              "grammaticalFeedback",
              "pronunciationFeedback"
            ]
          }
        }
      });

      const responseText = response.text;
      if (!responseText) {
        throw new Error("No feedback response generated from Gemini audio processor");
      }

      res.json(JSON.parse(responseText.trim()));
    } catch (error: any) {
      console.error("Error in evaluate-speaking:", error);
      res.status(500).json({ error: error.message || "Failed to analyze speaking audio response." });
    }
  });

  // 4. Quick Word Lookup for Vocabulary Bank
  app.post("/api/ielts/lookup-word", async (req, res) => {
    try {
      const { word } = req.body;
      if (!word || typeof word !== "string" || !word.trim()) {
        return res.status(400).json({ error: "Word is required" });
      }

      const prompt = `You are a professional IELTS lexicographer and academic English tutor.
Define the following English word/phrase specifically for an IELTS preparation student:
"${word.trim()}"

Instructions:
1. Provide the exact word.
2. Identify the part of speech (e.g., Noun, Verb, Adjective, Adverb, Phrase).
3. Provide a standard phonetic pronunciation guide (e.g. /ɪɡˈzæm.pəl/). If unsure, make a best-guess academic guide.
4. Write a clear, easy-to-understand but precise definition.
5. Create a high-scoring IELTS-style example sentence using the word.
6. Provide 3-5 useful synonyms of this word that are relevant for IELTS reading or listening paraphrase matches.
7. Return your response strictly as JSON matching the specified schema.`;

      console.log(`Looking up word "${word.trim()}" via Gemini...`);
      const response = await ai.models.generateContent({
        model: "gemini-3.5-flash",
        contents: prompt,
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              word: { type: Type.STRING },
              partOfSpeech: { type: Type.STRING },
              phonetic: { type: Type.STRING },
              definition: { type: Type.STRING },
              exampleSentence: { type: Type.STRING },
              synonyms: {
                type: Type.ARRAY,
                items: { type: Type.STRING }
              }
            },
            required: ["word", "partOfSpeech", "phonetic", "definition", "exampleSentence", "synonyms"]
          }
        }
      });

      const responseText = response.text;
      if (!responseText) {
        throw new Error("No response text generated from word lookup");
      }

      res.json(JSON.parse(responseText.trim()));
    } catch (error: any) {
      console.error("Error in lookup-word:", error);
      res.status(500).json({ error: error.message || "Failed to look up word definition." });
    }
  });

  // --- VITE MIDDLEWARE SETUP ---
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`IELTS Prep Coach Server running on http://localhost:${PORT}`);
  });
}

startServer();
