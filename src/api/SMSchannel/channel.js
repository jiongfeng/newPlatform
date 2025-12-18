/* 短信通道
* 通道管理 */

import request from "@/utils/request";
import {
  channel_addinfo,
  channel_delinfo, channel_getChnlFailResndInfo,
  channel_getfeeinfo,
  channel_getinfo,
  channel_getlist,
  channel_getLnkLst,
  channel_getqosinfo,
  channel_initnode,
  channel_loadStream,
  channel_qryChnlBal,
  channel_sendTest,
  channel_start,
  channel_stop, channel_stopnode, channel_updateChnlFailResndInfo,
  channel_updatefeeinfo,
  channel_updateinfo,
  channel_updateqosinfo, common_getphlstlist,
  intfconf_getlist,
  intfrspcode_getlist,
  channel_getRchnl,
  channelgroup_saveRChnl,
  channel_savebakchannel,
  channel_getbakchannel
} from "@/utils/url";

// 获取表格列表 add by lyb 20220104
export function getlist(data) {
  return request({
    url: channel_getlist,
    method: 'get',
    params: data
  })
}
// 获取表格列表 add by lyb 20220104
export function getInttpList(data) {
  return request({
    url: intfconf_getlist,
    method: 'post',
    data: data
  })
}
/* 获取状态码表列表  add by lyb 2022.2.15 */
export function getErrorCoeList(data) {
  return request({
    url: intfrspcode_getlist,
    method: 'post',
    data: data
  })
}
/* 新增消息  add by lyb 2022.2.15 */
export function chnlAddInfo(data) {
  return request({
    url: channel_addinfo,
    method: 'post',
    data: data
  })
}
/* 修改消息  add by lyb 2022.3.7*/
export function updateChnlIinfo(data) {
  return request({
    url: channel_updateinfo,
    method: 'post',
    data: data
  })
}
/* 获取单条信息  add by lyb 2022.2.15 */
export function getChnlInfo(data) {
  return request({
    url: channel_getinfo,
    method: 'post',
    data: data
  })
}
/* 获取接口可用条数  add by lyb 2022.2.15 */
export function getChnlBal(data) {
  return request({
    url: channel_qryChnlBal,
    method: 'post',
    data: data
  })
}
/* 更新计费附加信息   add by lyb 2022.2.16 */
export function updateFeeInfo(data) {
  return request({
    url: channel_updatefeeinfo,
    method: 'post',
    data: data
  })
}
/* 更新状态失败重发信息 */
export function updateFrsnd(data) {
  return request({
    url: channel_updateChnlFailResndInfo,
    method: 'post',
    data: data
  })
}
/* 获取计费附加单条信息  add by lyb 2022.2.16 */
export function getFeeInfo(data) {
  return request({
    url: channel_getfeeinfo,
    method: 'post',
    data: data
  })
}
/* 获取通道失败重发单条信息*/
export function getfrsndselect(data) {
  return request({
    url: channel_getChnlFailResndInfo,
    method: 'post',
    data: data
  })
}
/* 获取预警配置单条信息  add by lyb 2022.2.16*/
export function getQosInfo(data) {
  return request({
    url: channel_getqosinfo,
    method: 'post',
    data: data
  })
}
/* 更新预警配置信息  add by lyb 2022.2.16 */
export function updateQosInfo(data) {
  return request({
    url: channel_updateqosinfo,
    method: 'post',
    data: data
  })
}
/* 通道测试  add by lyb 2022.2.17 */
export function chnlSendTest(data) {
  return request({
    url: channel_sendTest,
    method: 'post',
    data: data
  })
}
/* 启用  add by lyb 2022.2.17 */
export function chnlStart(data) {
  return request({
    url: channel_start,
    method: 'post',
    data: data
  })
}
/* 停用  add by lyb 2022.2.17 */
export function chnlStop(data) {
  return request({
    url: channel_stop,
    method: 'post',
    data: data
  })
}
/* 获取链路信息  add by lyb 2022.2.17 */
export function getLnkLst(data) {
  return request({
    url: channel_getLnkLst,
    method: 'get',
    params: data
  })
}
/* 获取链路信息  add by lyb 2022.2.17 */
export function loadStream(data) {
  return request({
    url: channel_loadStream,
    method: 'get',
    params: data
  })
}
/* 启用链路信息  add by lyb 2022.2.17 */
export function initnode(data) {
  return request({
    url: channel_initnode,
    method: 'post',
    data: data
  })
}
/* 停用链路信息  add by lyb 2022.2.17 */
export function stopnode(data) {
  return request({
    url: channel_stopnode,
    method: 'post',
    data: data
  })
}
/* 删除信息 add by lyb 2022.2.17 */
export function delinfo(data) {
  return request({
    url: channel_delinfo,
    method: 'post',
    data: data
  })
}
// 获取手机名单列表 add by lyb 20211230
export function getLstcodeLst(data) {
  return request({
    url: common_getphlstlist,
    method: 'post',
    data: data
  })
}
// 状态失败重发 add by zhy 20230711
export function getfailresend(data) {
  return request({
    url: channel_getRchnl,
    method: 'post',
    data: data
  })
}

// 状态失败重发保存 add by zhy 20230711
export function getfailsave(data) {
  return request({
    url: channelgroup_saveRChnl,
    method: 'post',
    data: data
  })
}
// 状态失败重发保存 add by zhy 20230711
export function othersave(data) {
  return request({
    url: channel_savebakchannel,
    method: 'post',
    data: data
  })
}
// 备份通道列表 add by zhy 20230713
export function getbakchannel(data) {
  return request({
    url: channel_getbakchannel,
    method: 'post',
    data: data
  })
}

