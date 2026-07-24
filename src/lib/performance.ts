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

// Returns empty default list for genuine user attempt tracking
function generateSeedAttempts(): PerformanceAttempt[] {
  return [];
}

// Clean helper to filter out legacy placeholder seed attempts
function filterRealAttempts(attempts: PerformanceAttempt[]): PerformanceAttempt[] {
  return (attempts || []).filter(att => att && att.id && !att.id.startsWith("seed-"));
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
      let firestoreAttempts: PerformanceAttempt[] = [];
      snap.forEach((doc) => {
        firestoreAttempts.push(doc.data() as PerformanceAttempt);
      });

      firestoreAttempts = filterRealAttempts(firestoreAttempts);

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
            guestAttempts = filterRealAttempts(JSON.parse(guestRaw));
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
          localStorage.setItem("ielts_practice_history", JSON.stringify(guestAttempts));
          
          // Sync user profile and badges
          await syncUserProfileAndBadges(user.uid, guestAttempts);
        } else {
          localStorage.setItem(`ielts_practice_history_${user.uid}`, JSON.stringify([]));
          localStorage.setItem("ielts_practice_history", JSON.stringify([]));
          
          // Sync user profile and badges
          await syncUserProfileAndBadges(user.uid, []);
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
      try {
        const cleaned = filterRealAttempts(JSON.parse(guestRaw));
        localStorage.setItem("ielts_practice_history", JSON.stringify(cleaned));
      } catch (e) {
        localStorage.setItem("ielts_practice_history", JSON.stringify([]));
      }
    } else {
      const existing = localStorage.getItem("ielts_practice_history");
      if (existing) {
        try {
          const cleaned = filterRealAttempts(JSON.parse(existing));
          localStorage.setItem("ielts_practice_history", JSON.stringify(cleaned));
        } catch (e) {
          localStorage.setItem("ielts_practice_history", JSON.stringify([]));
        }
      } else {
        localStorage.setItem("ielts_practice_history", JSON.stringify([]));
      }
    }
    window.dispatchEvent(new Event("ielts-attempts-updated"));
  }
});

export function getAttempts(): PerformanceAttempt[] {
  const raw = localStorage.getItem("ielts_practice_history");
  if (!raw) {
    localStorage.setItem("ielts_practice_history", JSON.stringify([]));
    return [];
  }
  try {
    const parsed = JSON.parse(raw);
    const cleaned = filterRealAttempts(parsed);
    if (cleaned.length !== parsed.length) {
      localStorage.setItem("ielts_practice_history", JSON.stringify(cleaned));
    }
    return cleaned;
  } catch (e) {
    console.error("Error parsing practice history:", e);
    localStorage.setItem("ielts_practice_history", JSON.stringify([]));
    return [];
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
  localStorage.setItem("ielts_practice_history", JSON.stringify([]));

  const user = auth.currentUser;
  if (user) {
    localStorage.setItem(`ielts_practice_history_${user.uid}`, JSON.stringify([]));
    syncUserProfileAndBadges(user.uid, []).catch(() => {});
  } else {
    localStorage.setItem("ielts_practice_history_guest", JSON.stringify([]));
    syncUserProfileAndBadges("guest", []).catch(() => {});
  }

  window.dispatchEvent(new Event("ielts-attempts-updated"));
}
