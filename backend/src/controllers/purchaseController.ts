import { Response } from 'express';
import mongoose from 'mongoose';
import { AuthRequest } from '../middleware/auth';
import User from '../models/User';
import Purchase from '../models/Purchase';
import Referral from '../models/Referral';

const REFERRAL_CREDIT_AMOUNT = 2;

/**
 * Process a purchase
 * Awards credits to both referrer and referred user on first purchase
 */
export const makePurchase = async (req: AuthRequest, res: Response): Promise<void> => {
  const session = await mongoose.startSession();
  session.startTransaction();

  try {
    const { productName = 'Digital Product', amount = 100 } = req.body;
    const userId = req.userId;

    if (!userId) {
      await session.abortTransaction();
      res.status(401).json({ error: 'Unauthorized' });
      return;
    }

    // Validation
    if (amount <= 0) {
      await session.abortTransaction();
      res.status(400).json({ error: 'Invalid purchase amount' });
      return;
    }

    // Get user
    const user = await User.findById(userId).session(session);
    if (!user) {
      await session.abortTransaction();
      res.status(404).json({ error: 'User not found' });
      return;
    }

    // Check if this is first purchase
    const isFirstPurchase = !user.hasPurchased;
    let creditsEarned = 0;
    let referralCredited = false;

    // If first purchase and user was referred, award credits
    if (isFirstPurchase && user.referredBy) {
      // Find referrer
      const referrer = await User.findOne({ referralCode: user.referredBy }).session(session);
      
      if (referrer) {
        // Find referral record
        const referralRecord = await Referral.findOne({
          referrerId: referrer._id,
          referredId: user._id,
          status: 'pending'
        }).session(session);

        if (referralRecord && !referralRecord.creditsAwarded) {
          // Award credits to both users
          referrer.credits += REFERRAL_CREDIT_AMOUNT;
          user.credits += REFERRAL_CREDIT_AMOUNT;
          
          await referrer.save({ session });
          
          // Update referral record
          referralRecord.status = 'converted';
          referralRecord.creditsAwarded = true;
          referralRecord.convertedAt = new Date();
          await referralRecord.save({ session });
          
          creditsEarned = REFERRAL_CREDIT_AMOUNT;
          referralCredited = true;
        }
      }
    }

    // Mark user as having purchased
    user.hasPurchased = true;
    await user.save({ session });

    // Create purchase record
    const purchase = new Purchase({
      userId: user._id,
      productName,
      amount,
      creditsEarned,
      referralCredited
    });
    await purchase.save({ session });

    await session.commitTransaction();

    res.status(200).json({
      message: 'Purchase successful',
      purchase: {
        id: purchase._id,
        productName: purchase.productName,
        amount: purchase.amount,
        creditsEarned: purchase.creditsEarned,
        referralCredited: purchase.referralCredited
      },
      user: {
        credits: user.credits,
        hasPurchased: user.hasPurchased
      }
    });
  } catch (error: any) {
    await session.abortTransaction();
    console.error('Purchase error:', error);
    res.status(500).json({ error: 'Server error during purchase' });
  } finally {
    session.endSession();
  }
};

/**
 * Get user's purchase history
 */
export const getPurchaseHistory = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const userId = req.userId;

    if (!userId) {
      res.status(401).json({ error: 'Unauthorized' });
      return;
    }

    const purchases = await Purchase.find({ userId }).sort({ createdAt: -1 });

    res.status(200).json({
      purchases: purchases.map(p => ({
        id: p._id,
        productName: p.productName,
        amount: p.amount,
        creditsEarned: p.creditsEarned,
        referralCredited: p.referralCredited,
        createdAt: p.createdAt
      }))
    });
  } catch (error: any) {
    console.error('Get purchase history error:', error);
    res.status(500).json({ error: 'Server error fetching purchase history' });
  }
};