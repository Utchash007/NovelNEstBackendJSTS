import prisma from '../config/database';

export class AuthorService {
  public static async getAllAuthors() {
    return prisma.author.findMany();
  }

  public static async getAuthorById(id: number) {
    return prisma.author.findUnique({
      where: { id },
    });
  }

  public static async getAuthorsByNovelId(novelId: number) {
    return prisma.author.findMany({
      where: { novelId },
    });
  }

  public static async createAuthor(data: any) {
    return prisma.author.create({
      data,
    });
  }

  public static async updateAuthor(id: number, data: any) {
    return prisma.author.update({
      where: { id },
      data,
    });
  }

  public static async deleteAuthor(id: number) {
    return prisma.author.delete({
      where: { id },
    });
  }
}

export default AuthorService;
