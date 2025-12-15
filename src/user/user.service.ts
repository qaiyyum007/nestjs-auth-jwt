import { Injectable } from '@nestjs/common';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import { InjectRepository } from '@nestjs/typeorm';
import { User } from './entities/user.entity';
import { Repository } from 'typeorm';

@Injectable()
export class UserService {

  constructor(@InjectRepository(User) private userRepository: Repository<User>) {}

  create(createUserDto: CreateUserDto) {
    const user=this.userRepository.create(createUserDto);
    return this.userRepository.save(user);      
  }

  findAll() {
    return this.userRepository.find();
  }

  findOne(id: number) {
    return this.userRepository.findOneBy({id});
  }

  update(id: number, updateUserDto: UpdateUserDto) {
    return this.userRepository.update(id, updateUserDto);
  }

  remove(id: number) {
    return this.userRepository.delete(id);
  }

  findByEmail(email: string) {
    return this.userRepository.findOneBy({email});
  }

  async updateRefreshToken(userId: number, refreshToken: string) {
  return this.userRepository.update(userId, {
    refreshToken,
  });
}

async findByIdWithRefreshToken(id: number) {
  return this.userRepository.findOne({
    where: { id },
    select: ['id', 'email', 'refreshToken'],
  });
}


}
