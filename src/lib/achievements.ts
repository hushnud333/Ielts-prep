import { 
  Award, 
  Flame, 
  Trophy, 
  Sparkles, 
  PenTool, 
  Mic, 
  Clock, 
  GraduationCap, 
  Zap,
  Headphones
} from "lucide-react";
import { doc, getDoc, setDoc } from "firebase/firestore";
import { db, auth } from "./firebase";
import { PerformanceAttempt } from "../types";

export interface Badge {
  id: string;
  title: string;
  description: string;
  category: "streak" | "score" | "volume" | "comprehensive";
  icon: any;
  color: string;
  bgGlow: string;
  borderGlow: string;
  unlockedMsg: string;
  maxProgress: number;
  getProgress: (attempts: PerformanceAttempt[], streak: number, totalSecs: number) => number;
  checkUnlocked: (attempts: PerformanceAttempt[], streak: number, totalSecs: number) => boolean;
}

// Format local date string without timezone shifting
export function getLocalDateString(d: Date): string {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

// Practice streak calculator
export function calculateStreak(attempts: PerformanceAttempt[]): { currentStreak: number; longestStreak: number } {
  if (attempts.length === 0) return { currentStreak: 0, longestStreak: 0 };

  // Extract unique sorted dates (YYYY-MM-DD)
  const dateStrings = Array.from(new Set(
    attempts.map(att => {
      const d = new Date(att.timestamp);
      return getLocalDateString(d);
    })
  )).sort();

  if (dateStrings.length === 0) return { currentStreak: 0, longestStreak: 0 };

  const todayStr = getLocalDateString(new Date());
  const yesterdayStr = getLocalDateString(new Date(Date.now() - 24 * 60 * 60 * 1000));

  let currentStreak = 0;
  const hasToday = dateStrings.includes(todayStr);
  const hasYesterday = dateStrings.includes(yesterdayStr);

  if (hasToday || hasYesterday) {
    let checkDate = hasToday ? new Date() : new Date(Date.now() - 24 * 60 * 60 * 1000);
    while (true) {
      const checkStr = getLocalDateString(checkDate);
      if (dateStrings.includes(checkStr)) {
        currentStreak++;
        checkDate = new Date(checkDate.getTime() - 24 * 60 * 60 * 1000);
      } else {
        break;
      }
    }
  }

  // Longest streak traversal
  let longestStreak = 0;
  let tempStreak = 0;
  let prevDate: Date | null = null;

  for (const dateStr of dateStrings) {
    const parts = dateStr.split("-").map(Number);
    const currentDate = new Date(parts[0], parts[1] - 1, parts[2]);

    if (!prevDate) {
      tempStreak = 1;
    } else {
      const diffTime = Math.abs(currentDate.getTime() - prevDate.getTime());
      const diffDays = Math.round(diffTime / (1000 * 60 * 60 * 24));

      if (diffDays === 1) {
        tempStreak++;
      } else if (diffDays > 1) {
        if (tempStreak > longestStreak) {
          longestStreak = tempStreak;
        }
        tempStreak = 1;
      }
    }
    prevDate = currentDate;
  }

  if (tempStreak > longestStreak) {
    longestStreak = tempStreak;
  }

  return { currentStreak, longestStreak };
}

// Definition of IELTS Achievements Badges including custom 'Early Bird', 'Essay Master', and 'Listening Pro'
export const BADGES_CONFIG: Badge[] = [
  {
    id: "first_step",
    title: "First Step",
    description: "Complete your first evaluation practice session",
    category: "volume",
    icon: Award,
    color: "text-indigo-400 bg-indigo-500/10 border-indigo-500/20",
    bgGlow: "from-indigo-500/20 to-transparent",
    borderGlow: "group-hover:border-indigo-500/50",
    unlockedMsg: "Initiated prep journey!",
    maxProgress: 1,
    getProgress: (attempts) => Math.min(1, attempts.length),
    checkUnlocked: (attempts) => attempts.length >= 1
  },
  {
    id: "early_bird",
    title: "Early Bird",
    description: "Complete any practice evaluation session early in the morning (4:00 AM - 9:00 AM local time)",
    category: "volume",
    icon: Clock,
    color: "text-amber-400 bg-amber-500/10 border-amber-500/20",
    bgGlow: "from-amber-500/20 to-transparent",
    borderGlow: "group-hover:border-amber-400/50",
    unlockedMsg: "Rise and shine! Standard IELTS mornings initialized.",
    maxProgress: 1,
    getProgress: (attempts) => attempts.some(att => {
      const hour = new Date(att.timestamp).getHours();
      return hour >= 4 && hour < 9;
    }) ? 1 : 0,
    checkUnlocked: (attempts) => attempts.some(att => {
      const hour = new Date(att.timestamp).getHours();
      return hour >= 4 && hour < 9;
    })
  },
  {
    id: "listening_pro",
    title: "Listening Pro",
    description: "Complete 3 listening comprehension tests",
    category: "volume",
    icon: Headphones,
    color: "text-sky-400 bg-sky-500/10 border-sky-500/20",
    bgGlow: "from-sky-500/20 to-transparent",
    borderGlow: "group-hover:border-sky-500/50",
    unlockedMsg: "Flawless phonetic processing!",
    maxProgress: 3,
    getProgress: (attempts) => Math.min(3, attempts.filter(att => att.module === "listening").length),
    checkUnlocked: (attempts) => attempts.filter(att => att.module === "listening").length >= 3
  },
  {
    id: "dedicated_scholar",
    title: "Dedicated Scholar",
    description: "Maintain a 3-day continuous practice streak",
    category: "streak",
    icon: Flame,
    color: "text-amber-500 bg-amber-500/10 border-amber-500/20",
    bgGlow: "from-amber-500/20 to-transparent",
    borderGlow: "group-hover:border-amber-500/50",
    unlockedMsg: "3 Days and counting!",
    maxProgress: 3,
    getProgress: (_, streak) => Math.min(3, streak),
    checkUnlocked: (_, streak) => streak >= 3
  },
  {
    id: "academic_elite",
    title: "Academic Elite",
    description: "Achieve a formidable 10-day practice streak",
    category: "streak",
    icon: Trophy,
    color: "text-yellow-400 bg-yellow-500/10 border-yellow-500/20",
    bgGlow: "from-yellow-500/25 to-transparent",
    borderGlow: "group-hover:border-yellow-400/50",
    unlockedMsg: "Double digit consistency!",
    maxProgress: 10,
    getProgress: (_, streak) => Math.min(10, streak),
    checkUnlocked: (_, streak) => streak >= 10
  },
  {
    id: "perfect_score",
    title: "Perfect Band 9",
    description: "Achieve a perfect Band 9.0 in any Reading or Listening test",
    category: "score",
    icon: Sparkles,
    color: "text-violet-400 bg-violet-500/10 border-violet-500/20",
    bgGlow: "from-violet-500/20 to-transparent",
    borderGlow: "group-hover:border-violet-500/50",
    unlockedMsg: "Peak academic standards!",
    maxProgress: 1,
    getProgress: (attempts) => attempts.some(att => (att.module === "reading" || att.module === "listening") && att.bandScore >= 9.0) ? 1 : 0,
    checkUnlocked: (attempts) => attempts.some(att => (att.module === "reading" || att.module === "listening") && att.bandScore >= 9.0)
  },
  {
    id: "essay_master",
    title: "Essay Master",
    description: "Complete 3 detailed writing evaluations",
    category: "volume",
    icon: PenTool,
    color: "text-emerald-400 bg-emerald-500/10 border-emerald-500/20",
    bgGlow: "from-emerald-500/20 to-transparent",
    borderGlow: "group-hover:border-emerald-500/50",
    unlockedMsg: "AI Essay insights reviewed!",
    maxProgress: 3,
    getProgress: (attempts) => Math.min(3, attempts.filter(att => att.module === "writing").length),
    checkUnlocked: (attempts) => attempts.filter(att => att.module === "writing").length >= 3
  },
  {
    id: "silver_tongue",
    title: "Silver Tongue",
    description: "Complete 3 live speaking Part 2 examinations",
    category: "volume",
    icon: Mic,
    color: "text-rose-400 bg-rose-500/10 border-rose-500/20",
    bgGlow: "from-rose-500/20 to-transparent",
    borderGlow: "group-hover:border-rose-500/50",
    unlockedMsg: "Part 2 speech master!",
    maxProgress: 3,
    getProgress: (attempts) => Math.min(3, attempts.filter(att => att.module === "speaking").length),
    checkUnlocked: (attempts) => attempts.filter(att => att.module === "speaking").length >= 3
  },
  {
    id: "iron_endurance",
    title: "Iron Endurance",
    description: "Accumulate at least 30 minutes of logged study time",
    category: "volume",
    icon: Clock,
    color: "text-sky-400 bg-sky-500/10 border-sky-500/20",
    bgGlow: "from-sky-500/20 to-transparent",
    borderGlow: "group-hover:border-sky-500/50",
    unlockedMsg: "High stamina preparation!",
    maxProgress: 30,
    getProgress: (_, __, totalSecs) => Math.min(30, Math.floor(totalSecs / 60)),
    checkUnlocked: (_, __, totalSecs) => totalSecs >= 1800
  },
  {
    id: "polymath",
    title: "IELTS Polymath",
    description: "Complete a mock evaluation in all 4 modules",
    category: "comprehensive",
    icon: GraduationCap,
    color: "text-fuchsia-400 bg-fuchsia-500/10 border-fuchsia-500/20",
    bgGlow: "from-fuchsia-500/20 to-transparent",
    borderGlow: "group-hover:border-fuchsia-500/50",
    unlockedMsg: "Comprehensive mastery!",
    maxProgress: 4,
    getProgress: (attempts) => {
      const uniqueModules = new Set(attempts.map(att => att.module));
      return Math.min(4, uniqueModules.size);
    },
    checkUnlocked: (attempts) => {
      const uniqueModules = new Set(attempts.map(att => att.module));
      return ["reading", "listening", "writing", "speaking"].every(m => uniqueModules.has(m as any));
    }
  }
];

// Error handling helper conforming to firebase guidelines
enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
  };
}

