import mongoose from 'mongoose';

const userSchema = new mongoose.Schema(
  {
    name: String,
    email: { type: String, unique: true },
    password: String,
    avatarUrl: String,
    bio: String,
    role: { type: String, enum: ['user', 'admin'], default: 'user' },
    favorites: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Recipe' }], // new
  },
  { timestamps: true }
);

export default mongoose.model('User', userSchema);
