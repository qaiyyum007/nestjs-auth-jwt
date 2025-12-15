import {
  BadRequestException,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { UserService } from 'src/user/user.service';
import { RegisterDto } from './dto/Register.dto';
import * as bcrypt from 'bcrypt';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';

@Injectable()
export class AuthService {
  constructor(
    private readonly userService: UserService,
    private readonly jwtService: JwtService,
    private readonly configService: ConfigService,

  ) {}

  async registration(dto: RegisterDto) {
    const user = await this.userService.findByEmail(dto.email);
    if (user) {
      throw new BadRequestException(
        'User with this email already exists',
      );
    }

    const hashedPassword = await bcrypt.hash(dto.password, 10);

    const newUser = await this.userService.create({
      name: dto.name,
      email: dto.email,
      password: hashedPassword,
    });

    return newUser;
  }

async validateUser(email: string, password: string) {
  const user = await this.userService.findByEmail(email);
  if (!user) return null;

  const valid = await bcrypt.compare(password, user.password);
  if (!valid) return null;

  const { password: _, refreshToken, ...result } = user;
  return result;
}

async login(user: any) {
  const tokens = this.generateTokens(user);
  const hashedRefreshToken = await bcrypt.hash(
    tokens.refreshToken,
    10,
  );

  await this.userService.updateRefreshToken(
    user.id,
    hashedRefreshToken,
  );

  return tokens;
}



generateTokens(user: any) {
  const payload = {
    sub: user.id,
    email: user.email,
  };

  const accessToken = this.jwtService.sign(payload, {
    secret: this.configService.get<string>('JWT_ACCESS_SECRET'),
    expiresIn: this.configService.get<string>('JWT_ACCESS_EXPIRES_IN'),
  });

  const refreshToken = this.jwtService.sign(payload, {
    secret: this.configService.get<string>('JWT_REFRESH_SECRET'),
    expiresIn: this.configService.get<string>('JWT_REFRESH_EXPIRES_IN'),
  });

  return {
    accessToken,
    refreshToken,
  };
}


async refreshAccessToken(refreshToken: string) {
  const payload = this.jwtService.verify(refreshToken, {
    secret: process.env.JWT_REFRESH_SECRET,
  });

  const user = await this.userService.findByIdWithRefreshToken(
    payload.sub,
  );

  if (!user || !user.refreshToken) {
    throw new UnauthorizedException();
  }

  const isValid = await bcrypt.compare(
    refreshToken,
    user.refreshToken,
  );

  if (!isValid) {
    throw new UnauthorizedException();
  }

  const newAccessToken = this.jwtService.sign(
    {
      sub: user.id,
      email: user.email,
    },
    { expiresIn: '15m' },
  );

  return { accessToken: newAccessToken };
}


}
