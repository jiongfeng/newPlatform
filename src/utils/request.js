import axios from 'axios'
import { MessageBox, Message } from 'element-ui'
import store from '@/store'
import { getToken } from '@/utils/auth'

import Router from '@/router'
axios.defaults.crossDomain=true
axios.defaults.headers.post['Content-Type'] = 'application/x-www-form-urlencoded'


// create an axios instance
const service = axios.create({
  baseURL: process.env.VUE_APP_BASE_API, // url = base url + request url
  timeout: 60000 // request timeout'
})

// request interceptor
service.interceptors.request.use(
  config => {
    // do something before request is sent
    let token = store.getters.token

    if (!token){
      token = undefined
    }
    config.params = {
      ...config.params,
      token,
    }
    return config
  },
  error => {
    // do something with request error
    console.log(error) // for debug
    return Promise.reject(error)
  }
)

// response interceptor
service.interceptors.response.use(
  /**
   * If you want to get http information such as headers or status
   * Please return  response => response
   */

  /**
   * Determine the request status by custom code
   * Here is just an example
   * You can also judge the status by HTTP Status Code
   */
  response => {
    const res = response.data
    if (response.request.responseURL.indexOf('/Sms/Cust/getFtpInfo') != -1 && res.rspcode === '041005') {
      return res
    }
    if (response.request.responseURL.indexOf('/Sms/Cust/getCnvrInfo') != -1 && res.rspcode === '041005') {
      return res
    }
    if (response.request.responseURL.indexOf('/Sms/SmsSnd/sndCommSms') != -1 && res.rspcode === '444444') {
      return res
    }
    if (response.request.responseURL.indexOf('/Sms/PhoneLst/getLstcodeLst') != -1 && res.rspcode === '041005') {
      return res
    }
    // if the custom code is not 20000, it is judged as an error.
    if(res.rspcode==='030001'||res.rspcode==='010015'||res.rspcode === '041002'){
      return res
    }
    if (response.request.responseURL.indexOf('/Sms/ContTpl/checkBCont') != -1 && res.rspcode === '444444') {
      return res
    }

    if (response.request.responseURL.indexOf('/Sms/SysPrm/save') != -1 && (res.rspcode === '046001' || res.rspcode === '046002')) {
      return res
    }

    // if (res.rspcode !== "00000") {
    //   Message({
    //     message: res.rspmsg || 'Error',
    //     type: 'error',
    //     duration: 5 * 1000
    //   })
    //   if (res.rspcode === '020005') {
    //     console.log('hello');
    //        store.dispatch('user/logout')
    //       .then(() => {
    //         Router.push({ path: '/'})
    //       })
    //   }
    //   return res
    // } else {
    //   return res
    // }

    // update by csm 2023.12.13
    if (res.rspcode === '020005') {
      store.dispatch('user/logout')
        .then(() => {
          Router.push({ path: '/'})
        })
    } else if (res.rspcode !== "00000") {
      Message({
        message: res.rspmsg || 'Error',
        type: 'error',
        duration: 5 * 1000
      })
      return res
    } else {
      return res
    }

  },
  error => {
    console.log('err' + error) // for debug
    Message({
      message: error.message,
      type: 'error',
      duration: 5 * 1000
    })
    return Promise.reject(error)
  }
)

export default service
