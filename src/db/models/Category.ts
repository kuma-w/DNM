import { Model } from '@nozbe/watermelondb';
import { field, children } from '@nozbe/watermelondb/decorators';
import type { Query } from '@nozbe/watermelondb';
import type Item from './Item';
import type Budget from './Budget';

export default class Category extends Model {
  static table = 'categories';

  static associations = {
    items: { type: 'has_many' as const, foreignKey: 'category_id' },
    budgets: { type: 'has_many' as const, foreignKey: 'category_id' },
  };

  @field('server_id') serverId!: string;
  @field('user_id') userId!: string;
  @field('name') name!: string;
  @field('color') color!: string;
  @field('is_deleted') isDeleted!: boolean;
  @field('sync_status') syncStatus!: string;

  @children('items') items!: Query<Item>;
  @children('budgets') budgets!: Query<Budget>;
}
