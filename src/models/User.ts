import bcrypt from 'bcrypt';
import { Schema, model, type HydratedDocument } from 'mongoose';

export interface IUser {
  email: string;
  password: string;
}

const userSchema = new Schema<IUser>(
  {
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    password: { type: String, required: true },
  },
  { timestamps: true }
);

export const hashPassword = (password: string) => bcrypt.hash(password, 10); 
export const UserModel = model<IUser>('User', userSchema);
export type UserDocument = HydratedDocument<IUser>;
