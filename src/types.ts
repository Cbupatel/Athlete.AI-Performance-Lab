export interface Athlete {
  id: string;
  name: string;
  sport: string;
  team: string;
  age: number;
  gender: 'Male' | 'Female' | 'Other';
  coach: string;
  avatar?: string;
  createdAt: any; // Firebase Timestamp or string
}

export interface FitnessMetrics {
  sprint50m?: number;          // seconds
  run1km?: number;             // seconds
  standingBroadJump?: number;  // meters
  medicineBallThrow?: number;  // meters
  beepTest?: number;           // level / total shuttles
  cooperTest?: number;         // meters
  sitUps?: number;             // reps
  pushUps?: number;            // reps
  pullUps?: number;            // reps
  verticalJump?: number;       // cm
  sitAndReach?: number;        // cm
  height: number;              // cm
  weight: number;              // kg
  bmi?: number;                // calculated
}

export interface AiAnalysis {
  overallFitnessScore: number; // 0 - 100
  speedScore: number;          // 0 - 100
  enduranceScore: number;      // 0 - 100
  strengthScore: number;       // 0 - 100
  powerScore: number;          // 0 - 100
  agilityScore: number;        // 0 - 100
  flexibilityScore: number;    // 0 - 100
  bmiStatus: string;           // Underweight, Normal, Overweight, Obese
  athleteGrade: 'A+' | 'A' | 'B+' | 'B' | 'C' | 'D';
  summary: string;
  strengths: string[];
  weaknesses: string[];
  improvements: { [key: string]: number }; // percentage improvements vs baseline
  trainingPriorities: string[];
  recoveryStrategies: string[];
  weeklyFocus: string[];
  injuryWarnings: string[];
}

export interface TestRecord {
  id: string;
  athleteId: string;
  athleteName: string;
  testDate: string; // YYYY-MM-DD
  metrics: FitnessMetrics;
  aiAnalysis?: AiAnalysis;
  createdAt: any;
}
