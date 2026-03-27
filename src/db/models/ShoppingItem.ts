import { Model } from '@nozbe/watermelondb';
import { field, date } from '@nozbe/watermelondb/decorators';

export default class ShoppingItem extends Model {
  static table = 'shopping_items';

  @field('name') name!: string;
  @field('quantity') quantity!: number;
  @field('unit') unit!: string;
  @field('checked') checked!: boolean;
  @field('category_id') categoryId!: string;
  @date('created_at') createdAt!: Date;
}
