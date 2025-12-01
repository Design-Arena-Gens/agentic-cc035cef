"use client";

import { ChangeEvent, FormEvent, useMemo, useState, useEffect } from "react";

type Day =
  | "Monday"
  | "Tuesday"
  | "Wednesday"
  | "Thursday"
  | "Friday"
  | "Saturday"
  | "Sunday";

type WorkoutType = "Strength" | "Conditioning" | "Mobility" | "Recovery";
type Intensity = "Low" | "Moderate" | "High";

type ScheduledWorkout = {
  id: string;
  title: string;
  day: Day;
  startTime: string; // HH:mm
  duration: number; // minutes
  type: WorkoutType;
  focus: string;
  intensity: Intensity;
  notes?: string;
  isTemplate?: boolean;
};

type GoalKey = "build-muscle" | "fat-loss" | "athletic";

type PlannerState = {
  custom: Record<GoalKey, ScheduledWorkout[]>;
  completed: string[];
};

type FormState = {
  title: string;
  day: Day;
  startTime: string;
  duration: number;
  type: WorkoutType;
  focus: string;
  intensity: Intensity;
  notes: string;
};

const LOCAL_STORAGE_KEY = "gym-planner-state-v1";

const daysOfWeek: Day[] = [
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
  "Sunday",
];

const dayIndex: Record<Day, number> = {
  Monday: 0,
  Tuesday: 1,
  Wednesday: 2,
  Thursday: 3,
  Friday: 4,
  Saturday: 5,
  Sunday: 6,
};

const workoutTypeColors: Record<WorkoutType, string> = {
  Strength: "from-amber-500/90 to-orange-600/90",
  Conditioning: "from-cyan-500/90 to-sky-600/90",
  Mobility: "from-emerald-500/90 to-emerald-600/90",
  Recovery: "from-purple-400/90 to-fuchsia-600/90",
};

const intensityLabel: Record<Intensity, string> = {
  Low: "Low impact",
  Moderate: "Moderate load",
  High: "High intensity",
};

