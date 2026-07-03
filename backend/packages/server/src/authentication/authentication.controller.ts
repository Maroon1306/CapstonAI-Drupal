import { Body, Controller, Post } from '@nestjs/common';
import { AuthenticationService } from './authentication.service';
import { ApiOperation } from '@nestjs/swagger';
import { AuthenticationDto } from './dto/authentication.dto';

@Controller('auth')
export class AuthenticationController {
  constructor(private readonly authenticationService: AuthenticationService) {}

  @Post('/signin')
  @ApiOperation({ summary: 'User Authentication' })
  signin(@Body() data: AuthenticationDto): Promise<{ accessToken: string }> {
    return this.authenticationService.signIn(data);
  }
}
