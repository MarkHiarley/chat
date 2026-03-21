import { NextResponse } from 'next/server';

export async function POST(request: Request) {
    try {
        const data = await request.json();

        const payload = {
            NomeCompleto: data.nomeCompleto || `${data.nome} ${data.sobrenome}`.trim(),
            Email: data.email || '',
            Telefone: (data.telefone || '').replace(/^\+/, ''),
            Empresa: data.empresa || '',
            Segmento: data.segmento || '',
            Cargo: "Não informado", // Fallback pois o chatbot atual não captura o cargo
            Faturamento: data.faturamento || '',
            QColaboradores: data.colaboradores || ''
        };

        const googleScriptUrl = 'https://script.google.com/macros/s/AKfycbz_EeQyIioO-dsRYtqlPrQso1VzUn9hwHKLH9qD4wQQgXlbuAXI8DBT60I4gc-nY1IL/exec';

        const response = await fetch(googleScriptUrl, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(payload),
        });

        if (!response.ok) {
            throw new Error(`Erro na API do Google: ${response.statusText}`);
        }

        const result = await response.text();

        return NextResponse.json({ success: true, result });
    } catch (error: any) {
        console.error('Erro no webhook do Calendly:', error);
        return NextResponse.json(
            { success: false, error: error.message || 'Erro interno do servidor' },
            { status: 500 }
        );
    }
}
