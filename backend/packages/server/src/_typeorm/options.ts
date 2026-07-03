import entities from './entities';

export const options = {
  type: process.env.DATABASE_CLIENT as any,
  host: process.env.DATABASE_HOST,
  port: +(process.env.DATABASE_PORT ?? 0),
  username: process.env.DATABASE_USERNAME,
  password: process.env.DATABASE_PASSWORD,
  database: process.env.DATABASE_NAME,
  // IMPORTANT: Don't modify
  synchronize: false,
  entities,
  migrations: ['src/_typeorm/migrations/*'],
};
