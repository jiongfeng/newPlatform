import request from "@/utils/request";
import {
  powertree_delfunc,
  powertree_getfuncinfo,
  powertree_getgrantgpinfo,
  powertree_getgrouplist,
  powertree_getmenupower, powertree_savefunc,
  powertree_savepower, powertree_updateFunc
} from "@/utils/url";

//获取所有权限列表
export function getAllGruntsList(data) {
  return request({
    url: powertree_getmenupower,
    method: 'post',
    params:data
  })
}
//获取所有权限组列表
export function getGrantGroupList() {
  return request({
    url: powertree_getgrouplist,
    method: 'post'
  })
}
//获取权限组信息
export function getGrantGroupInfo(data) {
  return request({
    url: powertree_getgrantgpinfo,
    method: 'get',
    params:data
  })
}
//获取权限详细信息
export function getGrantFuncInfo(data) {
  return request({
    url: powertree_getfuncinfo,
    method: 'get',
    params:data
  })
}

//保存权限组-权限关系
export function saveGrantPower(data){
  return request({
    url: powertree_savepower,
    method: 'post',
    params:data
  })
}
//保存权限(添加权限)
export function saveGrantFunc(data){
  return request({
    url: powertree_savefunc,
    method: 'post',
    params:data
  })
}
//修改权限
export function updateGrantFunc(data){
  return request({
    url: powertree_updateFunc,
    method: 'post',
    params:data
  })
}
//删除权限
export function delGrantFunc(data){
  return request({
    url: powertree_delfunc,
    method: 'post',
    params:data
  })
}
