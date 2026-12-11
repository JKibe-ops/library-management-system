import { Injectable, NotFoundException } from "@nestjs/common";
import { Prisma } from "@prisma/client";
import { PrismaService } from "../prisma/prisma.service";

@Injectable()
export class ReadingListsService {
  constructor(private readonly prisma: PrismaService) {}

  findMine(userId: string) {
    return this.findForUser(this.prisma, userId);
  }

  merge(userId: string, bookIds: string[]) {
    return this.prisma.$transaction(
      async (transaction) => {
        await this.assertBooksExist(transaction, bookIds);
        if (bookIds.length > 0) {
          await transaction.readingListItem.createMany({
            data: bookIds.map((bookId) => ({ userId, bookId })),
            skipDuplicates: true,
          });
        }
        return this.findForUser(transaction, userId);
      },
      { isolationLevel: Prisma.TransactionIsolationLevel.Serializable },
    );
  }

  replace(userId: string, bookIds: string[]) {
    return this.prisma.$transaction(
      async (transaction) => {
        await this.assertBooksExist(transaction, bookIds);
        await transaction.readingListItem.deleteMany({ where: { userId } });
        if (bookIds.length > 0) {
          await transaction.readingListItem.createMany({
            data: bookIds.map((bookId) => ({ userId, bookId })),
          });
        }
        return this.findForUser(transaction, userId);
      },
      { isolationLevel: Prisma.TransactionIsolationLevel.Serializable },
    );
  }

  private async assertBooksExist(
    transaction: Prisma.TransactionClient,
    bookIds: string[],
  ): Promise<void> {
    if (bookIds.length === 0) return;

    const books = await transaction.book.findMany({
      where: { id: { in: bookIds } },
      select: { id: true },
    });
    if (books.length !== bookIds.length) {
      throw new NotFoundException("One or more selected books were not found");
    }
  }

  private findForUser(
    database: Prisma.TransactionClient | PrismaService,
    userId: string,
  ) {
    return database.readingListItem.findMany({
      where: { userId },
      orderBy: { createdAt: "asc" },
      include: { book: { include: { genre: true } } },
    });
  }
}
