import { Response } from 'express';
import { AuthRequest } from '../middleware/auth';
import User from '../models/User';
import Referral from '../models/Referral';

/**
 * Get dashboard statistics for the authenticated user
 */
export const getDashboard = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const userId = req.userId;

    if (!userId) {
      res.status(401).json({ error: 'Unauthorized' });
      return;
    }

    // Get user details
    const user = await User.findById(userId);
    if (!user) {
      res.status(404).json({ error: 'User not found' });
      return;
    }

    // Get all referrals made by this user
    const referrals = await Referral.find({ referrerId: userId })
      .populate('referredId', 'name email createdAt')
      .sort({ createdAt: -1 });

    // Calculate statistics
    const totalReferrals = referrals.length;
    const convertedReferrals = referrals.filter(r => r.status === 'converted').length;
    const totalCreditsEarned = user.credits;

    // Prepare referral details
    const referralDetails = referrals.map(r => {
      const referred = r.referredId as any;
      return {
        id: r._id,
        name: referred?.name || 'Unknown',
        email: referred?.email || 'Unknown',
        status: r.status,
        creditsAwarded: r.creditsAwarded,
        createdAt: r.createdAt,
        convertedAt: r.convertedAt
      };
    });

    res.status(200).json({
      user: {
        id: (user._id).toString(),
        name: user.name,
        email: user.email,
        referralCode: user.referralCode,
        credits: user.credits,
        hasPurchased: user.hasPurchased
      },
      stats: {
        totalReferrals,
        convertedReferrals,
        totalCreditsEarned
      },
      referrals: referralDetails,
      referralLink: `${process.env.FRONTEND_URL || 'http://localhost:3000'}/register?r=${user.referralCode}`
    });
  } catch (error: any) {
    console.error('Dashboard error:', error);
    res.status(500).json({ error: 'Server error fetching dashboard data' });
  }
};

/**
 * Get user profile
 */
export const getProfile = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const userId = req.userId;

    if (!userId) {
      res.status(401).json({ error: 'Unauthorized' });
      return;
    }

    const user = await User.findById(userId).select('-password');
    if (!user) {
      res.status(404).json({ error: 'User not found' });
      return;
    }

    res.status(200).json({
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        referralCode: user.referralCode,
        credits: user.credits,
        hasPurchased: user.hasPurchased,
        referredBy: user.referredBy,
        createdAt: user.createdAt
      }
    });
  } catch (error: any) {
    console.error('Profile error:', error);
    res.status(500).json({ error: 'Server error fetching profile' });
  }
};