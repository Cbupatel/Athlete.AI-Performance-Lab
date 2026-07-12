import { Athlete, TestRecord } from './types';

export const mockAthletes: Athlete[] = [
  {
    id: 'm1',
    name: 'Marcus V.',
    sport: 'Sprinting',
    team: 'Elite Squad A',
    age: 24,
    gender: 'Male',
    coach: 'Coach Carter',
    avatar: 'https://lh3.googleusercontent.com/aida-public/AB6AXuAlPEUYK9Aiq1hVQ77J5sYYSDybxfBFrvJ4f7QJ0Qq6cVz7DEGrkd5EmScA0kH-ThIEfFfay8hbprYGYji8jWNg3dJNLSoc2L3fl0tvxuf-YUU5F-kZ6lGhf9QZUsnwlqRBffTT4q-82ygSP8U3OU8Qm1yLotdMINflCqabyUibqn9v61TLQpBGHuRclE2s7ml2WvjBC4Do5ucluy-unb9xk8kxK2QLctqEDv-Uv1CRFJ4IhtsgNmsv',
    createdAt: new Date().toISOString()
  },
  {
    id: 's2',
    name: 'Sarah Jenkins',
    sport: 'Triathlon',
    team: 'Elite Squad A',
    age: 26,
    gender: 'Female',
    coach: 'Coach Carter',
    avatar: 'https://lh3.googleusercontent.com/aida-public/AB6AXuDf5AZYRGhlhZZQo_YkHK6WHnCmvSOXpK06CLvwzUzgcKcfa6fTzf2dVyF9DuueqKoX3mhvlepTgBBBA80GrfxiUc_FshWcUUGvokRzILw2jTN3u0dc6XDlmX4oAVkHsE4bI3BGiLrWcH0oGKFHLCYZFkrjBolvNkr6U-ihae0nmBqUZHnDQJU0VA68pZA4Ciy1bFUNFA9mwOZP-dV1N-BGtZB4-WbHZ-4n9pOERWhLwBXr2B6OhzEE',
    createdAt: new Date().toISOString()
  },
  {
    id: 'l3',
    name: 'Leo Rodriguez',
    sport: 'Weightlifting',
    team: 'Power Squad B',
    age: 23,
    gender: 'Male',
    coach: 'Coach Carter',
    avatar: 'https://lh3.googleusercontent.com/aida-public/AB6AXuAW_CVqlQV94cKa5bEHhQzPExOJ4M7xc0knauGGUm6xbFYJZKRkAOKwD9h9_Vj6yuAN2bGJ5KL3wVeHIAec6HHSX7erlwMhW0FLm76pY9WLp--l9UPYt_u-SSJ0Mk8wuYH3BvwtcLHZzyniL-dzNN7vzmwvwRAV2MraVdgUVt3g6moEZlVIDiaGRU_58oVvb168ZRvM3QfsJj0psxS1N4u2DZfnIeZIyeKi8K-XcrQJ0ZK4VI27mB5-',
    createdAt: new Date().toISOString()
  },
  {
    id: 'j4',
    name: 'Jordan Smith',
    sport: 'Basketball',
    team: 'Elite Squad A',
    age: 21,
    gender: 'Male',
    coach: 'Coach Carter',
    avatar: 'https://lh3.googleusercontent.com/aida-public/AB6AXuCL_f_St4KlyAdvn1KFhuJ-BW8q0T2VWg8_9ZVmSt7ggRVAyB3UnNy4OMFRE4WYKWyc7YiCSG-_n5uI8oT9WQ4zGRLxNWFC5syjzSDTzjwJqFayWM8_-Q5-AlEM7r6e4jouvE1OfCyyajQeuKC1V2t2xlxjdD-EY3Jglu-g2gE93z57xuMORIbP1LSOJmOlJMJY2i-np_pAxwfWq781z7HLJ5uEKyFiJ_lW0vJkNB71OIozgILWlHsu',
    createdAt: new Date().toISOString()
  }
];

