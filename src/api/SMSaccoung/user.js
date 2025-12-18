/*
* 短信账号
* 短信账号管理
*/

import request from "@/utils/request";
import {
  account_getuserstat,
  common_getentplist,
  common_getkwtaglist,
  common_getuserlvllist,
  intfconf_getinfo,
  intfconf_getlist, products_getlist, products_getmaxlength,
  ruserprdt_getlist,
  ruserprdt_getshowtradeinfo, ruserprdt_getshowtradelist, signblacklist_getlist,
  smschnlquery_search, stsdailyquery_getlist,
  user_adjustsmscount,
  user_chkextrano,
  user_createpwd,
  user_delinfo, user_getFtpInfo,
  user_getinfo, user_getnodeinfo,
  user_getnodelist, user_getreportinfo, user_getretryinfo, user_saveFtp,
  user_saveinfo, user_savereport, user_saveretry,
  user_startorstop,user_adjustallcustallsmscount,user_adjustallsmscount
} from "@/utils/url";

// 获取归属客户列表 add by lyb 20220110
export function getentplist(data) {
  return request({
    url: common_getentplist,
    method: 'post',
    data: data
  })
}

// 从数字典获取长度 add by lyb 20221123
export function getmaxlength(data) {
  return request({
    url: products_getmaxlength,
    method: 'post',
    data: data
  })
}

// 生成随机密码 add by lyb 20220110
export function createpwd(data) {
  return request({
    url: user_createpwd,
    method: 'post',
    data: data
  })
}

// 获取账号等级 add by lyb 20220110
export function getuserlvllist(data) {
  return request({
    url: common_getuserlvllist,
    method: 'post',
    data: data
  })
}

// 获取敏感词组 add by lyb 20220110
export function getkwtaglist(data) {
  return request({
    url: common_getkwtaglist,
    method: 'post',
    data: data
  })
}

// 获取接入方式 add by lyb 20220110
export function intfconfGetlist(data) {
  return request({
    url: intfconf_getlist,
    method: 'post',
    data: data
  })
}

// 获取接入节点 add by lyb 20220110
export function getnodelist(data) {
  return request({
    url: user_getnodelist,
    method: 'post',
    data: data
  })
}

// 获取通道接口配置信息 add by lyb 20220110
export function getinfo(data) {
  return request({
    url: intfconf_getinfo,
    method: 'post',
    data: data
  })
}

// 检查平台扩展号 add by lyb 20220111
export function chkextrano(data) {
  return request({
    url: user_chkextrano,
    method: 'post',
    data: data
  })
}

// 新增|修改 add by lyb 2022.1.13
export function userSaveInfo(data) {
  return request({
    url: user_saveinfo,
    method: 'post',
    data: data
  })
}

// 获取单条消息 add by lyb 2022.1.14
export function getUserInfo(data) {
  return request({
    url: user_getinfo,
    method: 'post',
    data: data
  })
}

// 启用|停用 add by lyb 2022.1.14
export function startorstop(data) {
  return request({
    url: user_startorstop,
    method: 'post',
    data: data
  })
}

// 删除 add by lyb 2022.1.14
export function delinfo(data) {
  return request({
    url: user_delinfo,
    method: 'post',
    data: data
  })
}

// 获取客户产品展示 add by lyb 2022.1.14
export function getPrdtCount(data) {
  return request({
    url: ruserprdt_getlist,
    method: 'get',
    params: data
  })

}

// 获取可用通道展示 add by lyb 2022.1.14
export function getChnlCount(data) {
  return request({
    url: smschnlquery_search,
    method: 'post',
    data: data
  })
}

// 获取当前用户 add by lyb 2022.1.18
export function getuserstat(data) {
  return request({
    url: account_getuserstat,
    method: 'get',
    params: data
  })
}

// 获取当前用户 add by lyb 2022.1.18
export function adjustsmscount(data) {
  return request({
    url: user_adjustsmscount,
    method: 'post',
    data: data
  })
}

// 获取 产品计费单条信息 add by lyb 2022.1.19
export function getshowtradeinfo(data) {
  return request({
    url: ruserprdt_getshowtradeinfo,
    method: 'post',
    data: data
  })
}

// 获取 日统计表格列表 add by lyb 2022.1.19
export function stsdailyqueryGetlist(data) {
  return request({
    url: stsdailyquery_getlist,
    method: 'get',
    params: data
  })
}

// 获取 失败重发信息 add by lyb 2022.1.19
export function getretryinfo(data) {
  return request({
    url: user_getretryinfo,
    method: 'post',
    data: data
  })
}

// 失败重发 提交表单 add by lyb 2022.1.19
export function saveretry(data) {
  return request({
    url: user_saveretry,
    method: 'post',
    data: data
  })
}

// 状态报告转换 提交表单 add by lyb 2022.1.20
export function savereport(data) {
  return request({
    url: user_savereport,
    method: 'post',
    data: data
  })
}

// 获取状态报告转换信息 add by lyb 2022.1.20
export function getreportinfo(data) {
  return request({
    url: user_getreportinfo,
    method: 'post',
    data: data
  })
}

// FTP信息 表单提交 add by lyb 2022.1.20
export function saveFtp(data) {
  return request({
    url: user_saveFtp,
    method: 'post',
    data: data
  })
}

// 获取默认产品 add by lyb 2022.1.20
export function prodGetList(data) {
  return request({
    url: products_getlist,
    method: 'post',
    data: data
  })
}

// 获取默认产品 add by lyb 2022.1.21
export function getnodeinfo(data) {
  return request({
    url: user_getnodeinfo,
    method: 'get',
    params: data
  })
}
// 获取条数变更流水 add by lyb 20211229
export function getTradeLst(data) {
  return request({
    url: ruserprdt_getshowtradelist,
    method: 'get',
    params: data
  })
}
// 获取ftp信息 add by lyb 2022.2.24
export function getFtpInfo(data) {
  return request({
    url: user_getFtpInfo,
    method: 'get',
    params: data
  })
}
// 获取签名黑名单列表 add by lyb 2022.11.23
export function getsignblacklst(data) {
  return request({
    url: signblacklist_getlist,
    method: 'post',
    data: data
  })
}


// 短信账号添加产品
export function adjustallcustall(data){
  return request({
    url:user_adjustallcustallsmscount,
    method: 'post',
    data: data
  });
}

// 短信账号添加产品
export function usersmscount(data){
  return request({
    url:user_adjustallsmscount,
    method: 'post',
    data: data
  });
}