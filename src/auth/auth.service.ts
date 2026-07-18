import {
  Injectable,
  ConflictException,
  UnauthorizedException,
  ForbiddenException,
  NotFoundException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcrypt';
import { PrismaService } from '../prisma/prisma.service';
import { RegisterDto } from './dto/register.dto';
import { LoginDto } from './dto/login.dto';
import { StatutCompte, Role } from '@prisma/client';

@Injectable()
export class AuthService {
  constructor(private prisma: PrismaService, private jwt: JwtService) {}

  async register(dto: RegisterDto) {
    const existing = await this.prisma.user.findUnique({ where: { email: dto.email } });
    if (existing) {
      throw new ConflictException('Un compte existe deja avec cet email.');
    }

    const hash = await bcrypt.hash(dto.motDePasse, 10);

    const user = await this.prisma.user.create({
      data: {
        email: dto.email,
        motDePasse: hash,
        role: dto.role as Role,
        statut: StatutCompte.EN_ATTENTE, // toute inscription est soumise a validation
        ...(dto.arrondissementId && dto.role === Role.RESPONSABLE_ARRONDISSEMENT
          ? { arrondissementGereId: dto.arrondissementId }
          : {}),
      },
    });

    // Si un membre simple s'inscrit avec ses infos, on cree directement sa fiche membre (liee)
    if (dto.role === Role.MEMBRE && dto.nom && dto.prenom && dto.arrondissementId) {
      await this.prisma.membre.create({
        data: {
          nom: dto.nom,
          prenom: dto.prenom,
          telephone: dto.telephone,
          arrondissementId: dto.arrondissementId,
          userId: user.id,
        },
      });
    }

    return {
      message:
        'Votre demande de compte a bien ete enregistree. Elle sera activee apres validation par un administrateur.',
      userId: user.id,
    };
  }

  async login(dto: LoginDto) {
    const user = await this.prisma.user.findUnique({ where: { email: dto.email } });
    if (!user) throw new UnauthorizedException('Identifiants incorrects.');

    const valid = await bcrypt.compare(dto.motDePasse, user.motDePasse);
    if (!valid) throw new UnauthorizedException('Identifiants incorrects.');

    if (user.statut === StatutCompte.EN_ATTENTE) {
      throw new ForbiddenException("Votre compte est en attente de validation par l'administration.");
    }
    if (user.statut === StatutCompte.REJETE) {
      throw new ForbiddenException('Votre demande de compte a ete rejetee.');
    }
    if (user.statut === StatutCompte.SUSPENDU) {
      throw new ForbiddenException('Votre compte est suspendu. Contactez un administrateur.');
    }

    const token = this.jwt.sign({ sub: user.id, email: user.email, role: user.role });

    return {
      access_token: token,
      user: {
        id: user.id,
        email: user.email,
        role: user.role,
        statut: user.statut,
      },
    };
  }

  async me(userId: string) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      include: { membre: true, arrondissementGere: true },
    });
    if (!user) throw new NotFoundException('Utilisateur introuvable.');
    const { motDePasse, ...safe } = user;
    return safe;
  }
}
