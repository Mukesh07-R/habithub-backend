const express = require('express');
const router = express.Router();
const authenticate = require('../middleware/Authenticate');
const { createHabit, getHabits,
    getHabitById,
    updateHabitStatus , 
    updateHabit, 
    deleteHabit,
    markHabitAsCompleted 
} = require('../controllers/HabitController');

// Create a new habit
router.post('/', authenticate, createHabit);

// Get all habits for the logged-in user
router.get('/', authenticate, getHabits);

// ✅ Get habit by ID
router.get('/:id', authenticate, getHabitById);

// Update habit
router.put('/:id', authenticate, updateHabit);

// Delete habit
router.delete('/:id', authenticate, deleteHabit);

// Mark habit as completed
router.post('/:id/complete', authenticate, markHabitAsCompleted);


router.patch("/:id/status", authenticate, updateHabitStatus);


module.exports = router;


