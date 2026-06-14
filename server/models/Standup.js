import mongoose from 'mongoose';

const standupSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    yesterday: {
      type: String,
      required: [true, 'Yesterday summary is required'],
      trim: true,
    },
    today: {
      type: String,
      required: [true, 'Today summary is required'],
      trim: true,
    },
    blockers: {
      type: String,
      default: '',
      trim: true,
    },
    date: {
      type: String, // YYYY-MM-DD
      required: true,
    },
  },
  {
    timestamps: true,
  }
);

// Enforce one standup per day per user
standupSchema.index({ userId: 1, date: 1 }, { unique: true });

const Standup = mongoose.model('Standup', standupSchema);
export default Standup;
