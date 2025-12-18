/*
* 短信发送
* 短信发送接口 add by wcy 20221104
*/

import request from "@/utils/request";
import {
    common_getuserlist,
    sndsms_getprdttypelist,
    products_getmaxlength,
    bconttpl_checkkeyword,
    addresslist_getlist,
    addrbook_getlist,
    bconttpl_getlist,
    phoneSort_excel,
    sndrcysms_addinfo,
    sndsms_send,
    intfrspcode_getlist,
    sndrcysms_getlst,
    sndrcysms_getinfo,
    products_getlist,
    sndrcysms_startorstop,
    sndrcysms_delinfo,
    sndcyclsms_getlst,
    sndcyclsms_getinfo,
    sndcyclsms_startorstop,
    sndbatsms_getlst,
    sndbatsms_sendnow,
    sndbatsms_stopnow,
    sndbatsms_getinfo,
    sndbatsms_addinfo,
    sndrcysms_addrcybat,
    sndbatsms_updateinfo,
    qrybatsms_getlst,
    sndCustomsms_preview,
    sndcustomsms_rcy,
    sndcustomsms_send,
    qrybatsms_getinfo,
    sndbatsms_delinfo,
    sndsms_getRelatedAccount,
    sndcyclsms_fileExists
} from "@/utils/url";

/* 获取短信账号列表 */
export function getCustList(data) {
    return request({
        url: common_getuserlist,
        method: 'get',
        params: data
    })
}
/* 获取产品列表 */
export function getPrdtTypeList(data) {
    return request({
        url: sndsms_getprdttypelist,
        method: 'get',
        params: data
    })
}

/* 获取退订内容 */
export function getaddTDcode(data) {
    return request({
        url: products_getmaxlength,
        method: 'get',
        params: data
    })
}

/* 获取其他运行参数中的产品展示列表 */
export function getPdtShowdata(data) {
    return request({
        url: products_getmaxlength,
        method: 'get',
        params: data
    })
}

/* 检查敏感词 */
export function checkKeyword(data) {
    return request({
        url: bconttpl_checkkeyword,
        method: 'get',
        params: data
    })
}

/* 获取通讯录列表 */
export function getAddrPhoneList(data) {
    return request({
        url: addresslist_getlist,
        method: 'get',
        params: data
    })
}

/* 获取通讯录明细 */
export function getaddrInfo(data) {
    return request({
        url: addrbook_getlist,
        method: 'get',
        params: data
    })
}

/* 获取短信模板列表（无变量 noprm="Y"） */
export function getBconttplList(data) {
    return request({
        url: bconttpl_getlist,
        method: 'get',
        params: data
    })
}

/* 获取短信账号列表 */
export function getCustomerList(data) {
    return request({
        url: common_getuserlist,
        method: 'get',
        params: data
    })
}

/* 下载号码分类 */
export function sortExcel(data) {
    return request({
        url: phoneSort_excel,
        method: 'get',
        params: data
    })
}

/* 发送定时短信 */
export function sndrcysms(data) {
    return request({
        url: sndrcysms_addinfo,
        method: 'get',
        params: data
    })
}

/* 发送普通短信 */
export function sndgnrsms(data) {
    return request({
        url: sndsms_send,
        method: 'get',
        params: data
    })
}

/* 批量短信立即发送(是) */
export function sndbatsmsAddinfo(data) {
    return request({
        url: sndbatsms_addinfo,
        method: 'post',
        data: data
    })
}

/* 批量短信立即发送(定时) */
export function sndrcysmsAddrcybat(data){
    return request({
        url: sndrcysms_addrcybat,
        method: 'post',
        data: data
    })
}

/* 查询错误信息 */
export function getErrorInfo(data) {
    return request({
        url: intfrspcode_getlist,
        method: 'get',
        params: data
    })
}

/* 获取定时短信列表 */
export function getSndRcyList(data) {
    return request({
        url: sndrcysms_getlst,
        method: 'get',
        params: data
    })
}

/* 获取定时短信详情 */
export function getRcySmsDtl(data) {
    return request({
        url: sndrcysms_getinfo,
        method: 'get',
        params: data
    })
}

/* 获取所有产品列表 */
export function getPrdtList(data) {
    return request({
        url: products_getlist,
        method: 'get',
        params: data
    })
}

/* 启用、停用定时短信 */
export function batchStartOrStop(data) {
    return request({
        url: sndrcysms_startorstop,
        method: 'get',
        params: data
    })
}

/* 删除定时短信 */
export function delRcySms(data) {
    return request({
        url: sndrcysms_delinfo,
        method: 'get',
        params: data
    })
}

/* 获取定时短信明细列表 */
export function getCyclList(data) {
    return request({
        url: sndcyclsms_getlst,
        method: 'get',
        params: data
    })
}

/* 获取定制短信明细详情 */
export function getCyclSmsInfo(data) {
    return request({
        url: sndcyclsms_getinfo,
        method: 'get',
        params: data
    })
}

/* 启用、停用定时短信明细手机号 */
export function clcySmsStartOrStop(data) {
    return request({
        url: sndcyclsms_startorstop,
        method: 'get',
        params: data
    })
}

/* 获取批量短信发送表格数据 */
export function getBatSmsList(data) {
    return request({
        url: sndbatsms_getlst,
        method: 'get',
        params: data
    })
}

/* 批量短信立即发送 */
export function sendNow(data) {
    return request({
        url: sndbatsms_sendnow,
        method: 'get',
        params: data
    })
}

/* 批量短信暂停 */
export function stopNow(data) {
    return request({
        url: sndbatsms_stopnow,
        method: 'get',
        params: data
    })
}

/* 获取批量短信明细 */
export function getBatSmsDtl(data) {
    return request({
        url: sndbatsms_getinfo,
        method: 'get',
        params: data
    })
}

/* 修改批量短信明细 */
export function updateBatSms(data) {
    return request({
        url: sndbatsms_updateinfo,
        method: 'get',
        params: data
    })
}

/* 获取批量短信明细列表 */
export function getBatList(data) {
    return request({
        url: qrybatsms_getlst,
        method: 'get',
        params: data
    })
}

/* 定制短信发送前预览 */
export function previewBeforeSend(data) {
    return request({
        url: sndCustomsms_preview,
        method: 'post',
        data: data
    })
}

/* 发送定制短信 */
export function sndCustomSms(data) {
    return request({
        url: sndcustomsms_send,
        method: 'get',
        params: data
    })
}

/* 发送定制定时短信 */
export function sndRcyCustomSms(data) {
    return request({
        url: sndcustomsms_rcy,
        method: 'get',
        params: data
    })
}

/* 获取定制短信明细详情 */
export function getBatSmsInfo(data) {
    return request({
        url: qrybatsms_getinfo,
        method: 'get',
        params: data
    })
}

/* 删除批量短信记录 */
export function delInfo(data) {
    return request({
        url: sndbatsms_delinfo,
        method: 'post',
        data: data
    })
}

/* 机构获取关联账号 */
export function getAccount(data) {
    return request({
        url: sndsms_getRelatedAccount,
        method: 'post',
        data: data
    })
}

/* 下载文件 add by zhy 20230713 */
export function fileExists(data) {
    return request({
        url: sndcyclsms_fileExists,
        method: 'post',
        data: data
    })
}