export const mockTestRecords: TestRecord[] = [
  {
    id: 'tr1',
    athleteId: 'm1',
    athleteName: 'Marcus V.',
    testDate: '2026-07-10',
    metrics: {
      sprint50m: 5.82,
      run1km: 210,
      standingBroadJump: 3.15,
      medicineBallThrow: 14.2,
      beepTest: 13.5,
      cooperTest: 3200,
      sitUps: 68,
      pushUps: 72,
      pullUps: 18,
      verticalJump: 88,
      sitAndReach: 24,
      height: 182,
      weight: 78,
      bmi: 23.5
    },
    aiAnalysis: {
      overallFitnessScore: 96,
      speedScore: 98,
      enduranceScore: 92,
      strengthScore: 95,
      powerScore: 97,
      agilityScore: 94,
      flexibilityScore: 78,
      bmiStatus: 'Normal',
      athleteGrade: 'A+',
      summary: 'Marcus is displaying elite acceleration and explosive lower-body power. His vertical jump and standing broad jump are in the 99th percentile for collegiate athletes. Endurance is strong but has minor capacity for aerobic efficiency growth. Flexibility remains his primary limiting factor.',
      strengths: ['Sprinting Acceleration', 'Vertical Jump Power', 'Upper Body Strength'],
      weaknesses: ['Lower back and hamstring flexibility', 'Aerobic threshold pacing'],
      improvements: {
        'sprint50m': 4.2,
        'verticalJump': 5.5
      },
      trainingPriorities: ['Daily dynamic and static hamstring stretches', 'Olympic clean progressions', 'Low-intensity recovery runs'],
      recoveryStrategies: ['Myofascial release (foam rolling) 15m post-workout', 'Contrast bath therapy after intensive sprint blocks'],
      weeklyFocus: ['3x sit-and-reach static stretches', '2x power acceleration drills'],
      injuryWarnings: ['Extreme explosive power (88cm jump) coupled with below average flexibility (24cm) poses high risk for hamstring or patellar tendon strain. Recommend immediate flexibility protocol.']
    },
    createdAt: new Date().toISOString()
  },
  {
    id: 'tr2',
    athleteId: 's2',
    athleteName: 'Sarah Jenkins',
    testDate: '2026-07-11',
    metrics: {
      sprint50m: 7.15,
      run1km: 185,
      standingBroadJump: 2.22,
      medicineBallThrow: 8.5,
      beepTest: 14.8,
      cooperTest: 3450,
      sitUps: 75,
      pushUps: 48,
      pullUps: 12,
      verticalJump: 54,
      sitAndReach: 38,
      height: 168,
      weight: 56,
      bmi: 19.8
    },
    aiAnalysis: {
      overallFitnessScore: 92,
      speedScore: 82,
      enduranceScore: 99,
      strengthScore: 84,
      powerScore: 81,
      agilityScore: 88,
      flexibilityScore: 94,
      bmiStatus: 'Normal',
      athleteGrade: 'A',
      summary: 'Sarah exhibits world-class aerobic endurance and flexibility. Her beep test of 14.8 is in the outstanding category. Sprint speed is respectable, while explosive raw power represents her main opportunity for overall athletic balance.',
      strengths: ['VO2 Max / Aerobic Capacity', 'Dynamic Flexibility', 'High lactic acid clearance rate'],
      weaknesses: ['Explosive lower body power', 'Medicine ball raw throw distance'],
      improvements: {
        'run1km': 3.1,
        'beepTest': 2.8
      },
      trainingPriorities: ['Plyometric jump training to enhance power output', 'Heavy lifting days focusing on squats and deadlifts'],
      recoveryStrategies: ['Sleep hygiene (target 8.5h+ during peak volume)', 'Compression garment usage for lower-body recovery'],
      weeklyFocus: ['2x lower body power sessions', '3x lactate clearance runs'],
      injuryWarnings: ['No high-risk warnings. Safe movement patterns and excellent hamstring flexibility (38cm) shield knees from injury.']
    },
    createdAt: new Date().toISOString()
  },
  {
    id: 'tr3',
    athleteId: 'l3',
    athleteName: 'Leo Rodriguez',
    testDate: '2026-07-09',
    metrics: {
      sprint50m: 6.95,
      run1km: 260,
      standingBroadJump: 2.78,
      medicineBallThrow: 16.5,
      beepTest: 9.2,
      cooperTest: 2600,
      sitUps: 82,
      pushUps: 90,
      pullUps: 24,
      verticalJump: 68,
      sitAndReach: 18,
      height: 175,
      weight: 89,
      bmi: 29.1
    },
    aiAnalysis: {
      overallFitnessScore: 81,
      speedScore: 78,
      enduranceScore: 70,
      strengthScore: 98,
      powerScore: 92,
      agilityScore: 74,
      flexibilityScore: 65,
      bmiStatus: 'Overweight',
      athleteGrade: 'B+',
      summary: 'Leo displays phenomenal upper and lower body strength. His push-ups and squat scores are unmatched. However, his BMI places him in the overweight category (high lean muscle mass), and his cardiovascular endurance scores are below optimal levels.',
      strengths: ['Absolute upper-body strength', 'Medicine ball explosive power', 'Repetition endurance'],
      weaknesses: ['Aerobic capacity', 'Joint mobility', 'Weight management'],
      improvements: {
        'pushUps': 12.5,
        'medicineBallThrow': 8.2
      },
      trainingPriorities: ['Zone 2 cardiovascular base training', 'Shoulder and hip mobility circuits', 'Body fat recomposition nutrition'],
      recoveryStrategies: ['Hydration tracking (3.5L daily minimum)', 'Active mobility sessions on off-days'],
      weeklyFocus: ['3x 40-min low-intensity steady-state cardio', '2x mobility drills'],
      injuryWarnings: ['High body weight (89kg) and limited ankle/hip mobility (sit and reach 18cm) present elevated risk for lower back and ankle compression injuries during high-impact landings.']
    },
    createdAt: new Date().toISOString()
  },
  {
    id: 'tr4',
    athleteId: 'j4',
    athleteName: 'Jordan Smith',
    testDate: '2026-07-08',
    metrics: {
      sprint50m: 6.28,
      run1km: 220,
      standingBroadJump: 2.95,
      medicineBallThrow: 11.2,
      beepTest: 11.4,
      cooperTest: 2900,
      sitUps: 60,
      pushUps: 50,
      pullUps: 14,
      verticalJump: 76,
      sitAndReach: 28,
      height: 195,
      weight: 92,
      bmi: 24.2
    },
    aiAnalysis: {
      overallFitnessScore: 84,
      speedScore: 88,
      enduranceScore: 81,
      strengthScore: 79,
      powerScore: 87,
      agilityScore: 85,
      flexibilityScore: 82,
      bmiStatus: 'Normal',
      athleteGrade: 'B+',
      summary: 'Jordan is a tall, highly agile basketball athlete. He has very quick reflexes and sprint acceleration for his height. Lower-body explosive power is strong, with reasonable core strength that can be further developed.',
      strengths: ['Agility & Sprint Speed', 'Vertical jump extension', 'Endurance depth'],
      weaknesses: ['Core isometric hold times', 'Upper-body pulling strength'],
      improvements: {
        'verticalJump': 2.7,
        'sprint50m': 1.8
      },
      trainingPriorities: ['Core stabilization (planks, deadbugs)', 'Upper body strength (weighted pull-ups)', 'Lateral speed drills'],
      recoveryStrategies: ['Contrast shower routines', 'Myofascial release for calves and glutes'],
      weeklyFocus: ['3x core strengthening protocols', '2x court-specific agility sprints'],
      injuryWarnings: ['Taller frames are highly susceptible to knee and ankle valgus collapsing during fatigue states. Focus heavily on knee-tracking stabilizers.']
    },
    createdAt: new Date().toISOString()
  }
];
