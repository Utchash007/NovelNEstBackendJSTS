import prisma from '../config/database';

export class UserService {
  /**
   * Fetch all users from local database.
   */
  public static async getAllUsers() {
    return prisma.user.findMany({
      select: {
        id: true,
        appwriteUserId: true,
        email: true,
        displayName: true,
        createdAt: true,
      },
    });
  }

  /**
   * Fetch user by local database primary key id.
   */
  public static async getUserById(id: number) {
    return prisma.user.findUnique({
      where: { id },
      select: {
        id: true,
        appwriteUserId: true,
        email: true,
        displayName: true,
        createdAt: true,
      },
    });
  }
}

export default UserService;
