import { NextRequest, NextResponse } from 'next/server';

const WEBHOOK_URL = 'https://delta.searchops.io/webhook/gen-content';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();

    const response = await fetch(WEBHOOK_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(body),
    });

    // Tentar parsear como JSON, mas pode não ser JSON
    let data;
    const contentType = response.headers.get('content-type');
    if (contentType && contentType.includes('application/json')) {
      data = await response.json();
    } else {
      const text = await response.text();
      data = { message: text || 'Success' };
    }

    if (!response.ok) {
      return NextResponse.json(
        { error: data.message || 'Erro ao enviar webhook', ...data },
        { status: response.status }
      );
    }

    return NextResponse.json(data || { success: true });
  } catch (error) {
    console.error('Webhook API error:', error);
    return NextResponse.json(
      {
        error: 'Internal server error',
        message: error instanceof Error ? error.message : 'Unknown error',
      },
      { status: 500 }
    );
  }
}
