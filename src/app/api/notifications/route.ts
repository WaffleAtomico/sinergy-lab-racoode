import { NextRequest, NextResponse } from 'next/server';
import { NotificationService } from '../../../services/notification.service';
import { getAuthContext, forbidden, unauthorized } from '../../../lib/auth';
import { isValidPositiveNumber } from '../../../utils/validation';
import {
  internalServerError,
  invalidIdResponse,
} from '../../../utils/http';
const notificationService = new NotificationService();

export async function GET(request: NextRequest) {
  try {
    const auth = await getAuthContext();
    if (!auth) {
      return unauthorized();
    }

    const { searchParams } = request.nextUrl;
    const recipientId =
      searchParams.get('recipientId') ||
      searchParams.get('recipient_id') ||
      searchParams.get('user_id') ||
      searchParams.get('userId');

    if (!recipientId) {
      return NextResponse.json(
        { message: 'recipientId or user_id query parameter is required' },
        { status: 400 }
      );
    }

    if (auth.role !== 'admin' && recipientId !== auth.userId) {
      return forbidden();
    }

    const notifications = await notificationService.getByRecipient(recipientId);
    return NextResponse.json(notifications);
  } catch (error) {
    return internalServerError('Error fetching notifications:', error);
  }
}

export async function PATCH(request: NextRequest) {
  try {
    const id = Number(request.nextUrl.searchParams.get('id'));
    if (!isValidPositiveNumber(id)) {
      return invalidIdResponse();
    }

    const body = await request.json().catch(() => null);
    const readAt =
      body && typeof body === 'object' && 'readAt' in body
        ? body.readAt
        : undefined;

    if (
      readAt !== undefined &&
      (typeof readAt !== 'string' || Number.isNaN(Date.parse(readAt)))
    ) {
      return NextResponse.json(
        { message: 'readAt must be a valid ISO date string' },
        { status: 400 }
      );
    }

    const notification = await notificationService.markAsRead(
      id,
      readAt ?? new Date().toISOString()
    );
    if (!notification) {
      return NextResponse.json(
        { message: 'Notification not found' },
        { status: 404 }
      );
    }
    return NextResponse.json(notification);
  } catch (error) {
    return internalServerError('Error marking notification as read:', error);
  }
}

export async function POST(request: NextRequest) {
  try {
    const auth = await getAuthContext();
    if (!auth) {
      return unauthorized();
    }

    const body = await request.json();
    // Recipients cannot be spoofed by non-admins.
    if (auth.role !== 'admin') {
      body.recipientId = auth.userId;
    }
    const notification = await notificationService.create(body);
    return NextResponse.json(notification, { status: 201 });
  } catch (error) {
    return internalServerError('Error creating notification:', error);
  }
}
