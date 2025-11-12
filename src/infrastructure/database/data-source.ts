import { DataSource } from 'typeorm';
import { dataSourceConfig } from './database.config';
import { Role } from './entities/role.entity';
import { Permission } from './entities/permission.entity';
import { UserEntity } from './entities/user.entity';

export const AppDataSource = new DataSource({
  ...dataSourceConfig(),
  entities: [Role, Permission, UserEntity],
  migrations: [__dirname + '/migrations/*.ts'],
});

