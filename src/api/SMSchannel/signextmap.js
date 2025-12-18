/* 短信通道
* 签名扩展映射 */

import request from "@/utils/request";
import {
  channel_getinfo,
  channel_getlist,
  signextmap_delinfo,
  signextmap_getinfo, signextmap_getlist,
  signextmap_startorstop,
  signextmap_updateinfo
} from "@/utils/url";

// 获取表格列表 add by lyb 20220104
export function signextmapGetlist(data) {
  return request({
    url: signextmap_getlist,
    method: 'get',
    params: data
  })
}
// 获取通道列表 add by lyb 2022.2.21
export function getChnlList(data) {
  return request({
    url: channel_getlist,
    method: 'post',
    data: data
  })
}
// 保存信息 add by lyb 2022.2.21
export function saveInfo(data) {
  return request({
    url: signextmap_updateinfo,
    method: 'post',
    data: data
  })
}
// 获取单条信息 add by lyb 2022.2.21
export function getSignextmapInfo(data) {
  return request({
    url: signextmap_getinfo,
    method: 'post',
    data: data
  })
}
// 启用停用 add by lyb 2022.2.21
export function startorstopSignextmap(data) {
  return request({
    url: signextmap_startorstop,
    method: 'post',
    data: data
  })
}
// 删除信息 add by lyb 2022.2.21
export function delInfoSignextmap(data) {
  return request({
    url: signextmap_delinfo,
    method: 'post',
    data: data
  })
}
/* 获取单条信息  add by lyb 2022.2.15 */
export function getChnlInfo(data) {
  return request({
    url: channel_getinfo,
    method: 'post',
    data: data
  })
}
