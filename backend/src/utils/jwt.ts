import jwt, { SignOptions, VerifyOptions } from 'jsonwebtoken';

const SECRET = process.env.JWT_SECRET || 'dev-secret-key-change-in-production';
const EXPIRATION = process.env.JWT_EXPIRATION || '7d';

export interface JWTPayload {
  userId: string;
  role: 'Founder' | 'General Manager' | 'Worker';
  departmentId?: string;
  iat?: number;
  exp?: number;
}

export const jwtUtils = {
  sign(payload: Omit<JWTPayload, 'iat' | 'exp'>): string {
    const options: SignOptions = {
      expiresIn: EXPIRATION as any, // Acceptable in this context; ms package type compatibility
      algorithm: 'HS256',
    };
    return jwt.sign(payload, SECRET, options);
  },

  verify(token: string): JWTPayload {
    const options: VerifyOptions = {
      algorithms: ['HS256'],
    };
    const decoded = jwt.verify(token, SECRET, options) as JWTPayload;
    return decoded;
  },

  decode(token: string): JWTPayload | null {
    try {
      return jwt.decode(token) as JWTPayload;
    } catch {
      return null;
    }
  },
};
