import { appSchema, tableSchema } from '@nozbe/watermelondb';

export const schema = appSchema({
  version: 1,
  tables: [
    tableSchema({
      name: 'categories',
      columns: [
        { name: 'server_id', type: 'string', isOptional: true },
        { name: 'user_id', type: 'string' },
        { name: 'name', type: 'string' },
        { name: 'color', type: 'string' },
        { name: 'is_deleted', type: 'boolean' },
        { name: 'sync_status', type: 'string' },
      ],
    }),
    tableSchema({
      name: 'items',
      columns: [
        { name: 'server_id', type: 'string', isOptional: true },
        { name: 'user_id', type: 'string' },
        { name: 'name', type: 'string' },
        { name: 'category_id', type: 'string' },
        { name: 'unit', type: 'string' },
        { name: 'created_at', type: 'number' },
        { name: 'is_deleted', type: 'boolean' },
        { name: 'sync_status', type: 'string' },
      ],
    }),
    tableSchema({
      name: 'purchases',
      columns: [
        { name: 'server_id', type: 'string', isOptional: true },
        { name: 'user_id', type: 'string' },
        { name: 'item_id', type: 'string' },
        { name: 'amount', type: 'number' },
        { name: 'quantity', type: 'number' },
        { name: 'store', type: 'string', isOptional: true },
        { name: 'purchased_at', type: 'number' },
        { name: 'created_at', type: 'number' },
        { name: 'is_deleted', type: 'boolean' },
        { name: 'sync_status', type: 'string' },
      ],
    }),
    tableSchema({
      name: 'budgets',
      columns: [
        { name: 'server_id', type: 'string', isOptional: true },
        { name: 'user_id', type: 'string' },
        { name: 'category_id', type: 'string', isOptional: true },
        { name: 'amount', type: 'number' },
        { name: 'month', type: 'string' }, // 'YYYY-MM'
        { name: 'is_deleted', type: 'boolean' },
        { name: 'sync_status', type: 'string' },
      ],
    }),
    tableSchema({
      name: 'shopping_items',
      columns: [
        { name: 'name', type: 'string' },
        { name: 'quantity', type: 'number' },
        { name: 'unit', type: 'string' },
        { name: 'checked', type: 'boolean' },
        { name: 'category_id', type: 'string', isOptional: true },
        { name: 'created_at', type: 'number' },
      ],
    }),
  ],
});
