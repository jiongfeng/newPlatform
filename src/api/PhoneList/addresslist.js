import request from '@/utils/request'
import {
  addrbook_getlist,
  addrbook_delinfo,
  addrbook_getinfo,
  addrbook_addinfo,
  addrbook_updateinfo,
  addrbook_startorstop,
} from "@/utils/url"
//获取通讯录该组明细列表
export function getAddrList(data) {
return request({
  url: addrbook_getlist,
  method: 'get',
  params: data
})
}
//删除
export function del(data) {
return request({
  url: addrbook_delinfo,
  method: 'post',
  data: data
})
}
//获取通讯录明细详情
export function getAddrInfo(data) {
return request({
    url: addrbook_getinfo,
    method: 'post',
    data: data
})
}
//保存通讯录明细记录 新增
export function saveAddr(data) {
return request({
    url: addrbook_addinfo,
    method: 'post',
    data: data
})
}
//保存通讯录明细记录 修改
export function saving(data) {
return request({
    url: addrbook_updateinfo,
    method: 'post',
    data: data
})
}
//启用停用
export function updAddrStat(data) {
return request({
    url: addrbook_startorstop,
    method: 'post',
    data: data
})
}
