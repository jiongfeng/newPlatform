import request from "@/utils/request";
import {common_getuserlist, stssgndailyquery_getlist} from "@/utils/url";

/**
 * 业务统计
 * 短信统计（按签名）api
 * add by lzh on 2022.1.18
 */
export function getStsSgnLst(data) {
  return request({
    url: stssgndailyquery_getlist,
    method:'get',
    params:data
  })
}
export function getCommonUser(data) {
  return request({
    url: common_getuserlist ,
    method:'post',
    data:data
  })
}
