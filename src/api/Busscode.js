/*
* 渠道管理
* 渠道管理接口 add by zhy 20230719
*/

import request from "@/utils/request";
import {
  Busscode_getlst,Busscode_save,Busscode_batDel,Busscode_getDetail,Busscode_updStat,InChnl_save,InChnl_detail,InChnl_delect,InChnl_updStat
} from "@/utils/url";

// 获取业务渠道管理列表 add by zhy 20230719
export function getlst(data) {
  return request({
    url: Busscode_getlst,
    method: 'get',
    params: data
  })
}
// 业务渠道类型新增 add by zhy 20230719
export function addInfo(data) {
  return request({
    url: Busscode_save,
    method: 'get',
    params: data
  })
}

// 业务渠道类型新增 add by zhy 20230719
export function updateInfo(data) {
  return request({
    url: Busscode_save,
    method: 'get',
    params: data
  })
}
// 删除业务渠道 add by zhy 20230719
export function delect(data) {
  return request({
    url: Busscode_batDel,
    method: 'get',
    params: data
  })
}
// 获取业务渠道详细信息 add by zhy 20230719
export function getdetail(data) {
  return request({
    url: Busscode_getDetail,
    method: 'get',
    params: data
  })
}
// 更新状态 支持单条 add by zhy 20230719
export function getstat(data) {
  return request({
    url: Busscode_updStat,
    method: 'get',
    params: data
  })
}

// 保存渠道 add by zhy 20230719
export function InChnlSave(data) {
  return request({
    url: InChnl_save,
    method: 'get',
    params: data
  })
}

// 获取渠道详情 add by zhy 20230719
export function InChnldetail(data) {
  return request({
    url: InChnl_detail,
    method: 'get',
    params: data
  })
}

// 删除渠道 add by zhy 20230719
export function InChnldelect(data) {
  return request({
    url: InChnl_delect,
    method: 'get',
    params: data
  })
}

// 渠道状态更新 add by zhy 20230719
export function InChnlupdStat(data) {
  return request({
    url: InChnl_updStat,
    method: 'get',
    params: data
  })
}