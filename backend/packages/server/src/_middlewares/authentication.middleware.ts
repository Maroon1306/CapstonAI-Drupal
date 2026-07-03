import { Injectable, NestMiddleware } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
// eslint-disable-next-line import/no-extraneous-dependencies
import { NextFunction, Request, Response } from 'express';

export interface AuthenticatedRequest extends Request {
  user?: {
    email: string;
  };
}

@Injectable()
/**
 * Middleware used to fullfil authenticated user data in request (if exists)
 */
export class AuthenticationMiddleware implements NestMiddleware {
  constructor(private jwtService: JwtService) {}

  async use(req: AuthenticatedRequest, _: Response, next: NextFunction) {
    const token = this.extractTokenFromHeader(req);

    if (token) {
      try {
        const payload = await this.jwtService.verifyAsync(token);
        // 💡 We're assigning the payload to the request object here
        // so that we can access it in our route handlers
        req.user = payload?.user;
      } catch (error) {
        // Nothing to do here
      }
    }

    next();
  }

  private extractTokenFromHeader(request?: Request): string | null {
    try {
      const [type, token] = request?.headers.authorization?.split(' ') ?? [];
      return type === 'Bearer' ? token : null;
    } catch (error) {
      return null;
    }
  }
}
