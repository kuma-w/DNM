import { schemaMigrations } from '@nozbe/watermelondb/Schema/migrations';

export const migrations = schemaMigrations({
  migrations: [
    // 향후 스키마 변경 시 addMigration으로 추가
    // {
    //   toVersion: 2,
    //   steps: [addColumns({ table: 'purchases', columns: [{ name: 'note', type: 'string', isOptional: true }] })],
    // },
  ],
});
