import {
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateMovieDto } from './dto/create-movie.dto';
import { UpdateMovieDto } from './dto/update-movie.dto';

@Injectable()
export class WatchlistService {
  constructor(private readonly prisma: PrismaService) {}

  create(userId: string, dto: CreateMovieDto) {
    return this.prisma.movie.create({
      data: { ...dto, userId },
    });
  }

  findAllByUser(userId: string) {
    return this.prisma.movie.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' },
    });
  }

  findAllForAdmin() {
    return this.prisma.movie.findMany({
      orderBy: { createdAt: 'desc' },
      include: {
        user: { select: { id: true, username: true, email: true } },
      },
    });
  }

  async update(userId: string, movieId: string, dto: UpdateMovieDto) {
    const movie = await this.prisma.movie.findUnique({ where: { id: movieId } });
    if (!movie) throw new NotFoundException('Film introuvable');
    if (movie.userId !== userId) throw new ForbiddenException('Accès refusé');

    return this.prisma.movie.update({
      where: { id: movieId },
      data: dto,
    });
  }

  async remove(userId: string, movieId: string) {
    const movie = await this.prisma.movie.findUnique({ where: { id: movieId } });
    if (!movie) throw new NotFoundException('Film introuvable');
    if (movie.userId !== userId) throw new ForbiddenException('Accès refusé');

    await this.prisma.movie.delete({ where: { id: movieId } });
    return { message: 'Film supprimé' };
  }
}
