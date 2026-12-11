import { ConflictException, Injectable, NotFoundException } from "@nestjs/common";
import { BorrowRequestStatus, Prisma } from "@prisma/client";
import { PrismaService } from "../prisma/prisma.service";
import { CreateBorrowRequestDto } from "./dto/create-borrow-request.dto";

@Injectable()
export class BorrowRequestsService {
  constructor(private readonly prisma: PrismaService) {}

  async create(userId: string, dto: CreateBorrowRequestDto) {
    try {
      return await this.prisma.$transaction(
        async (transaction) => {
          const books = await transaction.book.findMany({
            where: { id: { in: dto.bookIds } },
            select: { id: true },
          });
          if (books.length !== dto.bookIds.length) {
            throw new NotFoundException("One or more selected books were not found");
          }

          const existingRequests = await transaction.borrowRequestItem.findMany({
            where: {
              bookId: { in: dto.bookIds },
              borrowRequest: { userId, status: BorrowRequestStatus.PENDING },
            },
            select: { bookId: true },
          });
          if (existingRequests.length > 0) {
            throw new ConflictException("A selected book already has a pending request");
          }

          return transaction.borrowRequest.create({
            data: {
              userId,
              items: {
                create: dto.bookIds.map((bookId) => ({ bookId })),
              },
            },
            include: {
              items: {
                include: { book: { include: { genre: true } } },
              },
            },
          });
        },
        { isolationLevel: Prisma.TransactionIsolationLevel.Serializable },
      );
    } catch (error) {
      if (
        error instanceof Prisma.PrismaClientKnownRequestError &&
        error.code === "P2034"
      ) {
        throw new ConflictException("A selected book already has a pending request");
      }
      throw error;
    }
  }
}
