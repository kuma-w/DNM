import { Model } from '@nozbe/watermelondb';
import { field, relation } from '@nozbe/watermelondb/decorators';
import type Category from './Category';

export default class Budget extends Model {
  static table = 'budgets';

  static associations = {
    categories: { type: 'belongs_to' as const, key: 'category_id' },
  };

  @field('server_id') serverId!: string;
  @field('user_id') userId!: string;
  @field('category_id') categoryId!: string;
  @field('amount') amount!: number;
  @field('month') month!: string; // 'YYYY-MM'
  @field('is_deleted') isDeleted!: boolean;
  @field('sync_status') syncStatus!: string;

  @relation('categories', 'category_id') category!: Category;
}
