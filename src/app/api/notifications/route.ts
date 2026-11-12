import { NextRequest, NextResponse } from 'next/server';
import { NotificationService } from '../../../services/notification.service';
import * as logger from '../../../utils/logger';
const notificationService = new NotificationService();

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = request.nextUrl;
    const recipientId = searchParams.get('recipientId');

    if (!recipientId) {
      return NextResponse.json(
        { message: 'recipientId query parameter is required' },
        { status: 400 }
      );
    }

    const notifications = await notificationService.getByRecipient(recipientId);
    return NextResponse.json(notifications);
  } catch (error) {
    logger.logError('Error fetching notifications:', error);
    return NextResponse.json(
      { message: 'Internal server error' },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const notification = await notificationService.create(body);
    return NextResponse.json(notification, { status: 201 });
  } catch (error) {
    logger.logError('Error creating notification:', error);
    return NextResponse.json(
      { message: 'Internal server error' },
      { status: 500 }
    );
  }
}
