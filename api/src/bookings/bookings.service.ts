import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from "@nestjs/common";
import { BookingStatus, LibrarySpace, Prisma } from "@prisma/client";
import { PrismaService } from "../prisma/prisma.service";
import { CreateBookingDto } from "./dto/create-booking.dto";

const SPACE_NAMES: Record<LibrarySpace, string> = {
  [LibrarySpace.QUIET_ROOM]: "Quiet study room",
  [LibrarySpace.GROUP_ROOM]: "Group study room",
  [LibrarySpace.STUDY_DESK]: "Individual study desk",
};

interface BookingInput {
  date: string;
  startTime: string;
  endTime: string;
}

@Injectable()
export class BookingsService {
  constructor(private readonly prisma: PrismaService) {}

  findSpaces() {
    return this.prisma.space.findMany({ orderBy: { name: "asc" } });
  }

  findAll() {
    return this.prisma.booking.findMany({
      orderBy: [{ date: "asc" }, { startTime: "asc" }],
      include: {
        space: true,
        user: { select: { id: true, name: true, email: true } },
      },
    });
  }

  create(userId: string, dto: CreateBookingDto) {
    return this.createWithSpaceId(userId, dto, async () => dto.spaceId);
  }

  async createForSpaceCode(
    userId: string,
    spaceCode: LibrarySpace,
    input: BookingInput,
  ) {
    const booking = await this.createWithSpaceId(userId, input, async (transaction) => {
      const space = await transaction.space.upsert({
        where: { code: spaceCode },
        update: {},
        create: { code: spaceCode, name: SPACE_NAMES[spaceCode] },
        select: { id: true },
      });
      return space.id;
    });

    return { ...booking, space: booking.space.code };
  }

  private async createWithSpaceId(
    userId: string,
    input: BookingInput,
    resolveSpaceId: (transaction: Prisma.TransactionClient) => Promise<string>,
  ) {
    const date = new Date(`${input.date}T00:00:00.000Z`);
    if (Number.isNaN(date.getTime()) || date.toISOString().slice(0, 10) !== input.date) {
      throw new BadRequestException("The selected booking date is invalid.");
    }

    const today = new Date();
    today.setUTCHours(0, 0, 0, 0);
    if (date < today) {
      throw new BadRequestException("Booking date must be today or later.");
    }
    if (input.startTime >= input.endTime) {
      throw new BadRequestException("End time must be later than start time.");
    }

    try {
      return await this.prisma.$transaction(
        async (transaction) => {
          const spaceId = await resolveSpaceId(transaction);
          const space = await transaction.space.findUnique({
            where: { id: spaceId },
            select: { id: true },
          });
          if (!space) {
            throw new NotFoundException("The selected library space was not found.");
          }

          const conflict = await transaction.booking.findFirst({
            where: {
              spaceId,
              date,
              status: { not: BookingStatus.CANCELLED },
              startTime: { lt: input.endTime },
              endTime: { gt: input.startTime },
            },
            select: { id: true },
          });
          if (conflict) {
            throw new ConflictException(
              "That space is already booked for part of this time.",
            );
          }

          return transaction.booking.create({
            data: {
              userId,
              spaceId,
              date,
              startTime: input.startTime,
              endTime: input.endTime,
            },
            include: { space: true },
          });
        },
        { isolationLevel: Prisma.TransactionIsolationLevel.Serializable },
      );
    } catch (error) {
      if (
        error instanceof Prisma.PrismaClientKnownRequestError &&
        error.code === "P2034"
      ) {
        throw new ConflictException(
          "That space was booked by another request. Please try again.",
        );
      }
      throw error;
    }
  }
}
