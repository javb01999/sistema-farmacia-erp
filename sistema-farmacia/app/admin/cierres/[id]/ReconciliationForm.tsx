'use client'

import { useState, useEffect } from 'react'
import { reconcileClosing } from '@/app/actions'
import { useRouter } from 'next/navigation'

export default function ReconciliationForm({ closing }: { closing: any }) {
    const router = useRouter()
    const [loading, setLoading] = useState(false)

    // Inicializar valores del sistema con lo que ya exista o 0
    const [systemValues, setSystemValues] = useState({
        vef_cash_system: closing.vef_cash_system?.toString() || '',
        vef_debit_system: closing.vef_debit_system?.toString() || '',
        vef_transfer_system: closing.vef_transfer_system?.toString() || '',
        vef_credit_system: closing.vef_credit_system?.toString() || '',
        cop_cash_system: closing.cop_cash_system?.toString() || '',
        cop_transfer_system: closing.cop_transfer_system?.toString() || '',
        usd_cash_system: closing.usd_cash_system?.toString() || '',
        usd_zelle_system: closing.usd_zelle_system?.toString() || '',
        reconciliation_notes: closing.reconciliation_notes || ''
    })

    const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
        const { name, value } = e.target
        if (name === 'reconciliation_notes') {
            setSystemValues(prev => ({ ...prev, [name]: value }))
            return
        }

        // Formato visual igual al cierre original
        let rawValue = value.replace(/[^0-9,]/g, '')
        const parts = rawValue.split(',')
        if (parts.length > 2) rawValue = parts[0] + ',' + parts.slice(1).join('')
        const integerPart = parts[0].replace(/\B(?=(\d{3})+(?!\d))/g, ".")
        const formattedValue = parts.length > 1 ? `${integerPart},${parts[1].slice(0, 2)}` : integerPart

        setSystemValues(prev => ({ ...prev, [name]: formattedValue }))
    }

    // Helpers para parsear y calcular
    const parse = (val: string | number) => {
        if (!val) return 0
        if (typeof val === 'number') return val
        return parseFloat(val.toString().replace(/\./g, '').replace(',', '.')) || 0
    }

    const format = (val: number) => val.toLocaleString('de-DE', { minimumFractionDigits: 2, maximumFractionDigits: 2 })

    const getDiff = (declared: any, systemStr: string) => {
        const declaredNum = Number(declared) || 0
        const systemNum = parse(systemValues[systemStr as keyof typeof systemValues])
        return declaredNum - systemNum
    }

    // Calcular status general
    const totalDiffVef = getDiff(closing.vef_cash, 'vef_cash_system') + getDiff(closing.vef_transfer, 'vef_transfer_system') + getDiff(closing.vef_debit, 'vef_debit_system') + getDiff(closing.vef_credit, 'vef_credit_system')
    const totalDiffCop = getDiff(closing.cop_cash, 'cop_cash_system') + getDiff(closing.cop_transfer, 'cop_transfer_system')
    const totalDiffUsd = getDiff(closing.usd_cash, 'usd_cash_system') + getDiff(closing.usd_zelle, 'usd_zelle_system')

    const isPerfect = Math.abs(totalDiffVef) < 0.01 && Math.abs(totalDiffCop) < 0.01 && Math.abs(totalDiffUsd) < 0.01
    const hasShortage = totalDiffVef < -0.01 || totalDiffCop < -0.01 || totalDiffUsd < -0.01

    const status = isPerfect ? 'balanced' : hasShortage ? 'short' : 'over'
    const statusColor = isPerfect ? 'text-green-600' : hasShortage ? 'text-red-600' : 'text-blue-600'
    const statusLabel = isPerfect ? 'Cuadre Exitoso' : hasShortage ? 'Faltante Detectado' : 'Sobrante (Ingreso Extra)'

    async function handleSubmit(e: React.FormEvent) {
        e.preventDefault()
        setLoading(true)
        const result = await reconcileClosing(closing.id, {
            ...systemValues,
            reconciliation_status: status
        })

        if (result.success) {
            alert("Conciliación guardada exitosamente")
            router.push('/admin/cierres')
        } else {
            alert("Error al guardar")
        }
        setLoading(false)
    }

    return (
        <form onSubmit={handleSubmit} className="space-y-8">

            <div className={`p-4 rounded-xl border-2 text-center font-bold text-xl ${status === 'balanced' ? 'bg-green-50 border-green-200 text-green-700' :
                    status === 'short' ? 'bg-red-50 border-red-200 text-red-700' :
                        'bg-blue-50 border-blue-200 text-blue-700'
                }`}>
                Resultado: {statusLabel}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                {/* BOLÍVARES */}
                <CurrencyBlock
                    title="Bolívares (Bs)"
                    color="blue"
                    rows={[
                        { label: 'Efectivo', declared: closing.vef_cash, systemKey: 'vef_cash_system' },
                        { label: 'Transferencia', declared: closing.vef_transfer, systemKey: 'vef_transfer_system' },
                        { label: 'Débito', declared: closing.vef_debit, systemKey: 'vef_debit_system' },
                        { label: 'Crédito', declared: closing.vef_credit, systemKey: 'vef_credit_system' },
                    ]}
                    values={systemValues}
                    onChange={handleInputChange}
                    getDiff={getDiff}
                    format={format}
                />

                {/* PESOS */}
                <CurrencyBlock
                    title="Pesos (COP)"
                    color="indigo"
                    rows={[
                        { label: 'Efectivo', declared: closing.cop_cash, systemKey: 'cop_cash_system' },
                        { label: 'Transferencia', declared: closing.cop_transfer, systemKey: 'cop_transfer_system' },
                    ]}
                    values={systemValues}
                    onChange={handleInputChange}
                    getDiff={getDiff}
                    format={format}
                />

                {/* DÓLARES */}
                <CurrencyBlock
                    title="Dólares ($)"
                    color="green"
                    rows={[
                        { label: 'Efectivo', declared: closing.usd_cash, systemKey: 'usd_cash_system' },
                        { label: 'Zelle', declared: closing.usd_zelle, systemKey: 'usd_zelle_system' },
                    ]}
                    values={systemValues}
                    onChange={handleInputChange}
                    getDiff={getDiff}
                    format={format}
                />
            </div>

            <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
                <label className="block font-bold text-gray-700 mb-2">Notas de Conciliación</label>
                <textarea
                    name="reconciliation_notes"
                    value={systemValues.reconciliation_notes}
                    onChange={handleInputChange}
                    className="w-full border rounded-lg p-3 h-24"
                    placeholder="Escribe aquí cualquier observación sobre faltantes o sobrantes..."
                />
            </div>

            <div className="flex gap-4">
                <button
                    type="button"
                    onClick={() => router.back()}
                    className="flex-1 bg-gray-200 text-gray-800 py-4 rounded-xl font-bold hover:bg-gray-300 transition"
                >
                    Cancelar
                </button>
                <button
                    type="submit"
                    disabled={loading}
                    className="flex-1 bg-black text-white py-4 rounded-xl font-bold hover:bg-gray-900 transition"
                >
                    {loading ? 'Guardando...' : 'GUARDAR CONCILIACIÓN'}
                </button>
            </div>

        </form>
    )
}

