import request from '@/utils/request'
import {
    btplprm_getlist,
    btplprm_getinfo,
    btplprm_addinfo,
    btplprm_updateinfo,
    btplprm_startorstop,
    btplprm_delinfo,
} from "@/utils/url"

//获取模板变量定义列表
export function GetBtplprmList(data) {
    return request({
        url: btplprm_getlist,
        method: 'get',
        params: data
    })
}

//获取单条信息
export function getBtplprmDtl(data) {
    return request({
        url: btplprm_getinfo,
        method: 'post',
        data: data
    })
}

//新增
export function addInfo(data) {
    return request({
        url: btplprm_addinfo,
        method: 'post',
        data: data
    })
}

//修改
export function updateInfo(data) {
    return request({
        url: btplprm_updateinfo,
        method: 'post',
        data: data
    })
}

//启用停用
export function startorstop(data) {
    return request({
        url: btplprm_startorstop,
        method: 'post',
        data: data
    })
}

//删除
export function delInfo(data) {
    return request({
        url: btplprm_delinfo,
        method: 'post',
        data: data
    })
}