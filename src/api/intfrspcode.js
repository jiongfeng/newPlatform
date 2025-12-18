import request from "@/utils/request";
import {
  intfrspcode_addinfo,
  intfrspcode_delinfo,
  intfrspcode_getinfo,
  intfrspcode_getlist,
  intfrspcode_updateinfo
} from "@/utils/url";

/**
 * 基础配置
 * 接口状态码api
 * add by lzh 2021.12.28
 */
//接口状态码
export function getIntfRspCode(data) {
  return request({
    url: intfrspcode_getlist,
    method: 'get',
    params: data
  })
}
//新增接口状态码
export function getAddIntfRspCode(data) {
  return request({
    url: intfrspcode_addinfo,
    method: 'post',
    data: data
  })
}
//删除接口状态码
export function getDelIntfRspCode(data) {
  return request({
    url: intfrspcode_delinfo,
    method: 'post',
    data: data
  })
}
//编辑接口状态码
export function getDetIntfRspCode(data) {
  return request({
    url: intfrspcode_getinfo,
    method: 'post',
    data: data
  })
}
//保存编辑的接口状态码
export function getupdIntfRspCode(data) {
  return request({
    url: intfrspcode_updateinfo,
    method: 'post',
    data: data
  })
}


