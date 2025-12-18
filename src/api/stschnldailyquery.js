import request from "@/utils/request";
import {channel_getinfo, common_getchnllist, stschnldailyquery_getlist, stsdailyquery_getlist} from "@/utils/url";

/**
 * 业务统计
 * 短信统计（按通道）api
 * add by lzh on 2022.1.17
 */
export function getStsChnlLst(data) {
  return request({
    url: stschnldailyquery_getlist,
    method:'get',
    params:data
  })
}
export function getchnllist(data) {
  return request({
    url: common_getchnllist,
    method:'post',
    data:data
  })
}
export function getchnlinfo(data) {
  return request({
    url: channel_getinfo,
    method: 'post',
    data: data
  })
}
