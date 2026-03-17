import { prisma } from '../db.js';

export class UserSearchService {
  async searchUsers(query: string, excludeUserId?: string, limit = 20) {
    const userId = excludeUserId ? parseInt(excludeUserId) : undefined;
    const users = await prisma.user.findMany({
      where: {
        OR: [
          { username: { contains: query, mode: 'insensitive' } },
          { email: { contains: query, mode: 'insensitive' } }
        ],
        ...(userId && { NOT: { id: userId } })
      },
      select: { id: true, username: true, email: true, avatar: true },
      take: limit
    });
    return users;
  }
}

export default new UserSearchService();
