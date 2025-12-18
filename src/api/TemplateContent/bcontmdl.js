import request from '@/utils/request'
import {
    bcontmdl_getlist,
    bcontmdl_updstat,
    bcontmdl_getdetail,
    bcontmdl_save,
    bcontmdl_del,
    common_getuserlist,
} from "@/utils/url"
//获取模式匹配列表
export function getLst(data) {
return request({
  url: bcontmdl_getlist,
  method: 'get',
  params: data
})
}
//保存
export function saveInfo(data) {
return request({
  url: bcontmdl_save,
  method: 'post',
  data: data
})
}
//获取单条信息
export function getInfo(data) {
return request({
  url: bcontmdl_getdetail,
  method: 'post',
  data: data
})
}
//删除
export function del(data) {
return request({
  url: bcontmdl_del,
  method: 'post',
  data: data
})
}
//获取短信账号信息
export function getCustList(data) {
return request({
  url: common_getuserlist,
  method: 'post',
  data: data
})
}
//启用停用
export function batUpdStatLstMap(data) {
return request({
  url: bcontmdl_updstat,
  method: 'post',
  data: data
})
}