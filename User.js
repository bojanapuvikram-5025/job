const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const UserSchema = new mongoose.Schema({
  first: { type: String, required: true },
  last: { type: String, required: false }, // made optional
  email: { type: String, required: true, unique: true, lowercase: true, trim: true },
  password: { type: String }, // optional for Google
  role: { type: String, enum: ['seeker', 'employer'], required: true },
  // Seeker fields
  title: { type: String },
  about: { type: String },
  skills: { type: String },
  resumeUrl: { type: String },
  // Employer fields
  company: { type: String },
  industry: { type: String },
  bio: { type: String },
  
  googleId: { type: String } // if signed in via Google
}, { timestamps: true });

// Hash password before saving
UserSchema.pre('save', async function (next) {
  if (!this.isModified('password') || !this.password) {
    return next();
  }
  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);
  next();
});

// Match password
UserSchema.methods.matchPassword = async function (enteredPassword) {
  if (!this.password) return false;
  return await bcrypt.compare(enteredPassword, this.password);
};

module.exports = mongoose.model('User', UserSchema);
