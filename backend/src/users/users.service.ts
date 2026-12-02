import { Injectable } from '@nestjs/common';
import { PasswordHasher } from '@nestjs/authentication';
import { PrismaService } from '../prisma/prisma.service.js';

@Injectable()
export class UsersService {
    constructor(
        private readonly prisma: PrismaService,
        private readonly passwordHasher: PasswordHasher,
    ) { }

    async findById(id: string) {
        return this.prisma.user.findUnique({
            where: { id },
            select: {
                id: true,
                email: true,
                name: true,
            },
        });
    }
    async updateUser(
        body: { name?: string; email?: string; password?: string },
        id: string,
    ) {
        const data = {
            name: body.name,
            email: body.email,
            ...(body.password && { passwordHash: await this.passwordHasher.hash(body.password) }),
        };
        return this.prisma.user.update({
            where: { id },
            data,
            select: {
                id: true,
                name: true,
                email: true,
            },
        });
    }
}