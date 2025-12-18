import request from '@/utils/request'
import {
    bconttpl_getlist,
    bconttpl_startorstop,
    bconttpl_delinfo,
    common_getbtplprmlist,
    bconttpl_getinfo,
    bconttpl_auditok,
    bconttpl_auditfail,
    bconttpl_checktemplate,
    bconttpl_checkkeyword,
    bconttpl_addinfo,
    bconttpl_updateinfo
} from "@/utils/url"

//获取模板变量定义列表
export function getBcontTplList(data) {
    return request({
        url: bconttpl_getlist,
        method: 'get',
        params: data
    })
}

//启用、停用
export function startorstop(data) {
    return request({
        url: bconttpl_startorstop,
        method: 'post',
        data: data
    })
}

//删除
export function delInfo(data) {
    return request({
        url: bconttpl_delinfo,
        method: 'post',
        data: data
    })
}

export function getTplPrmList(data) {
    return request({
        url: common_getbtplprmlist,
        method: 'post',
        data: data
    })
}

//获取单条信息（审核用）
export function getbconttpldtl(data) {
    return request({
        url: bconttpl_getinfo,
        method: 'post',
        data: data
    })
}

//审核通过
export function auditOk(data) {
    return request({
        url: bconttpl_auditok,
        method: 'post',
        data: data
    }) 
}

//审核驳回
export function auditFail(data) {
    return request({
        url: bconttpl_auditfail,
        method: 'post',
        data: data
    })  
}

//内容测试
export function testContent(data) {
    return request({
        url: bconttpl_checktemplate,
        method: 'get',
        params: data
    })
}

//检查敏感词
export function checkkeyword(data) {
    return request({
        url: bconttpl_checkkeyword,
        method: 'post',
        data: data
    }) 
}

//新增
export function addInfo(data) {
    return request({
        url: bconttpl_addinfo,
        method: 'post',
        data: data
    })
}

//修改
export function updateInfo(data) {
    return request({
        url: bconttpl_updateinfo,
        method: 'post',
        data: data
    })
}