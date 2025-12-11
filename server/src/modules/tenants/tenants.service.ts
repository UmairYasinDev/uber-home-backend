import { Injectable, BadRequestException, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, DataSource } from 'typeorm';
import * as bcrypt from 'bcrypt';
import { Tenant } from './entities/tenant.entity';
import { CreateTenantDto } from './dto/create-tenant.dto';
import { User } from '../users/entities/user.entity';
import { Role } from '../rbac/entities/role.entity';
import { Plan } from '../subscriptions/entities/plan.entity';
import { TenantStatus } from '../../common/constants/tenant-status.enum';
import { RoleLevel } from '../../common/constants/role-level.enum';
import { UserStatus } from '../../common/constants/user-status.enum';

@Injectable()
export class TenantsService {
  constructor(
    @InjectRepository(Tenant)
    private readonly tenantRepository: Repository<Tenant>,
    @InjectRepository(Plan)
    private readonly planRepository: Repository<Plan>,
    private readonly dataSource: DataSource,
  ) {}

  async createTenant(createTenantDto: CreateTenantDto): Promise<Tenant> {
    const { name, subdomain, email, planName } = createTenantDto;

    const existingTenant = await this.tenantRepository.findOne({ where: { subdomain } });
    if (existingTenant) {
      throw new BadRequestException('Subdomain already taken');
    }

    const plan = await this.planRepository.findOne({ where: { name: planName } });
    if (!plan) {
      throw new NotFoundException(`Subscription plan '${planName}' not found`);
    }

    const queryRunner = this.dataSource.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();

    try {
      const tenant = queryRunner.manager.create(Tenant, {
        name,
        subdomain,
        email,
        status: TenantStatus.ACTIVE,
      });
      const savedTenant = await queryRunner.manager.save(tenant);

      const adminRole = queryRunner.manager.create(Role, {
        name: 'Business Admin',
        slug: 'business-admin',
        description: 'Administrator for the business',
        isSystemRole: false,
        level: RoleLevel.BUSINESS_ADMIN,
        tenantId: savedTenant.id,
      });
      const savedRole = await queryRunner.manager.save(adminRole);

      const hashedPassword = await bcrypt.hash('abc123##', 10);
      const adminUser = queryRunner.manager.create(User, {
        email,
        password: hashedPassword,
        firstName: 'Business',
        lastName: 'Admin',
        status: UserStatus.ACTIVE,
        emailVerified: true,
        tenantId: savedTenant.id,
        roles: [savedRole],
      });
      await queryRunner.manager.save(adminUser);

      await queryRunner.commitTransaction();
      return savedTenant;
    } catch (err) {
      await queryRunner.rollbackTransaction();
      throw err;
    } finally {
      await queryRunner.release();
    }
  }
}
