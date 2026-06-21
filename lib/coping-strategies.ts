export type CopingMood = "great" | "good" | "okay" | "stressed" | "burned-out";

export type CopingStrategy = {
  title: string;
  timeframe: string;
  description: string;
  steps: string[];
};

export type CopingPlan = {
  mood: CopingMood;
  label: string;
  summary: string;
  supportNote: string;
  strategies: CopingStrategy[];
};

export const copingMoodOptions: Array<{ value: CopingMood; label: string }> = [
  { value: "great", label: "Great" },
  { value: "good", label: "Good" },
  { value: "okay", label: "Okay" },
  { value: "stressed", label: "Stressed" },
  { value: "burned-out", label: "Burned-out" }
];

export const copingPlans: Record<CopingMood, CopingPlan> = {
  great: {
    mood: "great",
    label: "Great",
    summary: "Keep the momentum steady without overloading tomorrow.",
    supportNote: "A good day is useful data. Capture what helped so you can repeat it later.",
    strategies: [
      {
        title: "Lock in the win",
        timeframe: "3 minutes",
        description: "Name what worked today and make it easier to repeat.",
        steps: [
          "Write down one study habit that helped.",
          "Choose one small action to repeat tomorrow.",
          "Stop before you turn momentum into overwork."
        ]
      },
      {
        title: "Prepare one easy start",
        timeframe: "5 minutes",
        description: "Set up the next study session while your energy is high.",
        steps: [
          "Pick the next task you want to start.",
          "Open the material or note you need first.",
          "Leave a short instruction for your future self."
        ]
      },
      {
        title: "Share progress",
        timeframe: "2 minutes",
        description: "Use positive momentum to stay connected.",
        steps: [
          "Send a short update to a classmate, lecturer, or support person.",
          "Mention one thing you completed.",
          "Ask one clear question if you need help."
        ]
      }
    ]
  },
  good: {
    mood: "good",
    label: "Good",
    summary: "Protect your energy and keep your study load realistic.",
    supportNote: "Good energy is easier to keep when breaks and priorities are planned early.",
    strategies: [
      {
        title: "Plan the next block",
        timeframe: "5 minutes",
        description: "Turn a good mood into a simple, realistic plan.",
        steps: [
          "Choose one priority task for the next study block.",
          "Set a 25-minute focus window.",
          "Write the first tiny step before starting."
        ]
      },
      {
        title: "Take a reset break",
        timeframe: "7 minutes",
        description: "Keep your focus fresh before fatigue builds.",
        steps: [
          "Stand up and move away from the screen.",
          "Drink water or stretch your shoulders.",
          "Return only when you can name the next step."
        ]
      },
      {
        title: "Check your workload",
        timeframe: "4 minutes",
        description: "Catch overload before it becomes stress.",
        steps: [
          "Look at today's remaining tasks.",
          "Move one non-urgent task to another day.",
          "Keep one clear finish line for today."
        ]
      }
    ]
  },
  okay: {
    mood: "okay",
    label: "Okay",
    summary: "Use gentle structure to get unstuck without forcing a big push.",
    supportNote: "Feeling neutral or flat still counts as information. Small steps are enough.",
    strategies: [
      {
        title: "Two-minute start",
        timeframe: "2 minutes",
        description: "Lower the pressure by starting with the smallest useful action.",
        steps: [
          "Open one study material.",
          "Read only the heading or first paragraph.",
          "Write one sentence about what the topic is."
        ]
      },
      {
        title: "Ground your attention",
        timeframe: "3 minutes",
        description: "Bring your mind back to the present before choosing a task.",
        steps: [
          "Name five things you can see.",
          "Name three sounds around you.",
          "Take five slow breaths before continuing."
        ]
      },
      {
        title: "Make the task visible",
        timeframe: "5 minutes",
        description: "Reduce mental clutter by writing the next steps outside your head.",
        steps: [
          "List every task that is on your mind.",
          "Circle the one with the nearest deadline.",
          "Break it into one action you can do now."
        ]
      }
    ]
  },
  stressed: {
    mood: "stressed",
    label: "Stressed",
    summary: "Calm the body first, then reduce the task list to one next action.",
    supportNote: "If stress feels unmanageable, contact a trusted person, counselor, or campus support.",
    strategies: [
      {
        title: "Box breathing",
        timeframe: "2 minutes",
        description: "Use a simple breathing rhythm to lower immediate tension.",
        steps: [
          "Inhale for four counts.",
          "Hold for four counts.",
          "Exhale for four counts, then repeat five times."
        ]
      },
      {
        title: "Priority cutdown",
        timeframe: "5 minutes",
        description: "Separate urgent work from everything that can wait.",
        steps: [
          "Write the three tasks creating the most pressure.",
          "Pick the one with the closest deadline or highest impact.",
          "Delay, delegate, or remove one lower-priority task."
        ]
      },
      {
        title: "Ask for a specific help",
        timeframe: "4 minutes",
        description: "Make support easier by asking for one concrete thing.",
        steps: [
          "Choose one person who can help.",
          "Write one sentence naming the problem.",
          "Ask for a specific action, such as feedback, clarification, or time."
        ]
      }
    ]
  },
  "burned-out": {
    mood: "burned-out",
    label: "Burned-out",
    summary: "Focus on recovery, basic needs, and support before pushing harder.",
    supportNote: "If you feel unsafe or might harm yourself, contact emergency services or someone you trust immediately.",
    strategies: [
      {
        title: "Basic needs check",
        timeframe: "10 minutes",
        description: "Stabilize your body before making study decisions.",
        steps: [
          "Drink water and eat something simple if you have not eaten.",
          "Step away from the screen for a few minutes.",
          "Choose rest before attempting another difficult task."
        ]
      },
      {
        title: "Minimum viable task",
        timeframe: "5 minutes",
        description: "Reduce the task until it is small enough to start without crashing.",
        steps: [
          "Pick one task that must be handled today.",
          "Cut it down to the smallest useful version.",
          "Stop after that version is complete."
        ]
      },
      {
        title: "Reach out now",
        timeframe: "3 minutes",
        description: "Bring another person into the loop when you feel depleted.",
        steps: [
          "Message a counselor, lecturer, friend, or family member.",
          "Say you are burned out and need support.",
          "Ask for one practical next step or a check-in."
        ]
      }
    ]
  }
};

export function getCopingPlan(mood?: string | null) {
  if (mood && mood in copingPlans) {
    return copingPlans[mood as CopingMood];
  }

  return copingPlans.okay;
}
