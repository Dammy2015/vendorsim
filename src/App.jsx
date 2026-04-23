import { useEffect } from 'react'
import { AppProvider, useApp } from './context/AppContext'
import Layout from './components/Layout'
import Requisition from './screens/Requisition'
import Approval from './screens/Approval'
import PurchaseOrder from './screens/PurchaseOrder'
import VendorOnboarding from './screens/VendorOnboarding'
import InvoiceMatch from './screens/InvoiceMatch'
import { injectPlausible } from './lib/analytics'

const SCREENS = [Requisition, Approval, PurchaseOrder, VendorOnboarding, InvoiceMatch]

function AppInner() {
  const { currentStep } = useApp()
  const Screen = SCREENS[currentStep] || Requisition

  useEffect(() => {
    injectPlausible()
  }, [])

  return (
    <Layout>
      <Screen />
    </Layout>
  )
}

export default function App() {
  return (
    <AppProvider>
      <AppInner />
    </AppProvider>
  )
}
