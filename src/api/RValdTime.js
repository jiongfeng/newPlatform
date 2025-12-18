// 其他管理接口 add by zhy 20230711
/*
* 客户管理
* 客户管理接口 add by lyb 20212329
*/

import request from "@/utils/request";
import {
	rvaldtime_getlist,rvaldtime_updstat,rvaldtime_getdetail,rvaldtime_save,Motd_getlst,Motd_updStat,Motd_save,Motd_getDetail,motd_Del
} from "@/utils/url";

// 获取列表 add by zhy 20230711
export function getrvaList(data) {
  return request({
    url: rvaldtime_getlist,
    method: 'get',
    params: data
  })
}

// 启用 add by zhy 20230711
export function getrvaupdstat(data) {
  return request({
    url: rvaldtime_updstat,
    method: 'get',
    params: data
  })
}

// 获取夜间禁发详情 add by zhy 20230711
export function rvaldtimegetdetail(data) {
  return request({
    url: rvaldtime_getdetail,
    method: 'get',
    params: data
  })
}
// 保存 add by zhy 20230711
export function rvaldtimesave(data) {
  return request({
    url: rvaldtime_save,
    method: 'get',
    params: data
  })
}

//退订代码
// 获取列表 add by zhy 20230711
export function motdGetlst(data) {
  return request({
    url: Motd_getlst,
    method: 'get',
    params: data
  })
}

// 启用/停用 add by zhy 20230711
export function MotdUpdStat(data) {
  return request({
    url: Motd_updStat,
    method: 'get',
    params: data
  })
}

// 退订代码保存 add by zhy 20230711
export function addInfo(data) {
  return request({
    url: Motd_save,
    method: 'get',
    params: data
  })
}

// 退订代码更新 add by zhy 20230711
export function UpdeInfo(data) {
  return request({
    url: Motd_save,
    method: 'get',
    params: data
  })
}

// 退订代码详情 add by zhy 20230711
export function motdGetdetail(data) {
  return request({
    url: Motd_getDetail,
    method: 'get',
    params: data
  })
}

// 退订代码删除 add by zhy 20230711
export function motdDel(data) {
  return request({
    url: motd_Del,
    method: 'get',
    params: data
  })
}