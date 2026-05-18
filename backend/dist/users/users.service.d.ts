import { OnModuleInit } from '@nestjs/common';
import { Repository } from 'typeorm';
import { User, UserRole } from './entities/user.entity';
export declare class UsersService implements OnModuleInit {
    private readonly userRepository;
    constructor(userRepository: Repository<User>);
    onModuleInit(): Promise<void>;
    findById(id: string): Promise<User | null>;
    findAll(role?: UserRole): Promise<User[]>;
    create(userData: Partial<User>): Promise<User>;
}
