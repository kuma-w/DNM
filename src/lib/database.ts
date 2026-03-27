import { Database } from '@nozbe/watermelondb';
import SQLiteAdapter from '@nozbe/watermelondb/adapters/sqlite';
import { schema } from '../db/schema';
import { migrations } from '../db/migrations';
import Category from '../db/models/Category';
import Item from '../db/models/Item';
import Purchase from '../db/models/Purchase';
import Budget from '../db/models/Budget';
import ShoppingItem from '../db/models/ShoppingItem';

const adapter = new SQLiteAdapter({
  schema,
  migrations,
  dbName: 'dnm',
  jsi: true,
  onSetUpError: (error) => {
    console.error('WatermelonDB setup error:', error);
  },
});

export const database = new Database({
  adapter,
  modelClasses: [Category, Item, Purchase, Budget, ShoppingItem],
});
