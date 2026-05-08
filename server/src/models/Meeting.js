import mongoose from 'mongoose';

const actionItemSchema = new mongoose.Schema(
  {
    task: {
      type: String,
      required: true,
      trim: true
    },
    assignee: {
      type: String,
      default: '',
      trim: true
    },
    deadline: {
      type: String,
      default: '',
      trim: true
    },
    status: {
      type: String,
      enum: ['open', 'in-progress', 'done'],
      default: 'open'
    }
  },
  { _id: false }
);

const meetingSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
      trim: true
    },
    transcript: {
      type: String,
      required: true
    },
    summary: {
      type: String,
      default: ''
    },
    actionItems: {
      type: [actionItemSchema],
      default: []
    },
    importantPoints: {
      type: [String],
      default: []
    },
    decisions: {
      type: [String],
      default: []
    },
    detectedPeople: {
      type: [String],
      default: []
    },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true
    }
  },
  {
    timestamps: true
  }
);

export default mongoose.model('Meeting', meetingSchema);
