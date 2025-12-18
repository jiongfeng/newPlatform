// add by yyh 20221125
import request from '@/utils/request';
import {
  phtrs_getlst,
  phtrs_save,
  phtrs_getDetail,
  phtrs_del,
  phtrs_checkProvice,
  phtrs_import_excel,
  phtrs_import_csv,
} from "@/utils/url";

// 获取表格
export function phtrsgetlst(data) {
  return request({
    url: phtrs_getlst,
    method: 'get',
    params: data
  })
}

// 删除
export function phtrsDel(data) {
  return request({
    url: phtrs_del,
    method: 'post',
    data: data
  })
}

// 匹配号码归属地
export function checkProvice(data) {
  return request({
    url: phtrs_checkProvice,
    method: 'post',
    data: data
  })
}

// 获取单条信息
export function getDetail(data) {
  return request({
    url: phtrs_getDetail,
    method: 'post',
    data: data
  })
}

// 携号转网保存
export function phtrsSave(data) {
  return request({
    url: phtrs_save,
    method: 'post',
    data: data
  })
}

// 导入文件
export function phtrsImportCsv(data) {
  return request({
    url: phtrs_import_csv,
    method: 'post',
    data: data
  })
}
