type Category = {
  id: number
  name: string
}

type Payment = {
  id: number
  description: string
  category: string
  amount: number
  date: Date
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
    getAllCategories: () => Promise<Category[]>
  }
}
