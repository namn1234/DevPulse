import mongoose from 'mongoose';

const goalProgressSchema = new mongoose.Schema(
  {
    date: {
      type: String, // format YYYY-MM-DD
      required: true,
    },
    count: {
      type: Number,
      required: true,
      default: 0,
    },
  },
  { _id: false }
);

const goalSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    title: {
      type: String,
      required: [true, 'Goal title is required'],
      trim: true,
    },
    type: {
      type: String,
      enum: ['daily', 'weekly', 'monthly'],
      required: true,
    },
    targetCount: {
      type: Number,
      required: true,
      min: [1, 'Target count must be at least 1'],
    },
    unit: {
      type: String,
      default: 'hours',
      trim: true,
    },
    progress: [goalProgressSchema],
    streak: {
      type: Number,
      default: 0,
    },
  },
  {
    timestamps: true,
  }
);

const Goal = mongoose.model('Goal', goalSchema);
export default Goal;
export { goalProgressSchema };
