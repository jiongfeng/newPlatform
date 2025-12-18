/*
* 客户管理
* 客户管理接口 add by lyb 20212329
*/

import request from "@/utils/request";
import {
  account_getuserinfo,
  agent_addinfo, agent_delinfo,
  agent_getagentList, agent_getchildlist,
  agent_getinfo,
  agent_getlist,
  agent_getPayJnlLst, agent_startorstop, agent_updateinfo, bankacct_getlist, chargeoffline, img_upload, agentpayment_getinfo, checkoffline,
  account_getLoginJnl,
} from "@/utils/url";

/*
* 客户信息管理
*/

// 获取表格 add by lyb 20212329
export function getEntpList(data) {
  return request({
    url: agent_getlist,
    method: 'get',
    params: data
  })
}
// 获取新增上级客户 add by lyb 20220105
export function getagentList(data) {
  return request({
    url: agent_getagentList,
    method: 'post',
    data: data
  })
}
// 新增保存 add by lyb 20220105
export function addinfo(data) {
  return request({
    url: agent_addinfo,
    method: 'post',
    data: data
  })
}
// 获取单条信息 add by lyb 20220105
export function getEntpInfo(data) {
  return request({
    url: agent_getinfo,
    method: 'post',
    data: data
  })
}
// 获取单条信息 add by lyb 20220105
export function updateinfo(data) {
  return request({
    url: agent_updateinfo,
    method: 'post',
    data: data
  })
}
// 启用停用 add by lyb 20220105
export function startorstop(data) {
  return request({
    url: agent_startorstop,
    method: 'post',
    data: data
  })
}
// 删除 add by lyb 20220105
export function delinfo(data) {
  return request({
    url: agent_delinfo,
    method: 'post',
    data: data
  })
}


/*
* 客户充值流水
*/

// 获取表格 add by lyb 20212329
export function getPayJnlLst(data) {
  return request({
    url: agent_getPayJnlLst,
    method: 'get',
    params: data
  })
}
// 获取用户信息 add by lyb 20212329
export function getuserinfo(data) {
  return request({
    url: account_getuserinfo,
    method: 'get',
    params: data
  })
}
// 获取代理商 add by lyb 20220105
export function getChildEntpLst(data) {
  return request({
    url: agent_getchildlist,
    method: 'get',
    params: data
  })
}
// 获取付款方银行卡号列表 add by lyb 20220105
export function bankacctGetlist(data) {
  return request({
    url: bankacct_getlist,
    method: 'get',
    params: data
  })
}
// 上传图片 add by lyb 20220105
export function imgUpload(data) {
  return request({
    url: img_upload,
    method: 'post',
    data: data
  })
}
// 获取单条流水信息
export function approvePayBankgetinfo(data){
  return request({
    url: agentpayment_getinfo,
    method: 'post',
    data: data
  })
}
// 线下转入审核确认
export function approvePayBankSave(data){
  return request({
    url: checkoffline,
    method: 'post',
    data: data
  })
}
// 线下转入驳回
export function rejectPayBank(data){
  return request({
    url: checkoffline,
    method: 'post',
    data: data
  })
}
// 保存表单 add by lyb 20220106
export function chargeOffline(data) {
  return request({
    url: chargeoffline,
    method: 'post',
    data: data
  })
}

/*
* 用户登录流水
*/
// 获取用户登录流水
export function getloginJnlLst(data){
  return request({
    url: account_getLoginJnl,
    method: 'get',
    params: data
  })
}