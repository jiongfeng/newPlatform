/*
* 短信账号
* 条数变更流水
*/

import request from "@/utils/request";
import {acnttrxjnl_getinfo, ruserprdt_getshowtradelist} from "@/utils/url";

// 获取条数变更流水 add by lyb 20211229
export function getTradeLst(data) {
  return request({
    url: ruserprdt_getshowtradelist,
    method: 'get',
    params: data
  })
}
// 获取交易流水单条信息 add by lyb 2022.1.25
export function acnttrxjnlGetinfo(data) {
  return request({
    url: acnttrxjnl_getinfo,
    method: 'post',
    data: data
  })
}
