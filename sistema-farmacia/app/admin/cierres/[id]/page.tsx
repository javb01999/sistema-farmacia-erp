import { getClosingById } from '@/app/actions'
import ReconciliationForm from './ReconciliationForm'
import Link from 'next/link'

export const dynamic = 'force-dynamic'

export default async function ReconciliationPage({ params }: { params: Promise<{ id: string }> }) {
    const { id } = await params
    const { data: closing } = await getClosingById(id)

    if (!closing) {
        return <div className="p-12 text-center text-red-500">Cierre no encontrado</div>
    }

    return (
        <div className="min-h-screen bg-gray-50 p-6 md:p-12">
            <div className="max-w-7xl mx-auto">
                <div className="flex items-center gap-4 mb-8">
                    <Link href="/admin/cierres" className="text-gray-500 hover:text-black transition">
                        ← Volver al listado
                    </Link>
                    <h1 className="text-3xl font-bold text-gray-900">Conciliación de Caja</h1>
                </div>

                <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 mb-8">
                    <div className="flex justify-between items-center">
                        <div>
                            <p className="text-sm text-gray-500 uppercase tracking-wide font-bold">Cajero</p>
                            <p className="text-xl font-bold text-gray-900">{closing.profiles?.full_name || 'Desconocido'}</p>
                        </div>
                        <div className="text-right">
                            <p className="text-sm text-gray-500 uppercase tracking-wide font-bold">Fecha</p>
                            <p className="text-xl font-bold text-gray-900">
                                {closing.created_at ? new Date(closing.created_at).toLocaleString('es-VE', { dateStyle: 'full', timeStyle: 'short' }) : 'Fecha desconocida'}
                            </p>
                        </div>
                    </div>
                </div>

                <ReconciliationForm closing={closing} />
            </div>
        </div>
    )
}
