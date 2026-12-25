import { useState } from 'react'
import { CheckCircle2, CreditCard, IndianRupee, Loader2, ShieldAlert, Wallet } from 'lucide-react'
import CrudPage from '../components/CrudPage'
import { Modal, btnGhost, btnPrimary, inputCls, labelCls } from '../components/ui'
import { modules } from '../lib/modules'
import { paymentGateway, type PaymentResult } from '../lib/payment'
import { fmtMoney, useStore } from '../lib/store'
import type { Row } from '../lib/types'
import { scopeRows } from '../lib/permissions'

const METHODS = ['UPI', 'Card', 'Net Banking', 'Cash', 'Cheque']

export default function FeesPage() {
  const { db, user, settings, updateRow, addRow, showToast } = useStore()
  const invoices = scopeRows(user, 'feeInvoices', db.feeInvoices, db as unknown as Record<string, Row[]>)
  const [collecting, setCollecting] = useState<Row | null>(null)

  const total = invoices.reduce((a, f) => a + Number(f.total), 0)
  const collected = invoices.reduce((a, f) => a + Number(f.paid), 0)
  const due = total - collected

  return (
    <>
      <CrudPage
        moduleKey="fees"
        def={{ ...modules.fees, description: (user?.role === 'admin' || user?.role === 'accountant') ? modules.fees.description : 'Your fee invoices — what is paid and what is due. Fees are collected at the school office.' }}
        headerExtra={
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            {[
              { label: 'Total Billed', value: total, icon: <IndianRupee size={20} />, cls: 'text-indigo-600 bg-indigo-100' },
              { label: 'Collected', value: collected, icon: <CheckCircle2 size={20} />, cls: 'text-emerald-600 bg-emerald-100' },
              { label: 'Outstanding', value: due, icon: <Wallet size={20} />, cls: 'text-amber-600 bg-amber-100' },
            ].map(c => (
              <div key={c.label} className="flex items-center gap-4 rounded-2xl border border-slate-200/70 bg-white p-5 shadow-sm">
                <div className={`rounded-xl p-3 ${c.cls}`}>{c.icon}</div>
                <div>
                  <p className="text-sm font-medium text-slate-500">{c.label}</p>
                  <p className="text-2xl font-extrabold text-slate-900">{fmtMoney(c.value, settings.currency)}</p>
                </div>
              </div>
            ))}
          </div>
        }
        rowAction={row =>
          !(user?.role === 'admin' || user?.role === 'accountant') ? (Number(row.due) > 0 ? <span className="text-xs font-bold text-amber-600">Payment due</span> : <span className="inline-flex items-center gap-1 text-xs font-bold text-emerald-600"><CheckCircle2 size={14} /> Paid</span>) : Number(row.due) > 0 ? (
            <button onClick={() => setCollecting(row)}
              className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-bold text-white shadow-sm transition hover:bg-emerald-500">
              <CreditCard size={14} /> Collect
            </button>
          ) : (
            <span className="inline-flex items-center gap-1 text-xs font-bold text-emerald-600"><CheckCircle2 size={14} /> Settled</span>
          )
        }
      />
      {collecting && (
        <CollectModal
          invoice={collecting}
          onClose={() => setCollecting(null)}
          onPaid={(amount, method, result) => {
            const paid = Number(collecting.paid) + amount
            const remaining = Number(collecting.total) - paid
            updateRow('feeInvoices', collecting.id, {
              paid, due: remaining,
              status: remaining <= 0 ? 'Paid' : 'Partially Paid',
            })
            addRow('payments', {
              invoice: collecting.id, student: collecting.student, amount, method,
              date: new Date().toISOString().slice(0, 10),
              transactionId: result.transactionId, status: 'Success',
              gateway: paymentGateway.name,
            }, 'PAY')
            showToast(`Payment recorded for ${collecting.student}`)
          }}
        />
      )}
    </>
  )
}

