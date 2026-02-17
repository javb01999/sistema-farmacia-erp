import { prisma } from "@/lib/prisma";
import Link from "next/link";
import { revalidatePath } from 'next/cache';

// Esta función hace que la página no se guarde en caché y muestre siempre datos frescos
export const dynamic = 'force-dynamic';

export default async function ReportesPage() {
  // 1. Buscamos los datos en la base de datos
  const cierres = await prisma.cash_closings.findMany({
    orderBy: {
      created_at: 'desc' // Ordenar por fecha, el más nuevo primero
    }
  });

  return (
    <div className="min-h-screen bg-gray-50 p-6 md:p-12">
      <div className="max-w-7xl mx-auto">
        <div className="flex justify-between items-center mb-8">
          <h1 className="text-3xl font-bold text-gray-900">Historial de Cierres</h1>
          <Link
            href="/cierre"
            className="bg-black text-white hover:bg-gray-800 font-bold py-3 px-6 rounded-xl transition-all shadow-lg hover:scale-105"
          >
            + Nuevo Cierre
          </Link>
        </div>

        <div className="bg-white shadow-xl rounded-2xl overflow-hidden border border-gray-100">
          <div className="overflow-x-auto">
            <table className="min-w-full">
              <thead className="bg-gray-50 border-b border-gray-100">
                <tr>
                  <th className="py-4 px-6 text-left text-xs font-bold text-gray-500 uppercase tracking-wider">Fecha</th>
                  <th className="py-4 px-6 text-right text-xs font-bold text-blue-600 uppercase tracking-wider">Total Bs</th>
                  <th className="py-4 px-6 text-right text-xs font-bold text-indigo-600 uppercase tracking-wider">Total COP</th>
                  <th className="py-4 px-6 text-right text-xs font-bold text-green-600 uppercase tracking-wider">Total $</th>
                  <th className="py-4 px-6 text-center text-xs font-bold text-gray-500 uppercase tracking-wider">Estado</th>
                  <th className="py-4 px-6 text-center text-xs font-bold text-gray-500 uppercase tracking-wider">Acciones</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {cierres.map((cierre) => (
                  <tr key={cierre.id} className="hover:bg-gray-50 transition-colors">
                    <td className="py-4 px-6 whitespace-nowrap text-sm font-medium text-gray-900">
                      {cierre.created_at ? new Date(cierre.created_at).toLocaleDateString('es-VE') : '-'}
                      <span className="block text-xs text-gray-500 font-normal">
                        {cierre.created_at ? new Date(cierre.created_at).toLocaleTimeString('es-VE', { hour: '2-digit', minute: '2-digit' }) : ''}
                      </span>
                    </td>
                    <td className="py-4 px-6 text-right text-sm font-mono text-gray-700">
                      {(Number(cierre.vef_subtotal) || 0).toLocaleString('de-DE', { minimumFractionDigits: 2 })}
                    </td>
                    <td className="py-4 px-6 text-right text-sm font-mono text-gray-700">
                      {(Number(cierre.cop_subtotal) || 0).toLocaleString('de-DE', { minimumFractionDigits: 2 })}
                    </td>
                    <td className="py-4 px-6 text-right text-sm font-mono font-bold text-gray-900">
                      {(Number(cierre.usd_subtotal) || 0).toLocaleString('de-DE', { minimumFractionDigits: 2 })}
                    </td>
                    <td className="py-4 px-6 text-center">
                      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium capitalize
                        ${cierre.status === 'approved' ? 'bg-green-100 text-green-800' :
                          cierre.status === 'rejected' ? 'bg-red-100 text-red-800' : 'bg-yellow-100 text-yellow-800'}`}>
                        {cierre.status === 'pending' ? 'Pendiente' : cierre.status === 'approved' ? 'Aprobado' : 'Rechazado'}
                      </span>
                    </td>
                    <td className="text-center">
                      {/* Aquí se podría agregar un botón para ver detalle si se desea */}
                      <span className="text-gray-300">-</span>
                    </td>
                  </tr>
                ))}

                {cierres.length === 0 && (
                  <tr>
                    <td colSpan={6} className="py-12 text-center text-gray-400">
                      No hay registros disponibles
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}