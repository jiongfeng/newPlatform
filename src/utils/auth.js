import Cookies from 'js-cookie'

const TokenKey = 'shufu_new_token'

export function getToken() {
  return Cookies.get(TokenKey)
}

export function setToken(token) {
  return Cookies.set(TokenKey, token, {expires: 7, path: '/'})
}

export function removeToken() {
  return Cookies.remove(TokenKey)
}
