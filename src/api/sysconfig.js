import request from "@/utils/request";
import {
  products_getmaxlength,
  sysconfig_delinfo,
  sysconfig_getinfo,
  sysconfig_getlist,
  sysconfig_saveinfo
} from "@/utils/url";

/**
 * 基础配置
 * 其他运行参数api
 * add by lzh 2021.12.29
 */
//获取数据
export function getSysPrmLst(data) {
  return request({
    url: sysconfig_getlist,
    method: 'get',
    params: data
  })
}
//新增其他运行参数
export function getAddSysPrm(data) {
  return request({
    url: sysconfig_saveinfo,
    method: 'post',
    data: data
  })
}
//删除其他运行参数
export function getDelSysPrm(data) {
  return request({
    url: sysconfig_delinfo,
    method: 'post',
    data: data
  })
}
//修改其他运行参数
export function getDetailSysPrm(data) {
  return request({
    url: sysconfig_getinfo,
    method: 'post',
    data: data
  })
}
//系统参数
export function getSysPrm(data) {
  return request({
    url: products_getmaxlength,
    method: 'post',
    params: data
  })
}
