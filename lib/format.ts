/** Prices may come from the API as strings; always render two decimals. */
export function formatPrice(price: unknown) {
  const value = Number(price);
  return (Number.isFinite(value) ? value : 0).toFixed(2);
}

/** Ratings are optional in the DB; `undefined` means "do not render". */
export function formatRating(rating: unknown) {
  const value = Number(rating);
  return rating === undefined || rating === null || !Number.isFinite(value)
    ? undefined
    : value.toFixed(1);
}
