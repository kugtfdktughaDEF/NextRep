import { 
  UserProfile, 
  TrainingProgram, 
  ProgramWeek, 
  DailyWorkout, 
  Exercise, 
  BasketballPosition,
  PrimaryGoal 
} from '../types/basketball';
import { DRILL_DATABASE } from '../data/drillDatabase';

export function generatePersonalizedProgram(profile: UserProfile): TrainingProgram {
  const daysCount = profile.daysPerWeek || 4;
  const isHomeOrApartment = profile.environment === 'home';
  const hasHoop = profile.equipment.includes('hoop');
  const sessionLength = profile.sessionLengthMinutes || 30;

  // Determine weekly themes
  const weekThemes = [
    {
      weekNumber: 1,
      theme: 'Foundation, Footwork & Neuromuscular Baseline',
      focus: 'Movement mechanics, rhythm consistency, and motor coordination.',
      overview: 'Building the foundational biomechanics and ball-handling muscle memory. Volume is controlled to prevent tendon overuse.'
    },
    {
      weekNumber: 2,
      theme: 'Speed, Acceleration & Deceleration Dynamics',
      focus: 'Shortening ground-contact times and accelerating release speed.',
      overview: 'Escalating pace and introducing aggressive deceleration brakes. Preparing your lower body for game-speed change-of-direction.'
    },
    {
      weekNumber: 3,
      theme: 'Game-Pressure, Fatigue & Contact Finishing',
      focus: 'Maintaining technical precision while under cardiovascular load.',
      overview: 'High-intensity intervals simulating late 4th-quarter situations. Drills emphasize decision speed and finishing against physical contact.'
    },
    {
      weekNumber: 4,
      theme: 'Peak Execution, Precision & Testing',
      focus: 'Tapering fatigue, testing performance baselines, and game-readiness.',
      overview: 'Testing and recording your official skill metrics, refining signature moves, and completing your 4-week workbook transformation.'
    }
  ];

  const weeks: ProgramWeek[] = weekThemes.map(wt => {
    const days: DailyWorkout[] = [];

    for (let day = 1; day <= 7; day++) {
      // Determine if day is workout day or scheduled rest
      // For 3 days: Days 1, 3, 5 are workouts. Days 2, 4, 6, 7 are rest
      // For 4 days: Days 1, 2, 4, 5 are workouts. Days 3, 6, 7 are rest
      // For 5 days: Days 1, 2, 3, 5, 6 are workouts. Days 4, 7 are rest
      // For 6 days: Days 1-6 are workouts. Day 7 is rest
      let isWorkoutDay = false;
      if (daysCount === 3) isWorkoutDay = [1, 3, 5].includes(day);
      else if (daysCount === 4) isWorkoutDay = [1, 2, 4, 5].includes(day);
      else if (daysCount === 5) isWorkoutDay = [1, 2, 3, 5, 6].includes(day);
      else if (daysCount === 6) isWorkoutDay = day <= 6;
      else isWorkoutDay = [1, 3, 5].includes(day);

      if (!isWorkoutDay) {
        days.push({
          id: `w${wt.weekNumber}-d${day}`,
          weekNumber: wt.weekNumber,
          dayNumber: day,
          title: day === 7 ? 'Deep Recovery & Weekly Review' : 'Active Recovery & Mobility',
          focusArea: 'Joint Mobility, Hydration & Nervous System Reset',
          estimatedDurationMinutes: 15,
          isRestDay: true,
          rationale: `Elite basketball development requires scheduled rest for neurological consolidation and connective tissue recovery. Rest days prevent chronic patellar and Achilles tendinitis while preparing muscles for next day's high output.`,
          exercises: [
            DRILL_DATABASE.dynamic_ankle_hip_flow,
            DRILL_DATABASE.cool_down_hamstring_hip_drain
          ],
          completed: false
        });
        continue;
      }

      // Generate customized workout for this active day
      const dayWorkout = buildWorkoutForDay({
        weekNumber: wt.weekNumber,
        dayNumber: day,
        profile,
        sessionLength,
        hasHoop,
        isHomeOrApartment
      });

      days.push(dayWorkout);
    }

    return {
      weekNumber: wt.weekNumber,
      theme: wt.theme,
      focus: wt.focus,
      overview: wt.overview,
      days
    };
  });

  return {
    id: `program_${profile.id}_${Date.now()}`,
    userId: profile.id,
    title: `4-Week ${profile.position} ${capitalize(profile.primaryGoal.replace('_', ' '))} Development Program`,
    description: `A customized 4-week protocol calibrated for ${profile.name} (${profile.position}, ${profile.experience} level), operating in ${profile.environment.replace('_', ' ')} with ${profile.sessionLengthMinutes}-minute daily sessions.`,
    generatedAt: new Date().toISOString(),
    source: 'athletic_algorithm',
    weeks,
    coachingPhilosophy: `This program bridges biomechanical strength with high-IQ on-court decision-making. By systematically progressing from isolated skill mechanics to game-speed execution across 4 distinct phases, we ensure permanent physical transfer without risking joint overload.`,
    positionTips: getPositionTips(profile.position)
  };
}

