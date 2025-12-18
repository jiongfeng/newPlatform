import request from "@/utils/request";
import {common_addVersion, 
  common_delVersion, 
  common_getVersionList,
  common_updVersion, 
  common_getVersionDetail
} from "@/utils/url";

//获取版本信息列表 
export function getVersionList(data) {
  return request({
    url: common_getVersionList,
    method: 'get',
    params:data
  })
}

//添加版本信息
export function addVersion(data) {
  return request({
    url: common_addVersion,
    method: 'post',
    data:data
  })
}
//修改版本信息
export function updVersion(data) {
  return request({
    url: common_updVersion,
    method: 'post',
    data:data
  })
}
//删除版本信息
export function delVersion(data) {
  return request({
    url: common_delVersion,
    method: 'post',
    data:data
  })
}
//获取版本详情
export function getVersionDetail(data) {
  return request({
    url: common_getVersionDetail,
    method: 'post',
    data:data
  })
}
