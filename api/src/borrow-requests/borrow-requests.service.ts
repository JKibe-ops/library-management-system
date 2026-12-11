import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from "@nestjs/common";
import { BorrowStatus, Prisma } from "@prisma/client";
import { PrismaService } from "../prisma/prisma.service";
import { CreateBorrowRequestDto } from "./dto/create-borrow-request.dto";
import { UpdateBorrowRequestDto } from "./dto/update-borrow-request.dto";
import { calculateFine } from "./fine-calculator";

const BORROW_PERIOD_DAYS = 14;
const FINE_RATE_PER_DAY = 1;
const MILLISECONDS_PER_DAY = 24 * 60 * 60 * 1000;

@Injectable()
export class BorrowRequestsService {
  constructor(private readonly prisma: PrismaService) {}

  async create(userId: string, dto: CreateBorrowRequestDto) {
    const dueDate = new Date(Date.now() + BORROW_PERIOD_DAYS * MILLISECONDS_PER_DAY);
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
              borrowRequest: { userId, status: BorrowStatus.PENDING },
            },
            select: { bookId: true },
          });
          if (existingRequests.length > 0) {
            throw new ConflictException("A selected book already has a pending request");
          }

          return transaction.borrowRequest.create({
            data: {
              userId,
              dueDate,
              items: {
                create: dto.bookIds.map((bookId) => ({ bookId })),
              },
            },
            include: {
              items: {
                include: { book: { include: { genre: true } } },
              },
              user: { select: { id: true, name: true, email: true } },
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

  findAll() {
    return this.prisma.borrowRequest.findMany({
      orderBy: { createdAt: "desc" },
      include: {
        user: { select: { id: true, name: true, email: true } },
        items: {
          include: {
            book: { select: { id: true, title: true, author: true, isbn: true } },
          },
        },
      },
    });
  }

  async updateStatus(id: string, dto: UpdateBorrowRequestDto) {
    if (dto.status !== BorrowStatus.RETURNED && dto.returnDate) {
      throw new BadRequestException("A return date is only valid when marking a request returned.");
    }

    const returnDate =
      dto.status === BorrowStatus.RETURNED
        ? dto.returnDate
          ? new Date(dto.returnDate)
          : new Date()
        : undefined;

    if (returnDate && Number.isNaN(returnDate.getTime())) {
      throw new BadRequestException("The return date is invalid.");
    }

    try {
      return await this.prisma.$transaction(
        async (transaction) => {
          const borrowRequest = await transaction.borrowRequest.findUnique({
            where: { id },
            select: { id: true, status: true, dueDate: true },
          });
          if (!borrowRequest) {
            throw new NotFoundException("Borrow request not found.");
          }

          const allowedTransitions: Record<BorrowStatus, BorrowStatus[]> = {
            [BorrowStatus.PENDING]: [BorrowStatus.APPROVED, BorrowStatus.REJECTED],
            [BorrowStatus.APPROVED]: [BorrowStatus.BORROWED, BorrowStatus.REJECTED],
            [BorrowStatus.REJECTED]: [],
            [BorrowStatus.BORROWED]: [BorrowStatus.RETURNED],
            [BorrowStatus.RETURNED]: [],
          };
          if (!allowedTransitions[borrowRequest.status].includes(dto.status)) {
            throw new BadRequestException(
              `Cannot change a ${borrowRequest.status.toLowerCase()} request to ${dto.status.toLowerCase()}.`,
            );
          }

          const fineAmount =
            dto.status === BorrowStatus.RETURNED && returnDate
              ? new Prisma.Decimal(
                  calculateFine(borrowRequest.dueDate, returnDate, FINE_RATE_PER_DAY).toFixed(2),
                )
              : undefined;

          return transaction.borrowRequest.update({
            where: { id },
            data: {
              status: dto.status,
              ...(returnDate ? { returnedAt: returnDate } : {}),
              ...(fineAmount ? { fineAmount } : {}),
            },
            include: {
              user: { select: { id: true, name: true, email: true } },
              items: {
                include: {
                  book: { select: { id: true, title: true, author: true, isbn: true } },
                },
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
        throw new ConflictException("The request was updated concurrently. Please retry.");
      }
      throw error;
    }
  }
}
