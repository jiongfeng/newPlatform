import request from '@/utils/request'
import {
    phaccmap_getlist,
    phaccmap_delinfo,
    phaccmap_startorstop,
    phaccmap_addinfo,
    phaccmap_updateinfo,
    phaccmap_getinfo,
    common_getphlstlist,
    common_getuserlist,
    common_getuserlvllist,
    common_getusrtypelist,
} from "@/utils/url"
//获取名单映射关系列表
export function getLstMapLst(data) {
return request({
  url: phaccmap_getlist,
  method: 'get',
  params: data
})
}
//删除
export function del(data) {
return request({
  url: phaccmap_delinfo,
  method: 'post',
  data: data
})
}
//保存名单映射关系 新增
export function saveAddLstMap(data) {
return request({
  url: phaccmap_addinfo,
  method: 'post',
  data: data
})
}
//保存名单映射关系 修改
export function saveLstMap(data) {
return request({
  url: phaccmap_updateinfo,
  method: 'post',
  data: data
})
}
//获取名单映射关系信息
export function getLstMapDetail(data) {
return request({
  url: phaccmap_getinfo,
  method: 'post',
  data: data
})
}
//获取客户信息
export function getCustomerList(data) {
return request({
  url: common_getuserlist,
  method: 'post',
  data: data
})
}
//获取账号等级列表
export function getCustomerLevelList(data) {
return request({
  url: common_getuserlvllist,
  method: 'post',
  data: data
})
}
//获取客户类型列表
export function getCustomerTypeList(data) {
return request({
  url: common_getusrtypelist,
  method: 'post',
  data: data
})
}
//获取名单定义列表
export function getphlstList(data) {
return request({
  url: common_getphlstlist,
  method: 'post',
  data: data
})
}
//启用停用
export function batUpdStatLstMap(data) {
return request({
  url: phaccmap_startorstop,
  method: 'post',
  data: data
})
}