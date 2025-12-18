/* 短信通道
* 通道组管理 */

import request from "@/utils/request";
import {
  channelgroup_delinfo, channelgroup_delmember,
  channelgroup_getinfo, channelgroup_getmemberinfo,
  channelgroup_getmemberlist,
  channelgroup_getrchnlgrplist,
  channelgroup_savechnlgrp, channelgroup_savemember, channelgroup_startorstop
} from "@/utils/url";

// 获取通道成员列表 add by lyb 20220104
export function getmemberlist(data) {
  return request({
    url: channelgroup_getmemberlist,
    method: 'get',
    params: data
  })
}
// 获取通道组列表 add by lyb 20220104
export function getrchnlgrplist(data) {
  return request({
    url: channelgroup_getrchnlgrplist,
    method: 'post',
    data: data
  })
}
// 保存通道组列表 add by lyb 2022.2.18
export function savechnlgrp(data) {
  return request({
    url: channelgroup_savechnlgrp,
    method: 'post',
    data: data
  })
}
// 获取通道组单条消息 add by lyb 2022.2.18
export function getchnlGropInfo(data) {
  return request({
    url: channelgroup_getinfo,
    method: 'post',
    data: data
  })
}
// 启用或停用 add by lyb 2022.2.18
export function batchStartOrStop(data) {
  return request({
    url: channelgroup_startorstop,
    method: 'post',
    data: data
  })
}
// 删除通道组 add by lyb 2022.2.18
export function delChnlGropInfo(data) {
  return request({
    url: channelgroup_delinfo,
    method: 'post',
    data: data
  })
}
// 保存通道成员 add by lyb 2022.2.18
export function savemember(data) {
  return request({
    url: channelgroup_savemember,
    method: 'post',
    data: data
  })
}
// 获取通道成员单条信息 add by lyb 2022.2.18
export function getmemberinfo(data) {
  return request({
    url: channelgroup_getmemberinfo,
    method: 'post',
    data: data
  })
}
// 删除通道成员 add by lyb 2022.2.18
export function delmember(data) {
  return request({
    url: channelgroup_delmember,
    method: 'post',
    data: data
  })
}
