import request from "@/utils/request";
import {
  common_getchnllist,
  common_getentplist,
  common_getprovincelist,
  common_getuserlist,
  common_getuserlista, stsmixdailyquery_getlist,stsfeePrdt_excel
} from "@/utils/url";

/**
 * 业务统计
 * 短信统计（多维度）api
 * add by lzh on 2022.1.19
 */
//客户
export function getentp(data) {
  return request({
    url: common_getentplist ,
    method:'post',
    data:data
  })
}
//短信账号
export function getuser(data) {
  return request({
    url: common_getuserlista ,
    method:'post',
    data:data
  })
}
//通道号
export function getchnl(data) {
  return request({
    url: common_getchnllist ,
    method:'post',
    data:data
  })
}
//省份
export function getprovince(data) {
  return request({
    url: common_getprovincelist ,
    method:'post',
    data:data
  })
}
//获取数据
export function getStsMixDaily(data) {
  return request({
    url: stsmixdailyquery_getlist ,
    method:'get',
    params:data
  })
}

export function prdtgetLst(data) {
  return request({
    url: stsfeePrdt_excel,
    method:'get',
    params:data
  })
}
