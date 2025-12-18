// add by yyh 20221207
import request from '@/utils/request';
import {
  signblacklist_getlist,
  signblacklist_delinfo,
  signblacklist_getinfo,
  signblacklist_addinfo,
  signblacklist_updateinfo,
  signblacklist_startorstop,
} from '@/utils/url';

// 获取表格
export function signblacklistGetlist(data) {
  return request({
    url: signblacklist_getlist,
    method: 'get',
    params: data
  })
}

// 新增
export function signblacklistAddinfo(data) {
  return request({
    url: signblacklist_addinfo,
    method: 'post',
    data: data
  })
}

// 修改
export function signblacklistUpdateinfo(data) {
  return request({
    url: signblacklist_updateinfo,
    method: 'post',
    data: data
  })
}

// 获取单条信息
export function signblacklistGetinfo(data) {
  return request({
    url: signblacklist_getinfo,
    method: 'post',
    data: data
  })
}

// 启用停用
export function signblacklistStartOrStop(data) {
  return request({
    url: signblacklist_startorstop,
    method: 'post',
    data: data
  })
}

// 删除
export function signblacklistDelinfo(data) {
  return request({
    url: signblacklist_delinfo,
    method: 'post',
    data: data
  })
}
