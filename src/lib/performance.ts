import { PerformanceAttempt } from "../types";
import { onAuthStateChanged } from "firebase/auth";
import { collection, getDocs, setDoc, doc, writeBatch } from "firebase/firestore";
import { auth, db } from "./firebase";
import { syncUserProfileAndBadges } from "./achievements";

// Helper to scale correct answers to IELTS band score
export function calculateReadingBand(correct: number, total: number): number {
  if (total <= 0) return 1.0;
  const ratio = correct / total;
  if (ratio >= 0.95) return 9.0;
  if (ratio >= 0.90) return 8.5;
  if (ratio >= 0.85) return 8.0;
  if (ratio >= 0.78) return 7.5;
  if (ratio >= 0.70) return 7.0;
  if (ratio >= 0.63) return 6.5;
  if (ratio >= 0.55) return 6.0;
  if (ratio >= 0.48) return 5.5;
  if (ratio >= 0.40) return 5.0;
  if (ratio >= 0.32) return 4.5;
  if (ratio >= 0.25) return 4.0;
  return 3.5;
}

export function calculateListeningBand(correct: number, total: number): number {
  // Similar mapping for listening
  return calculateReadingBand(correct, total);
}

// Generates highly realistic mock data showing steady improvement over 14 days
function generateSeedAttempts(): PerformanceAttempt[] {
  const seeds: PerformanceAttempt[] = [];
  const modules: ("reading" | "listening" | "writing" | "speaking")[] = ["reading", "listening", "writing", "speaking"];
  
  const titles = {
    reading: [
      "The Rise of Digital Currencies",
      "Marine Biology and Ocean Health",
      "History of the Printing Press",
      "Cognitive Development in Toddlers",
      "Renewable Energy in Urban Architecture"
    ],
    listening: [
      "Academic Seminar on Archaeology",
      "Campus Library Orientation",
      "Climate Research Interview",
      "Customer Feedback Survey",
      "Transit System Planning Discussion"
    ],
    writing: [
      "Task 2: Automation in the Modern Workplace",
      "Task 1: Renewable Energy Production Line Graph",
      "Task 2: Impact of Social Media on Youth",
      "Task 1: Coffee Production Process Diagram",
      "Task 2: Globalized Higher Education Challenges"
    ],
    speaking: [
      "Part 2: Describe a book that influenced you",
      "Part 2: Describe a memorable trip",
      "Part 2: Describe a challenge you overcame",
      "Part 2: Describe a piece of useful technology",
      "Part 2: Describe a positive life change"
    ]
  };

  const now = new Date();

  // Create 15-20 attempts over the last 14 days
  for (let i = 14; i >= 0; i--) {
    const date = new Date(now.getTime() - i * 24 * 60 * 60 * 1000);
    // Add some random noise and slight growth factor
    const growthFactor = (14 - i) / 14; // goes from 0 to 1
    
    // Choose 1 or 2 modules to practice on this day
    const numPractices = i % 3 === 0 ? 2 : 1;
    for (let p = 0; p < numPractices; p++) {
      const modIndex = (i + p) % 4;
      const mod = modules[modIndex];
      const titleList = titles[mod];
      const title = titleList[(i + p) % titleList.length];

      let score = 0;
      let maxScore = 0;
      let bandScore = 5.0;
      let timeSpent = 1200; // in seconds

      if (mod === "reading" || mod === "listening") {
        maxScore = 10;
        // Start around 5-6 correct answers and improve to 8-10 correct answers
        const baseCorrect = 5 + Math.floor(growthFactor * 3.5);
        const randCorrect = Math.min(maxScore, baseCorrect + (i % 2 === 0 ? 1 : 0));
        score = randCorrect;
        bandScore = mod === "reading" ? calculateReadingBand(score, maxScore) : calculateListeningBand(score, maxScore);
        // Time spent goes down over time (more efficient)
        timeSpent = Math.max(450, 1500 - Math.floor(growthFactor * 400) - (i * 15 % 100));
      } else if (mod === "writing") {
        maxScore = 9;
        // Improve from band 5.5 to 7.5
        const baseBand = 5.5 + growthFactor * 1.5;
        bandScore = parseFloat((baseBand + (i % 2 === 0 ? 0.5 : 0)).toFixed(1));
        if (bandScore > 9) bandScore = 9.0;
        score = bandScore;
        timeSpent = Math.max(1800, 3000 - Math.floor(growthFactor * 800) - (i * 20 % 200));
      } else {
        maxScore = 9;
        // Improve from band 5.0 to 7.5 or 8.0
        const baseBand = 5.0 + growthFactor * 2.5;
        bandScore = parseFloat((baseBand + (i % 2 === 0 ? 0.5 : -0.5)).toFixed(1));
        // IELTS speaking scores are multiples of 0.5
        bandScore = Math.round(bandScore * 2) / 2;
        if (bandScore > 9) bandScore = 9.0;
        score = bandScore;
        timeSpent = Math.max(120, 240 - Math.floor(growthFactor * 60) - (i * 5 % 30));
      }

      seeds.push({
        id: `seed-${mod}-${i}-${p}-${Math.random().toString(36).substr(2, 4)}`,
        module: mod,
        title,
        score,
        maxScore,
        bandScore,
        timeSpent,
        timestamp: date.toISOString()
      });
    }
  }

  // Sort chronologically
  return seeds.sort((a, b) => new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime());
}

// Synchronize user attempts across Auth states
let currentUid: string | null = null;

