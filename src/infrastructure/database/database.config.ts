import { TypeOrmModuleOptions } from '@nestjs/typeorm';
import { DataSourceOptions, LogLevel } from 'typeorm';
import { config } from 'dotenv';
import { join } from 'path';

config();

// Helper function để parse logging config
const getLoggingConfig = (): boolean | LogLevel[] => {
  const dbLogging = process.env.DB_LOGGING;
  
  if (dbLogging === 'all') {
    return true;
  }
  
  if (dbLogging === 'error') {
    return ['error' as LogLevel];
  }
  
  if (dbLogging === 'query') {
    return ['query' as LogLevel, 'error' as LogLevel];
  }
  
  if (dbLogging === 'false') {
    return false;
  }
  
  // Mặc định tắt logging để tránh spam console
  return false;
};

const baseConfig = {
  type: 'postgres' as const,
  host: process.env.DB_HOST || 'localhost',
  port: parseInt(process.env.DB_PORT || '5432', 10),
  username: process.env.DB_USERNAME || 'postgres',
  password: process.env.DB_PASSWORD || 'postgres',
  database: process.env.DB_NAME || 'crm_db',
  synchronize: process.env.NODE_ENV === 'development',
  // Logging configuration:
  // - 'all' hoặc true: log tất cả queries (rất nhiều output)
  // - 'error': chỉ log errors
  // - 'query': log queries và errors
  // - 'false': tắt logging
  // Có thể override bằng DB_LOGGING env variable
  logging: getLoggingConfig(),
  ssl: process.env.DB_SSL === 'true' ? { rejectUnauthorized: false } : false,
};

export const databaseConfig = (): TypeOrmModuleOptions => ({
  ...baseConfig,
  entities: [join(__dirname, '..', '**', '*.entity{.ts,.js}')],
  migrations: [join(__dirname, 'migrations', '*.{.ts,.js}')],
});

/**
 * DataSource configuration for TypeORM CLI and migrations
 * Separate from NestJS config to ensure type compatibility
 */
export const dataSourceConfig = (): DataSourceOptions => ({
  ...baseConfig,
  entities: [join(__dirname, 'entities', '*.entity{.ts,.js}')],
  migrations: [join(__dirname, 'migrations', '*.{.ts,.js}')],
});

