// add by yyh 20221129
import request from '@/utils/request';
import {
  phlstinfo_getlist,
  phlstinfo_getinfo,
  phlstinfo_addinfo,
  blacklist_addinfo,
  phlstinfo_updateinfo,
  phlstinfo_deleteinfo,
  phlstinfo_startorstop,
  phlstinfo_excel,
  phonelist_import,
  phonelist_getlist,
  phonelist_addinfo,
  phonelist_delinfo,
  phonelist_phoneinfo,
  addresslist_import
} from '@/utils/url';

// 获取表格
export function phtrsinfoGetlst(data) {
  return request({
    url: phlstinfo_getlist,
    method: 'get',
    params: data
  })
}
export function phtrsinfoImport(data) {
  return request({
    url: phonelist_import,
    method: 'get',
    params: data
  })
}

// 新增
export function phlstinfoAddinfo(data) {
  return request({
    url: phlstinfo_addinfo,
    method: 'post',
    data: data
  })
}

// 新增
export function blacklistAddinfo(data) {
  return request({
    url: blacklist_addinfo,
    method: 'post',
    data: data
  })
}

// 修改
export function phlstinfoUpdateinfo(data) {
  return request({
    url: phlstinfo_updateinfo,
    method: 'post',
    data: data
  })
}

// 获取单条信息
export function phlstinfoGetinfo(data) {
  return request({
    url: phlstinfo_getinfo,
    method: 'post',
    data: data
  })
}

// 启用停用
export function phlstinfobatchStartOrStop(data) {
  return request({
    url: phlstinfo_startorstop,
    method: 'post',
    data: data
  })
}

// 删除
export function phlstinfoDeleteinfo(data) {
  return request({
    url: phlstinfo_deleteinfo,
    method: 'post',
    data: data
  })
}

// 导入文件
// export function phonelistImport(data) {
//   return request({
//     url: addresslist_import,
//     method: 'post',
//     data: data
//   })
// }

  export function phonelistImport(data) {
    return request({
      url: addresslist_import,
      method: 'post',
      data: data
    })
  }
  

// 获取详细中手机号码名单表格
export function phonelistGetlist(data) {
  return request({
    url: phonelist_getlist,
    method: 'get',
    params: data
  })
}

// 新增详细中手机号码名单
export function phonelistAddinfo(data) {
  return request({
    url: phonelist_addinfo,
    method: 'post',
    data: data
  })
}

// 删除详细中手机号码名单
export function phonelistDelinfo(data) {
  return request({
    url: phonelist_delinfo,
    method: 'post',
    data: data
  })
}

// 手机名单查询页面查询表格获取
export function phonelistPhoneinfo(data) {
  return request({
    url: phonelist_phoneinfo,
    method: 'get',
    params: data
  })
}