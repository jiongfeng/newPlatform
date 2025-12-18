/*
* 签约查询
* 签约查询接口 add by wcy 20230811
*/
import request from "@/utils/request";
import {
    signquery_query,
    sign_stat,
    cancel_bat,
    signstsdaily_getlist,
} from "@/utils/url";

//签约查询 
export function getSignedInfo(data) {
    return request({
        url: signquery_query,
        method: 'get',
        params: data
    })
}

//文件签约查询
export function getSignStat(data) {
    return request({
        url: sign_stat,
        method: 'post',
        data: data
    })
}

//批量/单挑解约
export function batCancel(data) {
    return request({
        url: cancel_bat,
        method: 'post',
        data: data
    })
}

//机构统计
export function getSignSts(data) {
    return request({
        url: signstsdaily_getlist,
        method: 'get',
        params: data
    })
}