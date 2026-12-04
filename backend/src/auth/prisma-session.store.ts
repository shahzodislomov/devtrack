import { Injectable } from '@nestjs/common';
import {
    AuthenticationStorage,
    type MfaState,
    type SessionRecord,
    type SessionStore,
} from '@nestjs/authentication';
import { PrismaService } from '../prisma/prisma.service.js';
import { Prisma } from '../generated/prisma/client.js';

@Injectable()
export class PrismaSessionStore implements SessionStore {
    constructor(
        private readonly prisma: PrismaService,
        storage: AuthenticationStorage,
    ) {
        storage.registerSource({ sessions: this });
    }

    async getSession(id: string): Promise<SessionRecord | undefined> {
        const row = await this.prisma.session.findUnique({ where: { id } });
        return row ? this.toSessionRecord(row) : undefined;
    }

    async createSession(record: SessionRecord): Promise<void> {
        await this.prisma.session.create({
            data: {
                id: record.id,
                userId: record.userId,
                createdAt: record.createdAt,
                expiresAt: record.expiresAt,
                lastActiveAt: record.lastActiveAt,
                mfa: record.mfa ?? null,
                ...(record.metadata
                    ? { metadata: record.metadata as Prisma.InputJsonObject }
                    : {}),
            },
        });

        await this.prisma.session.deleteMany({
            where: { expiresAt: { lte: record.createdAt } },
        });
    }

    async touchSession(id: string, lastActiveAt: Date): Promise<void> {
        await this.prisma.session.updateMany({
            where: {
                id,
                lastActiveAt: { lt: lastActiveAt },
            },
            data: { lastActiveAt },
        });
    }

    async deleteSession(id: string): Promise<boolean> {
        const deleted = await this.prisma.session.deleteMany({ where: { id } });
        return deleted.count > 0;
    }

    async listUserSessions(userId: string): Promise<SessionRecord[]> {
        const rows = await this.prisma.session.findMany({ where: { userId } });
        return rows.map((row) => this.toSessionRecord(row));
    }

    async deleteUserSessions(userId: string): Promise<void> {
        await this.prisma.session.deleteMany({ where: { userId } });
    }

    private toSessionRecord(row: {
        id: string;
        userId: string;
        createdAt: Date;
        expiresAt: Date;
        lastActiveAt: Date;
        mfa: string | null;
        metadata: unknown;
    }): SessionRecord {
        const session: SessionRecord = {
            id: row.id,
            userId: row.userId,
            createdAt: row.createdAt,
            expiresAt: row.expiresAt,
            lastActiveAt: row.lastActiveAt,
        };

        if (row.mfa === 'pending' || row.mfa === 'verified') {
            session.mfa = row.mfa as MfaState;
        }
        if (row.metadata !== null) {
            session.metadata = row.metadata as Record<string, unknown>;
        }
        return session;
    }
}
