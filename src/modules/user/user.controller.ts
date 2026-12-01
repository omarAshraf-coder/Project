import { Response } from 'express';
import { AuthRequest } from '../../middleware/auth.middleware';
import { UserService } from './user.service';

export class UserController {
  private userService: UserService;

  constructor() {
    this.userService = new UserService();
  }

  private getUserId(req: AuthRequest): string {
    const id = req.user?.id || req.user?.userId || req.user?.sub;
    if (!id) {
      throw new Error('Unauthorized');
    }
    return String(id);
  }

  signup = async (req: AuthRequest, res: Response): Promise<void> => {
    try {
      const result = await this.userService.signup(req.body);
      res.status(201).json(result);
    } catch (error) {
      res.status(400).json({ message: error instanceof Error ? error.message : 'Error' });
    }
  };

  sendVerificationOtp = async (req: AuthRequest, res: Response): Promise<void> => {
    try {
      const email = req.body.email || req.user?.email;
      if (!email) {
        res.status(400).json({ message: 'Email is required' });
        return;
      }
      const result = await this.userService.sendVerificationOtp(email);
      res.status(200).json(result);
    } catch (error) {
      res.status(400).json({ message: error instanceof Error ? error.message : 'Error' });
    }
  };

  verifyEmailOtp = async (req: AuthRequest, res: Response): Promise<void> => {
    try {
      const { email, otp } = req.body;
      const targetEmail = email || req.user?.email;
      if (!targetEmail || !otp) {
        res.status(400).json({ message: 'Email and OTP are required' });
        return;
      }
      const result = await this.userService.verifyEmailOtp(targetEmail, otp);
      res.status(200).json(result);
    } catch (error) {
      res.status(400).json({ message: error instanceof Error ? error.message : 'Error' });
    }
  };

  login = async (req: AuthRequest, res: Response): Promise<void> => {
    try {
      const result = await this.userService.login(req.body);
      res.status(200).json(result);
    } catch (error) {
      res.status(400).json({ message: error instanceof Error ? error.message : 'Error' });
    }
  };

  requestEnableTwoFactor = async (req: AuthRequest, res: Response): Promise<void> => {
    try {
      const userId = this.getUserId(req);
      const result = await this.userService.requestEnableTwoFactor(userId);
      res.status(200).json(result);
    } catch (error) {
      res.status(400).json({ message: error instanceof Error ? error.message : 'Error' });
    }
  };

  confirmEnableTwoFactor = async (req: AuthRequest, res: Response): Promise<void> => {
    try {
      const userId = this.getUserId(req);
      const { otp } = req.body;
      if (!otp) {
        res.status(400).json({ message: 'OTP is required' });
        return;
      }
      const result = await this.userService.confirmEnableTwoFactor(userId, otp);
      res.status(200).json(result);
    } catch (error) {
      res.status(400).json({ message: error instanceof Error ? error.message : 'Error' });
    }
  };

  confirmLoginTwoFactor = async (req: AuthRequest, res: Response): Promise<void> => {
    try {
      const { email, otp } = req.body;
      const targetEmail = email || req.user?.email;
      if (!targetEmail || !otp) {
        res.status(400).json({ message: 'Email and OTP are required' });
        return;
      }
      const result = await this.userService.confirmLoginTwoFactor(targetEmail, otp);
      res.status(200).json(result);
    } catch (error) {
      res.status(400).json({ message: error instanceof Error ? error.message : 'Error' });
    }
  };

  forgotPassword = async (req: AuthRequest, res: Response): Promise<void> => {
    try {
      const { email } = req.body;
      if (!email) {
        res.status(400).json({ message: 'Email is required' });
        return;
      }
      const result = await this.userService.forgotPassword(email);
      res.status(200).json(result);
    } catch (error) {
      res.status(400).json({ message: error instanceof Error ? error.message : 'Error' });
    }
  };

  resetPassword = async (req: AuthRequest, res: Response): Promise<void> => {
    try {
      const { email, otp, newPassword, password } = req.body;
      const finalPassword = newPassword || password;
      if (!email || !otp || !finalPassword) {
        res.status(400).json({ message: 'Email, OTP, and new password are required' });
        return;
      }
      const result = await this.userService.resetPassword(email, otp, finalPassword);
      res.status(200).json(result);
    } catch (error) {
      res.status(400).json({ message: error instanceof Error ? error.message : 'Error' });
    }
  };

  googleAuth = async (req: AuthRequest, res: Response): Promise<void> => {
    try {
      const result = await this.userService.googleAuth(req.body);
      res.status(200).json(result);
    } catch (error) {
      res.status(400).json({ message: error instanceof Error ? error.message : 'Error' });
    }
  };

  logout = async (req: AuthRequest, res: Response): Promise<void> => {
    try {
      const rawHeader = req.headers.token || req.headers.authorization;
      let token = req.token || (Array.isArray(rawHeader) ? rawHeader[0] : rawHeader);

      if (!token) {
        res.status(400).json({ message: 'Token is required' });
        return;
      }

      if (token.startsWith('Bearer ')) {
        token = token.slice(7).trim();
      }

      const result = await this.userService.revokeToken(token);
      res.status(200).json(result);
    } catch (error) {
      res.status(400).json({ message: error instanceof Error ? error.message : 'Error' });
    }
  };

  getProfile = async (req: AuthRequest, res: Response): Promise<void> => {
    try {
      const userId = this.getUserId(req);
      const user = await this.userService.getProfile(userId);
      res.status(200).json({ user });
    } catch (error) {
      res.status(400).json({ message: error instanceof Error ? error.message : 'Error' });
    }
  };

  toggleFollow = async (req: AuthRequest, res: Response): Promise<void> => {
    try {
      const userId = this.getUserId(req);
      const rawId = req.params.id;
      const targetId = Array.isArray(rawId) ? rawId[0] : rawId;
      if (!targetId) {
        res.status(400).json({ message: 'Target user id is required' });
        return;
      }
      const result = await this.userService.toggleFollow(userId, targetId);
      res.status(200).json(result);
    } catch (error) {
      res.status(400).json({ message: error instanceof Error ? error.message : 'Error' });
    }
  };
}