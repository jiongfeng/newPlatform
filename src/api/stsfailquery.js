import request from "@/utils/request";
import {common_getchnllist, common_getuserlista, intfrspcode_getlist, stsdailyquery_erdssumlist} from "@/utils/url";

/**
 * 业务统计
 * 通道发送失败统计 api
 * add by lzh on 2022.1.20
 */
//获取通道号
export function getchnl(data) {
  return request({
    url: common_getchnllist,
    method:'post',
    data:data
  })
}
//获取短信账号

export function getcustlst(data) {
  return request({
    url: common_getuserlista ,
    method:'post',
    data:data
  })
}
//获取数据
export function getErdSum(data) {
  return request({
    url: stsdailyquery_erdssumlist ,
    method:'get',
    params:data
  })
}
//获取状态码表列表（只取ZilSms）
export function getErrorCoeList(data) {
  return request({
    url: intfrspcode_getlist ,
    method:'post',
    data:data
  })
}
