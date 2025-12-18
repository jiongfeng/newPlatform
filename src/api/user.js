import request from '@/utils/request'
import axios from 'axios'
import {
  account_adduserinfo,
  account_changepassword, account_checkCode,
  account_deleteuserinfo,
  account_getuserinfo,
  account_getuserlist,
  account_getuserstat,
  account_isneedcode,  
  account_resetpwd,
  account_getlock,
  account_dellock,
  powertree_getmenupower,
  bconttpl_getlist,
  rchnlroute_getlist,
  common_getuserlist,
  common_getchnllist,
  common_getchnlgrplist,
  common_getphlstlist,
  common_getbtplprmlist,
  common_getentplist,
  account_getOperJnl,
  account_sndlogincode,
  account_updateuseravatar,
  account_updateuserinfo, account_updateuserphone,
  account_userlogin,
  account_crtCaptcha,
  user_adjustallcustallsmscount
} from "@/utils/url"
//用户登录
export function login(data) {
  return request({
    url: account_userlogin,
    method: 'post',
    data: data
  })
}
//获取当前用户信息
export function getCurrentUserInfo() {
  return request({
    url: account_getuserstat,
    method: 'get',
  })
}
//获取用户列表
export function getUserList(data) {
  return request({
    url: account_getuserlist,
    method: 'get',
    params:data
  })
}
//获取用户详情
export function getUserDetail(data) {
  return request({
    url: account_getuserinfo,
    method: 'get',
    params:data
  })
}
//新增用户
export function addUser(data){
  return request({
    url:account_adduserinfo,
    method:'post',
    data:data
  })
}
//更新用户信息
export function updateUserInfo(data){
  return request({
    url:account_updateuserinfo,
    method:'post',
    data:data
  })
}
//删除用户
export function delUser(data){
  return request({
    url:account_deleteuserinfo,
    method:'post',
    data:data
  })
}
//获取用户操作流水
export function getOperJnlLst(data){
  return request({
    url:account_getOperJnl,
    method:'get',
    params:data
  })
}
//获取并发锁 add by yy 20221122
export function getLock(data) {
  return request({
    url: account_getlock,
    method: 'post',
    data: data
  })
}
//删除并发锁 add by yy 20221122
export function removeLock(data) {
  return request({
    url: account_dellock,
    method: 'post',
    data: data
  })
}
//获取所有的功能 add by yy 20221123
export function getMenuPower(data) {
  return request({
    url: powertree_getmenupower,
    method: 'post',
    data: data
  })
}
//获取短信模板内容列表 add by yy 20221123
export function getCommonContTplList(data) {
  return request({
    url: bconttpl_getlist,
    method: 'get',
    params: data
  })
}
//获取通道路由列表 add by yy 20221123
export function getCommonChnlRouteList(data) {
  return request({
    url: rchnlroute_getlist,
    method: 'get',
    params: data
  })
}
//获取代理商列表 add by yy 20221124
export function getCommonAgentList(data) {
  return request({
    url: common_getentplist,
    method: 'post',
    data: data
  })
}
//获取客户信息 add by yy 20221124
export function getCommonCustomerList(data) {
  return request({
    url: common_getuserlist,
    method: 'post',
    data: data
  })
}
//获取通道列表 add by yy 20221124
export function getCommonChannelList(data) {
  return request({
    url: common_getchnllist,
    method: 'post',
    data: data
  })
}
//获取通道组列表 add by yy 20221124
export function getCommonChnlGrpList(data) {
  return request({
    url: common_getchnlgrplist,
    method: 'post',
    data: data
  })
}
//获取名单定义 add by yy 20221124
export function getCommonPhlstList(data) {
  return request({
    url: common_getphlstlist,
    method: 'post',
    data: data
  })
}
//获取模板参数列表 add by yy 20221124
export function getCommonTplPrmList(data) {
  return request({
    url: common_getbtplprmlist,
    method: 'post',
    data: data
  })
}
//重置用户密码
export function resetUserpwd(data){
  return request({
    url:account_resetpwd,
    method:'post',
    params:data
  })
}
//登录是否需要验证码
export function isNeedCode(){
  return request({
    url:account_isneedcode,
    method:'post',
  })
}
//发送验证码
export function sandLoginCode(data){
  return request({
    url:account_sndlogincode,
    method:'post',
    data:data
  })
}
//验证验证码
export function checkCode(data){
  return request({
    url:account_checkCode,
    method:'post',
    data:data
  })
}
//修改用户密码
export function changeUserPwd(data){
  return request({
    url:account_changepassword,
    method:'post',
    data:data
  })
}
//单独修改用户头像
export function changeUserAvatar(data){
  return request({
    url:account_updateuseravatar,
    method:'post',
    data:data
  })
}
//单独修改用户手机号
export function changeUserPhone(data){
  return request({
    url:account_updateuserphone,
    method:'post',
    data:data
  })
}

// 获取图形验证码
export function crtCaptcha(){
  return axios({
    url:account_crtCaptcha,
    method: 'GET',
    responseType: 'blob',
  });
}

