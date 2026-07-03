import { Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { compare, hash } from 'bcrypt';

import { AuthenticationDto } from './dto/authentication.dto';
import { AuthenticatedRequest } from '../_middlewares/authentication.middleware';

@Injectable()
export class AuthenticationService {
  constructor(private jwtService: JwtService) {}

  async signIn(
    credentials: AuthenticationDto,
  ): Promise<{ accessToken: string }> {
    const email = 'admin@capstonai.com';
    const password = await this.hashPassword('fIzp?zSSYF!H9v4Q#iJki#RyOV@');

    if (email !== credentials.email) {
      throw new UnauthorizedException();
    }

    const validCredentials = await compare(credentials.password, password);

    if (!validCredentials) {
      throw new UnauthorizedException();
    }

    const userRestInfo: AuthenticatedRequest['user'] = {
      email: email,
    };

    return {
      accessToken: await this.jwtService.signAsync({
        user: userRestInfo,
      }),
    };
  }

  private async hashPassword(password: string) {
    const saltRounds = 10;
    return hash(password, saltRounds);
  }
}
