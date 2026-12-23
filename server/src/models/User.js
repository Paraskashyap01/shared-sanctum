import bcrypt from 'bcryptjs';
import mongoose from 'mongoose';
import { colorForSeed } from '../utils/colors.js';

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, minlength: 2, maxlength: 40 },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
      maxlength: 254,
    },
    password: { type: String, required: true, minlength: 8, select: false },
    color: { type: String },
  },
  { timestamps: true }
);

userSchema.pre('save', async function hashPassword() {
  if (!this.color) this.color = colorForSeed(this.email);
  if (!this.isModified('password')) return;
  this.password = await bcrypt.hash(this.password, 12);
});

userSchema.methods.comparePassword = function comparePassword(candidate) {
  return bcrypt.compare(candidate, this.password);
};

userSchema.methods.toPublic = function toPublic() {
  return { id: this._id.toString(), name: this.name, email: this.email, color: this.color };
};

export const User = mongoose.model('User', userSchema);


