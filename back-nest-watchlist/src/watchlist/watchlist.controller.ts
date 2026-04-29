import {
  BadRequestException,
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  Req,
  UploadedFile,
  UseGuards,
  UseInterceptors,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import {
  ApiBearerAuth,
  ApiConsumes,
  ApiOperation,
  ApiParam,
  ApiResponse,
  ApiTags,
} from '@nestjs/swagger';
import { Role } from '@prisma/client';
import { diskStorage } from 'multer';
import * as fs from 'fs';
import * as path from 'path';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { Roles } from '../auth/roles.decorator';
import { RolesGuard } from '../auth/roles.guard';
import { CreateMovieDto } from './dto/create-movie.dto';
import { UpdateMovieDto } from './dto/update-movie.dto';
import { WatchlistService } from './watchlist.service';

const MOVIES_DIR = path.join(process.cwd(), 'public', 'movies');

type AuthedRequest = { user: { userId: string; role: Role } };

@ApiTags('watchlist')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('watchlist')
export class WatchlistController {
  constructor(private readonly service: WatchlistService) {}

  @Post()
  @ApiOperation({ summary: 'Ajouter un film à ma watchlist' })
  @ApiResponse({ status: 201, description: 'Film ajouté' })
  create(@Req() req: AuthedRequest, @Body() dto: CreateMovieDto) {
    return this.service.create(req.user.userId, dto);
  }

  @Get()
  @ApiOperation({ summary: 'Récupérer ma watchlist' })
  @ApiResponse({ status: 200, description: 'Liste de mes films' })
  findMine(@Req() req: AuthedRequest) {
    return this.service.findAllByUser(req.user.userId);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Modifier un film de ma watchlist' })
  @ApiParam({ name: 'id', description: 'ID du film' })
  @ApiResponse({ status: 200, description: 'Film mis à jour' })
  update(
    @Req() req: AuthedRequest,
    @Param('id') id: string,
    @Body() dto: UpdateMovieDto,
  ) {
    return this.service.update(req.user.userId, id, dto);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Supprimer un film de ma watchlist' })
  @ApiParam({ name: 'id', description: 'ID du film' })
  @ApiResponse({ status: 200, description: 'Film supprimé' })
  remove(@Req() req: AuthedRequest, @Param('id') id: string) {
    return this.service.remove(req.user.userId, id);
  }

  @Get('posters')
  @ApiOperation({ summary: 'Liste des affiches disponibles' })
  listPosters() {
    if (!fs.existsSync(MOVIES_DIR)) return { posters: [] };
    const files = fs
      .readdirSync(MOVIES_DIR)
      .filter((f) => /\.(jpg|jpeg|png|gif|webp)$/i.test(f));
    return { posters: files };
  }

  @Post('poster/upload')
  @ApiOperation({ summary: 'Uploader une affiche de film' })
  @ApiConsumes('multipart/form-data')
  @UseInterceptors(
    FileInterceptor('file', {
      storage: diskStorage({
        destination: (_req, _file, cb) => {
          fs.mkdirSync(MOVIES_DIR, { recursive: true });
          cb(null, MOVIES_DIR);
        },
        filename: (_req, file, cb) => {
          const ext = path.extname(file.originalname);
          const base = path
            .basename(file.originalname, ext)
            .replace(/\s+/g, '-');
          cb(null, `${base}-${Date.now()}${ext}`);
        },
      }),
      fileFilter: (_req, file, cb) => {
        if (!file.mimetype.startsWith('image/')) {
          return cb(
            new BadRequestException('Seules les images sont autorisées'),
            false,
          );
        }
        cb(null, true);
      },
      limits: { fileSize: 5 * 1024 * 1024 },
    }),
  )
  uploadPoster(@UploadedFile() file: Express.Multer.File) {
    if (!file) throw new BadRequestException('Aucun fichier reçu');
    return { filename: file.filename };
  }

  @Get('admin/all')
  @UseGuards(RolesGuard)
  @Roles(Role.ADMIN)
  @ApiOperation({ summary: '[ADMIN] Tous les films de tous les utilisateurs' })
  @ApiResponse({ status: 200, description: 'Liste complète' })
  findAll() {
    return this.service.findAllForAdmin();
  }
}
