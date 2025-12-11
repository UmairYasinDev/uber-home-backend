import { IsString, IsEmail, IsNotEmpty, Matches } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class CreateTenantDto {
  @ApiProperty({ description: 'Business Name', example: 'My Gym' })
  @IsString()
  @IsNotEmpty()
  name: string;

  @ApiProperty({ description: 'Subdomain', example: 'mygym' })
  @IsString()
  @IsNotEmpty()
  @Matches(/^[a-z0-9-]+$/, { message: 'Subdomain must contain only lowercase letters, numbers, and hyphens' })
  subdomain: string;

  @ApiProperty({ description: 'Admin Email', example: 'admin@mygym.com' })
  @IsEmail()
  @IsNotEmpty()
  email: string;

  @ApiProperty({ 
    description: 'Subscription Plan Name', 
    example: 'Basic',
    enum: ['Basic', 'Premium', 'Enterprise']
  })
  @IsString()
  @IsNotEmpty()
  planName: string;
}
