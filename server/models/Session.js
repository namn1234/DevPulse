import mongoose from 'mongoose';

const sessionSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    projectId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Project',
      default: null,
    },
    language: {
      type: String,
      default: 'Other',
      trim: true,
    },
    type: {
      type: String,
      enum: ['feature', 'bug', 'refactor', 'learning', 'other'],
      default: 'feature',
    },
    mood_before: {
      emoji: { type: String, default: '😐' },
      score: { type: Number, default: 5 },
    },
    mood_after: {
      emoji: { type: String, default: '😐' },
      score: { type: Number, default: 5 },
    },
    notes: {
      type: String,
      default: '',
    },
    startTime: {
      type: Date,
      required: true,
      default: Date.now,
    },
    endTime: {
      type: Date,
      default: null,
    },
    durationMinutes: {
      type: Number,
      default: 0,
    },
  },
  {
    timestamps: true,
  }
);

const Session = mongoose.model('Session', sessionSchema);
export default Session;
