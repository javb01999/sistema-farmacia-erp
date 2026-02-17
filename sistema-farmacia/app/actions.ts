'use server'
import { prisma } from '@/lib/prisma'
import { revalidatePath } from 'next/cache'

// Función auxiliar para limpiar formato visual (1.234,56 -> 1234.56)
function cleanNumber(value: string | number): number {
  if (!value) return 0
  if (typeof value === 'number') return value

  // Eliminar puntos de miles y reemplazar coma decimal por punto
  const cleanString = value.replace(/\./g, '').replace(',', '.')
  return parseFloat(cleanString) || 0
}

export async function createCashClosing(formData: any) {
  try {
    await prisma.cash_closings.create({
      data: {
        vef_cash: cleanNumber(formData.vef_cash),
        vef_debit: cleanNumber(formData.vef_debit),
        vef_transfer: cleanNumber(formData.vef_transfer),
        vef_credit: cleanNumber(formData.vef_credit), // Nuevo campo
        cop_cash: cleanNumber(formData.cop_cash),
        cop_transfer: cleanNumber(formData.cop_transfer),
        usd_cash: cleanNumber(formData.usd_cash),
        usd_zelle: cleanNumber(formData.usd_zelle),
        status: 'pending'
      }
    })

    // Revalidar tanto la página de reportes como la de admin
    revalidatePath('/reportes')
    revalidatePath('/admin/cierres')

    return { success: true }
  } catch (error) {
    console.error("Error guardando en el servidor:", error)
    return { success: false }
  }
}

// ADMIN ACTIONS
export async function getCashClosings() {
  try {
    const closings = await prisma.cash_closings.findMany({
      orderBy: { created_at: 'desc' },
      include: {
        profiles: true // Incluir datos del cajero si existen
      }
    })
    return { success: true, data: closings }
  } catch (error) {
    console.error("Error fetching closings:", error)
    return { success: false, data: [] }
  }
}

export async function updateClosingStatus(id: string, status: 'approved' | 'rejected') {
  try {
    await prisma.cash_closings.update({
      where: { id },
      data: { status }
    })
    revalidatePath('/admin/cierres')
    return { success: true }
  } catch (error) {
    console.error("Error updating status:", error)
    return { success: false }
  }
}

export async function getClosingById(id: string) {
  try {
    const closing = await prisma.cash_closings.findUnique({
      where: { id },
      include: { profiles: true }
    })
    return { success: true, data: closing }
  } catch (error) {
    console.error("Error fetching closing:", error)
    return { success: false, data: null }
  }
}

export async function reconcileClosing(id: string, systemData: any) {
  try {
    const clean = (val: any) => cleanNumber(val)

    // Calcular diferencias totales para determinar status
    // Nota: El cálculo detallado se hace en el cliente para feedback visual,
    // aquí solo determinamos el status general básico o guardamos lo que viene.

    // Guardamos los datos del sistema
    await prisma.cash_closings.update({
      where: { id },
      data: {
        vef_cash_system: clean(systemData.vef_cash_system),
        vef_debit_system: clean(systemData.vef_debit_system),
        vef_transfer_system: clean(systemData.vef_transfer_system),
        vef_credit_system: clean(systemData.vef_credit_system),
        cop_cash_system: clean(systemData.cop_cash_system),
        cop_transfer_system: clean(systemData.cop_transfer_system),
        usd_cash_system: clean(systemData.usd_cash_system),
        usd_zelle_system: clean(systemData.usd_zelle_system),
        reconciliation_status: systemData.reconciliation_status,
        reconciliation_notes: systemData.reconciliation_notes,
        status: 'reviewed' // Cambiamos status general a revisado
      }
    })

    revalidatePath('/admin/cierres')
    revalidatePath(`/admin/cierres/${id}`)
    return { success: true }
  } catch (error) {
    console.error("Error reconciling:", error)
    return { success: false }
  }
}