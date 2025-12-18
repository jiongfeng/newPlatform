/*
* 短信账号
* 账号可用条数
*/

import request from "@/utils/request";
import {
  ruserprdt_adduserwarn, ruserprdt_deluserwarn,
  ruserprdt_getdefprdt, ruserprdt_getshowtradeinfo, ruserprdt_getshowtradelist,
  ruserprdt_getuserwarninfo,
  ruserprdt_setdefprdt, ruserprdt_updateuserwarn, user_getinfo
} from "@/utils/url";

// 获取默认产品信息 add by lyb 2022.1.21
export function getdefprdt(data) {
  return request({
    url: ruserprdt_getdefprdt,
    method: 'post',
    data: data
  })
}
// 设置为默认产品 add by lyb 2022.1.21
export function setdefprdt(data) {
  return request({
    url: ruserprdt_setdefprdt,
    method: 'post',
    data: data
  })
}
// 获取用户单条信息 add by lyb 2022.1.24
export function getuserwarninfo(data) {
  return request({
    url: ruserprdt_getuserwarninfo,
    method: 'post',
    data: data
  })
}
// 预警设置 新增 add by lyb 2022.1.24
export function adduserwarn(data) {
  return request({
    url: ruserprdt_adduserwarn,
    method: 'post',
    data: data
  })
}
// 预警设置 修改 add by lyb 2022.1.24
export function updateuserwarn(data) {
  return request({
    url: ruserprdt_updateuserwarn,
    method: 'post',
    data: data
  })
}
// 预警设置 删除 add by lyb 2022.1.24
export function deluserwarn(data) {
  return request({
    url: ruserprdt_deluserwarn,
    method: 'post',
    data: data
  })
}
// 获取条数变更流水 add by lyb 20211229
export function getTradeLst(data) {
  return request({
    url: ruserprdt_getshowtradelist,
    method: 'get',
    params: data
  })
}
// 获取 产品计费单条信息 add by lyb 2022.1.19
export function getshowtradeinfo(data) {
  return request({
    url: ruserprdt_getshowtradeinfo,
    method: 'post',
    data: data
  })
}
// 获取单条消息 add by lyb 2022.1.14
export function getUserInfo(data) {
  return request({
    url: user_getinfo,
    method: 'post',
    data: data
  })
}
