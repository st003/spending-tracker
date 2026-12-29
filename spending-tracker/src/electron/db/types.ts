export type CategoryDB = {
  id: number
  name: string
}

export type PaymentDB = {
  id: number
  payment_date: string
  amount: number
  description: string
  category_id: number
}
