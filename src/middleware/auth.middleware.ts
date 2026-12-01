import { Request, Response, NextFunction } from 'express';
import jwt, { JwtPayload } from 'jsonwebtoken';
import { RevokedTokenModel } from '../modules/user/revoked-token.model';

export interface AuthUserPayload extends JwtPayload {
  id?: string;
  userId?: string;
  email?: string;
}

export interface AuthRequest extends Request {
  user?: AuthUserPayload;
  token?: string;
}

export const auth = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  const rawHeader = req.headers.token || req.headers.authorization;
  let token = Array.isArray(rawHeader) ? rawHeader[0] : rawHeader;

  if (!token) {
    res.status(401).json({ message: 'Token is missing' });
    return;
  }

  if (token.startsWith('Bearer ')) {
    token = token.slice(7).trim();
  }

  try {
    const isRevoked = await RevokedTokenModel.findOne({ token });
    if (isRevoked) {
      res.status(401).json({ message: 'Token has been revoked' });
      return;
    }

    const secret = process.env.JWT_SECRET || 'secretKey';
    const decoded = jwt.verify(token, secret) as AuthUserPayload;
    req.user = decoded;
    req.token = token;
    next();
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Invalid token';
    res.status(401).json({ message: 'Invalid token', error: message });
  }
};