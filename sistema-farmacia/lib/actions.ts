'use server'
import { prisma } from '@/lib/prisma'
import { revalidatePath } from 'next/cache'

export async function createCashClosing(formData: any) {
  try {
    await prisma.cash_closings.create({
      data: {
        vef_cash: formData.vef_cash,
        vef_debit: formData.vef_debit,
        vef_transfer: formData.vef_transfer,
        cop_cash: formData.cop_cash,
        cop_transfer: formData.cop_transfer,
        usd_cash: formData.usd_cash,
        usd_zelle: formData.usd_zelle,
        status: 'pending'
      }
    })
    revalidatePath('/cierre')
    return { success: true }
  } catch (error) {
    console.error("Error al guardar en Dokploy:", error)
    return { success: false }
  }
}