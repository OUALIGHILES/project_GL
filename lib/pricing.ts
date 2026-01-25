export interface PricingDetails {
  dailyRate: number
  numberOfDays: number
  basePrice: number
  insurancePrice: number
  discountPercentage: number
  discountAmount: number
  subtotal: number
  tax: number
  totalPrice: number
}

export function calculatePricing(
  dailyRate: number,
  startDate: Date,
  endDate: Date,
  insuranceOption: boolean,
  currentDate: Date = new Date()
): PricingDetails {
  // Calculate number of days
  const timeDiff = endDate.getTime() - startDate.getTime()
  const numberOfDays = Math.ceil(timeDiff / (1000 * 3600 * 24))

  // Base price
  const basePrice = dailyRate * numberOfDays

  // Insurance (optional)
  const insurancePrice = insuranceOption ? basePrice * 0.1 : 0 // 10% of base price

  // Discounts based on rental period
  let discountPercentage = 0
  if (numberOfDays >= 30) {
    discountPercentage = 0.15 // 15% for monthly rentals
  } else if (numberOfDays >= 14) {
    discountPercentage = 0.1 // 10% for 2-week rentals
  } else if (numberOfDays >= 7) {
    discountPercentage = 0.05 // 5% for weekly rentals
  }

  const discountAmount = basePrice * discountPercentage
  const subtotal = basePrice - discountAmount + insurancePrice

  // Tax (19% in Algeria)
  const taxRate = 0.19
  const tax = subtotal * taxRate
  const totalPrice = subtotal + tax

  return {
    dailyRate,
    numberOfDays,
    basePrice,
    insurancePrice,
    discountPercentage: discountPercentage * 100,
    discountAmount,
    subtotal,
    tax,
    totalPrice,
  }
}

export function formatPrice(price: number, currency: string = 'DA'): string {
  return `${price.toFixed(2)} ${currency}`
}