function buildWorkoutForDay(ctx: {
  weekNumber: number;
  dayNumber: number;
  profile: UserProfile;
  sessionLength: number;
  hasHoop: boolean;
  isHomeOrApartment: boolean;
}): DailyWorkout {
  const { weekNumber, dayNumber, profile, sessionLength, hasHoop, isHomeOrApartment } = ctx;

  let title = '';
  let focusArea = '';
  let rationale = '';
  const exercises: Exercise[] = [];

  // Every workout starts with dynamic warmup
  exercises.push({ ...DRILL_DATABASE.dynamic_ankle_hip_flow });

  // Core exercise assembly based on user goal & position
  if (profile.primaryGoal === 'shooting') {
    if (dayNumber % 2 === 1) {
      title = `${getPositionLabel(profile.position)} Release Calibration & Footwork`;
      focusArea = 'Fluidity, Set-Point Consistency & 1-2 Footwork';
      rationale = `Consistent shooting requires repeatable dip and set-point mechanics. Today drills eliminate unnecessary hitch movements so release velocity stays effortless even when tired.`;
      
      exercises.push({ ...DRILL_DATABASE.form_shooting_one_hand });
      exercises.push({ ...DRILL_DATABASE.star_drill_catch_and_shoot });
      exercises.push({ ...DRILL_DATABASE.off_dribble_pullup_midrange });
    } else {
      title = `${getPositionLabel(profile.position)} Off-Dribble Separation Shooting`;
      focusArea = 'Deceleration, Stepbacks & Space Creation';
      rationale = `Modern defenders recover quickly. Combining hard downhill drives with emergency deceleration creates the 3 feet of space required for an uncontested jump shot.`;

      exercises.push({ ...DRILL_DATABASE.pound_pocket_dribbles });
      exercises.push({ ...DRILL_DATABASE.off_dribble_pullup_midrange });
      exercises.push({ ...DRILL_DATABASE.stationary_low_sweep_rip });
    }
  } else if (profile.primaryGoal === 'ball_handling') {
    title = `${getPositionLabel(profile.position)} Dynamic Handle & Low Shin Rip`;
    focusArea = 'Ball Speed, Finger-Pad Grip & Separation Counters';
    rationale = `Elite ball handling is not showy dribbling; it is changing levels, protecting the ball with your frame, and bursting out of hesitation moves before the defender reacts.`;

    exercises.push({ ...DRILL_DATABASE.pound_pocket_dribbles });
    exercises.push({ ...DRILL_DATABASE.shammgod_hesitation_series });
    exercises.push({ ...DRILL_DATABASE.two_ball_synchronous_asynch });
    exercises.push({ ...DRILL_DATABASE.stationary_low_sweep_rip });
  } else if (profile.primaryGoal === 'finishing') {
    title = `${getPositionLabel(profile.position)} Contact Absorption & Paint Craft`;
    focusArea = 'Deceleration Footwork, Float & Euro Finishing';
    rationale = `Paint penetration only translates on the scoreboard if you can finish against taller rim protectors. Today isolates footwork angles that shield the ball and high-arcing floaters.`;

    exercises.push({ ...DRILL_DATABASE.stationary_low_sweep_rip });
    exercises.push({ ...DRILL_DATABASE.floater_tear_drop_package });
    exercises.push({ ...DRILL_DATABASE.euro_step_finishing });
  } else if (profile.primaryGoal === 'defense') {
    title = `${getPositionLabel(profile.position)} Lateral Burst & Closeout Discipline`;
    focusArea = 'Shin Angles, Foot Speed & Wall Sits';
    rationale = `Lockdown defenders don't jump on pump fakes. Today's protocol wires rapid deceleration, active hand contests, and explosive hip-turns into your nervous system.`;

    exercises.push({ ...DRILL_DATABASE.closeout_slide_recovery });
    exercises.push({ ...DRILL_DATABASE.zigzag_lane_slides });
    exercises.push({ ...DRILL_DATABASE.skater_bounds_lateral_plyo });
  } else if (profile.primaryGoal === 'athleticism') {
    title = `${getPositionLabel(profile.position)} Explosive Elasticity & Kinetic Chain`;
    focusArea = 'Single-Leg Deceleration, Achilles Reactivity & Lateral Power';
    rationale = `On-court bounce depends on ankle stiffness and hip torque. Today strengthens the posterior chain and absorbs force before redirecting it upward.`;

    exercises.push({ ...DRILL_DATABASE.pogo_hops_line_jumps });
    exercises.push({ ...DRILL_DATABASE.skater_bounds_lateral_plyo });
    exercises.push({ ...DRILL_DATABASE.posterior_chain_single_leg_rdl });
  } else {
    // All-Around or Strength
    title = `${getPositionLabel(profile.position)} All-Around Performance Session`;
    focusArea = 'Handle, Mid-Range Pullup, Core & Footwork';
    rationale = `Balanced basketball excellence requires integrating ball security, pull-up balance, and core stability into one seamless session.`;

    exercises.push({ ...DRILL_DATABASE.pound_pocket_dribbles });
    exercises.push({ ...DRILL_DATABASE.off_dribble_pullup_midrange });
    exercises.push({ ...DRILL_DATABASE.floater_tear_drop_package });
    exercises.push({ ...DRILL_DATABASE.core_deadbug_ball_squeeze });
  }

  // Add position specific drill modifier
  if (profile.position === 'PG' && !exercises.some(e => e.id === 'shammgod_hesitation_series')) {
    exercises.splice(2, 0, { ...DRILL_DATABASE.shammgod_hesitation_series });
  } else if ((profile.position === 'PF' || profile.position === 'C') && !exercises.some(e => e.id === 'floater_tear_drop_package')) {
    exercises.splice(2, 0, { ...DRILL_DATABASE.floater_tear_drop_package });
  }

  // Add conditioning or strength depending on session length
  if (sessionLength >= 45) {
    exercises.push({ ...DRILL_DATABASE.basketball_tabata_suicides });
    exercises.push({ ...DRILL_DATABASE.core_deadbug_ball_squeeze });
  } else if (sessionLength >= 30) {
    exercises.push({ ...DRILL_DATABASE.core_deadbug_ball_squeeze });
  }

  // Always finish with cool-down
  exercises.push({ ...DRILL_DATABASE.cool_down_hamstring_hip_drain });

  // Week-based volume/intensity progression
  exercises.forEach((ex) => {
    if (weekNumber === 1) {
      ex.sets = Math.max(2, ex.sets - 1);
    } else if (weekNumber === 2) {
      // standard base sets
    } else if (weekNumber === 3) {
      ex.sets = ex.sets + 1; // peak volume
    } else if (weekNumber === 4) {
      ex.sets = Math.max(2, ex.sets); // test and refine
    }

    // If user has no hoop, automatically swap or adapt non-hoop alternatives
    if (!hasHoop && ex.category === 'shooting') {
      ex.instructions = [
        ...ex.instructions,
        '★ NO HOOP ADAPTATION: Focus on release backspin and catching the ball smoothly without a rim.'
      ];
    }

    // If home/apartment environment, prioritize apartment alternatives
    if (isHomeOrApartment && ex.apartmentAlternative) {
      // Keep main drill but ensure apartment alternative is clearly flagged
    }
  });

  return {
    id: `w${weekNumber}-d${dayNumber}`,
    weekNumber,
    dayNumber,
    title,
    focusArea,
    estimatedDurationMinutes: sessionLength,
    isRestDay: false,
    rationale,
    exercises,
    completed: false
  };
}

