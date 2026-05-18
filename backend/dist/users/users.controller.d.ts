import { UsersService } from './users.service';
import { UserRole } from './entities/user.entity';
export declare class UsersController {
    private readonly usersService;
    constructor(usersService: UsersService);
    findAll(role?: UserRole): Promise<import("./entities/user.entity").User[]>;
    create(userData: {
        name: string;
        email: string;
        role: UserRole;
    }): Promise<import("./entities/user.entity").User>;
}
