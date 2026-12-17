import { Exercise, BasketballPosition, PrimaryGoal } from '../types/basketball';

export const DRILL_DATABASE: Record<string, Exercise> = {
  // WARM-UP & MOBILITY
  dynamic_ankle_hip_flow: {
    id: 'dynamic_ankle_hip_flow',
    name: 'Basketball Ankle & Hip Flow',
    category: 'warmup',
    difficulty: 'beginner',
    targetAttributes: ['Ankle Mobility', 'Hip Rotators', 'Deceleration Prep'],
    instructions: [
      'Perform 10 ankle rocks per side against a wall, driving the knee forward over the second toe without lifting the heel.',
      'Transition to 10 deep goblet/bodyweight squats with 2-second isometric pause at bottom.',
      'Finish with 10 world-greatest stretches with t-spine rotation.'
    ],
    coachingCues: ['Keep front heel pinned to the floor', 'Breathe through the hip opening', 'Drive out of the squat through mid-foot'],
    sets: 2,
    reps: '10 reps per side',
    restSeconds: 30,
    safetyNote: 'Never bounce into deep hip impingement. Stop at active range.',
    apartmentAlternative: {
      name: 'Silent Mat Ankle & Hip Matrix',
      instructions: ['Performed on yoga mat or carpet without jumping or pounding.'],
      equipmentNeeded: 'None (Mat recommended)',
      silentFactor: 'completely_silent'
    }
  },

  pogo_hops_line_jumps: {
    id: 'pogo_hops_line_jumps',
    name: 'Achilles Reactivity Line Hops',
    category: 'warmup',
    difficulty: 'intermediate',
    targetAttributes: ['Elasticity', 'Ground Contact Time', 'Ankle Stiffness'],
    instructions: [
      'Find a floor line or imaginary stripe.',
      'Hop rapidly back and forth across the line using purely ankle stiffness, keeping knee flexion minimal.',
      'Maintain upright posture and rhythm.'
    ],
    coachingCues: ['Contact the floor like you are on hot coals', 'Dorsiflex toes before ground strike', 'Stay light and springy'],
    sets: 3,
    reps: '20 seconds continuous',
    restSeconds: 45,
    safetyNote: 'Land with stacked joints. If Achilles feels strained, switch to non-impact calf raises.',
    apartmentAlternative: {
      name: 'Silent Isometric Calf & Ankle Holds',
      instructions: ['Single-leg calf raise hold at top for 20s. Zero impact or sound.'],
      equipmentNeeded: 'None',
      silentFactor: 'completely_silent'
    }
  },

  // BALL HANDLING
  pound_pocket_dribbles: {
    id: 'pound_pocket_dribbles',
    name: 'Heavy Pound to Pocket Float',
    category: 'ball_handling',
    difficulty: 'intermediate',
    targetAttributes: ['Ball Control', 'Dribble Velocity', 'Change of Pace'],
    instructions: [
      'Drop into an athletic stance (chest up, hips dropped, active base).',
      'Execute 2 explosive ankle-height pound dribbles.',
      'On the 3rd dribble, snap the ball violently upward into your hip pocket while allowing your hand to float over the ball without carrying.',
      'Immediately explode into a crossover.'
    ],
    coachingCues: ['Snap through the wrist on the pound', 'Do not look down at the ball', 'Relax your non-dribbling shoulder'],
    sets: 3,
    reps: '15 reps each hand',
    restSeconds: 45,
    apartmentAlternative: {
      name: 'Silent Plastic Bag Cushion Dribble or Seated Fingertip Wraps',
      instructions: [
        'Wrap a grocery plastic bag around the basketball to kill 90% of the acoustic thump, OR perform seated figure-8 ball wraps without bouncing.',
        'Focus on fingertip grip strength and hand speed.'
      ],
      equipmentNeeded: 'Basketball & Plastic Grocery Bag / Towel',
      silentFactor: 'mat_friendly'
    }
  },

  shammgod_hesitation_series: {
    id: 'shammgod_hesitation_series',
    name: 'Pound-Cross to Shammgod Pullback',
    category: 'ball_handling',
    difficulty: 'advanced',
    targetAttributes: ['Separation', 'Baiting Defender', 'Ankle Breaks'],
    instructions: [
      'Attack forward with a hard right-hand push dribble to sell the drive.',
      'Extend the ball forward with right hand as bait, let it bounce.',
      'Cross over with left hand pulling the ball back across body with a hard push-off from the right plant foot.'
    ],
    coachingCues: ['Sell the drive with eyes and shoulders', 'Snap the opposite hand under control', 'Lower your hips on the pullback'],
    sets: 4,
    reps: '8 reps per side',
    restSeconds: 45,
    apartmentAlternative: {
      name: 'Static Line Footwork & Ball Manipulation',
      instructions: [
        'Execute the Shammgod footwork rhythm without bouncing the ball, transferring ball hand-to-hand cleanly while shifting bodyweight.'
      ],
      equipmentNeeded: 'Basketball (no bouncing)',
      silentFactor: 'completely_silent'
    }
  },

  two_ball_synchronous_asynch: {
    id: 'two_ball_synchronous_asynch',
    name: 'Two-Ball Synchronous to Windmill Rhythm',
    category: 'ball_handling',
    difficulty: 'advanced',
    targetAttributes: ['Hand Independence', 'Peripheral Vision', 'Neuro-Drive'],
    instructions: [
      'Start with two basketballs pounding simultaneously below knee height for 15 seconds.',
      'Without stopping, alternate into machine-gun dribble (left-right-left-right) as fast as possible.',
      'Finish with high-low split dribbles (one high at shoulder, one low at shin).'
    ],
    coachingCues: ['Keep eyes locked on a fixed point across the room', 'Engage core to stabilize trunk'],
    sets: 4,
    reps: '30 seconds per round',
    restSeconds: 60,
    apartmentAlternative: {
      name: 'Tennis Ball Wall Toss + Ball Wrap',
      instructions: ['Hold basketball in off-hand against hip, toss tennis ball against wall with dominant hand and catch cleanly.'],
      equipmentNeeded: 'Tennis ball (or rolled pair of socks)',
      silentFactor: 'completely_silent'
    }
  },

  stationary_low_sweep_rip: {
    id: 'stationary_low_sweep_rip',
    name: 'Triple Threat Low Sweep & Shin Angles',
    category: 'footwork',
    difficulty: 'beginner',
    targetAttributes: ['Triple Threat', 'First Step Quickness', 'Shin Angle'],
    instructions: [
      'Catch or hold ball in athletic triple threat at dominant hip.',
      'Execute a violent forward jab step at a 45-degree angle without moving pivot foot.',
      'Rip the ball below defender knee level with aggressive positive shin angle.',
      'Recover to stance under control.'
    ],
    coachingCues: ['Protect the ball with your shoulder', 'Keep pivot foot glued down', 'Explode from the big toe of the plant foot'],
    sets: 3,
    reps: '12 reps each direction',
    restSeconds: 30,
    apartmentAlternative: {
      name: 'Silent Triple Threat Floor Sweeps',
      instructions: ['Zero noise drill. Can be performed anywhere with socks on carpet or mat.'],
      equipmentNeeded: 'Basketball',
      silentFactor: 'completely_silent'
    }
  },

  // SHOOTING & FINISHING
  form_shooting_one_hand: {
    id: 'form_shooting_one_hand',
    name: 'Single-Hand Release Calibration',
    category: 'shooting',
    difficulty: 'beginner',
    targetAttributes: ['Shooting Arc', 'Finger Roll Off', 'Set Point Consistency'],
    instructions: [
      'Stand 1 meter from the basket (or lying on back on bedroom floor).',
      'Remove guide hand; balance ball purely on shooting hand fingertips and pad of hand (palm off the leather).',
      'Dip slightly into hips, extend elbow straight toward target, and snap wrist with high goose-neck follow-through.',
      'Ball should display clean 12-to-6 backspin.'
    ],
    coachingCues: ['Elbow under the ball', 'Middle finger points down through the net at release', 'Hold follow-through until ball drops'],
    sets: 4,
    reps: '15 makes (or 20 floor reps)',
    restSeconds: 30,
    apartmentAlternative: {
      name: 'Supine (Back-Lying) Bed/Floor Form Shooting',
      instructions: [
        'Lie flat on back on the floor or bed. Shoot the basketball straight up toward the ceiling with one hand.',
        'Focus on perfect rotational backspin and catching the ball right in front of your face without moving off-line.'
      ],
      equipmentNeeded: 'Basketball',
      silentFactor: 'completely_silent'
    }
  },

  star_drill_catch_and_shoot: {
    id: 'star_drill_catch_and_shoot',
    name: '5-Spot Star Catch & Shoot',
    category: 'shooting',
    difficulty: 'intermediate',
    targetAttributes: ['Game-Speed Release', 'Footwork 1-2', 'Fatigue Shooting'],
    instructions: [
      'Spots: Right Corner -> Left Wing -> Right Wing -> Left Corner -> Top of the Key.',
      'Spin the ball out to yourself or use a passer, sprint into the catch with active inside-pivot footwork.',
      'Rise in one fluid rhythmic motion without hitching.'
    ],
    coachingCues: ['Dip the basketball on catch to load your spring', 'Land softly on both balls of the feet', 'Sweep and sway shoulders slightly backward'],
    sets: 4,
    reps: '5 spots, 2 makes each (10 makes total)',
    restSeconds: 60,
    apartmentAlternative: {
      name: 'Shadow Catch & Shoot Footwork Reps',
      instructions: [
        'Execute the 1-2 footwork and hop catches into shooting pocket with high release extension, catching ball in air without rim.'
      ],
      equipmentNeeded: 'Basketball (no rim needed)',
      silentFactor: 'completely_silent'
    }
  },

  off_dribble_pullup_midrange: {
    id: 'off_dribble_pullup_midrange',
    name: 'Dribble Pull-Up with Deceleration Plant',
    category: 'shooting',
    difficulty: 'advanced',
    targetAttributes: ['Deceleration', 'Vertical Elevation', 'Mid-Range Knockdown'],
    instructions: [
      'Start at 3-point line. Attack elbow with 2 downhill dribbles.',
      'Brake sharply with a left-right (or right-left) drop step to kill momentum.',
      'Elevate straight up without floating forward and release at peak jump height.'
    ],
    coachingCues: ['Hit the brakes like an emergency stop', 'Keep upper body tall on the rise', 'Do not rush the release at the top'],
    sets: 4,
    reps: '8 makes each side',
    restSeconds: 60,
    apartmentAlternative: {
      name: 'Deceleration Drop-Stance to Pocket Snap',
      instructions: ['Practice the fast 2-step brake drop on mat, snapping the ball into shooting set point with zero release.'],
      equipmentNeeded: 'Basketball',
      silentFactor: 'completely_silent'
    }
  },

  euro_step_finishing: {
    id: 'euro_step_finishing',
    name: 'High-Pickup Euro-Step Finishing',
    category: 'finishing',
    difficulty: 'intermediate',
    targetAttributes: ['Change of Direction', 'Ball Security in Traffic', 'English Off Glass'],
    instructions: [
      'Dribble toward the foul line at game speed.',
      'Take long first step attacking defender right shoulder.',
      'High sweep the ball over imaginary reaching hands while violently planting and bounding to the left.',
      'Finish softly off the backboard.'
    ],
    coachingCues: ['Keep ball tight against chest or high over head', 'Commit fully to the first step fake', 'Soft touch over the rim'],
    sets: 3,
    reps: '10 makes per side',
    restSeconds: 45,
    apartmentAlternative: {
      name: 'Shadow Euro-Step Footwork & High-Wrap',
      instructions: ['Run through the Euro-step footwork across a hallway or living room rug with high ball wrap.'],
      equipmentNeeded: 'Basketball or towel',
      silentFactor: 'completely_silent'
    }
  },

  floater_tear_drop_package: {
    id: 'floater_tear_drop_package',
    name: 'Two-Foot Paint Floater & Push Shot',
    category: 'finishing',
    difficulty: 'intermediate',
    targetAttributes: ['Rim Protection Counter', 'Soft Touch', 'Balance Under Contact'],
    instructions: [
      'Penetrate the paint between the dotted line and charge circle.',
      'Gather on two feet in a balanced jump-stop to absorb contact.',
      'Push the ball high into the rafters with high arc so it clears 7-foot shot blockers.',
      'Do not snap wrist hard; rely on soft fingertip touch.'
    ],
    coachingCues: ['Two feet in the dirt', 'Eyes on the back rim', 'Soft high trajectory'],
    sets: 3,
    reps: '12 makes',
    restSeconds: 45,
    apartmentAlternative: {
      name: 'Two-Foot Jump Stop & High Ceiling Push-Touch',
      instructions: ['Practice the 2-foot decelerated drop stop and gentle ceiling push touch.'],
      equipmentNeeded: 'Basketball',
      silentFactor: 'completely_silent'
    }
  },

  // DEFENSE & AGILITY
  closeout_slide_recovery: {
    id: 'closeout_slide_recovery',
    name: 'Sprint Closeout to Choppy Steps & Slide',
    category: 'defense',
    difficulty: 'intermediate',
    targetAttributes: ['Closeout Control', 'Defensive Stance', 'Lateral Quickness'],
    instructions: [
      'Start on the block. Sprint 3 full strides out to 3-point line.',
      'Break down with rapid stutter feet (choppy steps), high active hand to contest shot without jumping.',
      'Drop into defensive slide 3 paces left, 3 paces right with lead hand actively jabbing.'
    ],
    coachingCues: ['Weight on balls of feet, never heels', 'Chest up, do not bend at waist', 'Push with back foot, do not cross feet'],
    sets: 4,
    reps: '45 seconds continuous',
    restSeconds: 45,
    apartmentAlternative: {
      name: 'Low Isometric Wall Sit + Hand Deflections',
      instructions: ['Hold 90-degree wall sit while moving hands rapidly in mirroring contest motions.'],
      equipmentNeeded: 'Wall',
      silentFactor: 'completely_silent'
    }
  },

  zigzag_lane_slides: {
    id: 'zigzag_lane_slides',
    name: 'Zig-Zag Drop-Step Lateral Slides',
    category: 'defense',
    difficulty: 'advanced',
    targetAttributes: ['Lateral Power', 'Hip Turnover', 'Stamina'],
    instructions: [
      'Set up a 10-meter zigzag path (or across half court).',
      'Defensive slide at 45 degrees for 3 pushes.',
      'Drop step your downhill foot, open hips instantly, and explode in opposite direction.',
      'Maintain wide low base with hands wide and active.'
    ],
    coachingCues: ['Turn hips fast, do not drag feet', 'Stay under the imaginary ceiling', 'Loud communication (Call "Ball!")'],
    sets: 4,
    reps: '3 lengths of court/room',
    restSeconds: 60,
    apartmentAlternative: {
      name: 'Micro-Slide Line Hops & Stance Holds',
      instructions: ['Short 1-meter controlled micro slides on a carpet with 5-second isometric hold every 3 slides.'],
      equipmentNeeded: 'Carpet or Mat',
      silentFactor: 'mat_friendly'
    }
  },

  // CONDITIONING & ATHLETICISM / STRENGTH
  basketball_tabata_suicides: {
    id: 'basketball_tabata_suicides',
    name: '17-Second Baseline to Baseline Shuttles',
    category: 'conditioning',
    difficulty: 'advanced',
    targetAttributes: ['Anaerobic Glycolytic Capacity', 'Game-Speed Transition', 'Mental Toughness'],
    instructions: [
      'Sprint baseline to opposite foul line and back.',
      'Sprint baseline to half court and back.',
      'Finish within 17 seconds.',
      'Rest 45 seconds and repeat.'
    ],
    coachingCues: ['Touch line with lead foot and hand', 'Drop hips into turnarounds', 'Pump arms vigorously'],
    sets: 4,
    reps: '17 seconds per shuttle',
    restSeconds: 45,
    safetyNote: 'Hydrate well. If dizziness occurs, drop to walking recovery immediately.',
    apartmentAlternative: {
      name: 'Silent Mountain Climbers & Stance Switches',
      instructions: ['Perform smooth non-jumping mountain climbers and slow controlled tempo lunges on a mat.'],
      equipmentNeeded: 'Mat',
      silentFactor: 'completely_silent'
    }
  },

  skater_bounds_lateral_plyo: {
    id: 'skater_bounds_lateral_plyo',
    name: 'Heiden Lateral Bounds with Stick',
    category: 'athleticism',
    difficulty: 'intermediate',
    targetAttributes: ['Lateral Force Production', 'Knee Stability', 'First-Step Burst'],
    instructions: [
      'Stand on right leg with knee bent.',
      'Push off laterally as far as possible to the left, landing softly on the left foot.',
      'Stick the landing for 2 full seconds with knee tracking over toes before leaping back.'
    ],
    coachingCues: ['Absorb force like an accordion', 'Do not let the knee collapse inward (valgus guard)', 'Load through glute'],
    sets: 3,
    reps: '8 bounds each side',
    restSeconds: 45,
    apartmentAlternative: {
      name: 'Controlled Lateral Curtsy Lunges',
      instructions: ['Step laterally into controlled slow curtsy lunge without airborne impact.'],
      equipmentNeeded: 'None',
      silentFactor: 'completely_silent'
    }
  },

  posterior_chain_single_leg_rdl: {
    id: 'posterior_chain_single_leg_rdl',
    name: 'Single-Leg Romanian Deadlift & Reach',
    category: 'strength',
    difficulty: 'intermediate',
    targetAttributes: ['Hamstring Resilience', 'Single-Leg Balance', 'Jumper Knee Prevention'],
    instructions: [
      'Stand tall on single foot holding basketball or dumbbell in opposite hand.',
      'Hinge backward at hips while back leg extends straight behind you.',
      'Keep back flat and hips level with floor until torso is parallel.',
      'Drive through front heel to return to standing tall.'
    ],
    coachingCues: ['Hinge from hips, do not round lumbar spine', 'Reach toward ankle with ball', 'Squeeze glute at lockout'],
    sets: 3,
    reps: '10 reps each leg',
    restSeconds: 45,
    apartmentAlternative: {
      name: 'Bodyweight Single-Leg Balance Hinge',
      instructions: ['Perform identical movement with slow 3-second lowering tempo.'],
      equipmentNeeded: 'None',
      silentFactor: 'completely_silent'
    }
  },

  core_deadbug_ball_squeeze: {
    id: 'core_deadbug_ball_squeeze',
    name: 'Basketball Deadbug Isometric Core Press',
    category: 'strength',
    difficulty: 'beginner',
    targetAttributes: ['Anti-Extension Core', 'Contact Absorption', 'Low Back Protection'],
    instructions: [
      'Lie on back with knees at 90 degrees and arms extended upwards.',
      'Place basketball between left knee and right hand, actively crushing the ball.',
      'Slowly extend right leg and left arm outward hovering 2 inches off floor.',
      'Return to center under control.'
    ],
    coachingCues: ['Keep lower back glued to floor with zero gap', 'Crush the basketball continuously', 'Breathe out on extension'],
    sets: 3,
    reps: '10 reps per side',
    restSeconds: 30,
    apartmentAlternative: {
      name: 'Same (Naturally 100% silent)',
      instructions: ['Standard floor exercise, perfect for apartments.'],
      equipmentNeeded: 'Basketball or Pillow',
      silentFactor: 'completely_silent'
    }
  },

  cool_down_hamstring_hip_drain: {
    id: 'cool_down_hamstring_hip_drain',
    name: 'Post-Workout Nervous System Flush & Stretch',
    category: 'cooldown',
    difficulty: 'beginner',
    targetAttributes: ['Parasympathetic Recovery', 'Lactic Clearance', 'Flexibility'],
    instructions: [
      'Lie with legs elevated up against a gym or bedroom wall for 2 minutes to drain venous pooling.',
      'Transition to 60-second kneeling couch stretch for hip flexors and quads on each leg.',
      'Finish with deep belly diaphragmatic box breathing (4s in, 4s hold, 4s out, 4s hold).'
    ],
    coachingCues: ['Slow nasal breathing', 'Let shoulders melt into the floor', 'Visualize tomorrow clean execution'],
    sets: 1,
    reps: '5 minutes total',
    restSeconds: 0,
    apartmentAlternative: {
      name: 'Silent Mat Cool Down & Box Breathing',
      instructions: ['Perform on carpet/bed.'],
      equipmentNeeded: 'None',
      silentFactor: 'completely_silent'
    }
  }
};

export const PRO_TIPS = [
  "True game-speed reps beat 200 lazy shots every day. Train at the speed you intend to play on Friday night.",
  "Shooting consistency begins with foot placement before the pass arrives. Be dipped and loaded before the ball touches leather.",
  "Great ball handlers don't just move the ball; they move the defender's eyes and hips using hesitation and body angles.",
  "Defense is 30% lateral quickness and 70% anticipation and discipline. Contests without leaving your feet limit foul trouble.",
  "Recovery is where your muscle fibers and motor neurons actually adapt. Prioritize 8 hours of sleep and adequate hydration.",
  "When driving to finish against length, your shoulder must be lower than the defender's hip to protect the ball.",
  "Your off-hand is your shield. Drill live contact pickups so your ball security remains impenetrable in traffic."
];
