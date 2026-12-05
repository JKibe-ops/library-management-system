import { ConflictException, Injectable, NotFoundException } from "@nestjs/common";
import { Prisma } from "@prisma/client";
import { PrismaService } from "../prisma/prisma.service";
import { CreateGenreDto } from "./dto/create-genre.dto";
import { UpdateGenreDto } from "./dto/update-genre.dto";

@Injectable()
export class GenresService {
  constructor(private readonly prisma: PrismaService) {}

  create(dto: CreateGenreDto) {
    return this.prisma.genre.create({ data: dto }).catch((error: unknown) => {
      this.throwForConstraintError(error);
      throw error;
    });
  }

  findAll() {
    return this.prisma.genre.findMany({
      orderBy: { name: "asc" },
      include: { _count: { select: { books: true } } },
    });
  }

  async findOne(id: string) {
    const genre = await this.prisma.genre.findUnique({
      where: { id },
      include: { books: true },
    });
    if (!genre) {
      throw new NotFoundException(`Genre ${id} was not found`);
    }
    return genre;
  }

  update(id: string, dto: UpdateGenreDto) {
    return this.prisma.genre
      .update({ where: { id }, data: dto })
      .catch((error: unknown) => {
        this.throwForConstraintError(error);
        throw error;
      });
  }

  remove(id: string) {
    return this.prisma.genre.delete({ where: { id } }).catch((error: unknown) => {
      this.throwForConstraintError(error);
      if (
        error instanceof Prisma.PrismaClientKnownRequestError &&
        error.code === "P2003"
      ) {
        throw new ConflictException("Genres that contain books cannot be deleted");
      }
      throw error;
    });
  }

  private throwForConstraintError(error: unknown): void {
    if (error instanceof Prisma.PrismaClientKnownRequestError) {
      if (error.code === "P2025") {
        throw new NotFoundException("Genre was not found");
      }
      if (error.code === "P2002") {
        throw new ConflictException("A genre with this name already exists");
      }
    }
  }
}
