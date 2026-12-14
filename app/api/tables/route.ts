import { NextRequest, NextResponse } from 'next/server';
import { dataStore } from '../../../lib/data/store';

export async function GET() {
  try {
    const tables = dataStore.getTables();
    return NextResponse.json({ tables });
  } catch (error) {
    console.error('Failed to get tables:', error);
    return NextResponse.json({ error: 'Failed to fetch tables' }, { status: 500 });
  }
}

export async function PATCH(request: NextRequest) {
  try {
    const body = await request.json();
    const { table_number, is_active } = body;

    const table = dataStore.getTableByNumber(table_number);
    if (!table) {
      return NextResponse.json({ error: 'Table not found' }, { status: 404 });
    }

    table.is_active = Boolean(is_active);
    return NextResponse.json({ success: true, table });
  } catch (error) {
    console.error('Failed to update table:', error);
    return NextResponse.json({ error: 'Failed to update table' }, { status: 500 });
  }
}
