import Cookies from 'js-cookie'

export function getToken() {
  return Cookies.get('token')
}

export function setToken(token) {
  return Cookies.set('token', token, { expires: 1 })
}

export function removeToken() {
  return Cookies.remove('token')
}

export function setCookie(key, value) {
  return Cookies.set(key, value, { expires: 365 })
}

export function getCookie(name) {
  // const nameEq = `${name}=`
  // const cookies = document.cookie.split('; ')
  // for (let i = 0; i < cookies.length; i++) {
  //   if (cookies[i].startsWith(nameEq)) {
  //     return cookies[i].substring(nameEq.length)
  //   }
  // }
  // return null // 如果没有找到对应的 Cookie，返回 null
  return Cookies.get(name)
}

// 使用示例
// const username = getCookie("username");
// console.log(username); // 输出 Cookie 中 "username" 的值
