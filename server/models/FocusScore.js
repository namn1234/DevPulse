import mongoose from 'mongoose';

const focusScoreSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    date: {
      type: String, // YYYY-MM-DD
      required: true,
    },
    score: {
      type: Number,
      required: true,
      min: 0,
      max: 100,
    },
    breakdown: {
      codingHours: { type: Number, default: 0 },
      sessionsCompleted: { type: Number, default: 0 },
      standupSubmitted: { type: Number, default: 0 },
      goalsProgressed: { type: Number, default: 0 },
      moodAverage: { type: Number, default: 0 },
    },
  },
  {
    timestamps: true,
  }
);

// Enforce one focus score record per day per user
focusScoreSchema.index({ userId: 1, date: 1 }, { unique: true });

const FocusScore = mongoose.model('FocusScore', focusScoreSchema);
export default FocusScore;
