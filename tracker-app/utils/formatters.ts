export function formatCurrency(amount: number) {
  return new Intl.NumberFormat("de-DE", { style: "currency", currency: "EUR" })
    .format(amount);
}

export function formatDate(dateString: string) {
  return new Intl.DateTimeFormat("de-DE").format(new Date(dateString));
}
