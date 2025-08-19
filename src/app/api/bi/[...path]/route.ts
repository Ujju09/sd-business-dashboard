import { NextRequest, NextResponse } from 'next/server';

const API_BASE_URL = 'https://sylvia-production.up.railway.app/api/v1';

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ path: string[] }> }
) {
  const requestId = Math.random().toString(36).substring(2, 8);
  console.group(`🔄 [${requestId}] BI Proxy Request`);
  
  try {
    const resolvedParams = await params;
    const authHeader = request.headers.get('authorization');
    console.log('📧 Auth Header:', authHeader ? `✅ Present (${authHeader.substring(0, 20)}...)` : '❌ Missing');
    
    if (!authHeader) {
      console.error('❌ Authorization header missing');
      console.groupEnd();
      return NextResponse.json(
        { error: 'Authorization header required' },
        { status: 401 }
      );
    }

    // Construct the full path from the dynamic segments
    const apiPath = resolvedParams.path.join('/');
    const searchParams = request.nextUrl.searchParams.toString();
    
    // Fix URL construction - remove extra slash
    const fullUrl = `${API_BASE_URL}/bi/${apiPath}${searchParams ? `?${searchParams}` : ''}`;

    console.log('📋 API Path:', apiPath);
    console.log('📋 Search Params:', searchParams);
    console.log('🌐 Backend URL:', fullUrl);
    
    const response = await fetch(fullUrl, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json',
        'Authorization': authHeader,
      },
    });

    console.log('📡 Backend Response Status:', response.status, response.statusText);
    console.log('📡 Backend Response Headers:', Object.fromEntries(response.headers.entries()));

    // Check if response has content
    const contentType = response.headers.get('content-type');
    let data: unknown;

    if (contentType?.includes('application/json')) {
      data = await response.json();
      console.log('✅ Backend Response Data:', data);
    } else {
      const text = await response.text();
      console.log('📄 Backend Response Text:', text);
      data = { message: text };
    }

    if (!response.ok) {
      console.error('❌ Backend returned error:', response.status, data);
      console.groupEnd();
      return NextResponse.json(data, { status: response.status });
    }

    console.log('✅ Proxy successful');
    console.groupEnd();
    return NextResponse.json(data);
  } catch (error) {
    console.error('💥 BI Proxy error:', error);
    console.error('💥 Error details:', {
      message: error instanceof Error ? error.message : 'Unknown error',
      stack: error instanceof Error ? error.stack : undefined
    });
    console.groupEnd();
    
    return NextResponse.json(
      { 
        error: 'Internal server error', 
        detail: error instanceof Error ? error.message : 'Unknown error'
      },
      { status: 500 }
    );
  }
}