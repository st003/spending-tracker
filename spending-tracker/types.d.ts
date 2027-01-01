type Category = {
  id: number
  name: string
}

type Payment = {
  id: number
  date: Date
  amount: number
  description: string
  category: Category
}

type NetIncome = {
  income: number
  expense: number
  range: string
}

interface Window {
  electronAPI: {
    openDocumentation: (callback: () => void) => void,
    openImporter: (callback: (value: true) => void) => void,
    selectImportFile: () => Promise<string>,
    import: () => Promise<{ error: boolean, message: string }>,
    getExpensesForMonth: (isoYYYYMM: string) => Promise<Payment[]>,
    getNetIncome: (range: 'month'|'year', start: string, end: string) => Promise<NetIncome[]>,
    getPaymentsForMonth: (isoYYYYMM: string) => Promise<Payment[]>,
    getAllCategories: () => Promise<Category[]>,
    updatePayment: (payment: Payment) => Promise<{ error: boolean, message: string }>
  }
}
