import { NextRequest, NextResponse } from 'next/server';
import { TopicService } from '@/src/services/topic.service';
import { getAuthContext, forbidden, unauthorized } from '@/src/lib/auth';
import * as logger from '@/src/utils/logger';

const topicService = new TopicService();

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = request.nextUrl;
    const id = searchParams.get('id');

    if (id) {
      const topic = await topicService.getById(Number(id));
      if (!topic) {
        return NextResponse.json(
          { message: 'Topic not found' },
          { status: 404 }
        );
      }
      return NextResponse.json(topic);
    }

    const topics = await topicService.getAll();
    return NextResponse.json(topics);
  } catch (error) {
    logger.logError('Error fetching topics:', error);
    return NextResponse.json(
      { message: 'Internal server error' },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const auth = await getAuthContext();
    if (!auth) {
      return unauthorized();
    }
    if (auth.role !== 'admin') {
      return forbidden();
    }

    const body = await request.json();
    const topic = await topicService.create(body);
    return NextResponse.json(topic, { status: 201 });
  } catch (error) {
    logger.logError('Error creating topic:', error);
    return NextResponse.json(
      { message: 'Internal server error' },
      { status: 500 }
    );
  }
}
