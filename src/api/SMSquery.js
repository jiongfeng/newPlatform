/*
* 短信查询
* 短信查询接口 add by lyb 20211229
*/

import request from "@/utils/request";
import {moquery_resend,
  channel_getSameNoLst,
  mocd_getinfo,
  asmswaitquery_getvalidchannel,
  asmswaitquery_pass,
  asmswaitquery_setundelivsms,
  asmswaitquery_batRefuse,
  moquery_moresnd,
  moquery_unsubscribe,
  moquery_cncllist,
  moquery_getinfo,
  account_getuserstat,
  mtquery_unkquery,
  mtquery_sndstate,
  mtquery_reissSnd,
  bconttpl_addcont,
  batsms_getlst,
  intfrspcode_getlist,
  mtquery_getlist,
  stat_getlist,
  mocd_save,
  stsstatdaily_getlist,
  stsrealdailyquery_dataRtCustLst,
  stsrealdailyquery_getbrtsts,
  stsrealdailyquery_getChnllist,
  stsrealdailyquery_getCustlist,
  stsrealdailyquery_getlist,
  sendfailquery_batResnd,
  sendfailquery_batRefuse,                                                    // add by csm 20240123
  EntpNo_Account,
  transaction_getlist,
  resend_getlist,
  sentbe_getlist,
  batsms_timing_getlst,
  sendfailquery_syncfailnow
} from "@/utils/url";


export function reqNewSndChannelList(data) {
  return request({
    url: channel_getSameNoLst,
    method: 'post',
    data: data
  })
}


//退订+忽略
export function reqUnsubscribe(data) {
  return request({
    url: moquery_unsubscribe,
    method: 'post',
    data: data
  })
}

//人工审核放行

export function reqopen(data) {
  return request({
    url: asmswaitquery_getvalidchannel,
    method: 'post',
    data: data
  })
}
//多选放行
export function batresend(data) {
  return request({
    url: asmswaitquery_pass,
    method: 'post',
    data: data
  })
}
//单选取消
export function singleSetUndelivSms(data) {
  return request({
    url: asmswaitquery_setundelivsms,
    method: 'post',
    data: data
  })
}
//多选取消
export function SetUndelivSms(data) {
  return request({
    url: asmswaitquery_batRefuse,
    method: 'post',
    data: data
  })
}

//通道发送失败，多选重发
export function sndfailbatresnd(data) {
  return request({
    url: sendfailquery_batResnd,
    method: 'post',
    data: data
  })
}

// 通道发送失败，多选取消      add by csm 20240123
export function sndfailRefuse(data) {
  return request({
    url: sendfailquery_batRefuse,
    method: 'post',
    data: data
  })
}

export function reqsave(data) {
  return request({
    url: mocd_save,
    method: 'post',
    data: data
  })
}

export function reqinfo(data) {
  return request({
    url: mocd_getinfo,
    method: 'post',
    data: data
  })
}


export function reqignore(data) {
  return request({
    url: moquery_unsubscribe,
    method: 'post',
    data: data
  })
}





export function reqresend(data) {
  return request({
    url: moquery_moresnd,
    method: 'post',
    data: data
  })
}


export function getuserinfo(data) {
  return request({
    url: account_getuserstat,
    method: 'get',
    params: data
  })
}





export function getresend(data) {
  return request({
    url: moquery_resend,
    method: 'get',
    params: data
  })
}

//上行短信-获取退订流水
export function getCnclList(data) {
  return request({
    url: moquery_cncllist,
    method: 'get',
    params: data
  })
}

export function getunkquery(data) {
  return request({
    url: mtquery_unkquery,
    method: 'get',
    params: data
  })
}



// 推送状态
export function tostate(data) {
  return request({
    url: mtquery_sndstate,
    method: 'post',
    data: data
  })
}
// 人工补发
export function resend(data) {
  return request({
    url: mtquery_reissSnd,
    method: 'post',
    data: data
  })
}

// 保存内容模板
export function saveTemplate(data) {
  return request({
    url: bconttpl_addcont,
    method: 'post',
    data: data
  })
}
/*
* 下行短信查询
*/

// 获取状态报告列表 add by lyb 20211229
export function stateGtLst(data) {
  return request({
    url: stat_getlist,
    method: 'get',
    params: data
  })
}

/*
* 用户提交失败
*/

// 返回接口返回码列表 add by lyb 20211229
export function intfrspcodegetList(data) {
  return request({
    url: intfrspcode_getlist,
    method: 'post',
    data: data
  })
}


export function getmylist(data) {
  return request({
    url: mtquery_getlist,
    method: 'post',
    data: data
  })
}

/*
* 待发送短信查询
*/

// 获取列表
export function getlst(data) {
  return request({
    url: batsms_getlst,
    method: 'get',
    params: data
  })
}

/*
* 实时统计
*/

// 获取表格列表
export function getRtSts(data) {
  return request({
    url: stsrealdailyquery_getlist,
    method: 'get',
    params: data
  })
}
// 获取实时短信账号列表
export function getCustlist(data) {
  return request({
    url: stsrealdailyquery_getCustlist,
    method: 'post',
    data: data
  })
}
// 获取实时通道列表
export function getChnllist(data) {
  return request({
    url: stsrealdailyquery_getChnllist,
    method: 'post',
    data: data
  })
}

/*
* 业务统计
*/

// 获取表格数据 add by lyb 20211230
export function getbrtsts(data) {
  return request({
    url: stsrealdailyquery_getbrtsts,
    method: 'get',
    params: data
  })
}
// 获取实时短信账号 add by lyb 20211230
export function dataRtCustLst(data) {
  return request({
    url: stsrealdailyquery_dataRtCustLst,
    method: 'post',
    data: data
  })
}
// 获取状态报告类型列表 add by sys 20210531
export function stsstatdailyGetlist(data) {
  return request({
    url: stsstatdaily_getlist,
    method: 'post',
    data: data
  })
}
// 上行短信单条信息 add by wcy 20221127
export function getMomsgInfo(data) {
  return request({
    url: moquery_getinfo,
    method: 'post',
    data: data
  })
}
// 上行短信交易流水 add by zhy 20230706
export function transactionInfo(data) {
  return request({
    url: transaction_getlist,
    method: 'post',
    data: data
  })
}

// 上行短信交易流水 add by zhy 20230706
export function resendGetlst(data) {
  return request({
    url: resend_getlist,
    method: 'post',
    data: data
  })
}
export function tobesentgetlst(data) {
  return request({
    url: sentbe_getlist,
    method: 'post',
    data: data
  })
}
export function batsmsgetlst(data) {
  return request({
    url: batsms_timing_getlst,
    method: 'post',
    data: data
  })
}

//立即同步 add by zhy 20230804
export function syncfailnow(data) {
  return request({
    url: sendfailquery_syncfailnow,
    method: 'post',
    data: data
  })
}

