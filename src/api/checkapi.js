/*
* 三要素管理
* 三要素管理接口 add by zhy 20230719
*/

import request from "@/utils/request";
import {
	CheckApi_getlst,CheckApi_addinfo,CheckApi_checkMobile2nd,CheckApi_checkMobileStat,checkTri_getdetail,checkTri_savefile,checktrijnl_query,
  checkMobileStatJnl_query,checkMobile2ndJnl_query,CheckgetCheckSts
} from "@/utils/url";

// 获取三要素验证管理列表 add by zhy 20230725
export function getlst(data) {
  return request({
    url: CheckApi_getlst,
    method: 'get',
    params: data
  })
}

// 获取三要素验证查询 add by zhy 20230725
export function addinfo(data) {
  return request({
    url: CheckApi_addinfo,
    method: 'get',
    params: data
  })
}

// 获取二次卡验证 add by zhy 20230725
export function checkMobile2nd(data) {
  return request({
    url: CheckApi_checkMobile2nd,
    method: 'get',
    params: data
  })
}

// 号码状态验证 add by zhy 20230725
export function checkMobileStat(data) {
  return request({
    url: CheckApi_checkMobileStat,
    method: 'get',
    params: data
  })
}

export function savefile(data) {
  return request({
    url: checkTri_savefile,
    method: 'get',
    params: data
  })
}

export function getdetail(data) {
  return request({
    url: checkTri_getdetail,
    method: 'get',
    params: data
  })
}

export function check_query(data) {
  return request({
    url: checktrijnl_query,
    method: 'get',
    params: data
  })
}

export function checkMobileStatJnl(data) {
  return request({
    url: checkMobileStatJnl_query,
    method: 'get',
    params: data
  })
}

export function checkMobile2ndJnl(data) {
  return request({
    url: checkMobile2ndJnl_query,
    method: 'get',
    params: data
  })
}

export function CheckgetCheckSt(data) {
  return request({
    url: CheckgetCheckSts,
    method: 'get',
    params: data
  })
}