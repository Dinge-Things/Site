import { NextRequest, NextResponse } from 'next/server';
import crypto from 'crypto';

interface QuoteRequest {
  cart: Array<{
    productHandle: string;
    productTitle: string;
    variantTitle: string;
    quantity: number;
    selectedOptions: Array<{
      name: string;
      value: string;
    }>;
  }>;
  customer: {
    firstName: string;
    lastName: string;
    email: string;
    phone: string;
    company: string;
    address: string;
    city: string;
    state: string;
    zipCode: string;
    country: string;
    message: string;
  };
  timestamp: string;
}

export async function POST(request: NextRequest) {
  try {
    const body: QuoteRequest = await request.json();

    // Validate required fields
    if (!body.cart || !body.customer || !body.customer.email) {
      return NextResponse.json(
        { error: 'Missing required fields' },
        { status: 400 }
      );
    }

    // Create webhook payload
    const webhookPayload = {
      id: crypto.randomUUID(),
      type: 'quote.requested',
      timestamp: body.timestamp,
      data: {
        ...body,
        id: crypto.randomUUID()
      }
    };

    // Send webhook to external server
    const webhookUrl = process.env.WEBHOOK_URL;
    const webhookSecret = process.env.WEBHOOK_SECRET;

    if (!webhookUrl) {
      console.error('WEBHOOK_URL environment variable is not set');
      return NextResponse.json(
        { error: 'Webhook configuration error' },
        { status: 500 }
      );
    }

    // Sign the webhook if secret is provided
    let headers: HeadersInit = {
      'Content-Type': 'application/json'
    };

    if (webhookSecret) {
      const signature = crypto
        .createHmac('sha256', webhookSecret)
        .update(JSON.stringify(webhookPayload))
        .digest('hex');

      headers['X-Webhook-Signature'] = `sha256=${signature}`;
    }

    // Send to external server
    const webhookResponse = await fetch(webhookUrl, {
      method: 'POST',
      headers,
      body: JSON.stringify(webhookPayload),
      timeout: 10000
    });

    if (!webhookResponse.ok) {
      console.error(
        `Webhook delivery failed: ${webhookResponse.status} ${webhookResponse.statusText}`
      );
      // Still return success to user even if webhook fails
      // You might want to implement retry logic here
    }

    // Save to database (optional)
    try {
      await saveQuoteToDatabase(webhookPayload);
    } catch (dbError) {
      console.error('Error saving quote to database:', dbError);
      // Continue even if database save fails
    }

    return NextResponse.json(
      {
        success: true,
        id: webhookPayload.data.id,
        message: 'Quote request received'
      },
      { status: 200 }
    );
  } catch (error) {
    console.error('Error processing quote request:', error);
    return NextResponse.json(
      { error: 'Failed to process quote request' },
      { status: 500 }
    );
  }
}

async function saveQuoteToDatabase(payload: any) {
  try {
    const { default: connectToDatabase } = await import('lib/mongodb');
    const { db } = await connectToDatabase();

    await db.collection('quotes').insertOne({
      ...payload,
      createdAt: new Date(),
      status: 'pending'
    });
  } catch (error) {
    throw error;
  }
}
