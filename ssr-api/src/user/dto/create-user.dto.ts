import { ApiProperty } from '@nestjs/swagger';
import { IsEmail, IsEnum, IsNotEmpty, IsString, MaxLength, MinLength } from 'class-validator';

export class CreateUserDto {
  @ApiProperty({
    description: 'Correo del usuario',
    example: 'nuevo@example.com',
    required: true,
  })
  @IsEmail()
  @IsNotEmpty()
  email!: string;

  @ApiProperty({
    description: 'Contraseña del usuario',
    example: 'clave1234',
    required: true,
  })
  @IsString()
  @IsNotEmpty()
  @MinLength(6)
  @MaxLength(255)
  password!: string;

  @ApiProperty({
    description: 'Nombre completo del usuario',
    example: 'Admin User',
    required: true,
  })
  @IsString()
  @IsNotEmpty()
  @MinLength(3)
  @MaxLength(100)
  name!: string;

  @ApiProperty({
    description: 'Rol del usuario',
    enum: ['ADMIN', 'USER'],
    example: 'USER',
    required: true,
  })
  @IsEnum(['ADMIN', 'USER'], {
    message: 'El rol debe ser ADMIN o USER',
  })
  role!: 'ADMIN' | 'USER';
}
