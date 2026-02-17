'use client'
import Link from 'next/link'
import { usePathname } from 'next/navigation'

export default function Navbar() {
    const pathname = usePathname()

    const isActive = (path: string) => pathname === path

    return (
        <nav className="bg-white border-b border-gray-100 shadow-sm sticky top-0 z-50">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="flex justify-between h-16">
                    <div className="flex items-center">
                        <Link href="/cierre" className="flex-shrink-0 flex items-center gap-2">
                            <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center">
                                <span className="text-white font-bold text-lg">ERP</span>
                            </div>
                            <span className="font-bold text-xl text-gray-900 hidden md:block">Sistema Farmacia</span>
                        </Link>
                    </div>

                    <div className="flex items-center space-x-4">
                        <Link
                            href="/cierre"
                            className={`px-3 py-2 rounded-md text-sm font-medium transition-colors ${isActive('/cierre')
                                    ? 'bg-blue-50 text-blue-700'
                                    : 'text-gray-500 hover:text-gray-900 hover:bg-gray-50'
                                }`}
                        >
                            Cierre Caja
                        </Link>

                        <Link
                            href="/reportes"
                            className={`px-3 py-2 rounded-md text-sm font-medium transition-colors ${isActive('/reportes')
                                    ? 'bg-blue-50 text-blue-700'
                                    : 'text-gray-500 hover:text-gray-900 hover:bg-gray-50'
                                }`}
                        >
                            Reportes
                        </Link>

                        <Link
                            href="/admin/cierres"
                            className={`px-3 py-2 rounded-md text-sm font-medium transition-colors ${isActive('/admin/cierres')
                                    ? 'bg-blue-50 text-blue-700'
                                    : 'text-gray-500 hover:text-gray-900 hover:bg-gray-50'
                                }`}
                        >
                            Admin
                        </Link>
                    </div>
                </div>
            </div>
        </nav>
    )
}
