import mongoose, { Document, Schema } from 'mongoose';

export interface IReferral extends Document {
  referrerId: mongoose.Types.ObjectId; // User who referred
  referredId: mongoose.Types.ObjectId; // User who was referred
  status: 'pending' | 'converted'; // pending = signed up, converted = made purchase
  creditsAwarded: boolean;
  createdAt: Date;
  convertedAt?: Date;
}

const ReferralSchema: Schema = new Schema({
  referrerId: {
    type: Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  referredId: {
    type: Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  status: {
    type: String,
    enum: ['pending', 'converted'],
    default: 'pending'
  },
  creditsAwarded: {
    type: Boolean,
    default: false
  },
  createdAt: {
    type: Date,
    default: Date.now
  },
  convertedAt: {
    type: Date
  }
});

// Compound index to prevent duplicate referrals
ReferralSchema.index({ referrerId: 1, referredId: 1 }, { unique: true });

export default mongoose.model<IReferral>('Referral', ReferralSchema);