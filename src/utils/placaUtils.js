export function formatPlaca(value) {
  const clean = value.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 7)
  if (clean.length <= 3) return clean
  const letters = clean.slice(0, 3)
  const rest = clean.slice(3)
  // Mercosul: 4th digit number, 5th letter (e.g. ABC1D23)
  if (rest.length >= 2 && /\d/.test(rest[0]) && /[A-Z]/.test(rest[1])) {
    return `${letters}${rest}`
  }
  // Old format: ABC-1234
  return `${letters}-${rest}`
}

export function isMercosul(placa) {
  const clean = placa.replace('-', '').toUpperCase()
  return /^[A-Z]{3}[0-9][A-Z][0-9]{2}$/.test(clean)
}

export function isOldFormat(placa) {
  return /^[A-Z]{3}-?[0-9]{4}$/.test(placa.toUpperCase())
}

export function isValidPlaca(placa) {
  return isMercosul(placa) || isOldFormat(placa)
}

export function normalizePlaca(placa) {
  return placa.toUpperCase().replace(/[^A-Z0-9]/g, '')
}

export function displayPlaca(placa) {
  const clean = normalizePlaca(placa)
  if (isMercosul(placa)) return clean
  if (isOldFormat(placa)) return `${clean.slice(0, 3)}-${clean.slice(3)}`
  return placa.toUpperCase()
}
