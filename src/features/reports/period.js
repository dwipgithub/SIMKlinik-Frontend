import dayjs from 'dayjs'

export const thisMonth = () => [dayjs().startOf('month'), dayjs()]

export const reportDates = ([from, to]) => ({ from: from.format('YYYY-MM-DD'), to: to.format('YYYY-MM-DD') })
