import mongoose from 'mongoose';

const bugSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
      trim: true,
    },
    severity: {
      type: String,
      enum: ['low', 'medium', 'high', 'critical'],
      default: 'medium',
    },
    status: {
      type: String,
      enum: ['open', 'fixed'],
      default: 'open',
    },
    fixedAt: {
      type: Date,
      default: null,
    },
  },
  {
    timestamps: true,
  }
);

const milestoneSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
      trim: true,
    },
    completed: {
      type: Boolean,
      default: false,
    },
  },
  {
    timestamps: true,
  }
);

const projectSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    name: {
      type: String,
      required: [true, 'Project name is required'],
      trim: true,
    },
    description: {
      type: String,
      default: '',
    },
    techStack: {
      type: [String],
      default: [],
    },
    status: {
      type: String,
      enum: ['planning', 'active', 'paused', 'shipped'],
      default: 'active',
    },
    repoUrl: {
      type: String,
      default: '',
      trim: true,
    },
    milestones: [milestoneSchema],
    bugs: [bugSchema],
  },
  {
    timestamps: true,
  }
);

const Project = mongoose.model('Project', projectSchema);
export default Project;
export { bugSchema, milestoneSchema };
