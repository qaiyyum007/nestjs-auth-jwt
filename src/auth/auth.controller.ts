import { Body, Controller, Get, Post, Req, UseGuards } from '@nestjs/common';
import { AuthService } from './auth.service';
import { RegisterDto } from './dto/Register.dto';
import { JwtAuthGuard } from './guard/auth.guard';
import { LoginDto } from './dto/Login.dto';
import { LocalAuthGuard } from './guard/local.guard';

@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

 @Post('register')
  register(@Body() dto: RegisterDto) {
    return this.authService.registration(dto);
  }

@UseGuards(LocalAuthGuard)
@Post('login')
login(@Req() req) {
  return this.authService.login(req.user);
}


@UseGuards(JwtAuthGuard)
  @Get('profile')
  profile(@Req() req) {
    return req.user;
  }

@Post('refresh')
async refresh(@Body('refreshToken') token: string) {
  return this.authService.refreshAccessToken(token);
}

}
