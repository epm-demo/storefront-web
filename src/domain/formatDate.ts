const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']

function pad(value: number): string {
  return String(value).padStart(2, '0')
}

function formatDay(date: Date): string {
  return `${date.getDate()} ${MONTHS[date.getMonth()]} ${date.getFullYear()}`
}

export function formatDateTime(iso: string): string {
  const date = new Date(iso)
  return `${formatDay(date)}, ${pad(date.getHours())}:${pad(date.getMinutes())}`
}

export function formatDate(isoDate: string): string {
  const [year = NaN, month = NaN, day = NaN] = isoDate.split('-').map(Number)
  return formatDay(new Date(year, month - 1, day))
}
