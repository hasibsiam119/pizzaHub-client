type VendorNameFields = {
  businessName?: string | null
  vendorBusinessName?: string | null
  vendorName?: string | null
}

// Prefer the vendor's restaurant name, then fall back to the account name so
// older menu and order records still render something useful.
export function getVendorName(
  fields: VendorNameFields,
  fallback = "PizzaHub vendor"
) {
  return (
    fields.businessName?.trim() ||
    fields.vendorBusinessName?.trim() ||
    fields.vendorName?.trim() ||
    fallback
  )
}
