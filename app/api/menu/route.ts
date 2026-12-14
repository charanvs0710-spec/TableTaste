import { NextResponse } from 'next/server';
import { dataStore } from '../../../lib/data/store';

export async function GET() {
  try {
    const restaurant = dataStore.getRestaurant();
    const categories = dataStore.getCategories();
    const items = dataStore.getMenuItems();

    return NextResponse.json({
      restaurant,
      categories,
      items,
    });
  } catch (error) {
    console.error('Failed to fetch menu:', error);
    return NextResponse.json({ error: 'Failed to load menu' }, { status: 500 });
  }
}
