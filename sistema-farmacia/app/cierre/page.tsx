'use client'
import { createCashClosing } from '../actions'
import { useState, useEffect } from 'react'

export default function FormularioCierre() {
  const [loading, setLoading] = useState(false)
  const [successMsg, setSuccessMsg] = useState('')

  // Estado inicial de los valores (strings para permitir formato)
  const initialValues = {
    vef_cash: '', vef_transfer: '', vef_debit: '', vef_credit: '',
    cop_cash: '', cop_transfer: '',
    usd_cash: '', usd_zelle: ''
  }

  const [values, setValues] = useState(initialValues)
  const [subtotals, setSubtotals] = useState({ vef: 0, cop: 0, usd: 0 })

  // Función para formatear el valor mientras se escribe
  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target

    // 1. Eliminar cualquier caracter que no sea número o coma
    let rawValue = value.replace(/[^0-9,]/g, '')

    // 2. Controlar que solo haya una coma decimal
    const parts = rawValue.split(',')
    if (parts.length > 2) rawValue = parts[0] + ',' + parts.slice(1).join('')

    // 3. Formatear la parte entera con puntos de miles
    const integerPart = parts[0].replace(/\B(?=(\d{3})+(?!\d))/g, ".")
    const formattedValue = parts.length > 1 ? `${integerPart},${parts[1].slice(0, 2)}` : integerPart

    setValues(prev => ({ ...prev, [name]: formattedValue }))
  }

  // Effect para calcular subtotales en tiempo real
  useEffect(() => {
    const parse = (val: string) => {
      if (!val) return 0
      // Convertir formato visual (1.234,56) a número JS (1234.56)
      return parseFloat(val.replace(/\./g, '').replace(',', '.')) || 0
    }

    const vef = parse(values.vef_cash) + parse(values.vef_transfer) + parse(values.vef_debit) + parse(values.vef_credit)
    const cop = parse(values.cop_cash) + parse(values.cop_transfer)
    const usd = parse(values.usd_cash) + parse(values.usd_zelle)

    setSubtotals({ vef, cop, usd })
  }, [values])

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setLoading(true)
    setSuccessMsg('')

    // Enviamos los datos tal cual (strings formateados), el server los limpiará
    const result = await createCashClosing(values)

    if (result.success) {
      setSuccessMsg("¡Cierre guardado y limpiado correctamente!")
      setValues(initialValues) // Reset del formulario
      window.scrollTo({ top: 0, behavior: 'smooth' })
    } else {
      alert("Error al guardar el cierre. Intente de nuevo.")
    }
    setLoading(false)
  }

  return (
    <div className="min-h-screen bg-gray-50 p-6 md:p-12">
      <form onSubmit={handleSubmit} className="max-w-5xl mx-auto space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">

        <div className="flex flex-col md:flex-row justify-between items-center mb-8">
          <h1 className="text-4xl font-bold text-gray-900 tracking-tight">Cierre de Caja Diario</h1>
          {successMsg && (
            <div className="bg-green-100 border border-green-400 text-green-700 px-4 py-3 rounded relative mt-4 md:mt-0" role="alert">
              <span className="block sm:inline">{successMsg}</span>
            </div>
          )}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* BLOQUE BOLÍVARES */}
          <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 hover:shadow-md transition-shadow duration-300">
            <div className="border-b border-gray-100 pb-4 mb-6">
              <h2 className="font-bold text-2xl text-gray-800">Bolívares (Bs)</h2>
              <p className="text-gray-500 text-sm mt-1">Total: <span className="font-mono font-bold text-gray-900">{subtotals.vef.toLocaleString('de-DE', { minimumFractionDigits: 2 })}</span></p>
            </div>

            <InputGroup label="Efectivo" name="vef_cash" value={values.vef_cash} onChange={handleInputChange} />
            <InputGroup label="Transferencia" name="vef_transfer" value={values.vef_transfer} onChange={handleInputChange} />
            <InputGroup label="Tarjeta Débito" name="vef_debit" value={values.vef_debit} onChange={handleInputChange} />
            <InputGroup label="Tarjeta Crédito" name="vef_credit" value={values.vef_credit} onChange={handleInputChange} />
          </div>

          {/* BLOQUE PESOS */}
          <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 hover:shadow-md transition-shadow duration-300">
            <div className="border-b border-gray-100 pb-4 mb-6">
              <h2 className="font-bold text-2xl text-gray-800">Pesos (COP)</h2>
              <p className="text-gray-500 text-sm mt-1">Total: <span className="font-mono font-bold text-gray-900">{subtotals.cop.toLocaleString('de-DE', { minimumFractionDigits: 2 })}</span></p>
            </div>

            <InputGroup label="Efectivo" name="cop_cash" value={values.cop_cash} onChange={handleInputChange} />
            <InputGroup label="Transferencia" name="cop_transfer" value={values.cop_transfer} onChange={handleInputChange} />
          </div>

          {/* BLOQUE DÓLARES */}
          <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 hover:shadow-md transition-shadow duration-300">
            <div className="border-b border-gray-100 pb-4 mb-6">
              <h2 className="font-bold text-2xl text-gray-800">Dólares ($)</h2>
              <p className="text-gray-500 text-sm mt-1">Total: <span className="font-mono font-bold text-gray-900">{subtotals.usd.toLocaleString('de-DE', { minimumFractionDigits: 2 })}</span></p>
            </div>

            <InputGroup label="Efectivo" name="usd_cash" value={values.usd_cash} onChange={handleInputChange} />
            <InputGroup label="Transferencia Zelle/Binance" name="usd_zelle" value={values.usd_zelle} onChange={handleInputChange} />
          </div>
        </div>

        <div className="pt-6">
          <button
            type="submit"
            disabled={loading}
            className="w-full bg-black text-white py-5 rounded-xl font-bold text-xl hover:bg-gray-800 transition-all duration-200 transform hover:scale-[1.01] active:scale-[0.99] shadow-lg disabled:opacity-70 disabled:cursor-not-allowed"
          >
            {loading ? 'Procesando...' : 'FINALIZAR CIERRE Y GUARDAR'}
          </button>
        </div>
      </form>
    </div>
  )
}

function InputGroup({ label, name, value, onChange }: { label: string, name: string, value: string, onChange: (e: any) => void }) {
  return (
    <div className="mb-5 last:mb-0">
      <label className="block text-sm font-medium text-gray-600 mb-2 ml-1">{label}</label>
      <div className="relative">
        <input
          name={name}
          value={value}
          onChange={onChange}
          type="text"
          inputMode="decimal"
          placeholder="0,00"
          className="w-full bg-gray-50 border border-gray-200 text-gray-900 text-lg rounded-lg focus:ring-2 focus:ring-black focus:border-transparent block w-full p-3 font-mono transition-all"
        />
      </div>
    </div>
  )
}