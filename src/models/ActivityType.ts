import { Schema, model, type HydratedDocument } from 'mongoose';

export interface IActivityType {
  name: string;
  slug: string;
  sortOrder: number;
  unitType: number;
}
const activityTypeSchema = new Schema<IActivityType>(
  {
    name: { type: String, required: true, trim: true, unique: true },
    slug: { type: String, required: true, trim: true, lowercase: true, unique: true },
    sortOrder: { type: Number, default: 0 },
    unitType: { type: Number, required: true, default: 0 },
  },
  { timestamps: true }
);

export const ActivityType = model<IActivityType>('ActivityType', activityTypeSchema);
export type ActivityTypeDocument = HydratedDocument<IActivityType>;