/*
* 登录页面
* 登录相关接口 add by sys 20220324
*/

import request from "@/utils/request";
import {
  account_userlogin,
  account_changepassword,
  common_WaitingCnt
} from "@/utils/url";

// 用户登录
export function userlogin(data) {
  return request({
    url: account_userlogin,
    method: 'post',
    data: data
  })
}

// 密码修改
export function changePassword(data) {
  return request({
    url: account_changepassword,
    method: 'post',
    data: data
  })
}

// 获取待审核条数
export function commonWaitingCnt(data) {
  return request({
    url: common_WaitingCnt,
    method: 'post',
    data: data
  })
}