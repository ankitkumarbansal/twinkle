// models/User.js
const mongoose = require('mongoose');
const bcrypt   = require('bcryptjs');
const jwt      = require('jsonwebtoken');

const addressSchema = new mongoose.Schema({
  label:    { type: String, enum: ['Home','Work','Other'], default: 'Home' },
  fullName: { type: String, required: true },
  phone:    { type: String, required: true },
  line1:    { type: String, required: true },
  line2:    String,
  city:     { type: String, required: true },
  state:    { type: String, required: true },
  pincode:  { type: String, required: true, match: /^\d{6}$/ },
  isDefault:{ type: Boolean, default: false },
}, { _id: true });

const userSchema = new mongoose.Schema({
  name:     { type: String, required: [true,'Name is required'], trim: true },
  email:    { type: String, required: [true,'Email is required'], unique: true, lowercase: true, match: [/^\S+@\S+\.\S+$/, 'Invalid email'] },
  phone:    { type: String, match: [/^\d{10}$/, 'Phone must be 10 digits'] },
  password: { type: String, required: [true,'Password is required'], minlength: 6, select: false },
  avatar:   { type: String, default: '' },
  gender:   { type: String, enum: ['Male','Female','Other',''] },
  dob:      Date,
  role:     { type: String, enum: ['user','admin','seller'], default: 'user' },
  isVerified:     { type: Boolean, default: false },
  isActive:       { type: Boolean, default: true },
  addresses:      [addressSchema],
  plusCoins:      { type: Number, default: 0 },
  plusMembership: { type: Boolean, default: false },
  savedPayments:  [{
    type:       String,   // 'card' | 'upi' | 'wallet'
    label:      String,
    maskedInfo: String,
    provider:   String,
  }],
  resetPasswordToken:   String,
  resetPasswordExpire:  Date,
  lastLogin:            Date,
}, { timestamps: true });

// ── Pre-save: hash password ───────────────────────────────────────────────────
userSchema.pre('save', async function (next) {
  if (!this.isModified('password')) return next();
  this.password = await bcrypt.hash(this.password, 12);
  next();
});

// ── Instance Methods ──────────────────────────────────────────────────────────
userSchema.methods.matchPassword = async function (plain) {
  return bcrypt.compare(plain, this.password);
};

userSchema.methods.getSignedJWT = function () {
  return jwt.sign(
    { id: this._id, role: this.role },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRE || '30d' }
  );
};

userSchema.methods.toPublic = function () {
  const obj = this.toObject();
  delete obj.password;
  delete obj.resetPasswordToken;
  delete obj.resetPasswordExpire;
  return obj;
};

module.exports = mongoose.model('User', userSchema);
