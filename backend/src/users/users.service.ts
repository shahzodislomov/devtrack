import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service.js';
import * as bcrypt from 'bcrypt';

@Injectable()
export class UsersService {
    constructor(private readonly prisma: PrismaService) { }

    async getAllUsers() {
        return this.prisma.user.findMany({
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
            ...(body.password && {
                passwordHash: await bcrypt.hash(body.password, 12),
            }),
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