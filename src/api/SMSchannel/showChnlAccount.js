/* 短信通道
* 通道登录状态 */

import request from "@/utils/request";
import {channel_getinfo, channel_loadStream} from "@/utils/url";

/* 获取单条信息  add by lyb 2022.2.15 */
export function getChnlInfo(data) {
  return request({
    url: channel_getinfo,
    method: 'post',
    data: data
  })
}
// 获取通道登录流水 add by lyb 2022.3.17
export function getLogJnlLst(data) {
  return request({
    url: channel_loadStream,
    method: 'get',
    params: data
  })
}

