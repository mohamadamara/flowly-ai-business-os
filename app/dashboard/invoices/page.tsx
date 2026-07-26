import { redirect } from 'next/navigation'

// Invoices now live inside the combined Finance page.
export default function InvoicesRedirect() {
  redirect('/dashboard/finance?tab=invoices')
}
