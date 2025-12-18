import request from '@/utils/request'
import {
  addresslist_getlist,
  addresslist_addinfo,
  addresslist_delinfo,
  addresslist_updateinfo,
  addresslist_getinfo,
  addresslist_startorstop,
  common_getentplist,
} from "@/utils/url"
//获取通讯录组列表
export function getGrpLst(data) {
return request({
  url: addresslist_getlist,
  method: 'get',
  params: data
})
}
//保存通讯录组记录 新增
export function saveAddGrp(data) {
return request({
  url: addresslist_addinfo,
  method: 'post',
  data: data
})
}
//删除通讯录组记录
export function del(data) {
return request({
  url: addresslist_delinfo,
  method: 'post',
  data: data
})
}
//保存通讯录组记录 修改
export function saveGrp(data) {
return request({
  url: addresslist_updateinfo,
  method: 'post',
  data: data
})
}
//获取通讯录组详情
export function getGrpInfo(data) {
return request({
  url: addresslist_getinfo,
  method: 'post',
  data: data
})
}
//获取代理商列表
export function getCommonAgentList(data) {
  return request({
    url: common_getentplist,
    method: 'post',
    data: data
  })
  }
//启用停用
export function updGrpStat(data) {
return request({
  url: addresslist_startorstop,
  method: 'post',
  data: data
})
}