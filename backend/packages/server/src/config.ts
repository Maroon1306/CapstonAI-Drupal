import { JwtModuleOptions } from '@nestjs/jwt';
import { TypeOrmModuleOptions } from '@nestjs/typeorm';
import { options } from './_typeorm/options';

interface Config {
  typeorm: TypeOrmModuleOptions;
  jwt: JwtModuleOptions;
}

const config: Config = {
  typeorm: { ...options, migrations: ['./_typeorm/migrations/*'] },
  jwt: {
    secret: process.env.JWT_SECRET,
    global: true,
    signOptions: { expiresIn: '24h' },
  },
};

export default config;
