import { Model } from '@nozbe/watermelondb';
import { field, date, relation, children } from '@nozbe/watermelondb/decorators';
import type { Query } from '@nozbe/watermelondb';
import type Category from './Category';
import type Purchase from './Purchase';

export default class Item extends Model {
  static table = 'items';

  static associations = {
    categories: { type: 'belongs_to' as const, key: 'category_id' },
    purchases: { type: 'has_many' as const, foreignKey: 'item_id' },
  };

  @field('server_id') serverId!: string;
  @field('user_id') userId!: string;
  @field('name') name!: string;
  @field('category_id') categoryId!: string;
  @field('unit') unit!: string;
  @date('created_at') createdAt!: Date;
  @field('is_deleted') isDeleted!: boolean;
  @field('sync_status') syncStatus!: string;

  @relation('categories', 'category_id') category!: Category;
  @children('purchases') purchases!: Query<Purchase>;
}
