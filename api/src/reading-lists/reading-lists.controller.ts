import { Body, Controller, Get, Post, Put, Req, UseGuards } from "@nestjs/common";
import { AuthenticatedRequest } from "../auth/auth.types";
import { JwtAuthGuard } from "../auth/jwt-auth.guard";
import { UpdateReadingListDto } from "./dto/update-reading-list.dto";
import { ReadingListsService } from "./reading-lists.service";

@Controller("users/me/reading-list")
@UseGuards(JwtAuthGuard)
export class ReadingListsController {
  constructor(private readonly readingListsService: ReadingListsService) {}

  @Get()
  findMine(@Req() request: AuthenticatedRequest) {
    return this.readingListsService.findMine(request.user.sub);
  }

  @Post("merge")
  merge(
    @Req() request: AuthenticatedRequest,
    @Body() dto: UpdateReadingListDto,
  ) {
    return this.readingListsService.merge(request.user.sub, dto.bookIds);
  }

  @Put()
  replace(
    @Req() request: AuthenticatedRequest,
    @Body() dto: UpdateReadingListDto,
  ) {
    return this.readingListsService.replace(request.user.sub, dto.bookIds);
  }
}
