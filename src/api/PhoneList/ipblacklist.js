import request from '@/utils/request'
import {
    ipblacklist_getlist,
    ipblacklist_addinfo,
    ipblacklist_getinfo,
    ipblacklist_updateinfo,
    ipblacklist_delinfo,
    ipblacklist_startorstop,
} from "@/utils/url"
//获取Ip黑名单列表
export function getList(data) {
return request({
  url: ipblacklist_getlist,
  method: 'get',
  params: data
})
}
//保存Ip黑名单信息 新增
export function addInfo(data) {
return request({
  url: ipblacklist_addinfo,
  method: 'post',
  data: data
})
}
//获取Ip黑名单信息
export function getInfo(data) {
return request({
  url: ipblacklist_getinfo,
  method: 'post',
  data: data
})
}
//保存Ip黑名单信息 修改
export function updateInfo(data) {
return request({
  url: ipblacklist_updateinfo,
  method: 'post',
  data: data
})
}
//删除
export function del(data) {
return request({
  url: ipblacklist_delinfo,
  method: 'post',
  data: data
})
}
//启用停用
export function batUpdStatLstMap(data) {
return request({
  url: ipblacklist_startorstop,
  method: 'post',
  data: data
})
}