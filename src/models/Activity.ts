import { Schema, model, Types, type HydratedDocument } from 'mongoose';

export interface IActivity {
  userId: Types.ObjectId;
  title: string;
  description?: string;
  type: Types.ObjectId;
  duration?: number | null;
  reps?: number | null;
  distance?: number | null;
}

const activitySchema = new Schema<IActivity>(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    title: { type: String, required: true, trim: true },
    description: { type: String, trim: true },
    type: {
      type: Schema.Types.ObjectId,
      ref: 'ActivityType',
      required: true,
      index: true,
    },
    duration: {
      type: Number,
      default: null,
      min: 0,
    },
    reps: {
      type: Number,
      default: null,
      min: 0,
    },
    distance: {
      type: Number,
      default: null,
      min: 0,
    },
  },
  { timestamps: true }
);

export const Activity = model<IActivity>('Activity', activitySchema);
export type ActivityDocument = HydratedDocument<IActivity>;