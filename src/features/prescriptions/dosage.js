export function describeDosage({ frequency, dose, doseUnit, instruction }) {
  const text = `${frequency} x sehari ${dose.toLocaleString('id-ID')} ${doseUnit}`
  return instruction ? `${text}, ${instruction}` : text
}
