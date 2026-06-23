import { Client, Account, ID } from 'node-appwrite';
import { users } from '../config/appwrite';
import config from '../config';
import prisma from '../config/database';

export class AuthService {
  /**
   * Register a new user in Appwrite and sync to local Prisma DB.
   */
  public static async register(email: string, password: string, name: string) {
    // 1. Create the user in Appwrite using the Admin SDK (users service)
    const appwriteUser = await users.create(
      ID.unique(),
      email,
      undefined, // phone
      password,
      name,
    );

    // 2. Create the user locally in Prisma database
    const localUser = await prisma.user.create({
      data: {
        appwriteUserId: appwriteUser.$id,
        email: appwriteUser.email,
        displayName: appwriteUser.name,
      },
    });

    return {
      id: localUser.id,
      appwriteUserId: localUser.appwriteUserId,
      email: localUser.email,
      displayName: localUser.displayName,
    };
  }

  /**
   * Log in via Appwrite using email/password, return session and JWT.
   */
  public static async login(email: string, password: string) {
    // Create a new client to manage this stateless user session request
    const userClient = new Client()
      .setEndpoint(config.APPWRITE_ENDPOINT)
      .setProject(config.APPWRITE_PROJECT_ID);

    const account = new Account(userClient);

    // 1. Create session in Appwrite
    const session = await account.createEmailPasswordSession(email, password);

    // 2. Generate a JWT token for standard API auth
    // The client is authenticated in-memory for this request, allowing JWT creation
    const jwtResponse = await account.createJWT();

    // 3. Find or sync local Prisma user record
    let localUser = await prisma.user.findUnique({
      where: { appwriteUserId: session.userId },
    });

    if (!localUser) {
      // Fetch user profile info from Appwrite using Admin SDK to sync
      const appwriteUser = await users.get(session.userId);
      localUser = await prisma.user.create({
        data: {
          appwriteUserId: appwriteUser.$id,
          email: appwriteUser.email,
          displayName: appwriteUser.name,
        },
      });
    }

    return {
      session,
      jwt: jwtResponse.jwt,
      user: {
        id: localUser.id,
        appwriteUserId: localUser.appwriteUserId,
        email: localUser.email,
        displayName: localUser.displayName,
      },
    };
  }

  /**
   * Log out by deleting the user's active session.
   */
  public static async logout(token: string) {
    const userClient = new Client()
      .setEndpoint(config.APPWRITE_ENDPOINT)
      .setProject(config.APPWRITE_PROJECT_ID)
      .setJWT(token);

    const account = new Account(userClient);
    await account.deleteSession('current');
  }
}

export default AuthService;
