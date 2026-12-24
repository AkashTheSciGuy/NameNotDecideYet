import axios from 'axios'

export function getApiError(error: unknown): string {
  if (axios.isAxiosError(error)) {
    const detail = error.response?.data?.detail

    if (typeof detail === 'string') {
      return detail
    }

    if (Array.isArray(detail)) {
      return detail
        .map((item) => item.msg || 'Invalid input')
        .join('. ')
    }

    if (!error.response) {
      return 'Unable to connect to the server. Please try again.'
    }
  }

  return 'Something went wrong. Please try again.'
}
