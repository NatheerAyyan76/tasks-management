import {
  ConflictException,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcrypt';
import { v6 as uuid } from 'uuid';
import { users, sessions, User } from '../data/store';
import { RegisterDto } from './dtos/register.dto';
import { LoginDto } from './dtos/login.dto';
import { Role } from '../common/enums/role.enum';

@Injectable()
export class AuthService {
  constructor(private readonly jwtService: JwtService) {}

  async register(dto: RegisterDto) {

    
    const exists = users.find((u) => u.email === dto.email);
    if (exists) {
      throw new ConflictException('Email already in use');
    }

    const hashedPassword = await bcrypt.hash(dto.password, 10);

    const newUser: User = {
      id: uuid(),
      name: dto.name,
      email: dto.email,
      password: hashedPassword,
      role: Role.USER,
      bio: '',
    };
    users.push(newUser);

    const token = this.generateTokenAndSession(newUser);

    return {
      token,
      user: this.sanitize(newUser),
    };
  }

  async login(dto: LoginDto) {
    const user = users.find((u) => u.email === dto.email);
 
    if (!user || !(await bcrypt.compare(dto.password, user.password))) {
      throw new UnauthorizedException('Invalid email or password');
    }

    const token = this.generateTokenAndSession(user);

    return {
      token,
      user: this.sanitize(user),
    };
  }

  logout(token: string) {
    sessions.delete(token);
    return { message: 'Logout successful' };
  }

  getMe(userId: string) {
    const user = users.find((u) => u.id === userId);
    if (!user) {
      throw new UnauthorizedException('User not found');
    }
    return this.sanitize(user);
  }

  private generateTokenAndSession(user: User): string {
    const payload = {
      sub: user.id,
      email: user.email,
      role: user.role,
      name: user.name,
    };

    const token = this.jwtService.sign(payload);
    sessions.set(token, user.id);

    return token;
  }

  private sanitize(user: User) {
    const { password, ...safeUser } = user;
    return safeUser;
  }
}
