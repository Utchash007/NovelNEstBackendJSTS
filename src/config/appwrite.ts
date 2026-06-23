import { Client, Users, Account } from 'node-appwrite';
import config from './index';

const client = new Client()
  .setEndpoint(config.APPWRITE_ENDPOINT)
  .setProject(config.APPWRITE_PROJECT_ID)
  .setKey(config.APPWRITE_API_KEY);

export const users = new Users(client);
export const account = new Account(client);
export { client };
