import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';

const roles = ['Student', 'HR', 'Admin'];

const UserSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, index: true },
    passwordHash: { type: String, required: true },
    role: { type: String, enum: roles, default: 'Student', index: true },
    oauthProvider: { type: String },
    oauthId: { type: String },
  },
  { timestamps: true }
);

UserSchema.methods.comparePassword = async function comparePassword(password) {
  return bcrypt.compare(password, this.passwordHash);
};

export const User = mongoose.model('User', UserSchema);
export const USER_ROLES = roles;

