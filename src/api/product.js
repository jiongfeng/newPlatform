import request from '@/utils/request';
import {
  products_getlist,
  products_addandupdate,
  products_getinfo,
  products_delinfo,
  products_getmaxlength
} from "@/utils/url";

export function getproductinfo(data) {
  return request({
    url: products_getlist,
    method: 'get',
    params: data
  })
}


export function addproductinfo(data) {
  return request({
    url: products_addandupdate,
    method: 'post',
    data: data
  })
}

export function editforminfo(data) {
  return request({
    url: products_getinfo,
    method: 'post',
    data: data
  })
}

export function delforminfo(data) {
  return request({
    url: products_delinfo,
    method: 'post',
    data: data
  })
}


export function getMaxLength(data) {
  return request({
    url: products_getmaxlength,
    method: 'post',
    data: data
  })
}