onAuthStateChanged(auth, async (user) => {
  if (user) {
    currentUid = user.uid;
    try {
      // Save guest practice history so we can back it up
      const guestRaw = localStorage.getItem("ielts_practice_history");
      if (guestRaw && !localStorage.getItem("ielts_practice_history_guest")) {
        localStorage.setItem("ielts_practice_history_guest", guestRaw);
      }

      const colRef = collection(db, "users", user.uid, "attempts");
      const snap = await getDocs(colRef);
      const firestoreAttempts: PerformanceAttempt[] = [];
      snap.forEach((doc) => {
        firestoreAttempts.push(doc.data() as PerformanceAttempt);
      });

      if (firestoreAttempts.length > 0) {
        // Sort chronologically
        firestoreAttempts.sort((a, b) => new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime());
        localStorage.setItem(`ielts_practice_history_${user.uid}`, JSON.stringify(firestoreAttempts));
        localStorage.setItem("ielts_practice_history", JSON.stringify(firestoreAttempts));
        
        // Sync user profile and badges
        await syncUserProfileAndBadges(user.uid, firestoreAttempts);
      } else {
        // If Firestore is empty, see if we have guest attempts to migrate
        let guestAttempts: PerformanceAttempt[] = [];
        if (guestRaw) {
          try {
            guestAttempts = JSON.parse(guestRaw);
          } catch (e) {}
        }
        if (guestAttempts.length > 0) {
          const batch = writeBatch(db);
          guestAttempts.forEach((att) => {
            const docRef = doc(db, "users", user.uid, "attempts", att.id);
            batch.set(docRef, att);
          });
          await batch.commit();
          localStorage.setItem(`ielts_practice_history_${user.uid}`, JSON.stringify(guestAttempts));
          
          // Sync user profile and badges
          await syncUserProfileAndBadges(user.uid, guestAttempts);
        } else {
          const seeds = generateSeedAttempts();
          const batch = writeBatch(db);
          seeds.forEach((att) => {
            const docRef = doc(db, "users", user.uid, "attempts", att.id);
            batch.set(docRef, att);
          });
          await batch.commit();
          localStorage.setItem(`ielts_practice_history_${user.uid}`, JSON.stringify(seeds));
          localStorage.setItem("ielts_practice_history", JSON.stringify(seeds));
          
          // Sync user profile and badges
          await syncUserProfileAndBadges(user.uid, seeds);
        }
      }
    } catch (err) {
      console.error("Error syncing attempts from firestore:", err);
    }
    window.dispatchEvent(new Event("ielts-attempts-updated"));
  } else {
    currentUid = null;
    const guestRaw = localStorage.getItem("ielts_practice_history_guest");
    if (guestRaw) {
      localStorage.setItem("ielts_practice_history", guestRaw);
    } else {
      const existing = localStorage.getItem("ielts_practice_history");
      if (!existing) {
        const seeds = generateSeedAttempts();
        localStorage.setItem("ielts_practice_history", JSON.stringify(seeds));
      }
    }
    window.dispatchEvent(new Event("ielts-attempts-updated"));
  }
});

export function getAttempts(): PerformanceAttempt[] {
  const raw = localStorage.getItem("ielts_practice_history");
  if (!raw) {
    const seeds = generateSeedAttempts();
    localStorage.setItem("ielts_practice_history", JSON.stringify(seeds));
    return seeds;
  }
  try {
    return JSON.parse(raw);
  } catch (e) {
    console.error("Error parsing practice history:", e);
    const seeds = generateSeedAttempts();
    localStorage.setItem("ielts_practice_history", JSON.stringify(seeds));
    return seeds;
  }
}

export function saveAttempt(
  module: "reading" | "listening" | "writing" | "speaking",
  title: string,
  score: number,
  maxScore: number,
  bandScore: number,
  timeSpent: number
): PerformanceAttempt {
  const history = getAttempts();
  const newAttempt: PerformanceAttempt = {
    id: `attempt-${Date.now()}-${Math.random().toString(36).substr(2, 5)}`,
    module,
    title,
    score,
    maxScore,
    bandScore,
    timeSpent,
    timestamp: new Date().toISOString()
  };

  const updated = [...history, newAttempt];
  localStorage.setItem("ielts_practice_history", JSON.stringify(updated));

  const user = auth.currentUser;
  if (user) {
    localStorage.setItem(`ielts_practice_history_${user.uid}`, JSON.stringify(updated));
    const docRef = doc(db, "users", user.uid, "attempts", newAttempt.id);
    setDoc(docRef, newAttempt)
      .then(() => {
        return syncUserProfileAndBadges(user.uid, updated);
      })
      .catch((err) => {
        console.error("Failed to save attempt to Firestore:", err);
      });
  } else {
    localStorage.setItem("ielts_practice_history_guest", JSON.stringify(updated));
    syncUserProfileAndBadges("guest", updated).catch(() => {});
  }
  
  window.dispatchEvent(new Event("ielts-attempts-updated"));
  return newAttempt;
}

export function clearAttempts(): void {
  const seeds = generateSeedAttempts();
  localStorage.setItem("ielts_practice_history", JSON.stringify(seeds));

  const user = auth.currentUser;
  if (user) {
    localStorage.setItem(`ielts_practice_history_${user.uid}`, JSON.stringify(seeds));
    const batch = writeBatch(db);
    seeds.forEach((att) => {
      const docRef = doc(db, "users", user.uid, "attempts", att.id);
      batch.set(docRef, att);
    });
    batch.commit()
      .then(() => {
        return syncUserProfileAndBadges(user.uid, seeds);
      })
      .catch((err) => console.error("Error restoring seeds in firestore:", err));
  } else {
    localStorage.setItem("ielts_practice_history_guest", JSON.stringify(seeds));
    syncUserProfileAndBadges("guest", seeds).catch(() => {});
  }

  window.dispatchEvent(new Event("ielts-attempts-updated"));
}
