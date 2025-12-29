import { NextRequest, NextResponse } from 'next/server';

export async function POST(req: NextRequest): Promise<NextResponse> {
  // Revalidation endpoint deprecated - MongoDB doesn't require webhook revalidation
  // Implement your own cache invalidation logic if needed
  return NextResponse.json({ status: 200, message: 'Webhook received' });
}