const goalTemplates: Record<GoalKey, {
  title: string;
  description: string;
  focusPoints: string[];
  recovery: string;
  workouts: ScheduledWorkout[];
  tips: string[];
}> = {
  "build-muscle": {
    title: "Lean Mass Builder",
    description:
      "Periodized push / pull / legs split with strategic conditioning and mobility to keep joints healthy.",
    focusPoints: [
      "Progressive overload on compound lifts",
      "Dialed-in protein and hydration",
      "7-8 hours of sleep for recovery",
    ],
    recovery: "2 active recovery touch-points to prevent overload.",
    tips: [
      "Track your top sets weekly and add load or reps when technique stays solid.",
      "Fuel 90 minutes before training with a balanced carb + protein snack.",
      "Log perceived exertion to manage fatigue across the week.",
    ],
    workouts: [
      {
        id: "template-build-muscle-1",
        title: "Upper Push Power",
        day: "Monday",
        startTime: "06:30",
        duration: 75,
        type: "Strength",
        focus: "Upper Body",
        intensity: "High",
        notes: "Bench, incline dumbbell press, overhead press, triceps density block.",
        isTemplate: true,
      },
      {
        id: "template-build-muscle-2",
        title: "Lower Body Strength",
        day: "Tuesday",
        startTime: "18:00",
        duration: 80,
        type: "Strength",
        focus: "Lower Body",
        intensity: "High",
        notes: "Back squats, Romanian deadlifts, split squats, heavy sled pushes.",
        isTemplate: true,
      },
      {
        id: "template-build-muscle-3",
        title: "Engine Builder Conditioning",
        day: "Wednesday",
        startTime: "07:00",
        duration: 45,
        type: "Conditioning",
        focus: "Aerobic Capacity",
        intensity: "Moderate",
        notes: "Assault bike intervals, rower pacing work, core finisher.",
        isTemplate: true,
      },
      {
        id: "template-build-muscle-4",
        title: "Upper Pull Hypertrophy",
        day: "Thursday",
        startTime: "06:30",
        duration: 75,
        type: "Strength",
        focus: "Upper Body",
        intensity: "High",
        notes: "Weighted pull-ups, chest-supported rows, rear delt clusters, biceps density.",
        isTemplate: true,
      },
      {
        id: "template-build-muscle-5",
        title: "Lower Body Volume",
        day: "Friday",
        startTime: "17:30",
        duration: 70,
        type: "Strength",
        focus: "Lower Body",
        intensity: "Moderate",
        notes: "Front squats, hack squats, hamstring curls, glute accessories, calf finish.",
        isTemplate: true,
      },
      {
        id: "template-build-muscle-6",
        title: "Mobility + Restorative Flow",
        day: "Sunday",
        startTime: "09:00",
        duration: 40,
        type: "Mobility",
        focus: "Recovery",
        intensity: "Low",
        notes: "Full-body mobility flow, breathing drills, light sled drag walkthrough.",
        isTemplate: true,
      },
    ],
  },
  "fat-loss": {
    title: "Athletic Fat Loss Accelerator",
    description:
      "Metabolic conditioning and total-body strength blocks to drive caloric burn while keeping muscle.",
    focusPoints: [
      "Prioritize consistent daily movement",
      "High-protein meals anchored around training",
      "Sleep and stress management to keep hormones balanced",
    ],
    recovery: "Active recovery Thursday to calm the nervous system.",
    tips: [
      "Keep sessions fast-paced but technically sharp to avoid junk volume.",
      "Hydrate throughout the day to maintain output on conditioning days.",
      "Stack easy walks post-meals for bonus energy expenditure.",
    ],
    workouts: [
      {
        id: "template-fat-loss-1",
        title: "Total-Body Strength Circuit",
        day: "Monday",
        startTime: "07:00",
        duration: 60,
        type: "Strength",
        focus: "Full Body",
        intensity: "Moderate",
        notes: "Circuit of compound lifts + loaded carries to elevate heart rate.",
        isTemplate: true,
      },
      {
        id: "template-fat-loss-2",
        title: "Interval Conditioning",
        day: "Tuesday",
        startTime: "18:30",
        duration: 45,
        type: "Conditioning",
        focus: "High Intensity",
        intensity: "High",
        notes: "Bike/row interval ladder, med-ball slams, ski erg repeats.",
        isTemplate: true,
      },
      {
        id: "template-fat-loss-3",
        title: "Lower Body Lift + Core",
        day: "Wednesday",
        startTime: "06:45",
        duration: 55,
        type: "Strength",
        focus: "Lower Body",
        intensity: "Moderate",
        notes: "Trap-bar deadlifts, lunges, kettlebell swings, core density work.",
        isTemplate: true,
      },
      {
        id: "template-fat-loss-4",
        title: "Parasympathetic Recovery Walk",
        day: "Thursday",
        startTime: "19:00",
        duration: 35,
        type: "Recovery",
        focus: "Recovery",
        intensity: "Low",
        notes: "Zone 2 walk with nasal breathing emphasis.",
        isTemplate: true,
      },
      {
        id: "template-fat-loss-5",
        title: "Hybrid Conditioning",
        day: "Saturday",
        startTime: "10:00",
        duration: 60,
        type: "Conditioning",
        focus: "Full Body",
        intensity: "High",
        notes: "EMOM stations, sled pushes, battle rope finish, mobility cool-down.",
        isTemplate: true,
      },
    ],
  },
  athletic: {
    title: "Power & Performance Engine",
    description:
      "Explosive work, unilateral strength, and tissue prep for athletes who need year-round durability.",
    focusPoints: [
      "Triple-extension power and rate-of-force development",
      "Rotational core strength for transfer to sport",
      "Tissue resilience via mobility and isometric work",
    ],
    recovery: "Dedicated mobility primer Friday keeps hips and shoulders moving.",
    tips: [
      "Prioritize quality over quantity on power work—stop sets when speed drops.",
      "Bookend field sessions with activation and cooldown routines.",
      "Track jump heights or sprint splits to monitor readiness.",
    ],
    workouts: [
      {
        id: "template-athletic-1",
        title: "Field Speed + Acceleration",
        day: "Monday",
        startTime: "17:00",
        duration: 65,
        type: "Conditioning",
        focus: "Speed & Agility",
        intensity: "High",
        notes: "Resisted sprints, flying 30s, agility change of direction ladder.",
        isTemplate: true,
      },
      {
        id: "template-athletic-2",
        title: "Strength + Power",
        day: "Tuesday",
        startTime: "06:30",
        duration: 70,
        type: "Strength",
        focus: "Total Strength",
        intensity: "High",
        notes: "Trap-bar jumps, heavy squats, contrast sets, isometric holds.",
        isTemplate: true,
      },
      {
        id: "template-athletic-3",
        title: "Tempo Runs + Aerobic Base",
        day: "Wednesday",
        startTime: "18:00",
        duration: 50,
        type: "Conditioning",
        focus: "Aerobic Base",
        intensity: "Moderate",
        notes: "Tempo intervals, sled drag recovery blocks, diaphragmatic breathing.",
        isTemplate: true,
      },
      {
        id: "template-athletic-4",
        title: "Rotational Strength & Core",
        day: "Thursday",
        startTime: "07:00",
        duration: 55,
        type: "Strength",
        focus: "Core & Rotation",
        intensity: "Moderate",
        notes: "Landmine rotations, Pallof press work, anti-rotation carries, neck stability.",
        isTemplate: true,
      },
      {
        id: "template-athletic-5",
        title: "Mobility Primer + Soft Tissue",
        day: "Friday",
        startTime: "09:00",
        duration: 40,
        type: "Mobility",
        focus: "Recovery",
        intensity: "Low",
        notes: "Capsule openers, PNF stretching, long-duration isometrics, foam roll.",
        isTemplate: true,
      },
      {
        id: "template-athletic-6",
        title: "Game Simulation",
        day: "Saturday",
        startTime: "11:00",
        duration: 70,
        type: "Conditioning",
        focus: "Sport Specific",
        intensity: "High",
        notes: "Small-sided games, reactive drills, competitive finisher.",
        isTemplate: true,
      },
    ],
  },
};

