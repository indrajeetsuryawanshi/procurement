import mongoose from 'mongoose';
import { Roles } from '../types/roles.js';

const { Schema } = mongoose;

const UserSchema = new Schema(
  {
    name: { type: String, required: true },
    email: { type: String, trim: true, lowercase: true, sparse: true, unique: true },
    phone: { type: String, trim: true, sparse: true, unique: true },
    password: { type: String, required: true },
    role: { type: String, enum: Object.values(Roles), required: true },
    managerId: { type: Schema.Types.ObjectId, ref: 'User', default: null },
  },
  { timestamps: true }
);



export const User = mongoose.model('User', UserSchema);

