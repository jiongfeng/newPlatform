/* 短信通道
* 通道路由 */

import request from "@/utils/request";
import {
  busertpl_getlist,
  common_getarealist, common_getphlstlist, products_getlist,
  rchnlroute_addinfo,
  rchnlroute_getinfo,
  rchnlroute_getlist, rchnlroute_startorstop, rchnlroute_updateinfo
} from "@/utils/url";

// 获取模板编号列表 add by lyb 20211230
export function busertplgetList(data) {
  return request({
    url: busertpl_getlist,
    method: 'post',
    data: data
  })
}
// 新增消息 add by lyb 2022.4.13
export function chnlRouteAddinfo(data) {
  return request({
    url: rchnlroute_addinfo,
    method: 'post',
    data: data
  })
}
// 更新消息 add by lyb 2022.4.13
export function chnlRouteUpdateinfo(data) {
  return request({
    url: rchnlroute_updateinfo,
    method: 'post',
    data: data
  })
}
//获取号码地市 add by lyb 20211230
export function getAreaLst(data) {
  return request({
    url: common_getarealist,
    method: 'get',
    params: data
  })
}
// 路由修改 add by lyb 20211230
export function getDetail(data) {
  return request({
    url: rchnlroute_getinfo,
    method: 'post',
    data: data
  })
}
// 获取路由列表 add by lyb 20211230
export function getLst(data) {
  return request({
    url: rchnlroute_getlist,
    method: 'get',
    params: data
  })
}
// 获取手机名单列表 add by lyb 20211230
export function getLstcodeLst(data) {
  return request({
    url: common_getphlstlist,
    method: 'post',
    data: data
  })
}
// 启用停用删除 add by lyb 20211230
export function updStat(data) {
  return request({
    url: rchnlroute_startorstop,
    method: 'post',
    data: data
  })
}
// 获取短信产品 add by lyb 2022.4.13
export function prodGetList(data) {
  return request({
    url: products_getlist,
    method: 'post',
    data: data
  })
}
