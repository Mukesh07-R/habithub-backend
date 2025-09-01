const Habit = require('../models/Habit');

// CREATE a habit
const createHabit = async (req, res) => {
  const { name, frequency } = req.body;

  if (!name || name.trim() === '') {
    return res.status(400).json({ message: 'Habit name is required' });
  }

  const allowedFrequencies = ['daily', 'weekly'];
  if (frequency && !allowedFrequencies.includes(frequency)) {
    return res.status(400).json({ message: 'Invalid frequency. Must be daily or weekly.' });
  }

  try {
    const habit = new Habit({
      name: name.trim(),
      frequency: frequency || 'daily',
      user: req.user.userId
    });

    await habit.save();
    res.status(201).json(habit);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// GET all habits for the logged-in user
const getHabits = async (req, res) => {
  try {
    const habits = await Habit.find({ user: req.user.userId });
    res.json(habits);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// GET a single habit by ID
const getHabitById = async (req, res) => {
  try {
    const habit = await Habit.findOne({ _id: req.params.id, user: req.user.userId });
    if (!habit) {
      return res.status(404).json({ message: 'Habit not found or unauthorized' });
    }
    res.json(habit);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// UPDATE a habit (name/frequency)
const updateHabit = async (req, res) => {
  const { name, frequency } = req.body;

  if (name && name.trim() === '') {
    return res.status(400).json({ message: 'Habit name cannot be empty' });
  }

  if (frequency) {
    const allowedFrequencies = ['daily', 'weekly'];
    if (!allowedFrequencies.includes(frequency)) {
      return res.status(400).json({ message: 'Invalid frequency. Must be daily or weekly.' });
    }
  }

  try {
    const habit = await Habit.findOneAndUpdate(
      { _id: req.params.id, user: req.user.userId },
      req.body,
      { new: true }
    );

    if (!habit) {
      return res.status(404).json({ message: 'Habit not found or unauthorized' });
    }

    res.json(habit);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// DELETE a habit
const deleteHabit = async (req, res) => {
  try {
    const habit = await Habit.findOneAndDelete({
      _id: req.params.id,
      user: req.user.userId
    });

    if (!habit) {
      return res.status(404).json({ message: 'Habit not found or unauthorized' });
    }

    res.json({ message: 'Habit deleted successfully' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// MARK a habit as completed (for a specific date)
const markHabitAsCompleted = async (req, res) => {
  const habitId = req.params.id;
  let { date } = req.body;

  try {
    const habit = await Habit.findOne({
      _id: habitId,
      user: req.user.userId
    });

    if (!habit) {
      return res.status(404).json({ message: 'Habit not found or unauthorized' });
    }

    if (!date) {
      date = new Date();
    }

    const dateToAdd = new Date(date).toDateString();

    const alreadyMarked = habit.completedDates?.some(
      (d) => new Date(d).toDateString() === dateToAdd
    );

    if (alreadyMarked) {
      return res.status(400).json({ message: 'Habit already marked as completed for this date' });
    }

    habit.completedDates.push(new Date(date));
    await habit.save();

    res.json({ message: 'Habit marked as complete', habit });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// ✅ UPDATE status (Pending / Completed / Skipped)
const updateHabitStatus = async (req, res) => {
  const { id } = req.params;
  const { status } = req.body;

  const allowedStatuses = ["Pending", "Completed", "Skipped"];
  if (!allowedStatuses.includes(status)) {
    return res.status(400).json({ message: "Invalid status" });
  }

  try {
    const habit = await Habit.findOneAndUpdate(
      { _id: id, user: req.user.userId },
      { status },
      { new: true }
    );

    if (!habit) {
      return res.status(404).json({ message: "Habit not found or unauthorized" });
    }

    res.json(habit);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

module.exports = {
  createHabit,getHabits,getHabitById,updateHabit,  deleteHabit,  markHabitAsCompleted,  updateHabitStatus, // ✅ export new function
};
