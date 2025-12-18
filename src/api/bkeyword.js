import request from "@/utils/request";
import {
  bconttpl_checkkeyword, bkeyword_addinfo, bkeyword_delinfo,
  bkeyword_getinfo,
  bkeyword_getlist, bkeyword_startorstop, bkeyword_updateinfo, bKwTag_addinfo, bKwTag_del, bKwTag_getinfo,
  bKwTag_getLst, bKwTag_startorstop, bKwTag_updateinfo, common_getkwtaglist,
  common_getuserlist
} from "@/utils/url";

/**
 *
 * 内容敏感词api
 * add by lzh 2021.12.31
 */
// 内容敏感词获取数据接口
export function getbKeyWord(data) {
  return request({
    url: bkeyword_getlist,
    method: 'get',
    params: data
  })
}
//敏感词检查
export function getCheckkeyword(data) {
  return request({
    url: bconttpl_checkkeyword,
    method: 'post',
    data: data
  })
}
//发送账号
export function getUserList(data) {
  return request({
    url: common_getuserlist,
    method: 'post',
    data: data
  })
}
// 敏感词分组标签列表
export function getKwTagLst(data) {
  return request({
    url: bKwTag_getLst,
    method: 'post',
    data: data
  })
}
// 内容敏感词修改
export function getKwDetail(data) {
  return request({
    url: bkeyword_getinfo,
    method: 'post',
    data: data
  })
}
// 内容敏感词新增
export function getSave(data) {
  return request({
    url: bkeyword_addinfo,
    method: 'post',
    data: data
  })
}
//编辑内容敏感词
export function getUpdate(data) {
  return request({
    url: bkeyword_updateinfo,
    method: 'post',
    data: data
  })
}
// 内容敏感词删除
export function getDelTw(data) {
  return request({
    url: bkeyword_delinfo,
    method: 'post',
    data: data
  })
}
// 内容敏感词启用/停用
export function getTwUpdStat(data) {
  return request({
    url: bkeyword_startorstop,
    method: 'post',
    data: data
  })
}

/**
 *敏感词分组标签api
 * add by lzh 2021.12.31
 */
//公共敏感词列表
export function getCommonKwTag(data) {
  return request({
    url: common_getkwtaglist,
    method: 'get',
    params: data
  })
}
// 新增敏感词分组标签
export function getAddKwtag(data) {
  return request({
    url: bKwTag_addinfo,
    method: 'post',
    data: data
  })
}
//删除敏感词分组标签
export function getDelKwtag(data) {
  return request({
    url: bKwTag_del,
    method: 'post',
    data: data
  })
}
//启用、停用
export function getUpdTagState(data) {
  return request({
    url: bKwTag_startorstop,
    method: 'post',
    data: data
  })
}
//修改
export function getDtailTag(data) {
  return request({
    url: bKwTag_getinfo,
    method: 'post',
    data: data
  })
}
//修改保存
export function getUpdateTag(data) {
  return request({
    url: bKwTag_updateinfo,
    method: 'post',
    data: data
  })
}