function CurrencyBlock({ title, color, rows, values, onChange, getDiff, format }: any) {
    const colorClass = color === 'blue' ? 'border-t-blue-500' : color === 'indigo' ? 'border-t-indigo-500' : 'border-t-green-500'

    return (
        <div className={`bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden border-t-4 ${colorClass}`}>
            <div className="p-4 bg-gray-50 border-b border-gray-100 font-bold text-lg">{title}</div>
            <div className="p-4 space-y-6">
                <div className="grid grid-cols-3 gap-2 text-xs font-bold text-gray-400 uppercase tracking-wide text-center">
                    <div>Reportado</div>
                    <div>Sistema (PDF)</div>
                    <div>Diferencia</div>
                </div>

                {rows.map((row: any) => {
                    const diff = getDiff(row.declared, row.systemKey)
                    const diffColor = Math.abs(diff) < 0.01 ? 'text-green-600' : diff < 0 ? 'text-red-600 bg-red-50' : 'text-blue-600 bg-blue-50'

                    return (
                        <div key={row.systemKey} className="space-y-1">
                            <label className="text-xs font-semibold text-gray-500 ml-1">{row.label}</label>
                            <div className="grid grid-cols-3 gap-3 items-center">
                                {/* Reportado (Read only) */}
                                <div className="bg-gray-100 p-2 rounded text-right font-mono text-sm text-gray-600">
                                    {format(Number(row.declared))}
                                </div>

                                {/* Sistema (Input) */}
                                <input
                                    name={row.systemKey}
                                    value={values[row.systemKey]}
                                    onChange={onChange}
                                    className="border border-gray-300 p-2 rounded text-right font-mono text-sm focus:ring-2 focus:ring-black focus:border-transparent outline-none"
                                    placeholder="0,00"
                                />

                                {/* Diferencia */}
                                <div className={`p-2 rounded text-right font-mono text-sm font-bold ${diffColor}`}>
                                    {format(diff)}
                                </div>
                            </div>
                        </div>
                    )
                })}
            </div>
        </div>
    )
}
