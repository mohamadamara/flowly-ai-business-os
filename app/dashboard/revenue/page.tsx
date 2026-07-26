import { redirect } from 'next/navigation'

// Revenue now lives inside the combined Finance page.
export default function RevenueRedirect() {
  redirect('/dashboard/finance')
}
