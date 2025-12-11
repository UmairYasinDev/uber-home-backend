import { DataSource } from 'typeorm';
import * as bcrypt from 'bcrypt';
import { User } from '../../modules/users/entities/user.entity';
import { Tenant } from '../../modules/tenants/entities/tenant.entity';
import { Role } from '../../modules/rbac/entities/role.entity';
import { RoleLevel } from '../../common/constants/role-level.enum';
import { UserStatus } from '../../common/constants/user-status.enum';
import {
  TenantStatus,
  SubscriptionTier,
} from '../../common/constants/tenant-status.enum';

export const seedSuperAdmin = async (dataSource: DataSource) => {
  const tenantRepo = dataSource.getRepository(Tenant);
  const userRepo = dataSource.getRepository(User);
  const roleRepo = dataSource.getRepository(Role);

  console.log('Seeding Super Admin...');

  // 1. Create System Tenant if not exists
  let systemTenant = await tenantRepo.findOne({
    where: { subdomain: 'system' },
  });
  if (!systemTenant) {
    systemTenant = tenantRepo.create({
      name: 'System Tenant',
      subdomain: 'system',
      email: 'admin@system.com',
      status: TenantStatus.ACTIVE,
      subscriptionTier: SubscriptionTier.ENTERPRISE,
    });
    await tenantRepo.save(systemTenant);
    console.log('System Tenant created.');
  }

  // 2. Create Super Admin Role if not exists
  let superAdminRole = await roleRepo.findOne({
    where: { slug: 'super-admin', tenantId: systemTenant.id },
  });
  if (!superAdminRole) {
    superAdminRole = roleRepo.create({
      name: 'Super Admin',
      slug: 'super-admin',
      description: 'System Super Administrator',
      isSystemRole: true,
      level: RoleLevel.SUPER_ADMIN,
      tenantId: systemTenant.id,
    });
    await roleRepo.save(superAdminRole);
    console.log('Super Admin Role created.');
  }

  // 3. Create Super Admin User if not exists
  const adminEmail = 'admin@system.com';
  let superAdmin = await userRepo.findOne({ where: { email: adminEmail } });
  if (!superAdmin) {
    const hashedPassword = await bcrypt.hash('abc123##', 10);
    superAdmin = userRepo.create({
      email: adminEmail,
      password: hashedPassword,
      firstName: 'Super',
      lastName: 'Admin',
      status: UserStatus.ACTIVE,
      tenantId: systemTenant.id,
      roles: [superAdminRole],
      emailVerified: true,
    });
    await userRepo.save(superAdmin);
    console.log('Super Admin User created with password: abc123##');
  } else {
    console.log('Super Admin User already exists.');
  }
};
