import { getCashClosings, updateClosingStatus } from '@/app/actions'
import { revalidatePath } from 'next/cache'
import Link from 'next/link'

export const dynamic = 'force-dynamic'

export default async function AdminCierresPage() {
    const { data: closings } = await getCashClosings()

    return (
        <div className="min-h-screen bg-gray-50 p-6 md:p-12">
            <div className="max-w-7xl mx-auto">
                <div className="flex justify-between items-center mb-10">
                    <div>
                        <h1 className="text-3xl font-bold text-gray-900">Panel de Administración</h1>
                        <p className="text-gray-500 mt-2">Revisión y aprobación de cierres de caja</p>
                    </div>
                    <div className="bg-white px-4 py-2 rounded-lg shadow-sm border border-gray-200 text-sm">
                        <span className="font-bold text-gray-900">{closings?.length || 0}</span> Cierres Registrados
                    </div>
                </div>

                <div className="space-y-6">
                    {closings?.map((closing) => (
                        <ClosingCard key={closing.id} closing={closing} />
                    ))}

                    {(!closings || closings.length === 0) && (
                        <div className="text-center py-20 bg-white rounded-2xl shadow-sm border border-gray-200">
                            <p className="text-gray-400 text-lg">No hay cierres registrados aún.</p>
                        </div>
                    )}
                </div>
            </div>
        </div>
    )
}


function ClosingCard({ closing }: { closing: any }) {
    // Función para aprobar/rechazar (ahora solo cambia status, la conciliación es aparte)
    async function handleStatus(newStatus: 'approved' | 'rejected') {
        'use server'
        await updateClosingStatus(closing.id, newStatus)
    }

    const statusColors: Record<string, string> = {
        pending: 'bg-yellow-100 text-yellow-800 border-yellow-200',
        approved: 'bg-green-100 text-green-800 border-green-200',
        rejected: 'bg-red-100 text-red-800 border-red-200',
        balanced: 'bg-green-100 text-green-800 border-green-200',
        short: 'bg-red-100 text-red-800 border-red-200',
        over: 'bg-blue-100 text-blue-800 border-blue-200',
        reviewed: 'bg-indigo-100 text-indigo-800 border-indigo-200'
    }

    const statusLabels: Record<string, string> = {
        pending: 'Pendiente',
        approved: 'Aprobado',
        rejected: 'Rechazado',
        balanced: 'Cuadre Exitoso',
        short: 'Faltante',
        over: 'Sobrante',
        reviewed: 'Revisado'
    }

    return (
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden hover:shadow-md transition-shadow">
            {/* Header */}
            <div className="bg-gray-50 px-6 py-4 border-b border-gray-100 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                <div>
                    <h3 className="font-bold text-gray-900 text-lg">
                        {closing.profiles?.full_name || 'Cajero Desconocido'}
                    </h3>
                    <p className="text-gray-500 text-sm">
                        {new Date(closing.created_at).toLocaleString('es-VE', { dateStyle: 'full', timeStyle: 'short' })}
                    </p>
                </div>

                <div className="flex items-center gap-4">
                    <span className={`px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wide border ${statusColors[closing.reconciliation_status] || statusColors[closing.status] || 'bg-gray-100'}`}>
                        {closing.reconciliation_status === 'pending' || !closing.reconciliation_status ?
                            (statusLabels[closing.status] || closing.status) :
                            (statusLabels[closing.reconciliation_status] || closing.reconciliation_status)}
                    </span>

                    <Link
                        href={`/admin/cierres/${closing.id}`}
                        className="flex items-center gap-2 bg-black text-white px-4 py-2 rounded-lg text-sm font-bold transition-colors hover:bg-gray-800 shadow-sm"
                    >
                        📋 Conciliar / Auditar
                    </Link>
                </div>
            </div>

            {/* Content */}
            <div className="p-6 grid grid-cols-1 md:grid-cols-3 gap-8 text-sm">
                {/* Bolívares */}
                <div>
                    <h4 className="font-bold text-gray-900 mb-3 flex items-center gap-2">
                        <span className="w-2 h-2 rounded-full bg-blue-500"></span> Bolívares (Bs)
                    </h4>
                    <div className="space-y-1 text-gray-600">
                        <div className="flex justify-between"><span>Efectivo:</span> <span>{formatMoney(closing.vef_cash)}</span></div>
                        <div className="flex justify-between"><span>Transferencia:</span> <span>{formatMoney(closing.vef_transfer)}</span></div>
                        <div className="flex justify-between"><span>Débito:</span> <span>{formatMoney(closing.vef_debit)}</span></div>
                        <div className="flex justify-between"><span>Crédito:</span> <span>{formatMoney(closing.vef_credit)}</span></div>
                        <div className="pt-2 mt-2 border-t border-gray-100 flex justify-between font-bold text-gray-900 text-base">
                            <span>Total:</span> <span>{formatMoney(closing.vef_subtotal)}</span>
                        </div>
                        {closing.reconciliation_status && closing.reconciliation_status !== 'pending' && (
                            <div className="mt-2 text-xs text-gray-400">
                                Teórico: {formatMoney(Number(closing.vef_cash_system) + Number(closing.vef_transfer_system) + Number(closing.vef_debit_system) + Number(closing.vef_credit_system))}
                            </div>
                        )}
                    </div>
                </div>

                {/* Pesos */}
                <div>
                    <h4 className="font-bold text-gray-900 mb-3 flex items-center gap-2">
                        <span className="w-2 h-2 rounded-full bg-indigo-500"></span> Pesos (COP)
                    </h4>
                    <div className="space-y-1 text-gray-600">
                        <div className="flex justify-between"><span>Efectivo:</span> <span>{formatMoney(closing.cop_cash)}</span></div>
                        <div className="flex justify-between"><span>Transferencia:</span> <span>{formatMoney(closing.cop_transfer)}</span></div>
                        <div className="pt-2 mt-2 border-t border-gray-100 flex justify-between font-bold text-gray-900 text-base">
                            <span>Total:</span> <span>{formatMoney(closing.cop_subtotal)}</span>
                        </div>
                        {closing.reconciliation_status && closing.reconciliation_status !== 'pending' && (
                            <div className="mt-2 text-xs text-gray-400">
                                Teórico: {formatMoney(Number(closing.cop_cash_system) + Number(closing.cop_transfer_system))}
                            </div>
                        )}
                    </div>
                </div>

                {/* Dólares */}
                <div>
                    <h4 className="font-bold text-gray-900 mb-3 flex items-center gap-2">
                        <span className="w-2 h-2 rounded-full bg-green-500"></span> Dólares ($)
                    </h4>
                    <div className="space-y-1 text-gray-600">
                        <div className="flex justify-between"><span>Efectivo:</span> <span>{formatMoney(closing.usd_cash)}</span></div>
                        <div className="flex justify-between"><span>Zelle:</span> <span>{formatMoney(closing.usd_zelle)}</span></div>
                        <div className="pt-2 mt-2 border-t border-gray-100 flex justify-between font-bold text-gray-900 text-base">
                            <span>Total:</span> <span>{formatMoney(closing.usd_subtotal)}</span>
                        </div>
                        {closing.reconciliation_status && closing.reconciliation_status !== 'pending' && (
                            <div className="mt-2 text-xs text-gray-400">
                                Teórico: {formatMoney(Number(closing.usd_cash_system) + Number(closing.usd_zelle_system))}
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    )
}

function formatMoney(value: any) {
    const num = Number(value) || 0
    return num.toLocaleString('de-DE', { minimumFractionDigits: 2, maximumFractionDigits: 2 })
}
