import { NextRequest, NextResponse } from 'next/server';
import { dataStore } from '../../../lib/data/store';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const sessionId = searchParams.get('sessionId') || undefined;
    const tableNumberParam = searchParams.get('tableNumber');
    const tableNumber = tableNumberParam ? parseInt(tableNumberParam, 10) : undefined;
    const status = searchParams.get('status') || undefined;

    const orders = dataStore.getOrders({
      sessionId,
      tableNumber,
      status,
    });

    return NextResponse.json({ orders });
  } catch (error) {
    console.error('Failed to get orders:', error);
    return NextResponse.json({ error: 'Failed to fetch orders' }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();

    const { table_number, customer_name, customer_session_id, customer_note, items } = body;

    if (!table_number || typeof table_number !== 'number') {
      return NextResponse.json(
        { error: 'Valid table number is required.' },
        { status: 400 }
      );
    }

    if (!customer_session_id) {
      return NextResponse.json(
        { error: 'Customer session ID is required.' },
        { status: 400 }
      );
    }

    if (!items || !Array.isArray(items) || items.length === 0) {
      return NextResponse.json(
        { error: 'Your cart is empty. Please add items before placing an order.' },
        { status: 400 }
      );
    }

    const { order, error } = await dataStore.createOrder({
      table_number,
      customer_name,
      customer_session_id,
      customer_note,
      items,
    });

    if (error || !order) {
      return NextResponse.json({ error: error || 'Failed to create order' }, { status: 400 });
    }

    return NextResponse.json({ success: true, order }, { status: 201 });
  } catch (error) {
    console.error('Error creating order:', error);
    return NextResponse.json(
      { error: 'An unexpected error occurred while placing your order.' },
      { status: 500 }
    );
  }
}
