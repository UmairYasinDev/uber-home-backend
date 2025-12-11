import { ApiProperty } from '@nestjs/swagger';

export class MetaDto {
  @ApiProperty()
  timestamp: string;

  @ApiProperty()
  requestId: string;

  @ApiProperty({ required: false })
  page?: number;

  @ApiProperty({ required: false })
  limit?: number;

  @ApiProperty({ required: false })
  totalItems?: number;

  @ApiProperty({ required: false })
  totalPages?: number;
}

export class BaseResponseDto<T> {
  @ApiProperty()
  success: boolean;

  @ApiProperty()
  message: string;

  @ApiProperty({ required: false })
  data?: T;

  @ApiProperty({ required: false })
  error?: unknown;

  @ApiProperty()
  meta: MetaDto;
}
