/* 短信通道
* 上行短信路由 */

import request from "@/utils/request";
import {
  channel_getlist,
  snoinfo_addinfo, snoinfo_delinfo,
  snoinfo_getinfo,
  snoinfo_getlist,
  snoinfo_startorstop,
  snoinfo_updateinfo,
  user_getlist
} from "@/utils/url";

//获取表格列表 add by lyb 20220104
export function snoinfoGetLst(data) {
  return request({
    url: snoinfo_getlist,
    method: 'get',
    params: data
  })
}
//获取客户列表 add by lyb 2022.2.21
export function getCustomerList(data) {
  return request({
    url: user_getlist,
    method: 'POST',
    data: data
  })
}
//新增信息 add by lyb 2022.2.21
export function addinfo(data) {
  return request({
    url: snoinfo_addinfo,
    method: 'POST',
    data: data
  })
}
//更新信息 add by lyb 2022.2.21
export function updateinfo(data) {
  return request({
    url: snoinfo_updateinfo,
    method: 'POST',
    data: data
  })
}
//获取单条消息 add by lyb 2022.2.21
export function getinfo(data) {
  return request({
    url: snoinfo_getinfo,
    method: 'POST',
    data: data
  })
}
//启用停用 add by lyb 2022.2.21
export function startorstop(data) {
  return request({
    url: snoinfo_startorstop,
    method: 'POST',
    data: data
  })
}
//删除 add by lyb 2022.2.21
export function snoinfoDelinfo(data) {
  return request({
    url: snoinfo_delinfo,
    method: 'POST',
    data: data
  })
}
// 获取表格列表 add by lyb 20220104
export function getlist(data) {
  return request({
    url: channel_getlist,
    method: 'get',
    params: data
  })
}