function getPositionLabel(pos: BasketballPosition): string {
  switch (pos) {
    case 'PG': return 'Point Guard';
    case 'SG': return 'Shooting Guard';
    case 'SF': return 'Small Forward';
    case 'PF': return 'Power Forward';
    case 'C': return 'Center';
    default: return 'Guard';
  }
}

function getPositionTips(pos: BasketballPosition): string[] {
  switch (pos) {
    case 'PG':
      return [
        'Master the slow-to-fast gear change; the best floor generals manipulate speed rather than sprinting at one tempo.',
        'Always read the second line of defense: as you penetrate the paint, watch the weak-side low man rather than your direct defender.',
        'Keep your dribble alive under pressure. Turning your back invites double-teams and limits court vision.'
      ];
    case 'SG':
      return [
        'Run off screens at 100% sprint, but arrive at your catch balanced and dipped ready to shoot.',
        'Develop a lightning-fast one-dribble side step to punish aggressive defenders closing out on your air space.',
        'Never stop moving off the ball; an active shooter exhausts their defender and creates open driving lanes for teammates.'
      ];
    case 'SF':
      return [
        'Use rip-throughs to initiate downhill attacks; positive shin angles prevent the defender from recovering.',
        'Dominate the mid-post. A reliable turnaround jumper gives you an unblockable release against shorter guards.',
        'Crash the offensive glass from the weak-side wing; you can steal 4 to 6 easy points per game.'
      ];
    case 'PF':
      return [
        'Set solid, wide contact screens, then immediately roll hard or pop to the arc based on the defensive drop coverage.',
        'Master short-roll decision-making: catch the pass at the foul line and immediately attack the 4-on-3 advantage.',
        'Wall up at the rim with two hands high; verticality without bringing arms forward prevents whistle fouls.'
      ];
    case 'C':
      return [
        'Own your space early before calling for the entry pass; seal the defender behind your hips with a wide base.',
        'Develop both right and left hand jump hooks within 2 meters of the basket for unstoppable paint scoring.',
        'In pick-and-roll defense, communicate loud and early so your guards know whether to fight over or switch.'
      ];
    default:
      return [
        'Execute every drill rep as if a defender is contesting your space.',
        'Focus on sharp footwork before speed; precision creates true quickness.',
        'Log your test numbers honestly; genuine progress is measured in consistency over time.'
      ];
  }
}

function capitalize(s: string) {
  return s.charAt(0).toUpperCase() + s.slice(1);
}