const defaultPlannerState: PlannerState = {
  custom: {
    "build-muscle": [],
    "fat-loss": [],
    athletic: [],
  },
  completed: [],
};

const timeOptions = Array.from({ length: (22 - 5) * 2 + 1 }, (_, i) => {
  const totalMinutes = 5 * 60 + i * 30;
  const hours = Math.floor(totalMinutes / 60)
    .toString()
    .padStart(2, "0");
  const minutes = (totalMinutes % 60).toString().padStart(2, "0");
  return `${hours}:${minutes}`;
});

const durationOptions = [30, 45, 60, 75, 90, 105];

const focusOptions = [
  "Full Body",
  "Upper Body",
  "Lower Body",
  "Aerobic Capacity",
  "Speed & Agility",
  "Core & Rotation",
  "Mobility",
  "Recovery",
];

const intensityOptions: Intensity[] = ["Low", "Moderate", "High"];

function minutesBetween(time: string) {
  const [hours, minutes] = time.split(":").map(Number);
  return hours * 60 + minutes;
}

function buildGlobalId(goal: GoalKey, workoutId: string) {
  return `${goal}::${workoutId}`;
}

export default function Home() {
  const [goal, setGoal] = useState<GoalKey>("build-muscle");
  const [plannerState, setPlannerState] = useState<PlannerState>(
    defaultPlannerState,
  );
  const [formState, setFormState] = useState<FormState>({
    title: "Custom Session",
    day: "Monday",
    startTime: "06:00",
    duration: 60,
    type: "Strength",
    focus: "Full Body",
    intensity: "Moderate",
    notes: "",
  });

  useEffect(() => {
    if (typeof window === "undefined") return;
    try {
      const saved = window.localStorage.getItem(LOCAL_STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved) as PlannerState;
        // eslint-disable-next-line react-hooks/set-state-in-effect -- Hydrate from localStorage once on mount
        setPlannerState({
          custom: {
            "build-muscle": parsed.custom?.["build-muscle"] ?? [],
            "fat-loss": parsed.custom?.["fat-loss"] ?? [],
            athletic: parsed.custom?.athletic ?? [],
          },
          completed: Array.isArray(parsed.completed) ? parsed.completed : [],
        });
      }
    } catch (error) {
      console.warn("Failed to load planner state", error);
    }
  }, []);

  useEffect(() => {
    if (typeof window === "undefined") return;
    window.localStorage.setItem(
      LOCAL_STORAGE_KEY,
      JSON.stringify(plannerState),
    );
  }, [plannerState]);

  const template = goalTemplates[goal];
  const customWorkouts = useMemo(
    () => plannerState.custom[goal] ?? [],
    [plannerState.custom, goal],
  );

  const combinedWorkouts = useMemo(() => {
    return [...template.workouts, ...customWorkouts].sort((a, b) => {
      const dayDiff = dayIndex[a.day] - dayIndex[b.day];
      if (dayDiff !== 0) return dayDiff;
      return minutesBetween(a.startTime) - minutesBetween(b.startTime);
    });
  }, [template.workouts, customWorkouts]);

  const completionSet = useMemo(
    () => new Set(plannerState.completed),
    [plannerState.completed],
  );

  const stats = useMemo(() => {
    const byType: Record<WorkoutType, number> = {
      Strength: 0,
      Conditioning: 0,
      Mobility: 0,
      Recovery: 0,
    };
    const byIntensity: Record<Intensity, number> = {
      Low: 0,
      Moderate: 0,
      High: 0,
    };
    const focusCounter: Record<string, number> = {};
    let totalMinutes = 0;

    combinedWorkouts.forEach((workout) => {
      totalMinutes += workout.duration;
      byType[workout.type] += workout.duration;
      byIntensity[workout.intensity] += workout.duration;
      focusCounter[workout.focus] = (focusCounter[workout.focus] ?? 0) + 1;
    });

    const completedCount = combinedWorkouts.filter((workout) =>
      completionSet.has(buildGlobalId(goal, workout.id)),
    ).length;

    const totalSessions = combinedWorkouts.length;

    return {
      totalMinutes,
      byType,
      byIntensity,
      focusCounter,
      totalSessions,
      completedCount,
      completionRate: totalSessions
        ? Math.round((completedCount / totalSessions) * 100)
        : 0,
    };
  }, [combinedWorkouts, completionSet, goal]);

  const orderedWithWeekRoll = useMemo(() => {
    const now = new Date();
    const todayIndex = (now.getDay() + 6) % 7; // convert Sunday=0 to Monday=0
    const nowMinutes = now.getHours() * 60 + now.getMinutes();
    const anchor = todayIndex * 1440 + nowMinutes;

    return combinedWorkouts
      .map((workout) => {
        const base = dayIndex[workout.day] * 1440 + minutesBetween(workout.startTime);
        const absolute = base >= anchor ? base : base + 7 * 1440;
        return { workout, absolute };
      })
      .sort((a, b) => a.absolute - b.absolute);
  }, [combinedWorkouts]);

  const upcoming = orderedWithWeekRoll.slice(0, 3).map((entry) => entry.workout);

  const handleGoalChange = (nextGoal: GoalKey) => {
    setGoal(nextGoal);
  };

  const handleFormChange = (
    event: ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>,
  ) => {
    const { name, value } = event.target;

    setFormState((prev) => {
      if (name === "duration") {
        return { ...prev, duration: Number(value) };
      }
      if (name === "day") {
        return { ...prev, day: value as Day };
      }
      if (name === "type") {
        return { ...prev, type: value as WorkoutType };
      }
      if (name === "intensity") {
        return { ...prev, intensity: value as Intensity };
      }
      return { ...prev, [name]: value };
    });
  };

  const handleAddWorkout = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const newWorkout: ScheduledWorkout = {
      id: `custom-${Date.now()}`,
      title: formState.title.trim() || "Custom Session",
      day: formState.day,
      startTime: formState.startTime,
      duration: formState.duration,
      type: formState.type,
      focus: formState.focus,
      intensity: formState.intensity,
      notes: formState.notes.trim(),
    };

    setPlannerState((prev) => ({
      ...prev,
      custom: {
        ...prev.custom,
        [goal]: [...(prev.custom[goal] ?? []), newWorkout],
      },
    }));

    setFormState((prev) => ({
      ...prev,
      title: "Custom Session",
      notes: "",
    }));
  };

  const handleRemoveWorkout = (workoutId: string) => {
    setPlannerState((prev) => ({
      ...prev,
      custom: {
        ...prev.custom,
        [goal]: (prev.custom[goal] ?? []).filter(
          (workout) => workout.id !== workoutId,
        ),
      },
      completed: prev.completed.filter(
        (id) => id !== buildGlobalId(goal, workoutId),
      ),
    }));
  };

  const toggleCompletion = (workoutId: string) => {
    setPlannerState((prev) => {
      const globalId = buildGlobalId(goal, workoutId);
      const nextCompleted = new Set(prev.completed);
      if (nextCompleted.has(globalId)) {
        nextCompleted.delete(globalId);
      } else {
        nextCompleted.add(globalId);
      }
      return {
        ...prev,
        completed: Array.from(nextCompleted),
      };
    });
  };

  const handleResetGoal = () => {
    setPlannerState((prev) => ({
      ...prev,
      custom: {
        ...prev.custom,
        [goal]: [],
      },
      completed: prev.completed.filter((id) => !id.startsWith(`${goal}::`)),
    }));
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-800 text-zinc-50">
      <div className="mx-auto flex w-full max-w-6xl flex-col gap-8 px-6 py-12 lg:px-12">
        <header className="rounded-3xl border border-white/10 bg-white/5 p-8 shadow-xl shadow-black/20 backdrop-blur">
          <div className="flex flex-wrap items-center justify-between gap-6">
            <div>
              <p className="text-sm uppercase tracking-[0.4em] text-emerald-300/80">
                Gym Planning Suite
              </p>
              <h1 className="mt-3 text-3xl font-semibold text-white md:text-4xl">
                Build a gym schedule you can actually stick to
              </h1>
              <p className="mt-4 max-w-2xl text-base text-zinc-300">
                Pick your focus, stack strategic sessions, and track compliance week to week.
                The planner blends structured programming with space for your own custom work.
              </p>
            </div>
            <div className="flex flex-col gap-3 rounded-2xl border border-emerald-400/20 bg-emerald-500/10 p-5 text-sm">
              <span className="text-emerald-200">Week readiness</span>
              <span className="text-2xl font-semibold text-white">
                {stats.completionRate}%
              </span>
              <p className="text-xs text-emerald-100/80">
                {stats.completedCount} / {stats.totalSessions} sessions logged
              </p>
              <button
                type="button"
                onClick={handleResetGoal}
                className="rounded-xl border border-white/10 bg-white/10 px-3 py-2 text-xs font-semibold text-white transition hover:bg-white/20"
              >
                Reset custom sessions
              </button>
            </div>
          </div>
        </header>

        <section className="grid gap-8 lg:grid-cols-[2fr,1fr]">
          <div className="flex flex-col gap-8">
            <div className="rounded-3xl border border-white/10 bg-white/5 p-6 shadow-lg shadow-black/10 backdrop-blur">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <p className="text-sm uppercase tracking-[0.3em] text-cyan-200/80">
                    Training focus
                  </p>
                  <h2 className="mt-2 text-2xl font-semibold text-white">
                    Choose the engine you want to build
                  </h2>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => handleGoalChange("build-muscle")}
                    className={`rounded-full px-4 py-2 text-sm font-semibold transition ${goal === "build-muscle" ? "bg-emerald-400/90 text-emerald-950" : "bg-white/10 text-white/80 hover:bg-white/20"}`}
                  >
                    Muscle Builder
                  </button>
                  <button
                    type="button"
                    onClick={() => handleGoalChange("fat-loss")}
                    className={`rounded-full px-4 py-2 text-sm font-semibold transition ${goal === "fat-loss" ? "bg-rose-400/90 text-rose-950" : "bg-white/10 text-white/80 hover:bg-white/20"}`}
                  >
                    Fat Loss
                  </button>
                  <button
                    type="button"
                    onClick={() => handleGoalChange("athletic")}
                    className={`rounded-full px-4 py-2 text-sm font-semibold transition ${goal === "athletic" ? "bg-sky-400/90 text-sky-950" : "bg-white/10 text-white/80 hover:bg-white/20"}`}
                  >
                    Athletic Power
                  </button>
                </div>
              </div>
              <div className="mt-6 grid gap-6 md:grid-cols-2">
                <div className="rounded-2xl border border-white/10 bg-slate-950/40 p-5">
                  <h3 className="text-lg font-semibold text-white">{template.title}</h3>
                  <p className="mt-2 text-sm text-zinc-300">{template.description}</p>
                  <ul className="mt-4 space-y-2 text-sm text-zinc-200/90">
                    {template.focusPoints.map((point) => (
                      <li key={point} className="flex items-start gap-2">
                        <span className="mt-1 h-2 w-2 rounded-full bg-emerald-300" aria-hidden />
                        <span>{point}</span>
                      </li>
                    ))}
                  </ul>
                  <p className="mt-5 rounded-xl border border-emerald-400/20 bg-emerald-500/10 px-4 py-3 text-xs text-emerald-100/80">
                    {template.recovery}
                  </p>
                </div>
                <div className="rounded-2xl border border-white/10 bg-slate-950/40 p-5">
                  <h3 className="text-lg font-semibold text-white">Add your own sessions</h3>
                  <p className="mt-2 text-sm text-zinc-300">
                    Layer custom work on top of the base template. Sessions stick to this goal and are saved locally.
                  </p>
                  <form className="mt-5 space-y-3" onSubmit={handleAddWorkout}>
                    <div className="grid grid-cols-2 gap-3">
                      <label className="text-xs uppercase tracking-wide text-zinc-400">
                        Title
                        <input
                          name="title"
                          value={formState.title}
                          onChange={handleFormChange}
                          className="mt-1 w-full rounded-xl border border-white/10 bg-white/10 px-3 py-2 text-sm text-white placeholder:text-white/60 focus:border-emerald-400 focus:outline-none"
                          placeholder="Session name"
                          required
                        />
                      </label>
                      <label className="text-xs uppercase tracking-wide text-zinc-400">
                        Day
                        <select
                          name="day"
                          value={formState.day}
                          onChange={handleFormChange}
                          className="mt-1 w-full rounded-xl border border-white/10 bg-white/10 px-3 py-2 text-sm text-white focus:border-emerald-400 focus:outline-none"
                        >
                          {daysOfWeek.map((day) => (
                            <option key={day} value={day} className="text-slate-900">
                              {day}
                            </option>
                          ))}
                        </select>
                      </label>
                    </div>
                    <div className="grid grid-cols-3 gap-3">
                      <label className="text-xs uppercase tracking-wide text-zinc-400">
                        Start
                        <select
                          name="startTime"
                          value={formState.startTime}
                          onChange={handleFormChange}
                          className="mt-1 w-full rounded-xl border border-white/10 bg-white/10 px-3 py-2 text-sm text-white focus:border-emerald-400 focus:outline-none"
                        >
                          {timeOptions.map((time) => (
                            <option key={time} value={time} className="text-slate-900">
                              {time}
                            </option>
                          ))}
                        </select>
                      </label>
                      <label className="text-xs uppercase tracking-wide text-zinc-400">
                        Duration
                        <select
                          name="duration"
                          value={formState.duration}
                          onChange={handleFormChange}
                          className="mt-1 w-full rounded-xl border border-white/10 bg-white/10 px-3 py-2 text-sm text-white focus:border-emerald-400 focus:outline-none"
                        >
                          {durationOptions.map((duration) => (
                            <option key={duration} value={duration} className="text-slate-900">
                              {duration} min
                            </option>
                          ))}
                        </select>
                      </label>
                      <label className="text-xs uppercase tracking-wide text-zinc-400">
                        Intensity
                        <select
                          name="intensity"
                          value={formState.intensity}
                          onChange={handleFormChange}
                          className="mt-1 w-full rounded-xl border border-white/10 bg-white/10 px-3 py-2 text-sm text-white focus:border-emerald-400 focus:outline-none"
                        >
                          {intensityOptions.map((intensity) => (
                            <option key={intensity} value={intensity} className="text-slate-900">
                              {intensity}
                            </option>
                          ))}
                        </select>
                      </label>
                    </div>
                    <div className="grid grid-cols-2 gap-3">
                      <label className="text-xs uppercase tracking-wide text-zinc-400">
                        Type
                        <select
                          name="type"
                          value={formState.type}
                          onChange={handleFormChange}
                          className="mt-1 w-full rounded-xl border border-white/10 bg-white/10 px-3 py-2 text-sm text-white focus:border-emerald-400 focus:outline-none"
                        >
                          {(Object.keys(workoutTypeColors) as WorkoutType[]).map((type) => (
                            <option key={type} value={type} className="text-slate-900">
                              {type}
                            </option>
                          ))}
                        </select>
                      </label>
                      <label className="text-xs uppercase tracking-wide text-zinc-400">
                        Focus
                        <select
                          name="focus"
                          value={formState.focus}
                          onChange={handleFormChange}
                          className="mt-1 w-full rounded-xl border border-white/10 bg-white/10 px-3 py-2 text-sm text-white focus:border-emerald-400 focus:outline-none"
                        >
                          {focusOptions.map((focus) => (
                            <option key={focus} value={focus} className="text-slate-900">
                              {focus}
                            </option>
                          ))}
                        </select>
                      </label>
                    </div>
                    <label className="text-xs uppercase tracking-wide text-zinc-400">
                      Notes
                      <textarea
                        name="notes"
                        value={formState.notes}
                        onChange={handleFormChange}
                        className="mt-1 h-20 w-full rounded-xl border border-white/10 bg-white/10 px-3 py-2 text-sm text-white placeholder:text-white/60 focus:border-emerald-400 focus:outline-none"
                        placeholder="Session specifics, targets, or reminders"
                      />
                    </label>
                    <button
                      type="submit"
                      className="w-full rounded-xl bg-emerald-400 px-4 py-2 text-sm font-semibold text-emerald-950 transition hover:bg-emerald-300"
                    >
                      Add session to plan
                    </button>
                  </form>
                </div>
              </div>
            </div>

            <div className="rounded-3xl border border-white/10 bg-white/5 p-6 shadow-lg shadow-black/10 backdrop-blur">
              <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
                <div>
                  <p className="text-sm uppercase tracking-[0.3em] text-amber-200/80">
                    Weekly map
                  </p>
                  <h2 className="mt-1 text-2xl font-semibold text-white">
                    Structured sessions for your current goal
                  </h2>
                </div>
                <div className="text-right text-xs text-zinc-300">
                  <p>Total volume: {stats.totalMinutes} min</p>
                  <p>
                    Strength / Conditioning: {stats.byType.Strength} / {stats.byType.Conditioning} min
                  </p>
                </div>
              </div>

              <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
                {daysOfWeek.map((day) => {
                  const dayWorkouts = combinedWorkouts.filter(
                    (workout) => workout.day === day,
                  );
                  return (
                    <div
                      key={day}
                      className="flex flex-col gap-3 rounded-2xl border border-white/10 bg-slate-950/40 p-4"
                    >
                      <div className="flex items-center justify-between">
                        <h3 className="text-lg font-semibold text-white">{day}</h3>
                        <span className="text-xs text-zinc-400">
                          {dayWorkouts.length ? `${dayWorkouts.length} sessions` : "Rest"}
                        </span>
                      </div>
                      {dayWorkouts.length === 0 ? (
                        <p className="rounded-xl border border-dashed border-white/10 bg-white/5 px-3 py-6 text-center text-sm text-zinc-400">
                          No sessions yet. Layer a custom workout.
                        </p>
                      ) : (
                        dayWorkouts.map((workout) => {
                          const globalId = buildGlobalId(goal, workout.id);
                          const completed = completionSet.has(globalId);
                          return (
                            <div
                              key={workout.id}
                              className={`relative overflow-hidden rounded-2xl border border-white/10 bg-gradient-to-br ${workoutTypeColors[workout.type]} p-[1px]`}
                            >
                              <div
                                className={`flex h-full flex-col gap-3 rounded-[14px] bg-slate-950/80 px-4 py-3 transition ${completed ? "opacity-70" : "opacity-100"}`}
                              >
                                <div className="flex items-start justify-between gap-3">
                                  <div>
                                    <p className="text-xs uppercase tracking-widest text-white/70">
                                      {workout.type}
                                    </p>
                                    <h4 className="text-base font-semibold text-white">
                                      {workout.title}
                                    </h4>
                                  </div>
                                  <button
                                    type="button"
                                    onClick={() => toggleCompletion(workout.id)}
                                    className={`h-8 w-8 rounded-full border border-white/20 text-xs font-semibold transition ${
                                      completed
                                        ? "bg-emerald-400 text-emerald-950"
                                        : "bg-white/10 text-white/80 hover:bg-white/20"
                                    }`}
                                    aria-label={
                                      completed
                                        ? "Mark session as incomplete"
                                        : "Mark session as complete"
                                    }
                                  >
                                    ✓
                                  </button>
                                </div>
                                <div className="flex items-center justify-between text-xs text-zinc-200/90">
                                  <span>{workout.startTime}</span>
                                  <span>{workout.duration} min</span>
                                </div>
                                <div className="text-sm text-zinc-100/90">
                                  <p className="font-medium">{workout.focus}</p>
                                  <p className="text-xs text-zinc-300">
                                    {intensityLabel[workout.intensity]}
                                  </p>
                                </div>
                                {workout.notes ? (
                                  <p className="rounded-xl border border-white/10 bg-white/5 p-3 text-xs text-zinc-200/90">
                                    {workout.notes}
                                  </p>
                                ) : null}
                                <div className="flex items-center justify-between text-[11px] text-white/70">
                                  <span>
                                    {workout.isTemplate ? "Coach template" : "Custom"}
                                  </span>
                                  {!workout.isTemplate ? (
                                    <button
                                      type="button"
                                      onClick={() => handleRemoveWorkout(workout.id)}
                                      className="rounded-full border border-white/10 px-3 py-1 text-xs text-white/80 transition hover:bg-white/10"
                                    >
                                      Remove
                                    </button>
                                  ) : null}
                                </div>
                              </div>
                            </div>
                          );
                        })
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          <aside className="flex flex-col gap-6">
            <div className="rounded-3xl border border-white/10 bg-white/5 p-6 shadow-lg shadow-black/10 backdrop-blur">
              <h2 className="text-lg font-semibold text-white">Weekly Momentum</h2>
              <p className="mt-2 text-sm text-zinc-300">
                Stay dialed in on the next sessions and energy distribution.
              </p>
              <div className="mt-5 space-y-4">
                <div>
                  <p className="text-xs uppercase tracking-[0.3em] text-emerald-200/80">
                    Upcoming
                  </p>
                  <ul className="mt-2 space-y-3 text-sm text-zinc-100/90">
                    {upcoming.length ? (
                      upcoming.map((workout) => (
                        <li
                          key={workout.id}
                          className="rounded-2xl border border-white/10 bg-white/5 px-4 py-3"
                        >
                          <p className="font-semibold text-white">{workout.day}</p>
                          <p className="text-xs text-zinc-300">
                            {workout.startTime} · {workout.title}
                          </p>
                          <p className="text-xs text-zinc-400 mt-1">
                            {workout.duration} min · {workout.type}
                          </p>
                        </li>
                      ))
                    ) : (
                      <li className="rounded-2xl border border-dashed border-white/10 bg-white/5 px-4 py-4 text-xs text-zinc-400">
                        Add sessions to see upcoming highlights.
                      </li>
                    )}
                  </ul>
                </div>
                <div>
                  <p className="text-xs uppercase tracking-[0.3em] text-sky-200/80">
                    Volume mix
                  </p>
                  <div className="mt-3 space-y-2 text-xs text-zinc-200/80">
                    {Object.entries(stats.byType).map(([type, minutes]) => (
                      <div key={type} className="flex items-center justify-between">
                        <span>{type}</span>
                        <span>{minutes} min</span>
                      </div>
                    ))}
                  </div>
                </div>
                <div>
                  <p className="text-xs uppercase tracking-[0.3em] text-rose-200/80">
                    Intensity balance
                  </p>
                  <div className="mt-3 grid grid-cols-3 gap-2 text-center text-xs text-zinc-200/80">
                    {intensityOptions.map((level) => (
                      <div
                        key={level}
                        className="rounded-xl border border-white/10 bg-white/5 px-2 py-3"
                      >
                        <p className="text-white/90">{level}</p>
                        <p className="mt-1 text-[11px] text-zinc-400">
                          {stats.byIntensity[level]} min
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            <div className="rounded-3xl border border-white/10 bg-white/5 p-6 shadow-lg shadow-black/10 backdrop-blur">
              <h2 className="text-lg font-semibold text-white">Coach Notes</h2>
              <p className="mt-2 text-sm text-zinc-300">
                Micro-habits that keep this phase on track.
              </p>
              <ul className="mt-4 space-y-3 text-sm text-zinc-100/90">
                {template.tips.map((tip) => (
                  <li
                    key={tip}
                    className="rounded-2xl border border-white/10 bg-slate-950/40 px-4 py-3"
                  >
                    {tip}
                  </li>
                ))}
              </ul>
            </div>

            <div className="rounded-3xl border border-white/10 bg-white/5 p-6 shadow-lg shadow-black/10 backdrop-blur">
              <h2 className="text-lg font-semibold text-white">Focus Distribution</h2>
              <p className="mt-2 text-sm text-zinc-300">
                How many sessions hit each quality this week.
              </p>
              <ul className="mt-4 space-y-2 text-sm text-zinc-100/90">
                {Object.entries(stats.focusCounter).map(([focus, count]) => (
                  <li key={focus} className="flex items-center justify-between">
                    <span>{focus}</span>
                    <span className="text-xs text-zinc-400">{count}x</span>
                  </li>
                ))}
                {Object.keys(stats.focusCounter).length === 0 ? (
                  <li className="rounded-xl border border-dashed border-white/10 bg-white/5 px-3 py-4 text-xs text-zinc-400">
                    Add workouts to build your focus mix.
                  </li>
                ) : null}
              </ul>
            </div>
          </aside>
        </section>
      </div>
    </div>
  );
}
