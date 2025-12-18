import request from "@/utils/request";
import {
  common_getuserlista,
  intfrspcode_getlist,
  stsdailyquery_erdslist,
  stsdailyquery_erdssumlist,
  stsdailyquery_lnchRdsAg
} from "@/utils/url";

/**
 * 业务统计
 * 用户提交失败统计 api
 * add by lzh on 2022.1.21
 */
//获取数据
export function getErdsList(data) {
  return request({
    url: stsdailyquery_erdslist ,
    method:'get',
    params:data
  })
}
//短信账号
export function getCustNo(data) {
  return request({
    url: common_getuserlista ,
    method:'post',
    data:data
  })
}
//错误信息
export function getErrCode(data) {
  return request({
    url: intfrspcode_getlist ,
    method:'post',
    data:data
  })
}
/**
 * 业务统计
 * 重推状态汇总统计 api
 * add by lzh on 2022.1.21
 */
//获取数据
export function getErdsSum(data) {
  return request({
    url: stsdailyquery_erdssumlist ,
    method:'get',
    params:data
  })
}
// 实时统计全部重推提交
export function sendLnchRdsAg(data) {
  return request({
    url: stsdailyquery_lnchRdsAg ,
    method:'get',
    params:data
  })
}



