import request from "@/utils/request";
import {
  agentuser_getlist,
  channelgroup_getmemberlist, common_getchnlgrplist,
  common_getchnllist,
  common_getentplist, common_getprdtlist, common_getprovincelist,
  common_getuserlist, sndsms_getprdttypelist, common_callFunc, channel_getLst, EntpNo_gettotal, Motd_getlst,
  EntpNo_getlst, common_getuserlstbyentp
} from "@/utils/url";

export function getCommonEntpNoLst() {
  return request({
    url: common_getentplist,
    method: 'get',
  })
}
export function getCommonCustNoList() {
  return request({
    url: common_getuserlist,
    method: 'post',
  })
}

//获取客户列表 add by lyb 20211229
export function getCustLst(data) {
  return request({
    url: agentuser_getlist,
    method: 'post',
    params: data
  })
}
//获取客户列表 add by zhy 20230704
export function getEntpNo(data) {
  return request({
    url: EntpNo_gettotal,
    method: 'post',
    params: data
  })
}
//获取子客户列表 add by zhy 20230704
export function getEntpNoChildLst(data) {
  return request({
    url: EntpNo_getlst,
    method: 'post',
    params: data
  })
}


// 获取通道组内成员 add by lyb 20211229
export function getRChnlGrpLst(data) {
  return request({
    url: channelgroup_getmemberlist,
    method: 'post',
    data: data
  })
}
// 获取通道精简列表 add by lyb 20211229
export function getChnlNoLst(data) {
  return request({
    url: common_getchnllist,
    method: 'post',
    data: data
  })
}
// 获取通道组精简列表 add by lyb 20211229
export function getChnlGrpNoLst(data) {
  return request({
    url: common_getchnlgrplist,
    method: 'post',
    data: data
  })
}
// 获取产品精简列表
export function getPrdtIdLst(data) {
  return request({
    url: common_getprdtlist,
    method: 'post',
    params: data
  })
}
// 获取用户产品对照列表
export function getRUserPrdtLst(data, method) {
  if (method == 'post') {
    return request({
      url: sndsms_getprdttypelist,
      method: method,
      data: data
    })
  } else {
    return request({
      url: sndsms_getprdttypelist,
      method: method,
      params: data
    })
  }
}
// 获取省份列表 add by lyb 20201229
export function getProvinceLst(data) {
  return request({
    url: common_getprovincelist,
    method: 'get',
    params: data
  })
}

// callFunc get函数
export function callFunc(data) {
  return request({
    url: common_callFunc,
    method: 'get',
    params: data
  })
}
// callFunc post函数
export function callFuncPost(data) {
  return request({
    url: common_callFunc,
    method: 'post',
    data: data
  })
}

//获取渠道 add by zhy 20230703
export function getinchList(data) {
  return request({
    url: channel_getLst,
    method: 'post',
    data: data
  })
}

//获取退订俩表 add by syb 20250218
export function getmotdList(data) {
  return request({
    url: Motd_getlst,
    method: 'post',
    data: data
  })
}

//根据机构获取登录用户列表 add by wcy 20230808
export function getUserLstByEntp(data) {
  return request({
    url: common_getuserlstbyentp,
    method: 'get',
    params: data
  })
}