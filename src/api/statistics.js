/**
 * 业务统计
 * 短信统计（按客户）api
 * add by lzh on 2022.1.11
 */
import {
  bconttpl_checkkeyword,
  common_getchnllist,
  common_getentplist, common_getuserlista, mtquery_getinfo,
  stsdailyquery_getcustnosbyagent,
  stsdailyquery_getlist, stsdailyquery_lnchRdsAg, stsdailyquery_revlist,
  stsprid_getlist,stsopery_getlist,stsfee_getlist,intfconf_save,
  intfconf_getLst,stsdailydepenid_getlist,stschnldailyquery_getlist,
  stsfeePrdt_excel,stsfeeInf_excel
} from "@/utils/url";
import request from "@/utils/request";

export function getLst(data) {
  return request({
    url: stsdailyquery_getlist,
    method:'get',
    params:data
  })
}
export function deptidgetLst(data) {
  return request({
    url: stsdailydepenid_getlist,
    method:'get',
    params:data
  })
}
export function InfgetLst(data) {
  return request({
    url: stsfeeInf_excel,
    method:'get',
    params:data
  })
}
export function PrdtgetLst(data) {
  return request({
    url: stsfeePrdt_excel,
    method:'get',
    params:data
  })
}
export function chnlnogetLst(data) {
  return request({
    url: stschnldailyquery_getlist,
    method:'get',
    params:data
  })
}
//客户筛选
export function getentp(data) {
  return request({
    url: common_getentplist,
    method: 'post',
    data: data
  })
}
//短信账号筛选
export function getcustomerlist(data) {
  return request({
    url: common_getuserlista,
    method: 'post',
    data: data
  })
}
//计费返还
export function getRev(data) {
  return request({
    url: stsdailyquery_revlist,
    method:'post',
    data: data
  })
}
// 获取单条计费返还信息
export function getRevInfo(data) {
  return request({
    url: mtquery_getinfo,
    method:'post',
    data: data
  })
}
// 发送重推请求
export function sendLnchRdsAg(data) {
  return request({
    url: stsdailyquery_lnchRdsAg,
    method:'post',
    data: data
  })
}

export function pridGetlist(data) {
  return request({
    url: stsprid_getlist,
    method:'post',
    data: data
  })
}

export function operyGetlist(data) {
  return request({
    url: stsopery_getlist,
    method:'post',
    data: data
  })
}


export function stsfeeGetlist(data) {
  return request({
    url: stsfee_getlist,
    method:'post',
    data: data
  })
}

export function intfconfSave(data) {
  return request({
    url: intfconf_save,
    method:'post',
    data: data
  })
}

export function intfgetLst(data) {
  return request({
    url: intfconf_getLst,
    method:'post',
    data: data
  })
}

export function getcustnosbyagent(data) {
  return request({
    url: stsdailyquery_getcustnosbyagent,
    method:'post',
    data: data
  })
}
