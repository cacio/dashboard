import { IsString, IsOptional, IsArray } from 'class-validator';

export class UsuarioDTO {
  @IsOptional()
  @IsString()
  nome?: string;

  @IsOptional()
  @IsString()
  email?: string;

  @IsOptional()
  @IsString()
  login?: string;

  @IsOptional()
  @IsString()
  passwd?: string;

  @IsOptional()
  @IsString()
  photo?: string;

  @IsOptional()
  @IsString()
  codrepre?: string;
}

export class UsuarioUpdateDTO {
  @IsOptional()
  @IsString()
  nome?: string;

  @IsOptional()
  @IsString()
  email?: string;

  @IsOptional()
  @IsString()
  login?: string;

  @IsOptional()
  @IsString()
  passwd?: string;

  @IsOptional()
  @IsString()
  photo?: string;

  @IsOptional()
  @IsString()
  codrepre?: string;
}

export class VincularEmpresasDTO {
  @IsArray()
  @IsString({ each: true })
  empresaIds: string[];
}
