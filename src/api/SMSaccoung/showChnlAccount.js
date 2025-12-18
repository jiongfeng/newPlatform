/*
* 短信账号
* 当前在线账号
*/

import request from "@/utils/request";
import {user_adjustsmscount, userlgnquery_getlist} from "@/utils/url";

// 获取登录明细 add by lyb 2022.1.26
export function userlgnqueryGetlist(data) {
  return request({
    url: userlgnquery_getlist,
    method: 'get',
    params: data
  })
}
// 获取当前用户 add by lyb 2022.1.18
export function adjustsmscount(data) {
  return request({
    url: user_adjustsmscount,
    method: 'get',
    params: data
  })
}
