import express from 'express';
import { authenticate } from '../middleware/auth.js';
import { query } from '../db/index.js';

const router = express.Router();

// Rep ranges by goal
const GOALS = {
  strength: { sets: 5, repsLow: 3, repsHigh: 5, rest: '3-5 min', label: 'Strength' },
  hypertrophy: { sets: 4, repsLow: 8, repsHigh: 12, rest: '60-90 sec', label: 'Hypertrophy' },
};

// MuscleWiki category slugs → API category values
// The unofficial MuscleWiki-style API uses these category names
const BODY_PART_MAP = {
  chest: 'Chest',
  back: 'Back',
  shoulders: 'Shoulders',
  biceps: 'Biceps',
  triceps: 'Triceps',
  legs: 'Legs',
  glutes: 'Glutes',
  core: 'Core',
  forearms: 'Forearms',
  calves: 'Calves',
};

// GET /api/workouts/body-parts
router.get('/body-parts', (req, res) => {
  const parts = Object.keys(BODY_PART_MAP).map((key) => ({
    value: key,
    label: key.charAt(0).toUpperCase() + key.slice(1),
  }));
  res.json(parts);
});

// GET /api/workouts/generate?bodyPart=chest&goal=strength
router.get('/generate', authenticate, async (req, res) => {
  const { bodyPart, goal } = req.query;

  if (!bodyPart || !goal) {
    return res.status(400).json({ error: 'bodyPart and goal are required' });
  }
  if (!GOALS[goal]) {
    return res.status(400).json({ error: 'goal must be "strength" or "hypertrophy"' });
  }
  if (!BODY_PART_MAP[bodyPart]) {
    return res.status(400).json({ error: 'Invalid body part' });
  }

  const prescription = GOALS[goal];
  const categoryName = BODY_PART_MAP[bodyPart];

  try {
    // Fetch from MuscleWiki API
    const apiKey = process.env.MUSCLEWIKI_API_KEY;
    const url = `https://api.musclewiki.com/exercises/?category=${encodeURIComponent(categoryName)}&limit=20`;

    const apiRes = await fetch(url, {
      headers: apiKey ? { 'X-API-Key': apiKey } : {},
    });

    if (!apiRes.ok) {
      const errText = await apiRes.text();
      console.error('MuscleWiki API error:', apiRes.status, errText);
      return res.status(502).json({ error: 'Failed to fetch exercises from MuscleWiki' });
    }

    const data = await apiRes.json();

    // The API returns either an array or { results: [...] }
    const allExercises = Array.isArray(data) ? data : (data.results || []);

    if (allExercises.length === 0) {
      return res.status(404).json({ error: 'No exercises found for this body part' });
    }

    // Shuffle and pick 5
    const shuffled = allExercises.sort(() => Math.random() - 0.5);
    const selected = shuffled.slice(0, 5).map((ex) => ({
      id: ex.id,
      name: ex.name,
      category: ex.category || categoryName,
      difficulty: ex.difficulty || 'intermediate',
      muscles: ex.muscles || [],
      muscles_secondary: ex.muscles_secondary || [],
      description: ex.description || '',
      // Video/image URLs
      videoUrl: ex.video?.wide || ex.video?.top_down || null,
      imageUrl: ex.images?.female?.original || ex.images?.male?.original || null,
    }));

    // Save to history
    await query(
      `INSERT INTO workout_history (user_id, body_part, goal, exercises, sets, reps_low, reps_high)
       VALUES ($1, $2, $3, $4, $5, $6, $7)`,
      [
        req.userId,
        bodyPart,
        goal,
        JSON.stringify(selected),
        prescription.sets,
        prescription.repsLow,
        prescription.repsHigh,
      ]
    );

    res.json({
      exercises: selected,
      prescription: {
        sets: prescription.sets,
        repsLow: prescription.repsLow,
        repsHigh: prescription.repsHigh,
        rest: prescription.rest,
        goal: prescription.label,
        bodyPart: BODY_PART_MAP[bodyPart],
      },
    });
  } catch (err) {
    console.error('Generate workout error:', err);
    res.status(500).json({ error: 'Server error' });
  }
});

// GET /api/workouts/history
router.get('/history', authenticate, async (req, res) => {
  try {
    const result = await query(
      `SELECT id, body_part, goal, exercises, sets, reps_low, reps_high, created_at
       FROM workout_history
       WHERE user_id = $1
       ORDER BY created_at DESC
       LIMIT 20`,
      [req.userId]
    );
    res.json(result.rows);
  } catch (err) {
    console.error('History error:', err);
    res.status(500).json({ error: 'Server error' });
  }
});

export default router;
