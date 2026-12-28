export type CategoryDB = {
  id: number
  name: string
}

export type PaymentDB = {
  id: number
  description: string
  amount: number
  payment_date: string
  category_name: string
}
