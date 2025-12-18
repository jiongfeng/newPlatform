import request from "@/utils/request";
import {
  monitoring_getSmsQueue, monitoring_getCustSmtByInterval,
  monitoring_getCustSmtByTime, monitoring_getChnlSndByInterval,
  monitoring_getChnlSndByTime, monitoring_getChnlRptByTInterval,
  monitoring_getChnlRptByTime, monitoring_getCustRdsByInterval,
  monitoring_getCustRdsByTime, monitoring_sumRTimeCustSmt,
  monitoring_sumRTimeChnlSnd, monitoring_sumRTimeChnlRpt,
  monitoring_sumRTimeCustRds, monitoring_getNodesInfo,
  monitoring_getNodeMemList, monitoring_reload,
  monitoring_getChnlSndByDay, monitoring_GetChnlRptByDay,
  monitoring_getWarnJnl, monitoring_getdoread, monitoring_getLogLst,
  monitoring_getCustAsyncByDay, monitoring_getCustRdsByDay,
  monitoring_getCustAsyncByTime, agent_getlist, monitoring_delListAndChgConf, monitoring_delCustRptList, monitoring_sumRTimeCustAsync
} from "@/utils/url";

export function getSmsQueue(data) {
  return request({
    url: monitoring_getSmsQueue,
    method: 'get',
    params: data
  })
}
// 监控平台 分时曲线 获取客户提交图表
export function getCustSmtByInterval(data) {
  return request({
    url: monitoring_getCustSmtByInterval,
    method: 'post',
    data: data
  })
}
// 监控平台 分时曲线 获取客户提交表格
export function getCustSmtByTime(data) {
  return request({
    url: monitoring_getCustSmtByTime,
    method: 'post',
    data: data
  })
}
// 监控平台 分时曲线 获取通达发送图表
export function getChnlSndByInterval(data) {
  return request({
    url: monitoring_getChnlSndByInterval,
    method: 'post',
    data: data
  })
}
// 监控平台 分时曲线 获取通达发送表格
export function getChnlSndByTime(data) {
  return request({
    url: monitoring_getChnlSndByTime,
    method: 'post',
    data: data
  })
}
// 监控平台 分时曲线 获取状态返回图表
export function getChnlRptByTInterval(data) {
  return request({
    url: monitoring_getChnlRptByTInterval,
    method: 'post',
    data: data
  })
}
// 监控平台 分时曲线 获取状态返回表格
export function getChnlRptByTime(data) {
  return request({
    url: monitoring_getChnlRptByTime,
    method: 'post',
    data: data
  })
}
// 监控平台 分时曲线 获取状态推送图表
export function getCustRdsByInterval(data) {
  return request({
    url: monitoring_getCustRdsByInterval,
    method: 'post',
    data: data
  })
}
// 监控平台 分时曲线 获取状态推送表格
export function getCustRdsByTime(data) {
  return request({
    url: monitoring_getCustRdsByTime,
    method: 'post',
    data: data
  })
}

// 监控平台 实时汇总 获取客户提交表格
export function sumRTimeCustSmt(data) {
  return request({
    url: monitoring_sumRTimeCustSmt,
    method: 'get',
    params: data
  })
}
// 监控平台 实时汇总 获取通道发送表格
export function sumRTimeChnlSnd(data) {
  return request({
    url: monitoring_sumRTimeChnlSnd,
    method: 'get',
    params: data
  })
}
// 监控平台 实时汇总 获取状态返回表格
export function sumRTimeChnlRpt(data) {
  return request({
    url: monitoring_sumRTimeChnlRpt,
    method: 'get',
    params: data
  })
}
// 监控平台 实时汇总 获取状态推送表格
export function sumRTimeCustRds(data) {
  return request({
    url: monitoring_sumRTimeCustRds,
    method: 'get',
    params: data
  })
}
// 监控平台 实时汇总 获取客户计费表格
export function sumRTimeCustAsync(data) {
  return request({
    url: monitoring_sumRTimeCustAsync,
    method: 'get',
    params: data
  })
}

// 监控平台 应用节点 获取节点信息
export function getNodesInfo(data) {
  return request({
    url: monitoring_getNodesInfo,
    method: 'get',
    params: data
  })
}
// 监控平台 应用节点 获取节点数据更新流水
export function getNodeMemList(data) {
  return request({
    url: monitoring_getNodeMemList,
    method: 'get',
    params: data
  })
}
// 监控平台 应用节点 reload
export function _reload(data) {
  return request({
    url: monitoring_reload,
    method: 'post',
    data: data
  })
}

// 监控平台 分时对比 获取通道编号
export function getChnlSndByDay(data) {
  return request({
    url: monitoring_getChnlSndByDay,
    method: 'post',
    data: data
  })
}
// 监控平台 分时对比 获取间隔时间
export function GetChnlRptByDay(data) {
  return request({
    url: monitoring_GetChnlRptByDay,
    method: 'post',
    data: data
  })
}
// 监控平台 分时对比 获取通道编号
export function getCustRdsByDay(data) {
  return request({
    url: monitoring_getCustRdsByDay,
    method: 'post',
    data: data
  })
}
// 监控平台 分时对比 获取通道编号
export function getCustAsyncByDay(data) {
  return request({
    url: monitoring_getCustAsyncByDay,
    method: 'post',
    data: data
  })
}
// 监控平台 分时对比 获取客户图标点击路由分发数据
export function getCustAsyncByTime(data) {
  return request({
    url: monitoring_getCustAsyncByTime,
    method: 'post',
    data: data
  })
}

// 监控平台 通道预警流水 获取间隔时间
export function getWarnJnl(data) {
  return request({
    url: monitoring_getWarnJnl,
    method: 'get',
    params: data
  })
}
// 监控平台 通道登录登出流水 
export function getLogLst(data) {
  return request({
    url: monitoring_getLogLst,
    method: 'get',
    params: data
  })
}

// 监控平台 通道预警流水 忽略
export function getdoread(data) {
  return request({
    url: monitoring_getdoread,
    method: 'post',
    data: data
  })
}
//监控平台 内存队列 删除短信队列
export function delListAndChgConf(data) {
  return request({
    url: monitoring_delListAndChgConf,
    method: 'post',
    data: data
  })
}
//监控平台 内存队列 删除短信队列
export function delCustRptList(data) {
  return request({
    url: monitoring_delCustRptList,
    method: 'post',
    data: data
  })
}