function handleFirestoreError(error: unknown, operationType: OperationType, path: string | null) {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid,
      email: auth.currentUser?.email,
      emailVerified: auth.currentUser?.emailVerified,
    },
    operationType,
    path
  };
  console.error("Firestore Error in achievements sync:", JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

// Function to synchronize user profile and calculate earned badges to Firestore
export async function syncUserProfileAndBadges(uid: string, attempts: PerformanceAttempt[]): Promise<string[]> {
  const totalSeconds = attempts.reduce((acc, curr) => acc + curr.timeSpent, 0);
  const { currentStreak } = calculateStreak(attempts);

  // Evaluate which badges are unlocked
  const earnedBadges = BADGES_CONFIG
    .filter(badge => badge.checkUnlocked(attempts, currentStreak, totalSeconds))
    .map(badge => badge.id);

  const user = auth.currentUser;
  if (!user || user.uid !== uid) {
    // Save locally for guest
    localStorage.setItem("ielts_guest_earned_badges", JSON.stringify(earnedBadges));
    return earnedBadges;
  }

  const userDocRef = doc(db, "users", uid);
  const path = `users/${uid}`;

  try {
    const userDocSnap = await getDoc(userDocRef);

    if (userDocSnap.exists()) {
      const userData = userDocSnap.data();
      const currentEarned = userData.earnedBadges || [];

      // Check if there is any difference in earned badges array
      const hasChanges = 
        earnedBadges.length !== currentEarned.length ||
        !earnedBadges.every((b: string) => currentEarned.includes(b));

      if (hasChanges) {
        await setDoc(userDocRef, {
          ...userData,
          earnedBadges,
        });
        console.log("Successfully synced newly earned badges to Firestore:", earnedBadges);
      }
    } else {
      // Create user document if it does not exist
      const newProfile = {
        id: uid,
        username: user.displayName || user.email?.split('@')[0] || "IELTS Learner",
        email: user.email || "",
        createdAt: user.metadata.creationTime || new Date().toISOString(),
        earnedBadges
      };
      await setDoc(userDocRef, newProfile);
      console.log("Created user profile and saved earned badges in Firestore.");
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }

  return earnedBadges;
}
