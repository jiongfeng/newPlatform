import request from '@/utils/request'
import {
  account_addMenu, account_addMenuGp,
  account_allMenuList, account_delMenu, account_delMenuGp, account_getMenuDetail,
  account_menu4group,
  account_menugrpList,account_menugrpInfo,
  account_menuList,
  account_setMenu4gp, account_updateMenu, account_updateMenuGp, account_updMenuGpStat
} from "@/utils/url";

//获取登录用户菜单路由列表
export function getRoutes() {
  return request({
    url: account_menuList,
    method: 'get',
    params: { menutype: '0' }
  })
}
//获取菜单路由详情
export function getMenuDetail(data) {
  return request({
    url: account_getMenuDetail,
    method: 'post',
    params:data
  })
}
//获取角色列表
export function getRoles(data) {
  return request({
    url: account_menugrpList,
    method: 'get',
    params:data
  })
}

//获取角色信息
export function getRolesInfo(data) {
  return request({
    url: account_menugrpInfo,
    method: 'get',
    params:data
  })
}
//添加菜单权限组（角色）
export function addRole(data) {
  return request({
    url: account_addMenuGp,
    method: 'post',
    params:data
  })
}
//修改菜单权限组（角色）
export function updateRole(data) {
  return request({
    url: account_updateMenuGp,
    method: 'post',
    params:data
  })
}
//修改菜单权限组（角色）状态
export function updateRoleStatus(data) {
  return request({
    url: account_updMenuGpStat,
    method: 'post',
    params:data
  })
}
//修改菜单权限组（角色）状态
export function delRoleStatus(data) {
  return request({
    url: account_delMenuGp,
    method: 'post',
    params:data
  })
}
//获取角色对应的菜单路由列表
export function getRolesMenu(menugpid){
  return request({
    url: account_menu4group,
    method: 'post',
    params:{
      menugpid:menugpid
    }
  })
}
//获取所有菜单路由列表
export function getAllRoutes() {
  return request({
    url: account_allMenuList,
    method: 'get',
  })
}
//修改角色对应的菜单路由
export function updateRolesMenu(gpid, menuidlist) {
  return request({
    url: account_setMenu4gp,
    method: 'get',
    params:{
      gpid:gpid,
      menuidlist:menuidlist
    }
  })
}
//添加菜单权限
export function addMenu(data){
  return request({
    url: account_addMenu,
    method: 'post',
    data:data
  })
}
//修改菜单权限
export function updateMenu(data){
  return request({
    url: account_updateMenu,
    method: 'post',
    params:data
  })
}
//删除菜单权限
export function delMenu(data){
  return request({
    url: account_delMenu,
    method: 'post',
    params:data
  })
}

