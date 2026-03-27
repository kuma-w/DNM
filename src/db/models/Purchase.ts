import { Model } from '@nozbe/watermelondb';
import { field, date, relation } from '@nozbe/watermelondb/decorators';
import type Item from './Item';

export default class Purchase extends Model {
  static table = 'purchases';

  static associations = {
    items: { type: 'belongs_to' as const, key: 'item_id' },
  };

  @field('server_id') serverId!: string;
  @field('user_id') userId!: string;
  @field('item_id') itemId!: string;
  @field('amount') amount!: number;
  @field('quantity') quantity!: number;
  @field('store') store!: string;
  @date('purchased_at') purchasedAt!: Date;
  @date('created_at') createdAt!: Date;
  @field('is_deleted') isDeleted!: boolean;
  @field('sync_status') syncStatus!: string;

  @relation('items', 'item_id') item!: Item;
}
