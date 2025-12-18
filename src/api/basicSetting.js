/**
 *基础配置下的所有接口
 * add by lzh 2021/12/22
 */
import request from "@/utils/request";
import {
  bconttpl_checkkeyword,
  bkeyword_addinfo,
  bkeyword_delinfo,
  bkeyword_getinfo,
  bkeyword_getlist,
  bkeyword_startorstop, bKwTag_addinfo,
  bKwTag_getLst, common_getkwtaglist,
  common_getprovincelist,
  common_getuserlist,
  intfconf_addinfo,
  intfconf_delinfo,
  intfconf_getinfo,
  intfconf_getlist,
  intfconf_startorstop, intfconf_updateinfo,
  intfrspcode_addinfo,
  intfrspcode_getlist,
  mocd_delinfo,
  mocd_getinfo,
  mocd_getlist,
  mocd_save,
  mocd_startorstop,
  monitoring_getSmsQueue,
  phonearea_addinfo,
  phonearea_delinfo,
  phonearea_getinfo,
  phonearea_getlist, phonearea_updateinfo, phoneset_addinfo,
  phoneset_delinfo,
  phoneset_getinfo,
  phoneset_getlist,
  phoneset_startorstop, phoneset_updateinfo,
  stat_delinfo,
  stat_getinfo,
  stat_getlist,
  stat_save,
  sysconfig_getlist,
  sysconfig_getinfo,
  phonearea_startorstop
} from "@/utils/url";

/**
  接口模板api
 */
//获取接口模板数据
export function getIntfConfLst(data) {
  return request({
    url: intfconf_getlist,
    method: 'get',
    params: data
  })
}
// 接口模板新增
export function addIntfConf(data) {
  return request({
    url: intfconf_addinfo,
    method: 'post',
    data: data
  })
}
// 接口模板修改
export function updateIntfConf(data) {
  return request({
    url: intfconf_updateinfo,
    method: 'post',
    data: data
  })
}
//接口模板删除
export function delIntConf(data) {
  return request({
    url: intfconf_delinfo,
    method: 'post',
    data: data
  })
}
//接口模板停用/启用
export function updIntfConfStat(data) {
  return request({
    url: intfconf_startorstop,
    method: 'post',
    data: data
  })
}
//接口模板修改
export function getDetail(data) {
  return request({
    url: intfconf_getinfo,
    method: 'post',
    data: data
  })
}

/**
 运营商api
 */
//获取运营商归属数据
export function getLst(data) {
  return request({
    url: phoneset_getlist,
    method: 'get',
    params: data
  })
}
//运营商归属 编辑
export function getDetailPhone(data) {
  return request({
    url: phoneset_getinfo,
    method: 'post',
    data: data
  })
}
//运营商归属 停用/启用
export function updStat(data) {
  return request({
    url: phoneset_startorstop,
    method: 'post',
    data: data
  })
}
//运营商归属 删除
export function delPhoneset(data) {
  return request({
    url: phoneset_delinfo,
    method: 'post',
    data: data
  })
}
//运营商归属 新增
export function addPhoneset(data) {
  return request({
    url: phoneset_addinfo,
    method: 'post',
    data: data
  })
}
//运营商归属 修改
export function updatePhoneset(data) {
  return request({
    url: phoneset_updateinfo,
    method: 'post',
    data: data
  })
}

/**
 手机号码归属地api
 */
//号码归属地数据
export function getPhoneAreaLst(data) {
  return request({
    url: phonearea_getlist,
    method: 'get',
    params: data
  })
}
//省份
export function getProvinceLst(data) {
  return request({
    url: common_getprovincelist,
    method: 'post',
    data: data
  })
}
//号码归属地 新增
export function addPhoneArea(data) {
  return request({
    url: phonearea_addinfo,
    method: 'post',
    data: data
  })
}
//号码归属地 修改
export function updatePhoneArea(data) {
  return request({
    url: phonearea_updateinfo,
    method: 'post',
    data: data
  })
}
//号码归属地 修改
export function detailPhoneArea(data) {
  return request({
    url: phonearea_getinfo,
    method: 'post',
    data: data
  })
}
//码归属地 删除
export function delPhoneArea(data) {
  return request({
    url: phonearea_delinfo,
    method: 'post',
    data: data
  })
}


/**
 *上行接口api
 * add by lzh 2021/12/27
 */
//上行代码接口
export function getMoCDLst(data) {
  return request({
    url: mocd_getlist,
    method: 'get',
    params: data
  })
}
//上行代码新增
export function saveAddMoCD(data) {
  return request({
    url: mocd_save,
    method: 'post',
    data: data
  })
}

//上行代码启用/停用
export function getMoCDStat(data) {
  return request({
    url: mocd_startorstop,
    method: 'post',
    data: data
  })
}
//上行代码删除
export function getDelMoCD(data) {
  return request({
    url: mocd_delinfo,
    method: 'post',
    data: data
  })
}
//上行代码修改
export function getDetailMoCD(data) {
  return request({
    url: mocd_getinfo,
    method: 'post',
    data: data
  })
}

/**
 *状态报告api
 * add by lzh 2021/12/27
 */
//状态报告
export function getStatLst(data) {
  return request({
    url: stat_getlist,
    method: 'get',
    params: data
  })
}
//获取类别列表
export function getSysPrmLst(data) {
  return request({
    url: sysconfig_getlist,
    method: 'post',
    data: data
  })
}
//获取状态报告单条信息
export function getInfo(data) {
  return request({
    url: stat_getinfo,
    method: 'post',
    data: data
  })
}
//新增状态报告
export function getSaveStat(data) {
  return request({
    url: stat_save,
    method: 'post',
    data: data
  })
}
//删除状态报告
export function getDelStat(data) {
  return request({
    url: stat_delinfo,
    method: 'post',
    data: data
  })
}
//编辑状态报告
export function getDetailStat(data) {
  return request({
    url: stat_getinfo,
    method: 'post',
    data: data
  })
}

/**
 * 状态接口码api
 * add by yyh 2022/12/7
 */
// 获取状态接口码
export function intfrspcodeGetlist(data) {
  return request({
    url: intfrspcode_getlist,
    method: 'get',
    params: data
  })
}

// 改变状态
export function changestate(data) {
  return request({
    url: phonearea_startorstop,
    method: 'get',
    params: data
  })
}