function CollectModal({ invoice, onClose, onPaid }: {
  invoice: Row; onClose: () => void
  onPaid: (amount: number, method: string, result: PaymentResult) => void
}) {
  const { settings } = useStore()
  const [amount, setAmount] = useState(String(invoice.due))
  const [method, setMethod] = useState('UPI')
  const [state, setState] = useState<'form' | 'processing' | 'done'>('form')
  const [result, setResult] = useState<PaymentResult | null>(null)

  const pay = async () => {
    const amt = Math.min(Number(amount) || 0, Number(invoice.due))
    if (amt <= 0) return
    setState('processing')
    // Mock checkout: create order → pay → verify. No real gateway is called.
    const order = await paymentGateway.createOrder({
      invoiceId: invoice.id, studentName: String(invoice.student),
      amount: amt, currency: settings.currency,
    })
    const res = await paymentGateway.pay(order, method)
    await paymentGateway.verify(res.transactionId)
    setResult(res)
    setState('done')
    onPaid(amt, method, res)
  }

  return (
    <Modal title={`Collect Fee · ${invoice.id}`} onClose={state === 'processing' ? () => {} : onClose}>
      {state === 'done' && result ? (
        <div className="text-center">
          <CheckCircle2 size={56} className="mx-auto text-emerald-500" />
          <h4 className="mt-3 text-lg font-bold text-slate-900">Payment recorded</h4>
          <p className="mt-1 text-sm text-slate-500">{result.message}</p>
          <div className="mt-5 space-y-1.5 rounded-2xl bg-slate-50 p-4 text-left text-sm">
            <p className="flex justify-between"><span className="text-slate-500">Student</span><strong>{invoice.student}</strong></p>
            <p className="flex justify-between"><span className="text-slate-500">Amount</span><strong>{fmtMoney(Math.min(Number(amount)||0, Number(invoice.due)), settings.currency)}</strong></p>
            <p className="flex justify-between"><span className="text-slate-500">Method</span><strong>{method}</strong></p>
            <p className="flex justify-between"><span className="text-slate-500">Transaction ID</span><strong className="font-mono text-xs">{result.transactionId}</strong></p>
          </div>
          <button className={`${btnPrimary} mt-6 w-full`} onClick={onClose}>Done</button>
        </div>
      ) : (
        <div className="space-y-4">
          <div className="rounded-2xl bg-slate-50 p-4 text-sm">
            <p className="flex justify-between"><span className="text-slate-500">Student</span><strong>{invoice.student}</strong></p>
            <p className="mt-1 flex justify-between"><span className="text-slate-500">Class</span><strong>{invoice.className}</strong></p>
            <p className="mt-1 flex justify-between"><span className="text-slate-500">Amount due</span>
              <strong className="text-amber-600">{fmtMoney(Number(invoice.due), settings.currency)}</strong></p>
          </div>
          <div>
            <label className={labelCls}>Amount to collect ({settings.currency})</label>
            <input type="number" min={1} max={Number(invoice.due)} value={amount}
              onChange={e => setAmount(e.target.value)} className={inputCls} />
          </div>
          <div>
            <label className={labelCls}>Payment method</label>
            <div className="flex flex-wrap gap-2">
              {METHODS.map(m => (
                <button key={m} onClick={() => setMethod(m)}
                  className={`rounded-xl px-3.5 py-2 text-sm font-semibold transition ${method === m ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-600/25' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'}`}>
                  {m}
                </button>
              ))}
            </div>
          </div>
          <p className="flex gap-2 rounded-xl bg-amber-50 px-3.5 py-2.5 text-xs font-medium text-amber-700">
            <ShieldAlert size={16} className="shrink-0" />
            Demo checkout: this uses a mock payment gateway. No real online payment integration is active yet,
            and no money will move. See <code className="font-mono">src/lib/payment.ts</code> for the integration TODO.
          </p>
          <div className="flex justify-end gap-2 pt-1">
            <button className={btnGhost} onClick={onClose} disabled={state === 'processing'}>Cancel</button>
            <button className={btnPrimary} onClick={pay} disabled={state === 'processing' || !(Number(amount) > 0)}>
              {state === 'processing' ? <><Loader2 size={16} className="animate-spin" /> Processing…</> : <><CreditCard size={16} /> Pay {fmtMoney(Number(amount) || 0, settings.currency)}</>}
            </button>
          </div>
        </div>
      )}
    </Modal>
  )
}
