import { NextResponse } from 'next/server';

// Permite testar no navegador (GET)
export async function GET() {
  return NextResponse.json({ 
    status: 'online', 
    mensagem: 'Túnel do Fernando está funcionando! 🚀' 
  });
}

// O que o site usa (POST)
export async function POST(request: Request) {
  try {
    const body = await request.json();
    
    // Seu Link do N8N
    const N8N_URL = 'https://fernandohugoferreira.app.n8n.cloud/webhook-test/orthoflow-api';

    const response = await fetch(N8N_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    });

    const data = await response.json();
    return NextResponse.json(data);

  } catch (error) {
    console.error('Erro no Proxy:', error);
    return NextResponse.json({ status: 'erro', details: String(error) }, { status: 500 });
  }
}