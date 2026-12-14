import api from './client'

export async function authenticate(register, credentials, signal) {
  const path = register ? '/auth/register' : '/auth/login'
  const { data } = await api.post(path, credentials, { signal })
  if (!data.success || !data.data?.user?.id || !data.data.token) throw new Error('Invalid session response')
  return data.data
}

export async function currentUser(token, signal) {
  const { data } = await api.get('/auth/me', {
    signal,
    headers: { Authorization: 'Bearer ' + token },
  })
  if (!data.success || !data.data?.id) throw new Error('Invalid profile response')
  return data.data
}
