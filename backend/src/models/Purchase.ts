import mongoose, { Document, Schema } from 'mongoose';

export interface IPurchase extends Document {
  userId: mongoose.Types.ObjectId;
  productName: string;
  amount: number;
  creditsEarned: number;
  referralCredited: boolean; // Whether referral credits were awarded
  createdAt: Date;
}

const PurchaseSchema: Schema = new Schema({
  userId: {
    type: Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  productName: {
    type: String,
    required: true,
    default: 'Digital Product'
  },
  amount: {
    type: Number,
    required: true,
    min: 0
  },
  creditsEarned: {
    type: Number,
    default: 0,
    min: 0
  },
  referralCredited: {
    type: Boolean,
    default: false
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

export default mongoose.model<IPurchase>('Purchase', PurchaseSchema);